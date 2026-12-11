CREATE DATABASE IF NOT EXISTS hotel_staycation_db
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE hotel_staycation_db;

CREATE TABLE IF NOT EXISTS users (
  user_id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  contact_no VARCHAR(20) NOT NULL,
  role ENUM('Guest','Admin') NOT NULL DEFAULT 'Guest'
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS room_types (
  type_id INT AUTO_INCREMENT PRIMARY KEY,
  type_name VARCHAR(50) UNIQUE NOT NULL,
  base_rate DECIMAL(10,2) NOT NULL CHECK (base_rate > 0),
  max_guests INT NOT NULL CHECK (max_guests >= 1),
  description TEXT,
  image_url VARCHAR(500),
  amenities VARCHAR(500)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS rooms (
  room_id INT AUTO_INCREMENT PRIMARY KEY,
  room_number VARCHAR(15) UNIQUE NOT NULL,
  type_id INT NOT NULL,
  status ENUM('Available','Occupied','Maintenance') NOT NULL DEFAULT 'Available',
  CONSTRAINT fk_rooms_type FOREIGN KEY (type_id) REFERENCES room_types(type_id) ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS bookings (
  booking_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  room_id INT NOT NULL,
  check_in_date DATE NOT NULL,
  check_out_date DATE NOT NULL,
  total_amount DECIMAL(10,2) NOT NULL CHECK (total_amount >= 0),
  booking_status ENUM('Pending','Confirmed','Checked-In','Completed','Cancelled') NOT NULL DEFAULT 'Pending',
  CONSTRAINT fk_bookings_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE RESTRICT,
  CONSTRAINT fk_bookings_room FOREIGN KEY (room_id) REFERENCES rooms(room_id) ON DELETE RESTRICT,
  CONSTRAINT chk_stay_dates CHECK (check_out_date > check_in_date)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS payments (
  payment_id INT AUTO_INCREMENT PRIMARY KEY,
  booking_id INT NOT NULL,
  amount_paid DECIMAL(10,2) NOT NULL CHECK (amount_paid > 0),
  payment_method ENUM('Cash','GCash','Bank Transfer','Credit Card') NOT NULL,
  payment_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_payments_booking FOREIGN KEY (booking_id) REFERENCES bookings(booking_id) ON DELETE RESTRICT
) ENGINE=InnoDB;

INSERT IGNORE INTO room_types (type_id, type_name, base_rate, max_guests, description, image_url, amenities) VALUES
(1,'Pool Villa',6800,6,'A serene private villa with a sunlit pool, lush garden, and spacious indoor-outdoor living.','https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=900&q=85','Private pool|Breakfast|Ocean view|Wi-Fi|King bed|Butler service'),
(2,'Suite',5200,4,'Wake to sweeping coastal views in this elegantly appointed suite designed for effortless comfort.','https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=900&q=85','Sea view|Breakfast|Balcony|Wi-Fi|King bed|Mini bar'),
(3,'Deluxe Room',3100,2,'A warm and tranquil room overlooking our tropical gardens, with thoughtful details for rest.','https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=900&q=85','Garden view|Breakfast|Wi-Fi|Rain shower|Queen bed|Coffee maker');

INSERT IGNORE INTO rooms (room_id, room_number, type_id, status) VALUES
(101,'V-101',1,'Available'),(102,'S-204',2,'Available'),(103,'D-118',3,'Available'),
(104,'V-102',1,'Available'),(105,'S-305',2,'Available'),(106,'D-121',3,'Available');
