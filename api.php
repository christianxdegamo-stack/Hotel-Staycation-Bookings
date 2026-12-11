<?php
declare(strict_types=1);

header('Content-Type: application/json');
require_once __DIR__ . '/db.php';

$action = $_GET['action'] ?? '';

function readJson(): array
{
    $data = json_decode(file_get_contents('php://input'), true);
    return is_array($data) ? $data : [];
}

try {
    if ($action === 'rooms') {
        $rooms = $pdo->query(
            'SELECT r.room_id AS id, r.room_number, r.status,
                    rt.type_name AS category, rt.base_rate, rt.max_guests,
                    rt.description, rt.image_url, rt.amenities
             FROM rooms r
             INNER JOIN room_types rt ON rt.type_id = r.type_id
             ORDER BY r.room_id'
        )->fetchAll();

        foreach ($rooms as &$room) {
            $room['baseRate'] = (float) $room['base_rate'];
            $room['maxGuests'] = (int) $room['max_guests'];
            $room['name'] = $room['category'] . ' ' . $room['room_number'];
            $room['amenities'] = array_values(array_filter(array_map('trim', explode('|', (string) $room['amenities']))));
        }
        echo json_encode(['success' => true, 'rooms' => $rooms]);
        exit;
    }

    if ($action === 'bookings') {
        $bookings = $pdo->query(
            'SELECT b.booking_id AS id, b.room_id, b.check_in_date AS checkIn,
                    b.check_out_date AS checkOut, b.total_amount AS total,
                    b.booking_status AS status, u.full_name AS guest
             FROM bookings b
             INNER JOIN users u ON u.user_id = b.user_id
             ORDER BY b.booking_id DESC'
        )->fetchAll();
        foreach ($bookings as &$booking) {
            $booking['total'] = (float) $booking['total'];
            $booking['roomId'] = (int) $booking['room_id'];
        }
        echo json_encode(['success' => true, 'bookings' => $bookings]);
        exit;
    }

    if ($action === 'create_booking') {
        $data = readJson();
        $roomId = (int) ($data['roomId'] ?? 0);
        $guestName = trim((string) ($data['guest'] ?? ''));
        $checkIn = (string) ($data['checkIn'] ?? '');
        $checkOut = (string) ($data['checkOut'] ?? '');
        $paymentMethod = (string) ($data['paymentMethod'] ?? 'Cash');

        if (!$roomId || $guestName === '' || $checkIn === '' || $checkOut === '' || $checkOut <= $checkIn) {
            throw new InvalidArgumentException('Please provide a valid guest, room, and stay period.');
        }

        $pdo->beginTransaction();
        $stmt = $pdo->prepare(
            'SELECT rt.base_rate
             FROM rooms r INNER JOIN room_types rt ON rt.type_id = r.type_id
             WHERE r.room_id = :room_id'
        );
        $stmt->execute(['room_id' => $roomId]);
        $room = $stmt->fetch();
        if (!$room) {
            throw new InvalidArgumentException('The selected room does not exist.');
        }

        $nights = (int) ((strtotime($checkOut) - strtotime($checkIn)) / 86400);
        $total = $nights * (float) $room['base_rate'];

        $conflict = $pdo->prepare(
            'SELECT booking_id FROM bookings
             WHERE room_id = :room_id
               AND booking_status IN (\'Pending\',\'Confirmed\',\'Checked-In\')
               AND check_in_date < :check_out
               AND check_out_date > :check_in
             LIMIT 1'
        );
        $conflict->execute([
            'room_id' => $roomId,
            'check_out' => $checkOut,
            'check_in' => $checkIn,
        ]);
        if ($conflict->fetch()) {
            throw new RuntimeException('This room is already reserved for the selected dates.');
        }

        $guestStmt = $pdo->prepare(
            'INSERT INTO users (full_name, email, password_hash, contact_no, role)
             VALUES (:name, :email, :password_hash, :contact, \'Guest\')'
        );
        $email = 'guest_' . time() . '_' . random_int(100, 999) . '@staycation.local';
        $guestStmt->execute([
            'name' => $guestName,
            'email' => $email,
            'password_hash' => password_hash(bin2hex(random_bytes(8)), PASSWORD_DEFAULT),
            'contact' => 'N/A',
        ]);
        $userId = (int) $pdo->lastInsertId();

        $bookingStmt = $pdo->prepare(
            'INSERT INTO bookings
             (user_id, room_id, check_in_date, check_out_date, total_amount, booking_status)
             VALUES (:user_id, :room_id, :check_in, :check_out, :total, \'Confirmed\')'
        );
        $bookingStmt->execute([
            'user_id' => $userId,
            'room_id' => $roomId,
            'check_in' => $checkIn,
            'check_out' => $checkOut,
            'total' => $total,
        ]);
        $bookingId = (int) $pdo->lastInsertId();

        $paymentStmt = $pdo->prepare(
            'INSERT INTO payments (booking_id, amount_paid, payment_method)
             VALUES (:booking_id, :amount, :method)'
        );
        $paymentStmt->execute([
            'booking_id' => $bookingId,
            'amount' => $total,
            'method' => $paymentMethod,
        ]);
        $pdo->commit();

        echo json_encode(['success' => true, 'bookingId' => $bookingId]);
        exit;
    }

    if ($action === 'update_status') {
        $data = readJson();
        $bookingId = (int) ($data['bookingId'] ?? 0);
        $status = (string) ($data['status'] ?? '');
        $allowed = ['Pending', 'Confirmed', 'Checked-In', 'Completed', 'Cancelled'];
        if (!$bookingId || !in_array($status, $allowed, true)) {
            throw new InvalidArgumentException('Invalid booking status.');
        }

        $pdo->beginTransaction();
        $stmt = $pdo->prepare('UPDATE bookings SET booking_status = :status WHERE booking_id = :id');
        $stmt->execute(['status' => $status, 'id' => $bookingId]);

        $roomStmt = $pdo->prepare(
            'UPDATE rooms
             SET status = :room_status
             WHERE room_id = (SELECT room_id FROM bookings WHERE booking_id = :id)'
        );
        $roomStatus = $status === 'Checked-In' ? 'Occupied' : 'Available';
        if (in_array($status, ['Cancelled', 'Completed', 'Pending', 'Confirmed'], true)) {
            $roomStatus = 'Available';
        }
        $roomStmt->execute(['room_status' => $roomStatus, 'id' => $bookingId]);
        $pdo->commit();
        echo json_encode(['success' => true]);
        exit;
    }

    throw new InvalidArgumentException('Unknown API action.');
} catch (Throwable $exception) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    http_response_code($exception instanceof InvalidArgumentException ? 400 : 500);
    echo json_encode(['success' => false, 'message' => $exception->getMessage()]);
}
