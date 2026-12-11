<?php
declare(strict_types=1);

header('Content-Type: text/plain');
$pdo = new PDO('sqlite:' . __DIR__ . '/hotel_staycation.sqlite');
$pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

$pdo->exec("
CREATE TABLE IF NOT EXISTS users (
  user_id INTEGER PRIMARY KEY AUTOINCREMENT,
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  contact_no TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'Guest'
);
CREATE TABLE IF NOT EXISTS room_types (
  type_id INTEGER PRIMARY KEY AUTOINCREMENT,
  type_name TEXT UNIQUE NOT NULL,
  base_rate REAL NOT NULL,
  max_guests INTEGER NOT NULL,
  description TEXT,
  image_url TEXT,
  amenities TEXT
);
CREATE TABLE IF NOT EXISTS rooms (
  room_id INTEGER PRIMARY KEY,
  room_number TEXT UNIQUE NOT NULL,
  type_id INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'Available'
);
CREATE TABLE IF NOT EXISTS bookings (
  booking_id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  room_id INTEGER NOT NULL,
  check_in_date TEXT NOT NULL,
  check_out_date TEXT NOT NULL,
  total_amount REAL NOT NULL,
  booking_status TEXT NOT NULL DEFAULT 'Pending'
);
CREATE TABLE IF NOT EXISTS payments (
  payment_id INTEGER PRIMARY KEY AUTOINCREMENT,
  booking_id INTEGER NOT NULL,
  amount_paid REAL NOT NULL,
  payment_method TEXT NOT NULL,
  payment_date TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
");

$pdo->exec("INSERT OR IGNORE INTO room_types (type_id,type_name,base_rate,max_guests,description,image_url,amenities) VALUES
(1,'Pool Villa',6800,6,'A serene private villa with a sunlit pool, lush garden, and spacious indoor-outdoor living.','https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=900&q=85','Private pool|Breakfast|Ocean view|Wi-Fi|King bed|Butler service'),
(2,'Suite',5200,4,'Wake to sweeping coastal views in this elegantly appointed suite designed for effortless comfort.','https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=900&q=85','Sea view|Breakfast|Balcony|Wi-Fi|King bed|Mini bar'),
(3,'Deluxe Room',3100,2,'A warm and tranquil room overlooking our tropical gardens, with thoughtful details for rest.','https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=900&q=85','Garden view|Breakfast|Wi-Fi|Rain shower|Queen bed|Coffee maker');");
$pdo->exec("INSERT OR IGNORE INTO rooms (room_id,room_number,type_id,status) VALUES
(101,'V-101',1,'Available'),(102,'S-204',2,'Available'),(103,'D-118',3,'Available'),
(104,'V-102',1,'Available'),(105,'S-305',2,'Available'),(106,'D-121',3,'Available');");

echo "Database setup completed successfully.\n";
