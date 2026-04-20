-- =====================================================
-- AF-MED Hospital Database - Import Complet
-- Généré le: 2025-06-26 21:41:55
-- Base de données: hospital_db
-- =====================================================

SET FOREIGN_KEY_CHECKS=0;
SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
SET AUTOCOMMIT = 0;
START TRANSACTION;
SET time_zone = "+00:00";

-- Créer la base de données
DROP DATABASE IF EXISTS `hospital_db`;
CREATE DATABASE IF NOT EXISTS `hospital_db` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `hospital_db`;

-- =====================================================
-- CRÉATION DES TABLES
-- =====================================================

-- Table: users (première car référencée partout)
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

-- Table: services
CREATE TABLE `services` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `price` decimal(10,2) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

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

-- Table: hospitalisations
CREATE TABLE `hospitalisations` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `visit_id` bigint(20) unsigned NOT NULL,
  `service` varchar(50) NOT NULL,
  `room_id` int(11) NOT NULL,
  `bed_id` int(11) NOT NULL,
  `doctor_id` bigint(20) unsigned NOT NULL,
  `notes` mediumtext DEFAULT NULL,
  `admission_date` timestamp NOT NULL DEFAULT current_timestamp(),
  `discharge_date` timestamp NULL DEFAULT NULL,
  `discharge_notes` mediumtext DEFAULT NULL,
  `discharge_summary` mediumtext DEFAULT NULL,
  `discharged_by` bigint(20) unsigned DEFAULT NULL,
  `status` enum('active','discharged') DEFAULT 'active',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `reason` mediumtext DEFAULT NULL,
  `care_type` varchar(20) DEFAULT NULL,
  `medical_history` mediumtext DEFAULT NULL,
  `allergies` mediumtext DEFAULT NULL,
  `companion_name` varchar(100) DEFAULT NULL,
  `companion_phone` varchar(20) DEFAULT NULL,
  `expected_duration` int(11) DEFAULT NULL,
  `medical_condition` mediumtext DEFAULT NULL,
  `special_instructions` mediumtext DEFAULT NULL,
  `payment_status` varchar(20) DEFAULT 'pending',
  PRIMARY KEY (`id`),
  KEY `room_id` (`room_id`),
  KEY `bed_id` (`bed_id`),
  KEY `discharged_by` (`discharged_by`),
  KEY `idx_hospitalisations_visit` (`visit_id`),
  KEY `idx_hospitalisations_doctor` (`doctor_id`),
  KEY `idx_hospitalisations_status` (`status`),
  CONSTRAINT `hospitalisations_ibfk_1` FOREIGN KEY (`visit_id`) REFERENCES `visits` (`id`),
  CONSTRAINT `hospitalisations_ibfk_2` FOREIGN KEY (`room_id`) REFERENCES `rooms` (`id`),
  CONSTRAINT `hospitalisations_ibfk_3` FOREIGN KEY (`bed_id`) REFERENCES `beds` (`id`),
  CONSTRAINT `hospitalisations_ibfk_4` FOREIGN KEY (`doctor_id`) REFERENCES `users` (`id`),
  CONSTRAINT `hospitalisations_ibfk_5` FOREIGN KEY (`discharged_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=18 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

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

-- Table: lab_test_types
CREATE TABLE `lab_test_types` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `price` decimal(10,2) NOT NULL,
  `department` varchar(50) DEFAULT 'laboratory',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

-- Table: lab_tests
CREATE TABLE `lab_tests` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `visit_id` int(11) DEFAULT NULL,
  `hospitalisation_id` int(11) DEFAULT NULL,
  `test_type_id` bigint(20) unsigned NOT NULL,
  `doctor_id` int(11) DEFAULT NULL,
  `technician_id` int(11) DEFAULT NULL,
  `findings` text DEFAULT NULL,
  `observations` text DEFAULT NULL,
  `conclusion` text DEFAULT NULL,
  `status` varchar(20) DEFAULT NULL CHECK (`status` in ('pending','in_progress','paid','completed','cancelled')),
  `price` decimal(10,2) NOT NULL,
  `is_paid` tinyint(1) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `completed_at` timestamp NOT NULL DEFAULT '0000-00-00 00:00:00',
  `validated_at` timestamp NULL DEFAULT NULL,
  `payment_date` timestamp NULL DEFAULT NULL,
  `invoice_number` varchar(50) DEFAULT NULL,
  `payer_name` varchar(255) DEFAULT NULL,
  `cashier_id` bigint(20) unsigned DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_lab_tests_visit` (`visit_id`),
  KEY `idx_lab_tests_hosp` (`hospitalisation_id`),
  KEY `idx_lab_tests_type` (`test_type_id`),
  KEY `idx_lab_tests_status` (`status`),
  CONSTRAINT `lab_tests_ibfk_1` FOREIGN KEY (`hospitalisation_id`) REFERENCES `hospitalisations` (`id`),
  CONSTRAINT `lab_tests_ibfk_2` FOREIGN KEY (`test_type_id`) REFERENCES `lab_test_types` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=35 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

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

-- Table: consultations
CREATE TABLE `consultations` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `visit_id` bigint(20) unsigned NOT NULL,
  `doctor_id` bigint(20) unsigned NOT NULL,
  `diagnosis` text NOT NULL,
  `notes` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `visit_id` (`visit_id`),
  KEY `doctor_id` (`doctor_id`),
  CONSTRAINT `consultations_ibfk_1` FOREIGN KEY (`visit_id`) REFERENCES `visits` (`id`),
  CONSTRAINT `consultations_ibfk_2` FOREIGN KEY (`doctor_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=28 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

-- Table: prescriptions
CREATE TABLE `prescriptions` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `visit_id` int(11) DEFAULT NULL,
  `doctor_id` int(11) DEFAULT NULL,
  `pharmacist_id` int(11) DEFAULT NULL,
  `prescription_text` text NOT NULL,
  `notes` text DEFAULT NULL,
  `status` varchar(20) DEFAULT NULL CHECK (`status` in ('pending','dispensed','unavailable')),
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `dispensed_at` timestamp NOT NULL DEFAULT '0000-00-00 00:00:00',
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_prescriptions_visit_id` (`visit_id`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

-- Table: vital_signs
CREATE TABLE `vital_signs` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `visit_id` int(11) DEFAULT NULL,
  `nurse_id` int(11) DEFAULT NULL,
  `temperature` decimal(4,1) DEFAULT NULL,
  `blood_pressure` varchar(20) DEFAULT NULL,
  `heart_rate` int(11) DEFAULT NULL,
  `respiratory_rate` int(11) DEFAULT NULL,
  `weight` decimal(5,2) DEFAULT NULL,
  `height` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

-- Table: preliminary_diagnoses
CREATE TABLE `preliminary_diagnoses` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `visit_id` bigint(20) unsigned NOT NULL,
  `nurse_id` bigint(20) unsigned NOT NULL,
  `doctor_id` bigint(20) unsigned NOT NULL,
  `symptoms` text NOT NULL,
  `preliminary_diagnosis` text NOT NULL,
  `notes` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_visit_id` (`visit_id`),
  KEY `idx_nurse_id` (`nurse_id`),
  KEY `idx_doctor_id` (`doctor_id`),
  CONSTRAINT `preliminary_diagnoses_ibfk_1` FOREIGN KEY (`visit_id`) REFERENCES `visits` (`id`),
  CONSTRAINT `preliminary_diagnoses_ibfk_2` FOREIGN KEY (`nurse_id`) REFERENCES `users` (`id`),
  CONSTRAINT `preliminary_diagnoses_ibfk_3` FOREIGN KEY (`doctor_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

-- =====================================================
-- INSERTION DES DONNÉES
-- =====================================================

-- Insertion des utilisateurs
INSERT INTO `users` (`id`, `name`, `email`, `password_hash`, `role`, `created_at`, `last_login`) VALUES
(1, 'Admin Principal', 'admin@hopital.com', 'pbkdf2:sha256:260000$zzdGonKVsY01mTpi$19ad4cf7ff816eedd87c3967e6a50cc23aabe2ce1a7cba733a72aab33df5ffb5', 'admin', '2025-05-23 12:58:23', NULL),
(2, 'Dr. Jean Michel', 'docteur@hopital.com', 'pbkdf2:sha256:260000$eWXie77qpXzmMWxL$2a6218fd60edd664cb076a5d1a1b0416a79b5287e0fd23ea0b2fef0b380873be', 'doctor', '2025-05-23 12:58:23', NULL),
(3, 'Infirmière Marie', 'infirmiere@hopital.com', 'pbkdf2:sha256:260000$Hwxs00Q9ORdYHiPM$d953867e79a48993623bbfc0552fc561d6ade5dcfd91f211dc42a83ae577789c', 'nurse', '2025-05-23 12:58:23', NULL),
(4, 'Secrétaire Sophie', 'secretaire@hopital.com', 'pbkdf2:sha256:260000$XBk1kSQq7Xmp7fMn$0ad412630fc4cd70ead875b509e61c5dfba9b1084fe420c67f15bbb8453f6fc4', 'secretary', '2025-05-23 12:58:23', NULL),
(5, 'Caissier Pierre', 'caissier@hopital.com', 'pbkdf2:sha256:260000$gQ0rLuESHgeCIAm7$8f1533df3e7932ec671cbc44a4ae1919f5fe044391c8360e9bd38e1271c0f36d', 'cashier', '2025-05-23 12:58:23', NULL),
(6, 'Tech Labo Paul', 'labo@hopital.com', 'pbkdf2:sha256:260000$IHjmGrOPiTXMxFfG$397148d6cfac647ad274f26357bbbd800f498701e7221b94049d3ca6987b47e7', 'labtech', '2025-05-23 12:58:23', NULL),
(7, 'Pharmacien Marc', 'pharmacie@hopital.com', 'pbkdf2:sha256:260000$jsk02nCbgswb2F77$9c9b97cdba416a655b0599ef0a60611bbfa3ebee30b6cb423dccd528968b0da0', 'pharmacist', '2025-05-23 12:58:23', NULL),
(8, 'laura baba', 'laura@gmail.com', 'pbkdf2:sha256:260000$JNCyr9U3ZcgX8Nxo$7195fafbb3132f849ab8baf9b4d911290677f9440a07dfa669e23e720f6f0880', 'secretary', '2025-05-23 13:00:29', '2025-06-26 21:11:23'),
(9, 'Ange Bakam', 'ange@gmail.com', 'pbkdf2:sha256:260000$Dx7cgoyToFo79qKM$ccab4509c6cf7e781ae27e79caa398cdf4957181f3aeddad74e96d45d602d0bf', 'cashier', '2025-05-23 13:01:05', '2025-06-26 21:21:39'),
(10, 'cela', 'cela@gmail.com', 'pbkdf2:sha256:260000$nq3hyKAQI53a3EQK$8dec852c6a18f1a88dc0deaedb8034e6afeb9c084a5a64466df8f9371ee06c3c', 'nurse', '2025-05-23 13:01:43', '2025-06-26 21:11:30'),
(11, 'nono', 'bcnono@udm.cm', 'pbkdf2:sha256:260000$SGqHYqrRyGgdWOMF$1bbe8c0ed96291f7a06135d16384a457b5bdfc183a6033b8549ada3cade08466', 'doctor', '2025-05-23 13:02:15', '2025-06-26 21:11:16'),
(12, 'daniel', 'daniel@gmail.com', 'pbkdf2:sha256:260000$7LzkNkEBjSYBkwgX$0fe2d2d920a4caf147fd736c49cba2cb7da8b4ba4d9733b3428fc45862669c73', 'pharmacist', '2025-05-23 13:02:48', NULL),
(13, 'lala', 'lala@gmail.com', 'pbkdf2:sha256:260000$JhvRSQSaS1l4o2Gg$97af33b95c1fdfe11d3b51a5ac5072d76d44e1ee3e64603b95cc2adf7637227c', 'labtech', '2025-05-23 13:03:30', NULL),
(33, 'Administrateur Principal', 'admin@afmed.cm', 'pbkdf2:sha256:260000$QYqtCMQR0iMzR7NK$c4af5c93dc1c4d55e01870c2bca8a30c4b40c394273a72279e474538c3c1c057', 'admin', '2025-06-26 17:53:03', '2025-06-26 21:41:43');

-- Insertion des patients
INSERT INTO `patients` (`id`, `patient_number`, `name`, `date_of_birth`, `gender`, `blood_group`, `address`, `phone`, `email`, `emergency_contact_name`, `emergency_contact_phone`, `created_at`) VALUES
(1, 'P000001', 'Kandem Larry (Test Corrigé)', '1999-05-02', 'male', 'AB+', 'Yaoundé, Cameroun (Test)', '035678965', 'larry.test@email.com', 'Nono Brice', '+237695875232', '2025-05-23 13:04:22'),
(2, 'P000002', 'nono Brice1', '2000-03-02', 'male', 'AB+', 'Douala/Cameroun', '0695870534', 'makou@gmail.com', 'Brice', '674274500', '2025-05-23 13:05:08'),
(3, 'P000003', 'Makou  Tapita', '1995-03-02', 'female', 'AB+', 'Douala/Cameroun', '674274500', 'makou@gmail.com', 'Brice', '6958725324', '2025-05-23 13:05:37'),
(12, 'P-2025-0012', 'Nono Brice', '1999-04-05', 'male', 'B+', 'Bangangte/Cameroun', '0695870534', 'nonobrice441@gmail.com', 'Nono Moise', '674274500', '2025-06-19 14:25:17'),
(29, 'P000029', 'Tsuwo grâce', '2000-05-02', 'female', 'AB+', 'yaounde/Cameroun', '+237695870534', 'grace@gmail.com', 'Tsuwo', '695875232', '2025-06-25 15:50:49');

-- Insertion des services
INSERT INTO `services` (`id`, `name`, `description`, `price`, `created_at`) VALUES
(1, 'Consultation Générale', 'Consultation médicale générale avec un médecin', '5000.00', '2025-05-23 12:58:23'),
(2, 'Consultation Spécialiste', 'Consultation avec un médecin spécialiste', '15000.00', '2025-05-23 12:58:23'),
(3, 'Urgences', 'Prise en charge aux urgences', '10000.00', '2025-05-23 12:58:23'),
(4, 'Radiographie', 'Examen radiologique standard', '20000.00', '2025-05-23 12:58:23'),
(5, 'Échographie', 'Examen échographique', '25000.00', '2025-05-23 12:58:23'),
(6, 'Analyse de sang complète', 'Bilan sanguin complet avec NFS, glycémie, etc.', '15000.00', '2025-05-23 12:58:23'),
(17, 'Hospitalisation Journalière', 'Hospitalisation de jour', '30000.00', '2025-05-23 12:58:23');

-- Insertion des visites
INSERT INTO `visits` (`id`, `patient_id`, `service_id`, `status`, `created_at`, `completed_at`) VALUES
(1, 1, 1, 'completed', '2025-05-23 13:04:22', '2025-05-29 16:33:05'),
(2, 2, 4, 'completed', '2025-05-23 13:05:08', '2025-05-29 10:54:26'),
(3, 3, 17, 'completed', '2025-05-23 13:05:37', '2025-05-29 16:33:18'),
(39, 29, 1, 'consulted', '2025-06-26 06:42:12', NULL);

-- Insertion des chambres
INSERT INTO `rooms` (`id`, `name`, `service`, `capacity`, `status`, `price_per_day`, `category`, `created_at`) VALUES
(1, 'Cardio-101', 'Cardiologie', 2, 'active', '25000.00', 'standard', '2025-05-23 12:58:23'),
(2, 'Cardio-102', 'Cardiologie', 1, 'active', '40000.00', 'vip', '2025-05-23 12:58:23'),
(3, 'Cardio-Suite', 'Cardiologie', 1, 'active', '75000.00', 'suite', '2025-05-23 12:58:23'),
(8, 'Ped-201', 'Pédiatrie', 2, 'active', '30000.00', 'standard', '2025-05-23 12:58:23'),
(9, 'Mat-401', 'Maternité', 4, 'active', '20000.00', 'standard', '2025-05-23 12:58:23'),
(10, 'Mat-402', 'Maternité', 1, 'active', '45000.00', 'vip', '2025-05-23 12:58:23');

-- Insertion des lits
INSERT INTO `beds` (`id`, `room_id`, `bed_number`, `status`, `additional_price_per_day`, `features`, `created_at`) VALUES
(1, 1, 'A', 'occupied', '0.00', 'Lit médical standard', '2025-05-23 12:58:23'),
(2, 1, 'B', 'occupied', '0.00', 'Lit médical standard', '2025-05-23 12:58:23'),
(3, 2, 'A', 'free', '5000.00', 'Lit électrique confort, TV privée', '2025-05-23 12:58:23'),
(17, 8, 'A', 'free', '2000.00', 'Lit pédiatrie standard', '2025-05-23 12:58:23'),
(20, 9, 'C', 'occupied', '0.00', 'Lit maternité standard', '2025-05-23 12:58:23'),
(22, 10, 'A', 'occupied', '7000.00', 'Lit maternité premium, berceau luxe', '2025-05-23 12:58:23');

-- Insertion des hospitalisations
INSERT INTO `hospitalisations` (`id`, `visit_id`, `service`, `room_id`, `bed_id`, `doctor_id`, `notes`, `admission_date`, `discharge_date`, `status`, `created_at`, `updated_at`, `payment_status`) VALUES
(1, 1, 'Pédiatrie', 2, 3, 11, 'Avant le repas : 1,35 g/L', '2025-05-25 00:00:00', '2025-05-30 08:44:04', 'active', '2025-05-25 19:35:58', '2025-05-30 08:44:04', 'paid'),
(2, 2, 'Pédiatrie', 8, 17, 11, 'Valeur trouvée : 1,25 g/L', '2025-05-25 00:00:00', '2025-06-18 13:10:37', 'discharged', '2025-05-25 19:40:41', '2025-06-18 13:10:37', 'paid'),
(17, 21, 'Réanimation', 9, 20, 11, '', '2025-06-25 21:52:34', NULL, 'active', '2025-06-25 21:52:34', '2025-06-25 21:52:34', 'pending');

-- Insertion des médicaments
INSERT INTO `medications` (`id`, `name`, `generic_name`, `brand_name`, `dosage`, `form`, `category`, `description`, `contraindications`, `side_effects`, `price`, `requires_prescription`, `active`, `created_at`, `updated_at`) VALUES
(1, 'Paracétamol', 'Paracétamol', 'Doliprane', '500mg', 'Comprimé', 'Antalgique', 'Antalgique et antipyrétique', 'Allergie au paracétamol', 'Rares: éruptions cutanées', '2.50', 1, 1, '2025-06-20 16:30:25', '2025-06-20 16:30:25'),
(2, 'Amoxicilline', 'Amoxicilline', 'Clamoxyl', '1g', 'Comprimé', 'Antibiotique', 'Antibiotique à large spectre', 'Allergie aux pénicillines', 'Troubles digestifs, allergies', '8.90', 1, 1, '2025-06-20 16:30:25', '2025-06-20 16:30:25');

-- Insertion des types de tests de laboratoire
INSERT INTO `lab_test_types` (`id`, `name`, `description`, `price`, `department`, `created_at`) VALUES
(1, 'Numération Formule Sanguine', 'Analyse complète du sang', '15000.00', 'laboratory', '2025-05-23 12:58:23'),
(2, 'Glycémie', 'Mesure du taux de sucre dans le sang', '5000.00', 'laboratory', '2025-05-23 12:58:23'),
(3, 'Créatinine', 'Évaluation de la fonction rénale', '7000.00', 'laboratory', '2025-05-23 12:58:23'),
(6, 'Temps de Saignement', 'Test de coagulation', '6000.00', 'laboratory', '2025-05-23 12:58:23');

-- Insertion des tests de laboratoire
INSERT INTO `lab_tests` (`id`, `visit_id`, `hospitalisation_id`, `test_type_id`, `doctor_id`, `technician_id`, `findings`, `observations`, `conclusion`, `status`, `price`, `is_paid`, `created_at`, `validated_at`, `payment_date`, `invoice_number`, `payer_name`, `cashier_id`) VALUES
(1, 2, NULL, 1, 11, 13, 'Les résultats de la NFS montrent une légère anémie', 'Anémie hypochrome microcytaire', 'Carence en fer probable', 'completed', '15000.00', 1, '2025-05-23 13:56:31', '2025-05-23 14:47:49', '2025-06-19 22:17:27', 'LAB-2025-000001', 'Patient', NULL),
(33, 39, NULL, 1, 11, NULL, NULL, NULL, NULL, 'pending', '15000.00', 0, '2025-06-26 06:42:12', NULL, NULL, NULL, NULL, NULL),
(34, 39, NULL, 6, 11, NULL, NULL, NULL, NULL, 'pending', '6000.00', 0, '2025-06-26 06:42:12', NULL, NULL, NULL, NULL, NULL);

-- Insertion des paiements
INSERT INTO `payments` (`id`, `visit_id`, `amount`, `cashier_id`, `payer_name`, `status`, `created_at`, `completed_at`, `invoice_number`) VALUES
(1, 2, '20000.00', 9, 'brice', 'completed', '2025-05-23 13:06:23', '2025-05-23 13:06:23', 'FAC-2025-000001'),
(2, 3, '30000.00', 9, 'brice', 'completed', '2025-05-23 15:31:40', '2025-05-23 15:31:40', 'FAC-2025-000002'),
(3, 1, '5000.00', 9, 'aa', 'completed', '2025-05-23 16:55:35', '2025-05-23 16:55:35', 'FAC-2025-000003');

-- Insertion des consultations
INSERT INTO `consultations` (`id`, `visit_id`, `doctor_id`, `diagnosis`, `notes`, `created_at`) VALUES
(1, 2, 11, 'Indication : Recommandé en cas de planification d\'une chirurgie implantaire', 'Visualisation 3D précise des structures maxillo-faciales', '2025-05-23 13:07:26'),
(27, 39, 11, 'Biopsie buccale ciblée (si nécessaire selon l\'examen clinique)', 'Analyse histopathologique et élimination d\'un processus tumoral', '2025-06-26 06:42:12');

-- Insertion des prescriptions
INSERT INTO `prescriptions` (`id`, `visit_id`, `doctor_id`, `pharmacist_id`, `prescription_text`, `notes`, `status`, `created_at`, `dispensed_at`, `updated_at`) VALUES
(1, 2, 11, 12, 'Amoxicilline 1 g – 1 comprimé matin et soir pendant 7 jours', 'Antibiotique pour infection', 'dispensed', '2025-05-23 13:08:21', '2025-05-23 13:09:47', '2025-05-23 13:09:47'),
(10, 39, 11, NULL, 'Biopsie buccale ciblée (si nécessaire selon l\'examen clinique)', '', 'pending', '2025-06-26 06:42:12', NULL, '2025-06-26 06:42:12');

-- Insertion des signes vitaux
INSERT INTO `vital_signs` (`id`, `visit_id`, `nurse_id`, `temperature`, `blood_pressure`, `heart_rate`, `respiratory_rate`, `weight`, `height`, `created_at`) VALUES
(1, 2, 10, '37.2', '120/80', 72, 18, '70.00', 170, '2025-05-23 13:07:09'),
(15, 16, 10, '37.0', '120/80', 80, 20, '120.00', 190, '2025-06-26 17:05:39');

-- Insertion des diagnostics préliminaires
INSERT INTO `preliminary_diagnoses` (`id`, `visit_id`, `nurse_id`, `doctor_id`, `symptoms`, `preliminary_diagnosis`, `notes`, `created_at`) VALUES
(1, 2, 10, 11, 'Indication : Recommandé en cas de planification d\'une chirurgie implantaire', 'Visualisation 3D précise des structures maxillo-faciales', 'Examen complémentaire nécessaire', '2025-05-23 13:07:10'),
(15, 16, 10, 11, 'Test des services d\'hospitalisation', 'Vérification du système', '', '2025-06-26 17:05:40');

-- =====================================================
-- FINALISATION
-- =====================================================

SET FOREIGN_KEY_CHECKS=1;
COMMIT;

-- Message de confirmation
SELECT 'Base de données AF-MED Hospital importée avec succès!' as Status;