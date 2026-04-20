SET FOREIGN_KEY_CHECKS=0;
SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
SET AUTOCOMMIT = 0;
START TRANSACTION;
SET time_zone = "+00:00";

-- Créer la base de données
DROP DATABASE IF EXISTS `hospital_db`;
CREATE DATABASE IF NOT EXISTS `hospital_db` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `hospital_db`;

-- Table: users (doit être créée en premier car référencée par d'autres tables)
CREATE TABLE `users` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `role` varchar(20) NOT NULL CHECK (`role` in ('admin','secretary','cashier','nurse','doctor','labtech','pharmacist')),
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `last_login` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=35 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

INSERT INTO `users` VALUES
(1, 'Admin Principal', 'admin@hopital.com', 'pbkdf2:sha256:260000$zzdGonKVsY01mTpi$19ad4cf7ff816eedd87c3967e6a50cc23aabe2ce1a7cba733a72aab33df5ffb5', 'admin', '2025-05-23 12:58:23', NULL),
(2, 'Dr. Jean Michel', 'docteur@hopital.com', 'pbkdf2:sha256:260000$eWXie77qpXzmMWxL$2a6218fd60edd664cb076a5d1a1b0416a79b5287e0fd23ea0b2fef0b380873be', 'doctor', '2025-05-23 12:58:23', NULL),
(3, 'Infirmière Marie', 'infirmiere@hopital.com', 'pbkdf2:sha256:260000$Hwxs00Q9ORdYHiPM$d953867e79a48993623bbfc0552fc561d6ade5dcfd91f211dc42a83ae577789c', 'nurse', '2025-05-23 12:58:23', NULL),
(9, 'Ange Bakam', 'ange@gmail.com', 'pbkdf2:sha256:260000$Dx7cgoyToFo79qKM$ccab4509c6cf7e781ae27e79caa398cdf4957181f3aeddad74e96d45d602d0bf', 'cashier', '2025-05-23 13:01:05', '2025-06-26 21:21:39'),
(11, 'nono', 'bcnono@udm.cm', 'pbkdf2:sha256:260000$SGqHYqrRyGgdWOMF$1bbe8c0ed96291f7a06135d16384a457b5bdfc183a6033b8549ada3cade08466', 'doctor', '2025-05-23 13:02:15', '2025-06-26 21:11:16'),
(33, 'Administrateur Principal', 'admin@afmed.cm', 'pbkdf2:sha256:260000$QYqtCMQR0iMzR7NK$c4af5c93dc1c4d55e01870c2bca8a30c4b40c394273a72279e474538c3c1c057', 'admin', '2025-06-26 17:53:03', '2025-06-26 21:41:43');

-- Table: patients
CREATE TABLE `patients` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `patient_number` varchar(20) NOT NULL,
  `name` varchar(100) NOT NULL,
  `date_of_birth` date NOT NULL,
  `gender` varchar(10) DEFAULT NULL CHECK (`gender` in ('male','female','other')),
  `blood_group` varchar(5) DEFAULT NULL,
  `address` text DEFAULT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `email` varchar(100) DEFAULT NULL,
  `emergency_contact_name` varchar(100) DEFAULT NULL,
  `emergency_contact_phone` varchar(20) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `patient_number` (`patient_number`)
) ENGINE=InnoDB AUTO_INCREMENT=34 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

INSERT INTO `patients` VALUES
(1, 'P000001', 'Kandem Larry (Test Corrigé)', '1999-05-02', 'male', 'AB+', 'Yaoundé, Cameroun (Test)', '035678965', 'larry.test@email.com', 'Nono Brice', '+237695875232', '2025-05-23 13:04:22'),
(2, 'P000002', 'nono Brice1', '2000-03-02', 'male', 'AB+', 'Douala/Cameroun', '0695870534', 'makou@gmail.com', 'Brice', '674274500', '2025-05-23 13:05:08'),
(3, 'P000003', 'Makou  Tapita', '1995-03-02', 'female', 'AB+', 'Douala/Cameroun', '674274500', 'makou@gmail.com', 'Brice', '6958725324', '2025-05-23 13:05:37');

-- Table: services
CREATE TABLE `services` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `price` decimal(10,2) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

INSERT INTO `services` VALUES
(1, 'Consultation Générale', 'Consultation médicale générale avec un médecin', '5000.00', '2025-05-23 12:58:23'),
(2, 'Consultation Spécialiste', 'Consultation avec un médecin spécialiste', '15000.00', '2025-05-23 12:58:23'),
(3, 'Urgences', 'Prise en charge aux urgences', '10000.00', '2025-05-23 12:58:23');

-- Table: visits
CREATE TABLE `visits` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `patient_id` bigint(20) unsigned NOT NULL,
  `service_id` bigint(20) unsigned NOT NULL,
  `status` varchar(30) DEFAULT NULL CHECK (`status` in ('registered','paid','vitals_recorded','with_doctor','consulted','lab_test','pharmacy','completed','payment_cancelled','hospitalised')),
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `completed_at` timestamp NOT NULL DEFAULT '0000-00-00 00:00:00',
  PRIMARY KEY (`id`),
  KEY `idx_patient_id` (`patient_id`),
  KEY `idx_service_id` (`service_id`),
  CONSTRAINT `visits_ibfk_1` FOREIGN KEY (`patient_id`) REFERENCES `patients` (`id`),
  CONSTRAINT `visits_ibfk_2` FOREIGN KEY (`service_id`) REFERENCES `services` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=41 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

INSERT INTO `visits` VALUES
(1, 1, 1, 'completed', '2025-05-23 13:04:22', '2025-05-29 16:33:05'),
(2, 2, 4, 'completed', '2025-05-23 13:05:08', '2025-05-29 10:54:26'),
(3, 3, 17, 'completed', '2025-05-23 13:05:37', '2025-05-29 16:33:18');

-- Table: payments
CREATE TABLE `payments` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `visit_id` int(11) DEFAULT NULL,
  `amount` decimal(10,2) NOT NULL,
  `cashier_id` int(11) DEFAULT NULL,
  `payer_name` varchar(100) DEFAULT NULL,
  `status` varchar(20) DEFAULT NULL CHECK (`status` in ('pending','completed','cancelled')),
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `completed_at` timestamp NOT NULL DEFAULT '0000-00-00 00:00:00',
  `invoice_number` varchar(50) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `invoice_number` (`invoice_number`)
) ENGINE=InnoDB AUTO_INCREMENT=24 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

INSERT INTO `payments` VALUES
(1, 2, '20000.00', 9, 'brice', 'completed', '2025-05-23 13:06:23', '2025-05-23 13:06:23', 'FAC-2025-000001'),
(2, 3, '30000.00', 9, 'brice', 'completed', '2025-05-23 15:31:40', '2025-05-23 15:31:40', 'FAC-2025-000002'),
(3, 1, '5000.00', 9, 'aa', 'completed', '2025-05-23 16:55:35', '2025-05-23 16:55:35', 'FAC-2025-000003');

-- Table: medications
CREATE TABLE `medications` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `generic_name` varchar(255) DEFAULT NULL,
  `brand_name` varchar(255) DEFAULT NULL,
  `dosage` varchar(100) DEFAULT NULL,
  `form` varchar(50) DEFAULT NULL,
  `category` varchar(100) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `contraindications` text DEFAULT NULL,
  `side_effects` text DEFAULT NULL,
  `price` decimal(10,2) DEFAULT NULL,
  `requires_prescription` tinyint(1) DEFAULT 1,
  `active` tinyint(1) DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

INSERT INTO `medications` VALUES
(1, 'Paracétamol', 'Paracétamol', 'Doliprane', '500mg', 'Comprimé', 'Antalgique', 'Antalgique et antipyrétique', 'Allergie au paracétamol', 'Rares: éruptions cutanées', '2.50', 1, 1, '2025-06-20 16:30:25', '2025-06-20 16:30:25'),
(2, 'Amoxicilline', 'Amoxicilline', 'Clamoxyl', '1g', 'Comprimé', 'Antibiotique', 'Antibiotique à large spectre', 'Allergie aux pénicillines', 'Troubles digestifs, allergies', '8.90', 1, 1, '2025-06-20 16:30:25', '2025-06-20 16:30:25');

-- Table: rooms
CREATE TABLE `rooms` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(50) NOT NULL,
  `service` varchar(50) NOT NULL,
  `capacity` int(11) NOT NULL DEFAULT 1,
  `status` enum('active','maintenance','closed') DEFAULT 'active',
  `price_per_day` decimal(10,2) NOT NULL DEFAULT 0.00,
  `category` enum('standard','vip','suite') DEFAULT 'standard',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=18 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

INSERT INTO `rooms` VALUES
(1, 'Cardio-101', 'Cardiologie', 2, 'active', '25000.00', 'standard', '2025-05-23 12:58:23'),
(2, 'Cardio-102', 'Cardiologie', 1, 'active', '40000.00', 'vip', '2025-05-23 12:58:23');

-- Table: beds
CREATE TABLE `beds` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `room_id` int(11) NOT NULL,
  `bed_number` varchar(10) NOT NULL,
  `status` enum('free','occupied','maintenance') DEFAULT 'free',
  `additional_price_per_day` decimal(10,2) DEFAULT 0.00,
  `features` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_bed_room` (`room_id`,`bed_number`),
  KEY `idx_beds_status` (`status`),
  CONSTRAINT `beds_ibfk_1` FOREIGN KEY (`room_id`) REFERENCES `rooms` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=34 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

INSERT INTO `beds` VALUES
(1, 1, 'A', 'occupied', '0.00', 'Lit médical standard', '2025-05-23 12:58:23'),
(2, 1, 'B', 'occupied', '0.00', 'Lit médical standard', '2025-05-23 12:58:23');

SET FOREIGN_KEY_CHECKS=1;
COMMIT;