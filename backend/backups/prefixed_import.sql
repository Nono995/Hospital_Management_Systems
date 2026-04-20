-- Prefixed import for hospital_db
SET FOREIGN_KEY_CHECKS=0;
DROP DATABASE IF EXISTS `hospital_db`;
CREATE DATABASE IF NOT EXISTS `hospital_db` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `hospital_db`;

-- Begin original dump content

-- End original dump content
SET FOREIGN_KEY_CHECKS=1;
SET FOREIGN_KEY_CHECKS=0;\nSET sql_mode='NO_ENGINE_SUBSTITUTION';\nUSE hospital_db;
-- Sauvegarde AF-MED Hospital Database
-- Généré le: 2025-06-26 21:41:55
-- Base de données: hospital_db


-- Table: activity_logs
DROP TABLE IF EXISTS `activity_logs`;
CREATE TABLE `activity_logs` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) unsigned NOT NULL,
  `action` varchar(100) NOT NULL,
  `entity_type` varchar(50) DEFAULT NULL,
  `entity_id` bigint(20) unsigned DEFAULT NULL,
  `description` text DEFAULT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` text DEFAULT NULL,
  `metadata` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`metadata`)),
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_activity_user` (`user_id`),
  KEY `idx_activity_action` (`action`),
  KEY `idx_activity_entity` (`entity_type`,`entity_id`),
  KEY `idx_activity_created` (`created_at`),
  CONSTRAINT `activity_logs_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

INSERT INTO `activity_logs` (`id`, `user_id`, `action`, `entity_type`, `entity_id`, `description`, `ip_address`, `user_agent`, `metadata`, `created_at`) VALUES
(1, 2, 'consultation_created', 'consultation', 1, 'Consultation créée pour Marie Dupont', NULL, NULL, NULL, '2025-06-19 20:11:57'),
(2, 2, 'prescription_created', 'prescription', 1, 'Prescription créée pour Marie Dupont', NULL, NULL, NULL, '2025-06-19 20:11:57'),
(3, 2, 'patient_viewed', 'patient', 4, 'Dossier patient Sophie Kalala consulté', NULL, NULL, NULL, '2025-06-19 20:11:57'),
(4, 2, 'patient_viewed', 'patient', 5, 'Dossier patient Pierre Mukendi consulté', NULL, NULL, NULL, '2025-06-19 20:11:57'),
(5, 5, 'patient_registered', 'patient', 1, 'Nouveau patient enregistré', NULL, NULL, NULL, '2025-06-19 20:11:57'),
(6, 6, 'payment_processed', 'payment', 1, 'Paiement traité pour consultation', NULL, NULL, NULL, '2025-06-19 20:11:57');


-- Table: appointment_notifications
DROP TABLE IF EXISTS `appointment_notifications`;
CREATE TABLE `appointment_notifications` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `appointment_id` int(11) NOT NULL,
  `recipient_id` int(11) NOT NULL,
  `type` enum('appointment_created','appointment_modified','appointment_cancelled','appointment_reminder','preparation_needed','patient_arrived') NOT NULL,
  `title` varchar(255) NOT NULL,
  `message` text NOT NULL,
  `is_read` tinyint(1) DEFAULT 0,
  `read_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_appointment_notif` (`appointment_id`),
  KEY `idx_recipient` (`recipient_id`),
  KEY `idx_recipient_unread` (`recipient_id`,`is_read`)
) ENGINE=InnoDB AUTO_INCREMENT=33 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

INSERT INTO `appointment_notifications` (`id`, `appointment_id`, `recipient_id`, `type`, `title`, `message`, `is_read`, `read_at`, `created_at`) VALUES
(9, 14, 10, 'preparation_needed', 'Patient à préparer - NORMAL', 'Préparer Grace Tshala pour RDV avec Dr. Jean Michel le 2025-06-21 à 8:30:00', 0, NULL, '2025-06-21 00:01:33'),
(10, 15, 10, 'preparation_needed', 'Patient à préparer - NORMAL', 'Préparer Marie Ngozi pour RDV avec Dr. Jean Michel le 2025-06-21 à 9:00:00', 0, NULL, '2025-06-21 00:01:33'),
(11, 16, 10, 'preparation_needed', 'Patient à préparer - HIGH', 'Préparer Jean Mukendi pour RDV avec Dr. Martin Dubois le 2025-06-21 à 9:30:00', 0, NULL, '2025-06-21 00:01:33'),
(12, 17, 10, 'preparation_needed', 'Patient à préparer - URGENT', 'Préparer Pierre Mbuyi pour RDV avec Dr. Jean Michel le 2025-06-21 à 14:00:00', 0, NULL, '2025-06-21 00:01:33'),
(13, 18, 10, 'preparation_needed', 'Patient à préparer - NORMAL', 'Préparer Jean Mukendi pour RDV avec Dr. Jean Michel le 2025-06-22 à 8:30:00', 0, NULL, '2025-06-21 00:01:33'),
(14, 19, 10, 'preparation_needed', 'Patient à préparer - NORMAL', 'Préparer Sophie Kalala pour RDV avec Dr. Martin Dubois le 2025-06-22 à 10:00:00', 0, NULL, '2025-06-21 00:01:33'),
(15, 20, 10, 'preparation_needed', 'Patient à préparer - NORMAL', 'Préparer Grace Tshala pour RDV avec Dr. Jean Michel le 2025-06-22 à 15:00:00', 0, NULL, '2025-06-21 00:01:33'),
(16, 21, 10, 'preparation_needed', 'Patient à préparer - HIGH', 'Préparer Marie Ngozi pour RDV avec Dr. Martin Dubois le 2025-06-22 à 11:00:00', 0, NULL, '2025-06-21 00:01:33'),
(17, 14, 3, 'preparation_needed', 'Patient à préparer - NORMAL', 'Préparer Grace Tshala pour RDV avec Dr. Jean Michel le 2025-06-21 à 8:30:00', 0, NULL, '2025-06-21 00:01:33'),
(18, 15, 3, 'preparation_needed', 'Patient à préparer - NORMAL', 'Préparer Marie Ngozi pour RDV avec Dr. Jean Michel le 2025-06-21 à 9:00:00', 0, NULL, '2025-06-21 00:01:33'),
(19, 16, 3, 'preparation_needed', 'Patient à préparer - HIGH', 'Préparer Jean Mukendi pour RDV avec Dr. Martin Dubois le 2025-06-21 à 9:30:00', 0, NULL, '2025-06-21 00:01:33'),
(20, 17, 3, 'preparation_needed', 'Patient à préparer - URGENT', 'Préparer Pierre Mbuyi pour RDV avec Dr. Jean Michel le 2025-06-21 à 14:00:00', 0, NULL, '2025-06-21 00:01:33'),
(21, 18, 3, 'preparation_needed', 'Patient à préparer - NORMAL', 'Préparer Jean Mukendi pour RDV avec Dr. Jean Michel le 2025-06-22 à 8:30:00', 0, NULL, '2025-06-21 00:01:33'),
(22, 19, 3, 'preparation_needed', 'Patient à préparer - NORMAL', 'Préparer Sophie Kalala pour RDV avec Dr. Martin Dubois le 2025-06-22 à 10:00:00', 0, NULL, '2025-06-21 00:01:33'),
(23, 20, 3, 'preparation_needed', 'Patient à préparer - NORMAL', 'Préparer Grace Tshala pour RDV avec Dr. Jean Michel le 2025-06-22 à 15:00:00', 0, NULL, '2025-06-21 00:01:33'),
(24, 21, 3, 'preparation_needed', 'Patient à préparer - HIGH', 'Préparer Marie Ngozi pour RDV avec Dr. Martin Dubois le 2025-06-22 à 11:00:00', 0, NULL, '2025-06-21 00:01:33'),
(25, 14, 20, 'preparation_needed', 'Patient à préparer - NORMAL', 'Préparer Grace Tshala pour RDV avec Dr. Jean Michel le 2025-06-21 à 8:30:00', 0, NULL, '2025-06-21 00:01:33'),
(26, 15, 20, 'preparation_needed', 'Patient à préparer - NORMAL', 'Préparer Marie Ngozi pour RDV avec Dr. Jean Michel le 2025-06-21 à 9:00:00', 0, NULL, '2025-06-21 00:01:33'),
(27, 16, 20, 'preparation_needed', 'Patient à préparer - HIGH', 'Préparer Jean Mukendi pour RDV avec Dr. Martin Dubois le 2025-06-21 à 9:30:00', 0, NULL, '2025-06-21 00:01:33'),
(28, 17, 20, 'preparation_needed', 'Patient à préparer - URGENT', 'Préparer Pierre Mbuyi pour RDV avec Dr. Jean Michel le 2025-06-21 à 14:00:00', 0, NULL, '2025-06-21 00:01:33'),
(29, 18, 20, 'preparation_needed', 'Patient à préparer - NORMAL', 'Préparer Jean Mukendi pour RDV avec Dr. Jean Michel le 2025-06-22 à 8:30:00', 0, NULL, '2025-06-21 00:01:33'),
(30, 19, 20, 'preparation_needed', 'Patient à préparer - NORMAL', 'Préparer Sophie Kalala pour RDV avec Dr. Martin Dubois le 2025-06-22 à 10:00:00', 0, NULL, '2025-06-21 00:01:33'),
(31, 20, 20, 'preparation_needed', 'Patient à préparer - NORMAL', 'Préparer Grace Tshala pour RDV avec Dr. Jean Michel le 2025-06-22 à 15:00:00', 0, NULL, '2025-06-21 00:01:33'),
(32, 21, 20, 'preparation_needed', 'Patient à préparer - HIGH', 'Préparer Marie Ngozi pour RDV avec Dr. Martin Dubois le 2025-06-22 à 11:00:00', 0, NULL, '2025-06-21 00:01:33');


-- Table: appointments
DROP TABLE IF EXISTS `appointments`;
CREATE TABLE `appointments` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `patient_id` int(11) DEFAULT NULL,
  `doctor_id` int(11) DEFAULT NULL,
  `appointment_date` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `status` varchar(20) DEFAULT NULL CHECK (`status` in ('scheduled','completed','cancelled')),
  `notes` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;


-- Table: beds
DROP TABLE IF EXISTS `beds`;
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

INSERT INTO `beds` (`id`, `room_id`, `bed_number`, `status`, `additional_price_per_day`, `features`, `created_at`) VALUES
(1, 1, 'A', 'occupied', '0.00', 'Lit médical standard', '2025-05-23 12:58:23'),
(2, 1, 'B', 'occupied', '0.00', 'Lit médical standard', '2025-05-23 12:58:23'),
(3, 2, 'A', 'occupied', '5000.00', 'Lit électrique confort, TV privée', '2025-05-23 12:58:23'),
(4, 3, 'A', 'free', '10000.00', 'Lit premium électrique, TV, Minibar, Vue jardin', '2025-05-23 12:58:23'),
(5, 4, 'A', 'free', '0.00', 'Lit enfant standard', '2025-05-23 12:58:23'),
(6, 4, 'B', 'free', '0.00', 'Lit enfant standard', '2025-05-23 12:58:23'),
(7, 4, 'C', 'free', '0.00', 'Lit enfant standard', '2025-05-23 12:58:23'),
(8, 4, 'D', 'free', '0.00', 'Lit enfant standard', '2025-05-23 12:58:23'),
(9, 5, 'A', 'free', '3000.00', 'Lit enfant électrique, TV', '2025-05-23 12:58:23'),
(10, 5, 'B', 'free', '3000.00', 'Lit enfant électrique, TV', '2025-05-23 12:58:23'),
(11, 6, 'A', 'free', '0.00', 'Lit médical post-opératoire', '2025-05-23 12:58:23'),
(12, 6, 'B', 'free', '0.00', 'Lit médical post-opératoire', '2025-05-23 12:58:23'),
(13, 6, 'C', 'free', '0.00', 'Lit médical post-opératoire', '2025-05-23 12:58:23'),
(14, 6, 'D', 'free', '0.00', 'Lit médical post-opératoire', '2025-05-23 12:58:23'),
(15, 7, 'A', 'free', '5000.00', 'Lit électrique post-op confort', '2025-05-23 12:58:23'),
(16, 7, 'B', 'free', '5000.00', 'Lit électrique post-op confort', '2025-05-23 12:58:23'),
(17, 8, 'A', 'free', '15000.00', 'Lit premium post-op, équipement complet', '2025-05-23 12:58:23'),
(18, 9, 'A', 'free', '0.00', 'Lit maternité standard', '2025-05-23 12:58:23'),
(19, 9, 'B', 'free', '0.00', 'Lit maternité standard', '2025-05-23 12:58:23'),
(20, 9, 'C', 'occupied', '0.00', 'Lit maternité standard', '2025-05-23 12:58:23'),
(21, 9, 'D', 'free', '0.00', 'Lit maternité standard', '2025-05-23 12:58:23'),
(22, 10, 'A', 'occupied', '7000.00', 'Lit maternité premium, berceau luxe', '2025-05-23 12:58:23'),
(23, 11, 'A', 'free', '0.00', 'Lit médicalisé soins intensifs', '2025-05-23 12:58:23'),
(24, 11, 'B', 'free', '0.00', 'Lit médicalisé soins intensifs', '2025-05-23 12:58:23'),
(25, 11, 'C', 'free', '0.00', 'Lit médicalisé soins intensifs', '2025-05-23 12:58:23'),
(26, 11, 'D', 'free', '0.00', 'Lit médicalisé soins intensifs', '2025-05-23 12:58:23'),
(27, 12, 'A', 'free', '10000.00', 'Lit réa premium, monitoring avancé', '2025-05-23 12:58:23'),
(28, 12, 'B', 'free', '10000.00', 'Lit réa premium, monitoring avancé', '2025-05-23 12:58:23'),
(33, 3, 'B', 'free', '0.00', 'Lit enfant standard', '2025-06-19 20:06:45');


-- Table: billing_settings
DROP TABLE IF EXISTS `billing_settings`;
CREATE TABLE `billing_settings` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `setting_name` varchar(100) NOT NULL,
  `setting_value` text DEFAULT NULL,
  `description` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `setting_name` (`setting_name`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

INSERT INTO `billing_settings` (`id`, `setting_name`, `setting_value`, `description`, `created_at`, `updated_at`) VALUES
(1, 'hospital_name', 'Hôpital Général', 'Nom de l\'hôpital', '2025-06-19 22:17:27', '2025-06-19 22:17:27'),
(2, 'hospital_address', '123 Rue de la Santé, Kinshasa, RDC', 'Adresse de l\'hôpital', '2025-06-19 22:17:27', '2025-06-19 22:17:27'),
(3, 'hospital_phone', '+243 123 456 789', 'Téléphone de l\'hôpital', '2025-06-19 22:17:27', '2025-06-19 22:17:27'),
(4, 'hospital_email', 'contact@hopital.cd', 'Email de l\'hôpital', '2025-06-19 22:17:27', '2025-06-19 22:17:27'),
(5, 'tax_rate', '16', 'Taux de TVA en pourcentage', '2025-06-19 22:17:27', '2025-06-19 22:17:27'),
(6, 'invoice_prefix', 'FAC', 'Préfixe des numéros de facture', '2025-06-19 22:17:27', '2025-06-19 22:17:27'),
(7, 'currency', 'XAF', 'Devise utilisée', '2025-06-19 22:17:27', '2025-06-19 22:17:27'),
(8, 'payment_terms', '30', 'Délai de paiement en jours', '2025-06-19 22:17:27', '2025-06-19 22:17:27');


-- Table: care_notes
DROP TABLE IF EXISTS `care_notes`;
CREATE TABLE `care_notes` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `hospitalisation_id` int(11) NOT NULL,
  `type` enum('medication','observation','treatment','other') NOT NULL,
  `note` mediumtext NOT NULL,
  `created_by` bigint(20) unsigned NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `created_by` (`created_by`),
  KEY `idx_care_notes_hosp` (`hospitalisation_id`),
  CONSTRAINT `care_notes_ibfk_1` FOREIGN KEY (`hospitalisation_id`) REFERENCES `hospitalisations` (`id`),
  CONSTRAINT `care_notes_ibfk_2` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `care_notes` (`id`, `hospitalisation_id`, `type`, `note`, `created_by`, `created_at`) VALUES
(1, 1, 'observation', 'Valeur trouvée : 1,25 g/L (soit 6,9 mmol/L)

Interprétation : Glycémie élevée à jeun → hyperglycémie modérée, compatible avec une intolérance au glucose (prédiabète).', 11, '2025-05-25 20:11:58'),
(2, 1, 'treatment', 'Valeur trouvée : 1,25 g/L (soit 6,9 mmol/L)

Interprétation : Glycémie élevée à jeun → hyperglycémie modérée, compatible avec une intolérance au glucose (prédiabète).', 11, '2025-05-25 20:12:10'),
(3, 1, 'treatment', 'Valeur trouvée : 1,25 g/L (soit 6,9 mmol/L)

Interprétation : Glycémie élevée à jeun → hyperglycémie modérée, compatible avec une intolérance au glucose (prédiabète).', 11, '2025-05-25 20:14:03'),
(4, 1, 'medication', 'Avant le repas : 1,35 g/L

Après le repas (2h postprandial) : 2,10 g/L

Interprétation : Valeurs anormalement élevées → probable diabète de type 2 (à confirmer par bilan biologique complet : HbA1c, glycémie à jeun répétée).', 11, '2025-05-25 20:21:20'),
(5, 2, 'medication', 'Avant le repas : 1,35 g/L

Après le repas (2h postprandial) : 2,10 g/L

Interprétation : Valeurs anormalement élevées → probable diabète de type 2 (à confirmer par bilan biologique complet : HbA1c, glycémie à jeun répétée).', 11, '2025-05-25 20:23:50'),
(6, 2, 'treatment', 'Paracétamol 500 mg – 1 comprimé toutes les 6 heures en cas de douleur, maximum 4 g/jour.

Ibuprofène 400 mg – 1 comprimé 3 fois par jour après les repas, pendant 3 à 5 jours (si pas de contre-indication digestive ou rénale).

Gel fluoré topique (ex. : Elmex Sensitive) – Application locale 2 fois par jour après le brossage.

Rinçage antiseptique : Bain de bouche à base de chl', 11, '2025-05-25 20:24:35'),
(7, 3, 'treatment', 'Paracétamol 500 mg – 1 comprimé toutes les 6 heures en cas de douleur, maximum 4 g/jour.

Ibuprofène 400 mg – 1 comprimé 3 fois par jour après les repas, pendant 3 à 5 jours (si pas de contre-indication digestive ou rénale).

Gel fluoré topique (ex. : Elmex Sensitive) – Application locale 2 fois par jour après le brossage.

Rinçage antiseptique : Bain de bouche à base de chl', 11, '2025-05-25 20:26:16'),
(8, 3, 'observation', 'Paracétamol 500 mg – 1 comprimé toutes les 6 heures en cas de douleur, maximum 4 g/jour.

Ibuprofène 400 mg – 1 comprimé 3 fois par jour après les repas, pendant 3 à 5 jours (si pas de contre-indication digestive ou rénale).

Gel fluoré topique (ex. : Elmex Sensitive) – Application locale 2 fois par jour après le brossage.

Rinçage antiseptique : Bain de bouche à base de chl', 11, '2025-05-25 20:26:23'),
(9, 1, 'medication', '1,25 g/L (soit 6,9 mmol/L) Interprétation : Glycémie élevée à jeun → hyperglycémie modérée, compatible avec une intolérance au glucose (prédiabète).', 11, '2025-05-26 10:52:24'),
(10, 2, 'observation', 'te
Paracétamol 500 mg : 1 à 2 comprimés toutes les 6 heures en cas de douleur, sans dépasser 4 g par jour. Ibuprofène 400 mg : 1 comprimé toutes les 8 heures en cas de douleur persistante (à prendre après un repas et uniquement si pas de contre-indications gastriques ou rénales). Bain de bouche antiseptique (Chlorhexidine 0,12%) : 1 bain de bouche matin et soir pendant 7 jours, après le brossage. Ne pas rincer après usage.', 11, '2025-05-28 13:25:09'),
(11, 3, 'observation', 'Insuffisance cardiaque congestive : essoufflement d’effort progressif, fatigue et œdèmes des membres inférieurs, signes classiques d’insuffisance cardiaque chronique
hug.ch
.
Cardiomyopathie hypertrophique obstructive : dyspnée à l’effort, précordialgies et syncope, évoquant une hypertrophie ventriculaire gauche obstructive
msdmanuals.com
. Un souffle systolique intensifié par la manœuvre de Valsalva peut être présent.', 11, '2025-05-29 16:55:29'),
(12, 6, 'observation', 'Insuffisance cardiaque congestive : essoufflement d’effort progressif, fatigue et œdèmes des membres inférieurs, signes classiques d’insuffisance cardiaque chronique
hug.ch
.
Cardiomyopathie hypertrophique obstructive : dyspnée à l’effort, précordialgies et syncope, évoquant une hypertrophie ventriculaire gauche obstructive
msdmanuals.com
. Un souffle systolique intensifié par la manœuvre de Valsalva peut être présent.', 11, '2025-05-29 16:56:51'),
(13, 6, 'treatment', 'Insuffisance cardiaque congestive : essoufflement d’effort progressif, fatigue et œdèmes des membres inférieurs, signes classiques d’insuffisance cardiaque chronique
hug.ch
.
Cardiomyopathie hypertrophique obstructive : dyspnée à l’effort, précordialgies et syncope, évoquant une hypertrophie ventriculaire gauche obstructive
msdmanuals.com
. Un souffle systolique intensifié par la manœuvre de Valsalva peut être présent.', 11, '2025-05-29 16:56:58'),
(14, 6, 'medication', 'Insuffisance cardiaque congestive : essoufflement d’effort progressif, fatigue et œdèmes des membres inférieurs, signes classiques d’insuffisance cardiaque chronique
hug.ch
.
Cardiomyopathie hypertrophique obstructive : dyspnée à l’effort, précordialgies et syncope, évoquant une hypertrophie ventriculaire gauche obstructive
msdmanuals.com
. Un souffle systolique intensifié par la manœuvre de Valsalva peut être présent.', 11, '2025-05-29 16:57:03'),
(15, 2, 'medication', 'sdsqsfdsfdsfsd', 11, '2025-06-18 12:41:53'),
(16, 11, 'observation', '   1. Connectez-vous en tant que médecin
   2. Allez dans les détails d\'hospitalisation
   3. Vérifiez qu\'aucun service ne s\'ajoute automatiquement
   4. Testez l\'ajout manuel de services', 11, '2025-06-26 17:08:37');


-- Table: consultations
DROP TABLE IF EXISTS `consultations`;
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

INSERT INTO `consultations` (`id`, `visit_id`, `doctor_id`, `diagnosis`, `notes`, `created_at`) VALUES
(1, 2, 11, 'Indication : Recommandé en cas de planification d’une chirurgie implantaire, ou en cas de suspicion de lésions osseuses profondes (kyste, tumeur, résorption osseuse). Permet une visualisation 3D précise des structures maxillo-faciales.', 'Indication : Recommandé en cas de planification d’une chirurgie implantaire, ou en cas de suspicion de lésions osseuses profondes (kyste, tumeur, résorption osseuse). Permet une visualisation 3D précise des structures maxillo-faciales.', '2025-05-23 13:07:26'),
(2, 3, 11, 'Les résultats de la Numération Formule Sanguine (NFS) montrent une légère anémie hypochrome microcytaire, suggérant une carence en fer. Il serait pertinent de compléter ce bilan par un dosage de la ferritine sérique pour confirmer l\'origine martiale.', 'Les résultats de la Numération Formule Sanguine (NFS) montrent une légère anémie hypochrome microcytaire, suggérant une carence en fer. Il serait pertinent de compléter ce bilan par un dosage de la ferritine sérique pour confirmer l\'origine martiale.', '2025-05-23 15:32:45'),
(3, 1, 11, 'Ces examens permettront de confirmer l’origine pulpaire ou carieuse de la douleur et d’orienter vers un traitement conservateur (type obturation) ou endodontique (dévitalisation). Une évaluation rapide est essentielle pour éviter une aggravation de la lésion ou une infection.', 'Ces examens permettront de confirmer l’origine pulpaire ou carieuse de la douleur et d’orienter vers un traitement conservateur (type obturation) ou endodontique (dévitalisation). Une évaluation rapide est essentielle pour éviter une aggravation de la lésion ou une infection.', '2025-05-23 16:56:24'),
(4, 4, 11, 'Paracétamol 500 mg – 1 comprimé toutes les 6 heures en cas de douleur, maximum 4 g/jour.

Ibuprofène 400 mg – 1 comprimé 3 fois par jour après les repas, pendant 3 à 5 jours (si pas de contre-indication digestive ou rénale).

Gel fluoré topique (ex. : Elmex Sensitive) – Application locale 2 fois par jour après le brossage.

Rinçage antiseptique : Bain de bouche à base de chl', 'Paracétamol 500 mg – 1 comprimé toutes les 6 heures en cas de douleur, maximum 4 g/jour.

Ibuprofène 400 mg – 1 comprimé 3 fois par jour après les repas, pendant 3 à 5 jours (si pas de contre-indication digestive ou rénale).

Gel fluoré topique (ex. : Elmex Sensitive) – Application locale 2 fois par jour après le brossage.

Rinçage antiseptique : Bain de bouche à base de chl', '2025-05-25 22:14:16'),
(5, 6, 11, 'Indication : En présence d’une lésion buccale suspecte (plaie persistante, kératose, zone indurée, pigmentation anormale), pour analyse histopathologique et élimination d’un processus tumoral ou précancéreux.', 'Indication : En présence d’une lésion buccale suspecte (plaie persistante, kératose, zone indurée, pigmentation anormale), pour analyse histopathologique et élimination d’un processus tumoral ou précancéreux.', '2025-05-26 17:19:02'),
(6, 7, 11, 'Radiographie panoramique dentaire (Orthopantomogramme)

Objectif : Évaluer l’état général de la dentition, des racines, des structures osseuses maxillaires et mandibulaires, et détecter d’éventuelles infections ou anomalies non visibles cliniquement.

Scanner Cone Beam (CBCT 3D)

Indication : Recommandé en cas de planification d’une chirurgie implantaire, ou en cas de suspicion de lésions osseuses profondes (kyste, tumeur, résorption osseuse). Permet une visualisation 3D précise des structures maxillo-faciales.

Biopsie buccale ciblée (si nécessaire selon l’examen clinique)

Indication : En présence d’une lésion buccale suspecte (plaie persistante, kératose, zone indurée, pigmentation anormale), pour analyse histopathologique et élimination d’un processus tumoral ou précancéreux.

', 'Radiographie panoramique dentaire (Orthopantomogramme)

Objectif : Évaluer l’état général de la dentition, des racines, des structures osseuses maxillaires et mandibulaires, et détecter d’éventuelles infections ou anomalies non visibles cliniquement.

Scanner Cone Beam (CBCT 3D)

Indication : Recommandé en cas de planification d’une chirurgie implantaire, ou en cas de suspicion de lésions osseuses profondes (kyste, tumeur, résorption osseuse). Permet une visualisation 3D précise des structures maxillo-faciales.

Biopsie buccale ciblée (si nécessaire selon l’examen clinique)

Indication : En présence d’une lésion buccale suspecte (plaie persistante, kératose, zone indurée, pigmentation anormale), pour analyse histopathologique et élimination d’un processus tumoral ou précancéreux.

', '2025-05-28 11:20:25'),
(7, 7, 11, 'Radiographie panoramique dentaire (Orthopantomogramme)

Objectif : Évaluer l’état général de la dentition, des racines, des structures osseuses maxillaires et mandibulaires, et détecter d’éventuelles infections ou anomalies non visibles cliniquement.

Scanner Cone Beam (CBCT 3D)

Indication : Recommandé en cas de planification d’une chirurgie implantaire, ou en cas de suspicion de lésions osseuses profondes (kyste, tumeur, résorption osseuse). Permet une visualisation 3D précise des structures maxillo-faciales.

Biopsie buccale ciblée (si nécessaire selon l’examen clinique)

Indication : En présence d’une lésion buccale suspecte (plaie persistante, kératose, zone indurée, pigmentation anormale), pour analyse histopathologique et élimination d’un processus tumoral ou précancéreux.

', ', '2025-05-28 11:45:57'),
(9, 8, 11, 'Objectif : Évaluer l’état général de la dentition, des racines, des structures osseuses maxillaires et mandibulaires, et détecter d’éventuelles infections ou anomalies non visibles cliniquement.', 'Objectif : Évaluer l’état général de la dentition, des racines, des structures osseuses maxillaires et mandibulaires, et détecter d’éventuelles infections ou anomalies non visibles cliniquement.', '2025-05-28 12:23:59'),
(10, 8, 11, 'Objectif : Évaluer l’état général de la dentition, des racines, des structures osseuses maxillaires et mandibulaires, et détecter d’éventuelles infections ou anomalies non visibles cliniquement.', ', '2025-05-28 12:25:04'),
(13, 8, 11, 'Objectif : Évaluer l’état général de la dentition, des racines, des structures osseuses maxillaires et mandibulaires, et détecter d’éventuelles infections ou anomalies non visibles cliniquement.', ', '2025-05-28 12:39:46'),
(14, 7, 11, 'Radiographie panoramique dentaire (Orthopantomogramme)

Objectif : Évaluer l’état général de la dentition, des racines, des structures osseuses maxillaires et mandibulaires, et détecter d’éventuelles infections ou anomalies non visibles cliniquement.

Scanner Cone Beam (CBCT 3D)

Indication : Recommandé en cas de planification d’une chirurgie implantaire, ou en cas de suspicion de lésions osseuses profondes (kyste, tumeur, résorption osseuse). Permet une visualisation 3D précise des structures maxillo-faciales.

Biopsie buccale ciblée (si nécessaire selon l’examen clinique)

Indication : En présence d’une lésion buccale suspecte (plaie persistante, kératose, zone indurée, pigmentation anormale), pour analyse histopathologique et élimination d’un processus tumoral ou précancéreux.

', ', '2025-05-28 12:51:21'),
(15, 6, 11, 'Indication : En présence d’une lésion buccale suspecte (plaie persistante, kératose, zone indurée, pigmentation anormale), pour analyse histopathologique et élimination d’un processus tumoral ou précancéreux.', ', '2025-05-28 13:08:29'),
(16, 9, 11, 'Biopsie buccale ciblée (si nécessaire selon l’examen clinique)

Indication : En présence d’une lésion buccale suspecte (plaie persistante, kératose, zone indurée, pigmentation anormale), pour analyse histopathologique et élimination d’un processus tumoral ou précancéreux.', 'Biopsie buccale ciblée (si nécessaire selon l’examen clinique)

Indication : En présence d’une lésion buccale suspecte (plaie persistante, kératose, zone indurée, pigmentation anormale), pour analyse histopathologique et élimination d’un processus tumoral ou précancéreux.', '2025-05-28 13:14:34'),
(17, 9, 11, 'Biopsie buccale ciblée (si nécessaire selon l’examen clinique)

Indication : En présence d’une lésion buccale suspecte (plaie persistante, kératose, zone indurée, pigmentation anormale), pour analyse histopathologique et élimination d’un processus tumoral ou précancéreux.', ', '2025-05-28 13:15:48'),
(18, 9, 11, 'Biopsie buccale ciblée (si nécessaire selon l’examen clinique)

Indication : En présence d’une lésion buccale suspecte (plaie persistante, kératose, zone indurée, pigmentation anormale), pour analyse histopathologique et élimination d’un processus tumoral ou précancéreux.', ', '2025-05-28 13:19:17'),
(19, 9, 11, 'Biopsie buccale ciblée (si nécessaire selon l’examen clinique)

Indication : En présence d’une lésion buccale suspecte (plaie persistante, kératose, zone indurée, pigmentation anormale), pour analyse histopathologique et élimination d’un processus tumoral ou précancéreux.', ', '2025-05-28 14:59:05'),
(20, 9, 11, 'Biopsie buccale ciblée (si nécessaire selon l’examen clinique)

Indication : En présence d’une lésion buccale suspecte (plaie persistante, kératose, zone indurée, pigmentation anormale), pour analyse histopathologique et élimination d’un processus tumoral ou précancéreux.', ', '2025-05-28 15:39:25'),
(21, 9, 11, 'Biopsie buccale ciblée (si nécessaire selon l’examen clinique)

Indication : En présence d’une lésion buccale suspecte (plaie persistante, kératose, zone indurée, pigmentation anormale), pour analyse histopathologique et élimination d’un processus tumoral ou précancéreux.', ', '2025-05-28 16:42:32'),
(22, 9, 11, 'Biopsie buccale ciblée (si nécessaire selon l’examen clinique)

Indication : En présence d’une lésion buccale suspecte (plaie persistante, kératose, zone indurée, pigmentation anormale), pour analyse histopathologique et élimination d’un processus tumoral ou précancéreux.', ', '2025-05-29 17:00:42'),
(23, 11, 11, 'Fièvre élevée (souvent cyclique)

Frissons

Transpiration abondante

Douleurs musculaires

Maux de tête

Nausées, vomissements', 'Fièvre élevée (souvent cyclique)

Frissons

Transpiration abondante

Douleurs musculaires

Maux de tête

Nausées, vomissements', '2025-06-21 09:03:54'),
(24, 10, 11, 'Fièvre élevée (souvent cyclique)

Frissons

Transpiration abondante

Douleurs musculaires

Maux de tête

Nausées, vomissements', ', '2025-06-21 13:21:56'),
(25, 10, 11, 'Fièvre élevée (souvent cyclique)

Frissons

Transpiration abondante

Douleurs musculaires

Maux de tête

Nausées, vomissements', ', '2025-06-21 13:23:15'),
(26, 27, 11, 'Patient non vacciné contre le COVID-19

Aucun antécédent de maladie chronique

Prise d’antalgiques sans amélioration

En attente de résultats du test PCR', 'Patient non vacciné contre le COVID-19

Aucun antécédent de maladie chronique

Prise d’antalgiques sans amélioration

En attente de résultats du test PCR', '2025-06-23 12:56:40'),
(27, 39, 11, 'Biopsie buccale ciblée (si nécessaire selon l’examen clinique) Indication : En présence d’une lésion buccale suspecte (plaie persistante, kératose, zone indurée, pigmentation anormale), pour analyse histopathologique et élimination d’un processus tumoral ou précancéreux.', 'Biopsie buccale ciblée (si nécessaire selon l’examen clinique) Indication : En présence d’une lésion buccale suspecte (plaie persistante, kératose, zone indurée, pigmentation anormale), pour analyse histopathologique et élimination d’un processus tumoral ou précancéreux.', '2025-06-26 06:42:12');


-- Table: dispensing_log
DROP TABLE IF EXISTS `dispensing_log`;
CREATE TABLE `dispensing_log` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `prescription_id` bigint(20) unsigned NOT NULL,
  `prescription_item_id` int(11) DEFAULT NULL,
  `pharmacist_id` int(11) NOT NULL,
  `patient_id` int(11) NOT NULL,
  `medication_id` int(11) DEFAULT NULL,
  `quantity_dispensed` int(11) NOT NULL,
  `batch_number` varchar(100) DEFAULT NULL,
  `dispensed_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `notes` text DEFAULT NULL,
  `price` decimal(10,2) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_prescription` (`prescription_id`),
  KEY `idx_pharmacist` (`pharmacist_id`),
  KEY `idx_patient` (`patient_id`),
  KEY `idx_medication` (`medication_id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;


-- Table: doctor_availability
DROP TABLE IF EXISTS `doctor_availability`;
CREATE TABLE `doctor_availability` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `doctor_id` bigint(20) unsigned NOT NULL,
  `date` date NOT NULL,
  `start_time` time NOT NULL,
  `end_time` time NOT NULL,
  `duration` int(11) DEFAULT 30 COMMENT 'Durée en minutes par consultation',
  `break_start` time DEFAULT NULL COMMENT 'Début de la pause déjeuner',
  `break_end` time DEFAULT NULL COMMENT 'Fin de la pause déjeuner',
  `max_patients` int(11) DEFAULT 8 COMMENT 'Nombre maximum de patients',
  `is_available` tinyint(1) DEFAULT 1,
  `notes` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_doctor_date` (`doctor_id`,`date`),
  KEY `idx_doctor` (`doctor_id`),
  KEY `idx_date` (`date`),
  KEY `idx_available` (`is_available`),
  CONSTRAINT `doctor_availability_ibfk_1` FOREIGN KEY (`doctor_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=55 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

INSERT INTO `doctor_availability` (`id`, `doctor_id`, `date`, `start_time`, `end_time`, `duration`, `break_start`, `break_end`, `max_patients`, `is_available`, `notes`, `created_at`, `updated_at`) VALUES
(1, 2, '2025-06-25', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'Disponibilité standard pour Wednesday 25/06/2025', '2025-06-25 23:19:42', '2025-06-25 23:19:42'),
(2, 2, '2025-06-26', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'Disponibilité standard pour Thursday 26/06/2025', '2025-06-25 23:19:42', '2025-06-25 23:19:42'),
(3, 2, '2025-06-27', '9:00:00', '16:00:00', 30, '12:30:00', '13:30:00', 14, 1, 'Disponibilités modifiées via API de test', '2025-06-25 23:19:42', '2025-06-25 23:26:18'),
(4, 2, '2025-06-30', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'Disponibilité standard pour Monday 30/06/2025', '2025-06-25 23:19:43', '2025-06-25 23:19:43'),
(5, 2, '2025-07-01', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'Disponibilité standard pour Tuesday 01/07/2025', '2025-06-25 23:19:43', '2025-06-25 23:19:43'),
(6, 11, '2025-06-25', '8:00:00', '17:30:00', 30, '12:00:00', '13:00:00', 10, 1, ', '2025-06-25 23:19:43', '2025-06-25 23:35:46'),
(7, 11, '2025-06-26', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 10, 1, 'Rendez-vous vaccination uniquement', '2025-06-25 23:19:43', '2025-06-25 23:30:56'),
(8, 11, '2025-06-27', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'Disponibilité standard pour Friday 27/06/2025', '2025-06-25 23:19:43', '2025-06-25 23:19:43'),
(9, 11, '2025-06-30', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'Disponibilité standard pour Monday 30/06/2025', '2025-06-25 23:19:43', '2025-06-25 23:19:43'),
(10, 11, '2025-07-01', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, ', '2025-06-25 23:19:43', '2025-06-25 23:23:50'),
(11, 16, '2025-06-25', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'Disponibilité standard pour Wednesday 25/06/2025', '2025-06-25 23:19:43', '2025-06-25 23:19:43'),
(12, 16, '2025-06-26', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'Disponibilité standard pour Thursday 26/06/2025', '2025-06-25 23:19:43', '2025-06-25 23:19:43'),
(13, 16, '2025-06-27', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'Disponibilité standard pour Friday 27/06/2025', '2025-06-25 23:19:43', '2025-06-25 23:19:43'),
(14, 16, '2025-06-30', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'Disponibilité standard pour Monday 30/06/2025', '2025-06-25 23:19:43', '2025-06-25 23:19:43'),
(15, 16, '2025-07-01', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'Disponibilité standard pour Tuesday 01/07/2025', '2025-06-25 23:19:43', '2025-06-25 23:19:43'),
(16, 17, '2025-06-25', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'Disponibilité standard pour Wednesday 25/06/2025', '2025-06-25 23:19:43', '2025-06-25 23:19:43'),
(17, 17, '2025-06-26', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'Disponibilité standard pour Thursday 26/06/2025', '2025-06-25 23:19:43', '2025-06-25 23:19:43'),
(18, 17, '2025-06-27', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'Disponibilité standard pour Friday 27/06/2025', '2025-06-25 23:19:43', '2025-06-25 23:19:43'),
(19, 17, '2025-06-30', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'Disponibilité standard pour Monday 30/06/2025', '2025-06-25 23:19:43', '2025-06-25 23:19:43'),
(20, 17, '2025-07-01', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'Disponibilité standard pour Tuesday 01/07/2025', '2025-06-25 23:19:43', '2025-06-25 23:19:43'),
(21, 18, '2025-06-25', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'Disponibilité standard pour Wednesday 25/06/2025', '2025-06-25 23:19:43', '2025-06-25 23:19:43'),
(22, 18, '2025-06-26', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'Disponibilité standard pour Thursday 26/06/2025', '2025-06-25 23:19:43', '2025-06-25 23:19:43'),
(23, 18, '2025-06-27', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'Disponibilité standard pour Friday 27/06/2025', '2025-06-25 23:19:43', '2025-06-25 23:19:43'),
(24, 18, '2025-06-30', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'Disponibilité standard pour Monday 30/06/2025', '2025-06-25 23:19:43', '2025-06-25 23:19:43'),
(25, 18, '2025-07-01', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'Disponibilité standard pour Tuesday 01/07/2025', '2025-06-25 23:19:43', '2025-06-25 23:19:43'),
(26, 21, '2025-06-25', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'Disponibilité standard pour Wednesday 25/06/2025', '2025-06-25 23:19:43', '2025-06-25 23:19:43'),
(27, 21, '2025-06-26', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'Disponibilité standard pour Thursday 26/06/2025', '2025-06-25 23:19:43', '2025-06-25 23:19:43'),
(28, 21, '2025-06-27', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'Disponibilité standard pour Friday 27/06/2025', '2025-06-25 23:19:43', '2025-06-25 23:19:43'),
(29, 21, '2025-06-30', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'Disponibilité standard pour Monday 30/06/2025', '2025-06-25 23:19:43', '2025-06-25 23:19:43'),
(30, 21, '2025-07-01', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'Disponibilité standard pour Tuesday 01/07/2025', '2025-06-25 23:19:43', '2025-06-25 23:19:43'),
(31, 24, '2025-06-25', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'Disponibilité standard pour Wednesday 25/06/2025', '2025-06-25 23:19:43', '2025-06-25 23:19:43'),
(32, 24, '2025-06-26', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'Disponibilité standard pour Thursday 26/06/2025', '2025-06-25 23:19:43', '2025-06-25 23:19:43'),
(33, 24, '2025-06-27', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'Disponibilité standard pour Friday 27/06/2025', '2025-06-25 23:19:43', '2025-06-25 23:19:43'),
(34, 24, '2025-06-30', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'Disponibilité standard pour Monday 30/06/2025', '2025-06-25 23:19:43', '2025-06-25 23:19:43'),
(35, 24, '2025-07-01', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'Disponibilité standard pour Tuesday 01/07/2025', '2025-06-25 23:19:44', '2025-06-25 23:19:44'),
(36, 25, '2025-06-25', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'Disponibilité standard pour Wednesday 25/06/2025', '2025-06-25 23:19:44', '2025-06-25 23:19:44'),
(37, 25, '2025-06-26', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'Disponibilité standard pour Thursday 26/06/2025', '2025-06-25 23:19:44', '2025-06-25 23:19:44'),
(38, 25, '2025-06-27', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'Disponibilité standard pour Friday 27/06/2025', '2025-06-25 23:19:44', '2025-06-25 23:19:44'),
(39, 25, '2025-06-30', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'Disponibilité standard pour Monday 30/06/2025', '2025-06-25 23:19:44', '2025-06-25 23:19:44'),
(40, 25, '2025-07-01', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'Disponibilité standard pour Tuesday 01/07/2025', '2025-06-25 23:19:44', '2025-06-25 23:19:44'),
(41, 28, '2025-06-25', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'Disponibilité standard pour Wednesday 25/06/2025', '2025-06-25 23:19:44', '2025-06-25 23:19:44'),
(42, 28, '2025-06-26', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'Disponibilité standard pour Thursday 26/06/2025', '2025-06-25 23:19:44', '2025-06-25 23:19:44'),
(43, 28, '2025-06-27', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'Disponibilité standard pour Friday 27/06/2025', '2025-06-25 23:19:44', '2025-06-25 23:19:44'),
(44, 28, '2025-06-30', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'Disponibilité standard pour Monday 30/06/2025', '2025-06-25 23:19:44', '2025-06-25 23:19:44'),
(45, 28, '2025-07-01', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'Disponibilité standard pour Tuesday 01/07/2025', '2025-06-25 23:19:44', '2025-06-25 23:19:44');


-- Table: doctor_availability_slots
DROP TABLE IF EXISTS `doctor_availability_slots`;
CREATE TABLE `doctor_availability_slots` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `availability_id` int(11) NOT NULL,
  `slot_time` time NOT NULL,
  `is_booked` tinyint(1) DEFAULT 0,
  `appointment_id` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_availability` (`availability_id`),
  KEY `idx_time` (`slot_time`),
  KEY `idx_booked` (`is_booked`),
  KEY `appointment_id` (`appointment_id`),
  CONSTRAINT `doctor_availability_slots_ibfk_1` FOREIGN KEY (`availability_id`) REFERENCES `doctor_availability` (`id`) ON DELETE CASCADE,
  CONSTRAINT `doctor_availability_slots_ibfk_2` FOREIGN KEY (`appointment_id`) REFERENCES `medical_appointments` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=844 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

INSERT INTO `doctor_availability_slots` (`id`, `availability_id`, `slot_time`, `is_booked`, `appointment_id`, `created_at`) VALUES
(1, 1, '8:00:00', 0, NULL, '2025-06-25 23:19:42'),
(2, 1, '8:30:00', 0, NULL, '2025-06-25 23:19:42'),
(3, 1, '9:00:00', 0, NULL, '2025-06-25 23:19:42'),
(4, 1, '9:30:00', 0, NULL, '2025-06-25 23:19:42'),
(5, 1, '10:00:00', 0, NULL, '2025-06-25 23:19:42'),
(6, 1, '10:30:00', 0, NULL, '2025-06-25 23:19:42'),
(7, 1, '11:00:00', 0, NULL, '2025-06-25 23:19:42'),
(8, 1, '11:30:00', 0, NULL, '2025-06-25 23:19:42'),
(9, 1, '13:00:00', 0, NULL, '2025-06-25 23:19:42'),
(10, 1, '13:30:00', 0, NULL, '2025-06-25 23:19:42'),
(11, 1, '14:00:00', 0, NULL, '2025-06-25 23:19:42'),
(12, 1, '14:30:00', 0, NULL, '2025-06-25 23:19:42'),
(13, 1, '15:00:00', 0, NULL, '2025-06-25 23:19:42'),
(14, 1, '15:30:00', 0, NULL, '2025-06-25 23:19:42'),
(15, 1, '16:00:00', 0, NULL, '2025-06-25 23:19:42'),
(16, 1, '16:30:00', 0, NULL, '2025-06-25 23:19:42'),
(17, 2, '8:00:00', 0, NULL, '2025-06-25 23:19:42'),
(18, 2, '8:30:00', 0, NULL, '2025-06-25 23:19:42'),
(19, 2, '9:00:00', 0, NULL, '2025-06-25 23:19:42'),
(20, 2, '9:30:00', 0, NULL, '2025-06-25 23:19:42'),
(21, 2, '10:00:00', 0, NULL, '2025-06-25 23:19:42'),
(22, 2, '10:30:00', 0, NULL, '2025-06-25 23:19:42'),
(23, 2, '11:00:00', 0, NULL, '2025-06-25 23:19:42'),
(24, 2, '11:30:00', 0, NULL, '2025-06-25 23:19:42'),
(25, 2, '13:00:00', 0, NULL, '2025-06-25 23:19:42'),
(26, 2, '13:30:00', 0, NULL, '2025-06-25 23:19:42'),
(27, 2, '14:00:00', 0, NULL, '2025-06-25 23:19:42'),
(28, 2, '14:30:00', 0, NULL, '2025-06-25 23:19:42'),
(29, 2, '15:00:00', 0, NULL, '2025-06-25 23:19:42'),
(30, 2, '15:30:00', 0, NULL, '2025-06-25 23:19:42'),
(31, 2, '16:00:00', 0, NULL, '2025-06-25 23:19:42'),
(32, 2, '16:30:00', 0, NULL, '2025-06-25 23:19:42'),
(49, 4, '8:00:00', 0, NULL, '2025-06-25 23:19:43'),
(50, 4, '8:30:00', 0, NULL, '2025-06-25 23:19:43'),
(51, 4, '9:00:00', 0, NULL, '2025-06-25 23:19:43'),
(52, 4, '9:30:00', 0, NULL, '2025-06-25 23:19:43'),
(53, 4, '10:00:00', 0, NULL, '2025-06-25 23:19:43'),
(54, 4, '10:30:00', 0, NULL, '2025-06-25 23:19:43'),
(55, 4, '11:00:00', 0, NULL, '2025-06-25 23:19:43'),
(56, 4, '11:30:00', 0, NULL, '2025-06-25 23:19:43'),
(57, 4, '13:00:00', 0, NULL, '2025-06-25 23:19:43'),
(58, 4, '13:30:00', 0, NULL, '2025-06-25 23:19:43'),
(59, 4, '14:00:00', 0, NULL, '2025-06-25 23:19:43'),
(60, 4, '14:30:00', 0, NULL, '2025-06-25 23:19:43'),
(61, 4, '15:00:00', 0, NULL, '2025-06-25 23:19:43'),
(62, 4, '15:30:00', 0, NULL, '2025-06-25 23:19:43'),
(63, 4, '16:00:00', 0, NULL, '2025-06-25 23:19:43'),
(64, 4, '16:30:00', 0, NULL, '2025-06-25 23:19:43'),
(65, 5, '8:00:00', 0, NULL, '2025-06-25 23:19:43'),
(66, 5, '8:30:00', 0, NULL, '2025-06-25 23:19:43'),
(67, 5, '9:00:00', 0, NULL, '2025-06-25 23:19:43'),
(68, 5, '9:30:00', 0, NULL, '2025-06-25 23:19:43'),
(69, 5, '10:00:00', 0, NULL, '2025-06-25 23:19:43'),
(70, 5, '10:30:00', 0, NULL, '2025-06-25 23:19:43'),
(71, 5, '11:00:00', 0, NULL, '2025-06-25 23:19:43'),
(72, 5, '11:30:00', 0, NULL, '2025-06-25 23:19:43'),
(73, 5, '13:00:00', 0, NULL, '2025-06-25 23:19:43'),
(74, 5, '13:30:00', 0, NULL, '2025-06-25 23:19:43'),
(75, 5, '14:00:00', 0, NULL, '2025-06-25 23:19:43'),
(76, 5, '14:30:00', 0, NULL, '2025-06-25 23:19:43'),
(77, 5, '15:00:00', 0, NULL, '2025-06-25 23:19:43'),
(78, 5, '15:30:00', 0, NULL, '2025-06-25 23:19:43'),
(79, 5, '16:00:00', 0, NULL, '2025-06-25 23:19:43'),
(80, 5, '16:30:00', 0, NULL, '2025-06-25 23:19:43'),
(113, 8, '8:00:00', 0, NULL, '2025-06-25 23:19:43'),
(114, 8, '8:30:00', 0, NULL, '2025-06-25 23:19:43'),
(115, 8, '9:00:00', 0, NULL, '2025-06-25 23:19:43'),
(116, 8, '9:30:00', 0, NULL, '2025-06-25 23:19:43'),
(117, 8, '10:00:00', 0, NULL, '2025-06-25 23:19:43'),
(118, 8, '10:30:00', 0, NULL, '2025-06-25 23:19:43'),
(119, 8, '11:00:00', 0, NULL, '2025-06-25 23:19:43'),
(120, 8, '11:30:00', 0, NULL, '2025-06-25 23:19:43'),
(121, 8, '13:00:00', 0, NULL, '2025-06-25 23:19:43'),
(122, 8, '13:30:00', 0, NULL, '2025-06-25 23:19:43'),
(123, 8, '14:00:00', 0, NULL, '2025-06-25 23:19:43'),
(124, 8, '14:30:00', 0, NULL, '2025-06-25 23:19:43'),
(125, 8, '15:00:00', 0, NULL, '2025-06-25 23:19:43'),
(126, 8, '15:30:00', 0, NULL, '2025-06-25 23:19:43'),
(127, 8, '16:00:00', 0, NULL, '2025-06-25 23:19:43'),
(128, 8, '16:30:00', 0, NULL, '2025-06-25 23:19:43'),
(129, 9, '8:00:00', 0, NULL, '2025-06-25 23:19:43'),
(130, 9, '8:30:00', 0, NULL, '2025-06-25 23:19:43'),
(131, 9, '9:00:00', 0, NULL, '2025-06-25 23:19:43'),
(132, 9, '9:30:00', 0, NULL, '2025-06-25 23:19:43'),
(133, 9, '10:00:00', 0, NULL, '2025-06-25 23:19:43'),
(134, 9, '10:30:00', 0, NULL, '2025-06-25 23:19:43'),
(135, 9, '11:00:00', 0, NULL, '2025-06-25 23:19:43'),
(136, 9, '11:30:00', 0, NULL, '2025-06-25 23:19:43'),
(137, 9, '13:00:00', 0, NULL, '2025-06-25 23:19:43'),
(138, 9, '13:30:00', 0, NULL, '2025-06-25 23:19:43'),
(139, 9, '14:00:00', 0, NULL, '2025-06-25 23:19:43'),
(140, 9, '14:30:00', 0, NULL, '2025-06-25 23:19:43'),
(141, 9, '15:00:00', 0, NULL, '2025-06-25 23:19:43'),
(142, 9, '15:30:00', 0, NULL, '2025-06-25 23:19:43'),
(143, 9, '16:00:00', 0, NULL, '2025-06-25 23:19:43'),
(144, 9, '16:30:00', 0, NULL, '2025-06-25 23:19:43'),
(161, 11, '8:00:00', 0, NULL, '2025-06-25 23:19:43'),
(162, 11, '8:30:00', 0, NULL, '2025-06-25 23:19:43'),
(163, 11, '9:00:00', 0, NULL, '2025-06-25 23:19:43'),
(164, 11, '9:30:00', 0, NULL, '2025-06-25 23:19:43'),
(165, 11, '10:00:00', 0, NULL, '2025-06-25 23:19:43'),
(166, 11, '10:30:00', 0, NULL, '2025-06-25 23:19:43'),
(167, 11, '11:00:00', 0, NULL, '2025-06-25 23:19:43'),
(168, 11, '11:30:00', 0, NULL, '2025-06-25 23:19:43'),
(169, 11, '13:00:00', 0, NULL, '2025-06-25 23:19:43'),
(170, 11, '13:30:00', 0, NULL, '2025-06-25 23:19:43'),
(171, 11, '14:00:00', 0, NULL, '2025-06-25 23:19:43'),
(172, 11, '14:30:00', 0, NULL, '2025-06-25 23:19:43'),
(173, 11, '15:00:00', 0, NULL, '2025-06-25 23:19:43'),
(174, 11, '15:30:00', 0, NULL, '2025-06-25 23:19:43'),
(175, 11, '16:00:00', 0, NULL, '2025-06-25 23:19:43'),
(176, 11, '16:30:00', 0, NULL, '2025-06-25 23:19:43'),
(177, 12, '8:00:00', 0, NULL, '2025-06-25 23:19:43'),
(178, 12, '8:30:00', 0, NULL, '2025-06-25 23:19:43'),
(179, 12, '9:00:00', 0, NULL, '2025-06-25 23:19:43'),
(180, 12, '9:30:00', 0, NULL, '2025-06-25 23:19:43'),
(181, 12, '10:00:00', 0, NULL, '2025-06-25 23:19:43'),
(182, 12, '10:30:00', 0, NULL, '2025-06-25 23:19:43'),
(183, 12, '11:00:00', 0, NULL, '2025-06-25 23:19:43'),
(184, 12, '11:30:00', 0, NULL, '2025-06-25 23:19:43'),
(185, 12, '13:00:00', 0, NULL, '2025-06-25 23:19:43'),
(186, 12, '13:30:00', 0, NULL, '2025-06-25 23:19:43'),
(187, 12, '14:00:00', 0, NULL, '2025-06-25 23:19:43'),
(188, 12, '14:30:00', 0, NULL, '2025-06-25 23:19:43'),
(189, 12, '15:00:00', 0, NULL, '2025-06-25 23:19:43'),
(190, 12, '15:30:00', 0, NULL, '2025-06-25 23:19:43'),
(191, 12, '16:00:00', 0, NULL, '2025-06-25 23:19:43'),
(192, 12, '16:30:00', 0, NULL, '2025-06-25 23:19:43'),
(193, 13, '8:00:00', 0, NULL, '2025-06-25 23:19:43'),
(194, 13, '8:30:00', 0, NULL, '2025-06-25 23:19:43'),
(195, 13, '9:00:00', 0, NULL, '2025-06-25 23:19:43'),
(196, 13, '9:30:00', 0, NULL, '2025-06-25 23:19:43'),
(197, 13, '10:00:00', 0, NULL, '2025-06-25 23:19:43'),
(198, 13, '10:30:00', 0, NULL, '2025-06-25 23:19:43'),
(199, 13, '11:00:00', 0, NULL, '2025-06-25 23:19:43'),
(200, 13, '11:30:00', 0, NULL, '2025-06-25 23:19:43'),
(201, 13, '13:00:00', 0, NULL, '2025-06-25 23:19:43'),
(202, 13, '13:30:00', 0, NULL, '2025-06-25 23:19:43'),
(203, 13, '14:00:00', 0, NULL, '2025-06-25 23:19:43'),
(204, 13, '14:30:00', 0, NULL, '2025-06-25 23:19:43'),
(205, 13, '15:00:00', 0, NULL, '2025-06-25 23:19:43'),
(206, 13, '15:30:00', 0, NULL, '2025-06-25 23:19:43'),
(207, 13, '16:00:00', 0, NULL, '2025-06-25 23:19:43'),
(208, 13, '16:30:00', 0, NULL, '2025-06-25 23:19:43'),
(209, 14, '8:00:00', 0, NULL, '2025-06-25 23:19:43'),
(210, 14, '8:30:00', 0, NULL, '2025-06-25 23:19:43'),
(211, 14, '9:00:00', 0, NULL, '2025-06-25 23:19:43'),
(212, 14, '9:30:00', 0, NULL, '2025-06-25 23:19:43'),
(213, 14, '10:00:00', 0, NULL, '2025-06-25 23:19:43'),
(214, 14, '10:30:00', 0, NULL, '2025-06-25 23:19:43'),
(215, 14, '11:00:00', 0, NULL, '2025-06-25 23:19:43'),
(216, 14, '11:30:00', 0, NULL, '2025-06-25 23:19:43'),
(217, 14, '13:00:00', 0, NULL, '2025-06-25 23:19:43'),
(218, 14, '13:30:00', 0, NULL, '2025-06-25 23:19:43'),
(219, 14, '14:00:00', 0, NULL, '2025-06-25 23:19:43'),
(220, 14, '14:30:00', 0, NULL, '2025-06-25 23:19:43'),
(221, 14, '15:00:00', 0, NULL, '2025-06-25 23:19:43'),
(222, 14, '15:30:00', 0, NULL, '2025-06-25 23:19:43'),
(223, 14, '16:00:00', 0, NULL, '2025-06-25 23:19:43'),
(224, 14, '16:30:00', 0, NULL, '2025-06-25 23:19:43'),
(225, 15, '8:00:00', 0, NULL, '2025-06-25 23:19:43'),
(226, 15, '8:30:00', 0, NULL, '2025-06-25 23:19:43'),
(227, 15, '9:00:00', 0, NULL, '2025-06-25 23:19:43'),
(228, 15, '9:30:00', 0, NULL, '2025-06-25 23:19:43'),
(229, 15, '10:00:00', 0, NULL, '2025-06-25 23:19:43'),
(230, 15, '10:30:00', 0, NULL, '2025-06-25 23:19:43'),
(231, 15, '11:00:00', 0, NULL, '2025-06-25 23:19:43'),
(232, 15, '11:30:00', 0, NULL, '2025-06-25 23:19:43'),
(233, 15, '13:00:00', 0, NULL, '2025-06-25 23:19:43'),
(234, 15, '13:30:00', 0, NULL, '2025-06-25 23:19:43'),
(235, 15, '14:00:00', 0, NULL, '2025-06-25 23:19:43'),
(236, 15, '14:30:00', 0, NULL, '2025-06-25 23:19:43'),
(237, 15, '15:00:00', 0, NULL, '2025-06-25 23:19:43'),
(238, 15, '15:30:00', 0, NULL, '2025-06-25 23:19:43'),
(239, 15, '16:00:00', 0, NULL, '2025-06-25 23:19:43'),
(240, 15, '16:30:00', 0, NULL, '2025-06-25 23:19:43'),
(241, 16, '8:00:00', 0, NULL, '2025-06-25 23:19:43'),
(242, 16, '8:30:00', 0, NULL, '2025-06-25 23:19:43'),
(243, 16, '9:00:00', 0, NULL, '2025-06-25 23:19:43'),
(244, 16, '9:30:00', 0, NULL, '2025-06-25 23:19:43'),
(245, 16, '10:00:00', 0, NULL, '2025-06-25 23:19:43'),
(246, 16, '10:30:00', 0, NULL, '2025-06-25 23:19:43'),
(247, 16, '11:00:00', 0, NULL, '2025-06-25 23:19:43'),
(248, 16, '11:30:00', 0, NULL, '2025-06-25 23:19:43'),
(249, 16, '13:00:00', 0, NULL, '2025-06-25 23:19:43'),
(250, 16, '13:30:00', 0, NULL, '2025-06-25 23:19:43'),
(251, 16, '14:00:00', 0, NULL, '2025-06-25 23:19:43'),
(252, 16, '14:30:00', 0, NULL, '2025-06-25 23:19:43'),
(253, 16, '15:00:00', 0, NULL, '2025-06-25 23:19:43'),
(254, 16, '15:30:00', 0, NULL, '2025-06-25 23:19:43'),
(255, 16, '16:00:00', 0, NULL, '2025-06-25 23:19:43'),
(256, 16, '16:30:00', 0, NULL, '2025-06-25 23:19:43'),
(257, 17, '8:00:00', 0, NULL, '2025-06-25 23:19:43'),
(258, 17, '8:30:00', 0, NULL, '2025-06-25 23:19:43'),
(259, 17, '9:00:00', 0, NULL, '2025-06-25 23:19:43'),
(260, 17, '9:30:00', 0, NULL, '2025-06-25 23:19:43'),
(261, 17, '10:00:00', 0, NULL, '2025-06-25 23:19:43'),
(262, 17, '10:30:00', 0, NULL, '2025-06-25 23:19:43'),
(263, 17, '11:00:00', 0, NULL, '2025-06-25 23:19:43'),
(264, 17, '11:30:00', 0, NULL, '2025-06-25 23:19:43'),
(265, 17, '13:00:00', 0, NULL, '2025-06-25 23:19:43'),
(266, 17, '13:30:00', 0, NULL, '2025-06-25 23:19:43'),
(267, 17, '14:00:00', 0, NULL, '2025-06-25 23:19:43'),
(268, 17, '14:30:00', 0, NULL, '2025-06-25 23:19:43'),
(269, 17, '15:00:00', 0, NULL, '2025-06-25 23:19:43'),
(270, 17, '15:30:00', 0, NULL, '2025-06-25 23:19:43'),
(271, 17, '16:00:00', 0, NULL, '2025-06-25 23:19:43'),
(272, 17, '16:30:00', 0, NULL, '2025-06-25 23:19:43'),
(273, 18, '8:00:00', 0, NULL, '2025-06-25 23:19:43'),
(274, 18, '8:30:00', 0, NULL, '2025-06-25 23:19:43'),
(275, 18, '9:00:00', 0, NULL, '2025-06-25 23:19:43'),
(276, 18, '9:30:00', 0, NULL, '2025-06-25 23:19:43'),
(277, 18, '10:00:00', 0, NULL, '2025-06-25 23:19:43'),
(278, 18, '10:30:00', 0, NULL, '2025-06-25 23:19:43'),
(279, 18, '11:00:00', 0, NULL, '2025-06-25 23:19:43'),
(280, 18, '11:30:00', 0, NULL, '2025-06-25 23:19:43'),
(281, 18, '13:00:00', 0, NULL, '2025-06-25 23:19:43'),
(282, 18, '13:30:00', 0, NULL, '2025-06-25 23:19:43'),
(283, 18, '14:00:00', 0, NULL, '2025-06-25 23:19:43'),
(284, 18, '14:30:00', 0, NULL, '2025-06-25 23:19:43'),
(285, 18, '15:00:00', 0, NULL, '2025-06-25 23:19:43'),
(286, 18, '15:30:00', 0, NULL, '2025-06-25 23:19:43'),
(287, 18, '16:00:00', 0, NULL, '2025-06-25 23:19:43'),
(288, 18, '16:30:00', 0, NULL, '2025-06-25 23:19:43'),
(289, 19, '8:00:00', 0, NULL, '2025-06-25 23:19:43'),
(290, 19, '8:30:00', 0, NULL, '2025-06-25 23:19:43'),
(291, 19, '9:00:00', 0, NULL, '2025-06-25 23:19:43'),
(292, 19, '9:30:00', 0, NULL, '2025-06-25 23:19:43'),
(293, 19, '10:00:00', 0, NULL, '2025-06-25 23:19:43'),
(294, 19, '10:30:00', 0, NULL, '2025-06-25 23:19:43'),
(295, 19, '11:00:00', 0, NULL, '2025-06-25 23:19:43'),
(296, 19, '11:30:00', 0, NULL, '2025-06-25 23:19:43'),
(297, 19, '13:00:00', 0, NULL, '2025-06-25 23:19:43'),
(298, 19, '13:30:00', 0, NULL, '2025-06-25 23:19:43'),
(299, 19, '14:00:00', 0, NULL, '2025-06-25 23:19:43'),
(300, 19, '14:30:00', 0, NULL, '2025-06-25 23:19:43'),
(301, 19, '15:00:00', 0, NULL, '2025-06-25 23:19:43'),
(302, 19, '15:30:00', 0, NULL, '2025-06-25 23:19:43'),
(303, 19, '16:00:00', 0, NULL, '2025-06-25 23:19:43'),
(304, 19, '16:30:00', 0, NULL, '2025-06-25 23:19:43'),
(305, 20, '8:00:00', 0, NULL, '2025-06-25 23:19:43'),
(306, 20, '8:30:00', 0, NULL, '2025-06-25 23:19:43'),
(307, 20, '9:00:00', 0, NULL, '2025-06-25 23:19:43'),
(308, 20, '9:30:00', 0, NULL, '2025-06-25 23:19:43'),
(309, 20, '10:00:00', 0, NULL, '2025-06-25 23:19:43'),
(310, 20, '10:30:00', 0, NULL, '2025-06-25 23:19:43'),
(311, 20, '11:00:00', 0, NULL, '2025-06-25 23:19:43'),
(312, 20, '11:30:00', 0, NULL, '2025-06-25 23:19:43'),
(313, 20, '13:00:00', 0, NULL, '2025-06-25 23:19:43'),
(314, 20, '13:30:00', 0, NULL, '2025-06-25 23:19:43'),
(315, 20, '14:00:00', 0, NULL, '2025-06-25 23:19:43'),
(316, 20, '14:30:00', 0, NULL, '2025-06-25 23:19:43'),
(317, 20, '15:00:00', 0, NULL, '2025-06-25 23:19:43'),
(318, 20, '15:30:00', 0, NULL, '2025-06-25 23:19:43'),
(319, 20, '16:00:00', 0, NULL, '2025-06-25 23:19:43'),
(320, 20, '16:30:00', 0, NULL, '2025-06-25 23:19:43'),
(321, 21, '8:00:00', 0, NULL, '2025-06-25 23:19:43'),
(322, 21, '8:30:00', 0, NULL, '2025-06-25 23:19:43'),
(323, 21, '9:00:00', 0, NULL, '2025-06-25 23:19:43'),
(324, 21, '9:30:00', 0, NULL, '2025-06-25 23:19:43'),
(325, 21, '10:00:00', 0, NULL, '2025-06-25 23:19:43'),
(326, 21, '10:30:00', 0, NULL, '2025-06-25 23:19:43'),
(327, 21, '11:00:00', 0, NULL, '2025-06-25 23:19:43'),
(328, 21, '11:30:00', 0, NULL, '2025-06-25 23:19:43'),
(329, 21, '13:00:00', 0, NULL, '2025-06-25 23:19:43'),
(330, 21, '13:30:00', 0, NULL, '2025-06-25 23:19:43'),
(331, 21, '14:00:00', 0, NULL, '2025-06-25 23:19:43'),
(332, 21, '14:30:00', 0, NULL, '2025-06-25 23:19:43'),
(333, 21, '15:00:00', 0, NULL, '2025-06-25 23:19:43'),
(334, 21, '15:30:00', 0, NULL, '2025-06-25 23:19:43'),
(335, 21, '16:00:00', 0, NULL, '2025-06-25 23:19:43'),
(336, 21, '16:30:00', 0, NULL, '2025-06-25 23:19:43'),
(337, 22, '8:00:00', 0, NULL, '2025-06-25 23:19:43'),
(338, 22, '8:30:00', 0, NULL, '2025-06-25 23:19:43'),
(339, 22, '9:00:00', 0, NULL, '2025-06-25 23:19:43'),
(340, 22, '9:30:00', 0, NULL, '2025-06-25 23:19:43'),
(341, 22, '10:00:00', 0, NULL, '2025-06-25 23:19:43'),
(342, 22, '10:30:00', 0, NULL, '2025-06-25 23:19:43'),
(343, 22, '11:00:00', 0, NULL, '2025-06-25 23:19:43'),
(344, 22, '11:30:00', 0, NULL, '2025-06-25 23:19:43'),
(345, 22, '13:00:00', 0, NULL, '2025-06-25 23:19:43'),
(346, 22, '13:30:00', 0, NULL, '2025-06-25 23:19:43'),
(347, 22, '14:00:00', 0, NULL, '2025-06-25 23:19:43'),
(348, 22, '14:30:00', 0, NULL, '2025-06-25 23:19:43'),
(349, 22, '15:00:00', 0, NULL, '2025-06-25 23:19:43'),
(350, 22, '15:30:00', 0, NULL, '2025-06-25 23:19:43'),
(351, 22, '16:00:00', 0, NULL, '2025-06-25 23:19:43'),
(352, 22, '16:30:00', 0, NULL, '2025-06-25 23:19:43'),
(353, 23, '8:00:00', 0, NULL, '2025-06-25 23:19:43'),
(354, 23, '8:30:00', 0, NULL, '2025-06-25 23:19:43'),
(355, 23, '9:00:00', 0, NULL, '2025-06-25 23:19:43'),
(356, 23, '9:30:00', 0, NULL, '2025-06-25 23:19:43'),
(357, 23, '10:00:00', 0, NULL, '2025-06-25 23:19:43'),
(358, 23, '10:30:00', 0, NULL, '2025-06-25 23:19:43'),
(359, 23, '11:00:00', 0, NULL, '2025-06-25 23:19:43'),
(360, 23, '11:30:00', 0, NULL, '2025-06-25 23:19:43'),
(361, 23, '13:00:00', 0, NULL, '2025-06-25 23:19:43'),
(362, 23, '13:30:00', 0, NULL, '2025-06-25 23:19:43'),
(363, 23, '14:00:00', 0, NULL, '2025-06-25 23:19:43'),
(364, 23, '14:30:00', 0, NULL, '2025-06-25 23:19:43'),
(365, 23, '15:00:00', 0, NULL, '2025-06-25 23:19:43'),
(366, 23, '15:30:00', 0, NULL, '2025-06-25 23:19:43'),
(367, 23, '16:00:00', 0, NULL, '2025-06-25 23:19:43'),
(368, 23, '16:30:00', 0, NULL, '2025-06-25 23:19:43'),
(369, 24, '8:00:00', 0, NULL, '2025-06-25 23:19:43'),
(370, 24, '8:30:00', 0, NULL, '2025-06-25 23:19:43'),
(371, 24, '9:00:00', 0, NULL, '2025-06-25 23:19:43'),
(372, 24, '9:30:00', 0, NULL, '2025-06-25 23:19:43'),
(373, 24, '10:00:00', 0, NULL, '2025-06-25 23:19:43'),
(374, 24, '10:30:00', 0, NULL, '2025-06-25 23:19:43'),
(375, 24, '11:00:00', 0, NULL, '2025-06-25 23:19:43'),
(376, 24, '11:30:00', 0, NULL, '2025-06-25 23:19:43'),
(377, 24, '13:00:00', 0, NULL, '2025-06-25 23:19:43'),
(378, 24, '13:30:00', 0, NULL, '2025-06-25 23:19:43'),
(379, 24, '14:00:00', 0, NULL, '2025-06-25 23:19:43'),
(380, 24, '14:30:00', 0, NULL, '2025-06-25 23:19:43'),
(381, 24, '15:00:00', 0, NULL, '2025-06-25 23:19:43'),
(382, 24, '15:30:00', 0, NULL, '2025-06-25 23:19:43'),
(383, 24, '16:00:00', 0, NULL, '2025-06-25 23:19:43'),
(384, 24, '16:30:00', 0, NULL, '2025-06-25 23:19:43'),
(385, 25, '8:00:00', 0, NULL, '2025-06-25 23:19:43'),
(386, 25, '8:30:00', 0, NULL, '2025-06-25 23:19:43'),
(387, 25, '9:00:00', 0, NULL, '2025-06-25 23:19:43'),
(388, 25, '9:30:00', 0, NULL, '2025-06-25 23:19:43'),
(389, 25, '10:00:00', 0, NULL, '2025-06-25 23:19:43'),
(390, 25, '10:30:00', 0, NULL, '2025-06-25 23:19:43'),
(391, 25, '11:00:00', 0, NULL, '2025-06-25 23:19:43'),
(392, 25, '11:30:00', 0, NULL, '2025-06-25 23:19:43'),
(393, 25, '13:00:00', 0, NULL, '2025-06-25 23:19:43'),
(394, 25, '13:30:00', 0, NULL, '2025-06-25 23:19:43'),
(395, 25, '14:00:00', 0, NULL, '2025-06-25 23:19:43'),
(396, 25, '14:30:00', 0, NULL, '2025-06-25 23:19:43'),
(397, 25, '15:00:00', 0, NULL, '2025-06-25 23:19:43'),
(398, 25, '15:30:00', 0, NULL, '2025-06-25 23:19:43'),
(399, 25, '16:00:00', 0, NULL, '2025-06-25 23:19:43'),
(400, 25, '16:30:00', 0, NULL, '2025-06-25 23:19:43'),
(401, 26, '8:00:00', 0, NULL, '2025-06-25 23:19:43'),
(402, 26, '8:30:00', 0, NULL, '2025-06-25 23:19:43'),
(403, 26, '9:00:00', 0, NULL, '2025-06-25 23:19:43'),
(404, 26, '9:30:00', 0, NULL, '2025-06-25 23:19:43'),
(405, 26, '10:00:00', 0, NULL, '2025-06-25 23:19:43'),
(406, 26, '10:30:00', 0, NULL, '2025-06-25 23:19:43'),
(407, 26, '11:00:00', 0, NULL, '2025-06-25 23:19:43'),
(408, 26, '11:30:00', 0, NULL, '2025-06-25 23:19:43'),
(409, 26, '13:00:00', 0, NULL, '2025-06-25 23:19:43'),
(410, 26, '13:30:00', 0, NULL, '2025-06-25 23:19:43'),
(411, 26, '14:00:00', 0, NULL, '2025-06-25 23:19:43'),
(412, 26, '14:30:00', 0, NULL, '2025-06-25 23:19:43'),
(413, 26, '15:00:00', 0, NULL, '2025-06-25 23:19:43'),
(414, 26, '15:30:00', 0, NULL, '2025-06-25 23:19:43'),
(415, 26, '16:00:00', 0, NULL, '2025-06-25 23:19:43'),
(416, 26, '16:30:00', 0, NULL, '2025-06-25 23:19:43'),
(417, 27, '8:00:00', 0, NULL, '2025-06-25 23:19:43'),
(418, 27, '8:30:00', 0, NULL, '2025-06-25 23:19:43'),
(419, 27, '9:00:00', 0, NULL, '2025-06-25 23:19:43'),
(420, 27, '9:30:00', 0, NULL, '2025-06-25 23:19:43'),
(421, 27, '10:00:00', 0, NULL, '2025-06-25 23:19:43'),
(422, 27, '10:30:00', 0, NULL, '2025-06-25 23:19:43'),
(423, 27, '11:00:00', 0, NULL, '2025-06-25 23:19:43'),
(424, 27, '11:30:00', 0, NULL, '2025-06-25 23:19:43'),
(425, 27, '13:00:00', 0, NULL, '2025-06-25 23:19:43'),
(426, 27, '13:30:00', 0, NULL, '2025-06-25 23:19:43'),
(427, 27, '14:00:00', 0, NULL, '2025-06-25 23:19:43'),
(428, 27, '14:30:00', 0, NULL, '2025-06-25 23:19:43'),
(429, 27, '15:00:00', 0, NULL, '2025-06-25 23:19:43'),
(430, 27, '15:30:00', 0, NULL, '2025-06-25 23:19:43'),
(431, 27, '16:00:00', 0, NULL, '2025-06-25 23:19:43'),
(432, 27, '16:30:00', 0, NULL, '2025-06-25 23:19:43'),
(433, 28, '8:00:00', 0, NULL, '2025-06-25 23:19:43'),
(434, 28, '8:30:00', 0, NULL, '2025-06-25 23:19:43'),
(435, 28, '9:00:00', 0, NULL, '2025-06-25 23:19:43'),
(436, 28, '9:30:00', 0, NULL, '2025-06-25 23:19:43'),
(437, 28, '10:00:00', 0, NULL, '2025-06-25 23:19:43'),
(438, 28, '10:30:00', 0, NULL, '2025-06-25 23:19:43'),
(439, 28, '11:00:00', 0, NULL, '2025-06-25 23:19:43'),
(440, 28, '11:30:00', 0, NULL, '2025-06-25 23:19:43'),
(441, 28, '13:00:00', 0, NULL, '2025-06-25 23:19:43'),
(442, 28, '13:30:00', 0, NULL, '2025-06-25 23:19:43'),
(443, 28, '14:00:00', 0, NULL, '2025-06-25 23:19:43'),
(444, 28, '14:30:00', 0, NULL, '2025-06-25 23:19:43'),
(445, 28, '15:00:00', 0, NULL, '2025-06-25 23:19:43'),
(446, 28, '15:30:00', 0, NULL, '2025-06-25 23:19:43'),
(447, 28, '16:00:00', 0, NULL, '2025-06-25 23:19:43'),
(448, 28, '16:30:00', 0, NULL, '2025-06-25 23:19:43'),
(449, 29, '8:00:00', 0, NULL, '2025-06-25 23:19:43'),
(450, 29, '8:30:00', 0, NULL, '2025-06-25 23:19:43'),
(451, 29, '9:00:00', 0, NULL, '2025-06-25 23:19:43'),
(452, 29, '9:30:00', 0, NULL, '2025-06-25 23:19:43'),
(453, 29, '10:00:00', 0, NULL, '2025-06-25 23:19:43'),
(454, 29, '10:30:00', 0, NULL, '2025-06-25 23:19:43'),
(455, 29, '11:00:00', 0, NULL, '2025-06-25 23:19:43'),
(456, 29, '11:30:00', 0, NULL, '2025-06-25 23:19:43'),
(457, 29, '13:00:00', 0, NULL, '2025-06-25 23:19:43'),
(458, 29, '13:30:00', 0, NULL, '2025-06-25 23:19:43'),
(459, 29, '14:00:00', 0, NULL, '2025-06-25 23:19:43'),
(460, 29, '14:30:00', 0, NULL, '2025-06-25 23:19:43'),
(461, 29, '15:00:00', 0, NULL, '2025-06-25 23:19:43'),
(462, 29, '15:30:00', 0, NULL, '2025-06-25 23:19:43'),
(463, 29, '16:00:00', 0, NULL, '2025-06-25 23:19:43'),
(464, 29, '16:30:00', 0, NULL, '2025-06-25 23:19:43'),
(465, 30, '8:00:00', 0, NULL, '2025-06-25 23:19:43'),
(466, 30, '8:30:00', 0, NULL, '2025-06-25 23:19:43'),
(467, 30, '9:00:00', 0, NULL, '2025-06-25 23:19:43'),
(468, 30, '9:30:00', 0, NULL, '2025-06-25 23:19:43'),
(469, 30, '10:00:00', 0, NULL, '2025-06-25 23:19:43'),
(470, 30, '10:30:00', 0, NULL, '2025-06-25 23:19:43'),
(471, 30, '11:00:00', 0, NULL, '2025-06-25 23:19:43'),
(472, 30, '11:30:00', 0, NULL, '2025-06-25 23:19:43'),
(473, 30, '13:00:00', 0, NULL, '2025-06-25 23:19:43'),
(474, 30, '13:30:00', 0, NULL, '2025-06-25 23:19:43'),
(475, 30, '14:00:00', 0, NULL, '2025-06-25 23:19:43'),
(476, 30, '14:30:00', 0, NULL, '2025-06-25 23:19:43'),
(477, 30, '15:00:00', 0, NULL, '2025-06-25 23:19:43'),
(478, 30, '15:30:00', 0, NULL, '2025-06-25 23:19:43'),
(479, 30, '16:00:00', 0, NULL, '2025-06-25 23:19:43'),
(480, 30, '16:30:00', 0, NULL, '2025-06-25 23:19:43'),
(481, 31, '8:00:00', 0, NULL, '2025-06-25 23:19:43'),
(482, 31, '8:30:00', 0, NULL, '2025-06-25 23:19:43'),
(483, 31, '9:00:00', 0, NULL, '2025-06-25 23:19:43'),
(484, 31, '9:30:00', 0, NULL, '2025-06-25 23:19:43'),
(485, 31, '10:00:00', 0, NULL, '2025-06-25 23:19:43'),
(486, 31, '10:30:00', 0, NULL, '2025-06-25 23:19:43'),
(487, 31, '11:00:00', 0, NULL, '2025-06-25 23:19:43'),
(488, 31, '11:30:00', 0, NULL, '2025-06-25 23:19:43'),
(489, 31, '13:00:00', 0, NULL, '2025-06-25 23:19:43'),
(490, 31, '13:30:00', 0, NULL, '2025-06-25 23:19:43'),
(491, 31, '14:00:00', 0, NULL, '2025-06-25 23:19:43'),
(492, 31, '14:30:00', 0, NULL, '2025-06-25 23:19:43'),
(493, 31, '15:00:00', 0, NULL, '2025-06-25 23:19:43'),
(494, 31, '15:30:00', 0, NULL, '2025-06-25 23:19:43'),
(495, 31, '16:00:00', 0, NULL, '2025-06-25 23:19:43'),
(496, 31, '16:30:00', 0, NULL, '2025-06-25 23:19:43'),
(497, 32, '8:00:00', 0, NULL, '2025-06-25 23:19:43'),
(498, 32, '8:30:00', 0, NULL, '2025-06-25 23:19:43'),
(499, 32, '9:00:00', 0, NULL, '2025-06-25 23:19:43'),
(500, 32, '9:30:00', 0, NULL, '2025-06-25 23:19:43'),
(501, 32, '10:00:00', 0, NULL, '2025-06-25 23:19:43'),
(502, 32, '10:30:00', 0, NULL, '2025-06-25 23:19:43'),
(503, 32, '11:00:00', 0, NULL, '2025-06-25 23:19:43'),
(504, 32, '11:30:00', 0, NULL, '2025-06-25 23:19:43'),
(505, 32, '13:00:00', 0, NULL, '2025-06-25 23:19:43'),
(506, 32, '13:30:00', 0, NULL, '2025-06-25 23:19:43'),
(507, 32, '14:00:00', 0, NULL, '2025-06-25 23:19:43'),
(508, 32, '14:30:00', 0, NULL, '2025-06-25 23:19:43'),
(509, 32, '15:00:00', 0, NULL, '2025-06-25 23:19:43'),
(510, 32, '15:30:00', 0, NULL, '2025-06-25 23:19:43'),
(511, 32, '16:00:00', 0, NULL, '2025-06-25 23:19:43'),
(512, 32, '16:30:00', 0, NULL, '2025-06-25 23:19:43'),
(513, 33, '8:00:00', 0, NULL, '2025-06-25 23:19:43'),
(514, 33, '8:30:00', 0, NULL, '2025-06-25 23:19:43'),
(515, 33, '9:00:00', 0, NULL, '2025-06-25 23:19:43'),
(516, 33, '9:30:00', 0, NULL, '2025-06-25 23:19:43'),
(517, 33, '10:00:00', 0, NULL, '2025-06-25 23:19:43'),
(518, 33, '10:30:00', 0, NULL, '2025-06-25 23:19:43'),
(519, 33, '11:00:00', 0, NULL, '2025-06-25 23:19:43'),
(520, 33, '11:30:00', 0, NULL, '2025-06-25 23:19:43'),
(521, 33, '13:00:00', 0, NULL, '2025-06-25 23:19:43'),
(522, 33, '13:30:00', 0, NULL, '2025-06-25 23:19:43'),
(523, 33, '14:00:00', 0, NULL, '2025-06-25 23:19:43'),
(524, 33, '14:30:00', 0, NULL, '2025-06-25 23:19:43'),
(525, 33, '15:00:00', 0, NULL, '2025-06-25 23:19:43'),
(526, 33, '15:30:00', 0, NULL, '2025-06-25 23:19:43'),
(527, 33, '16:00:00', 0, NULL, '2025-06-25 23:19:43'),
(528, 33, '16:30:00', 0, NULL, '2025-06-25 23:19:43'),
(529, 34, '8:00:00', 0, NULL, '2025-06-25 23:19:43'),
(530, 34, '8:30:00', 0, NULL, '2025-06-25 23:19:43'),
(531, 34, '9:00:00', 0, NULL, '2025-06-25 23:19:43'),
(532, 34, '9:30:00', 0, NULL, '2025-06-25 23:19:43'),
(533, 34, '10:00:00', 0, NULL, '2025-06-25 23:19:43'),
(534, 34, '10:30:00', 0, NULL, '2025-06-25 23:19:43'),
(535, 34, '11:00:00', 0, NULL, '2025-06-25 23:19:43'),
(536, 34, '11:30:00', 0, NULL, '2025-06-25 23:19:43'),
(537, 34, '13:00:00', 0, NULL, '2025-06-25 23:19:43'),
(538, 34, '13:30:00', 0, NULL, '2025-06-25 23:19:43'),
(539, 34, '14:00:00', 0, NULL, '2025-06-25 23:19:44'),
(540, 34, '14:30:00', 0, NULL, '2025-06-25 23:19:44'),
(541, 34, '15:00:00', 0, NULL, '2025-06-25 23:19:44'),
(542, 34, '15:30:00', 0, NULL, '2025-06-25 23:19:44'),
(543, 34, '16:00:00', 0, NULL, '2025-06-25 23:19:44'),
(544, 34, '16:30:00', 0, NULL, '2025-06-25 23:19:44'),
(545, 35, '8:00:00', 0, NULL, '2025-06-25 23:19:44'),
(546, 35, '8:30:00', 0, NULL, '2025-06-25 23:19:44'),
(547, 35, '9:00:00', 0, NULL, '2025-06-25 23:19:44'),
(548, 35, '9:30:00', 0, NULL, '2025-06-25 23:19:44'),
(549, 35, '10:00:00', 0, NULL, '2025-06-25 23:19:44'),
(550, 35, '10:30:00', 0, NULL, '2025-06-25 23:19:44'),
(551, 35, '11:00:00', 0, NULL, '2025-06-25 23:19:44'),
(552, 35, '11:30:00', 0, NULL, '2025-06-25 23:19:44'),
(553, 35, '13:00:00', 0, NULL, '2025-06-25 23:19:44'),
(554, 35, '13:30:00', 0, NULL, '2025-06-25 23:19:44'),
(555, 35, '14:00:00', 0, NULL, '2025-06-25 23:19:44'),
(556, 35, '14:30:00', 0, NULL, '2025-06-25 23:19:44'),
(557, 35, '15:00:00', 0, NULL, '2025-06-25 23:19:44'),
(558, 35, '15:30:00', 0, NULL, '2025-06-25 23:19:44'),
(559, 35, '16:00:00', 0, NULL, '2025-06-25 23:19:44'),
(560, 35, '16:30:00', 0, NULL, '2025-06-25 23:19:44'),
(561, 36, '8:00:00', 0, NULL, '2025-06-25 23:19:44'),
(562, 36, '8:30:00', 0, NULL, '2025-06-25 23:19:44'),
(563, 36, '9:00:00', 0, NULL, '2025-06-25 23:19:44'),
(564, 36, '9:30:00', 0, NULL, '2025-06-25 23:19:44'),
(565, 36, '10:00:00', 0, NULL, '2025-06-25 23:19:44'),
(566, 36, '10:30:00', 0, NULL, '2025-06-25 23:19:44'),
(567, 36, '11:00:00', 0, NULL, '2025-06-25 23:19:44'),
(568, 36, '11:30:00', 0, NULL, '2025-06-25 23:19:44'),
(569, 36, '13:00:00', 0, NULL, '2025-06-25 23:19:44'),
(570, 36, '13:30:00', 0, NULL, '2025-06-25 23:19:44'),
(571, 36, '14:00:00', 0, NULL, '2025-06-25 23:19:44'),
(572, 36, '14:30:00', 0, NULL, '2025-06-25 23:19:44'),
(573, 36, '15:00:00', 0, NULL, '2025-06-25 23:19:44'),
(574, 36, '15:30:00', 0, NULL, '2025-06-25 23:19:44'),
(575, 36, '16:00:00', 0, NULL, '2025-06-25 23:19:44'),
(576, 36, '16:30:00', 0, NULL, '2025-06-25 23:19:44'),
(577, 37, '8:00:00', 0, NULL, '2025-06-25 23:19:44'),
(578, 37, '8:30:00', 0, NULL, '2025-06-25 23:19:44'),
(579, 37, '9:00:00', 0, NULL, '2025-06-25 23:19:44'),
(580, 37, '9:30:00', 0, NULL, '2025-06-25 23:19:44'),
(581, 37, '10:00:00', 0, NULL, '2025-06-25 23:19:44'),
(582, 37, '10:30:00', 0, NULL, '2025-06-25 23:19:44'),
(583, 37, '11:00:00', 0, NULL, '2025-06-25 23:19:44'),
(584, 37, '11:30:00', 0, NULL, '2025-06-25 23:19:44'),
(585, 37, '13:00:00', 0, NULL, '2025-06-25 23:19:44'),
(586, 37, '13:30:00', 0, NULL, '2025-06-25 23:19:44'),
(587, 37, '14:00:00', 0, NULL, '2025-06-25 23:19:44'),
(588, 37, '14:30:00', 0, NULL, '2025-06-25 23:19:44'),
(589, 37, '15:00:00', 0, NULL, '2025-06-25 23:19:44'),
(590, 37, '15:30:00', 0, NULL, '2025-06-25 23:19:44'),
(591, 37, '16:00:00', 0, NULL, '2025-06-25 23:19:44'),
(592, 37, '16:30:00', 0, NULL, '2025-06-25 23:19:44'),
(593, 38, '8:00:00', 0, NULL, '2025-06-25 23:19:44'),
(594, 38, '8:30:00', 0, NULL, '2025-06-25 23:19:44'),
(595, 38, '9:00:00', 0, NULL, '2025-06-25 23:19:44'),
(596, 38, '9:30:00', 0, NULL, '2025-06-25 23:19:44'),
(597, 38, '10:00:00', 0, NULL, '2025-06-25 23:19:44'),
(598, 38, '10:30:00', 0, NULL, '2025-06-25 23:19:44'),
(599, 38, '11:00:00', 0, NULL, '2025-06-25 23:19:44'),
(600, 38, '11:30:00', 0, NULL, '2025-06-25 23:19:44'),
(601, 38, '13:00:00', 0, NULL, '2025-06-25 23:19:44'),
(602, 38, '13:30:00', 0, NULL, '2025-06-25 23:19:44'),
(603, 38, '14:00:00', 0, NULL, '2025-06-25 23:19:44'),
(604, 38, '14:30:00', 0, NULL, '2025-06-25 23:19:44'),
(605, 38, '15:00:00', 0, NULL, '2025-06-25 23:19:44'),
(606, 38, '15:30:00', 0, NULL, '2025-06-25 23:19:44'),
(607, 38, '16:00:00', 0, NULL, '2025-06-25 23:19:44'),
(608, 38, '16:30:00', 0, NULL, '2025-06-25 23:19:44'),
(609, 39, '8:00:00', 0, NULL, '2025-06-25 23:19:44'),
(610, 39, '8:30:00', 0, NULL, '2025-06-25 23:19:44'),
(611, 39, '9:00:00', 0, NULL, '2025-06-25 23:19:44'),
(612, 39, '9:30:00', 0, NULL, '2025-06-25 23:19:44'),
(613, 39, '10:00:00', 0, NULL, '2025-06-25 23:19:44'),
(614, 39, '10:30:00', 0, NULL, '2025-06-25 23:19:44'),
(615, 39, '11:00:00', 0, NULL, '2025-06-25 23:19:44'),
(616, 39, '11:30:00', 0, NULL, '2025-06-25 23:19:44'),
(617, 39, '13:00:00', 0, NULL, '2025-06-25 23:19:44'),
(618, 39, '13:30:00', 0, NULL, '2025-06-25 23:19:44'),
(619, 39, '14:00:00', 0, NULL, '2025-06-25 23:19:44'),
(620, 39, '14:30:00', 0, NULL, '2025-06-25 23:19:44'),
(621, 39, '15:00:00', 0, NULL, '2025-06-25 23:19:44'),
(622, 39, '15:30:00', 0, NULL, '2025-06-25 23:19:44'),
(623, 39, '16:00:00', 0, NULL, '2025-06-25 23:19:44'),
(624, 39, '16:30:00', 0, NULL, '2025-06-25 23:19:44'),
(625, 40, '8:00:00', 0, NULL, '2025-06-25 23:19:44'),
(626, 40, '8:30:00', 0, NULL, '2025-06-25 23:19:44'),
(627, 40, '9:00:00', 0, NULL, '2025-06-25 23:19:44'),
(628, 40, '9:30:00', 0, NULL, '2025-06-25 23:19:44'),
(629, 40, '10:00:00', 0, NULL, '2025-06-25 23:19:44'),
(630, 40, '10:30:00', 0, NULL, '2025-06-25 23:19:44'),
(631, 40, '11:00:00', 0, NULL, '2025-06-25 23:19:44'),
(632, 40, '11:30:00', 0, NULL, '2025-06-25 23:19:44'),
(633, 40, '13:00:00', 0, NULL, '2025-06-25 23:19:44'),
(634, 40, '13:30:00', 0, NULL, '2025-06-25 23:19:44'),
(635, 40, '14:00:00', 0, NULL, '2025-06-25 23:19:44'),
(636, 40, '14:30:00', 0, NULL, '2025-06-25 23:19:44'),
(637, 40, '15:00:00', 0, NULL, '2025-06-25 23:19:44'),
(638, 40, '15:30:00', 0, NULL, '2025-06-25 23:19:44'),
(639, 40, '16:00:00', 0, NULL, '2025-06-25 23:19:44'),
(640, 40, '16:30:00', 0, NULL, '2025-06-25 23:19:44'),
(641, 41, '8:00:00', 0, NULL, '2025-06-25 23:19:44'),
(642, 41, '8:30:00', 0, NULL, '2025-06-25 23:19:44'),
(643, 41, '9:00:00', 0, NULL, '2025-06-25 23:19:44'),
(644, 41, '9:30:00', 0, NULL, '2025-06-25 23:19:44'),
(645, 41, '10:00:00', 0, NULL, '2025-06-25 23:19:44'),
(646, 41, '10:30:00', 0, NULL, '2025-06-25 23:19:44'),
(647, 41, '11:00:00', 0, NULL, '2025-06-25 23:19:44'),
(648, 41, '11:30:00', 0, NULL, '2025-06-25 23:19:44'),
(649, 41, '13:00:00', 0, NULL, '2025-06-25 23:19:44'),
(650, 41, '13:30:00', 0, NULL, '2025-06-25 23:19:44'),
(651, 41, '14:00:00', 0, NULL, '2025-06-25 23:19:44'),
(652, 41, '14:30:00', 0, NULL, '2025-06-25 23:19:44'),
(653, 41, '15:00:00', 0, NULL, '2025-06-25 23:19:44'),
(654, 41, '15:30:00', 0, NULL, '2025-06-25 23:19:44'),
(655, 41, '16:00:00', 0, NULL, '2025-06-25 23:19:44'),
(656, 41, '16:30:00', 0, NULL, '2025-06-25 23:19:44'),
(657, 42, '8:00:00', 0, NULL, '2025-06-25 23:19:44'),
(658, 42, '8:30:00', 0, NULL, '2025-06-25 23:19:44'),
(659, 42, '9:00:00', 0, NULL, '2025-06-25 23:19:44'),
(660, 42, '9:30:00', 0, NULL, '2025-06-25 23:19:44'),
(661, 42, '10:00:00', 0, NULL, '2025-06-25 23:19:44'),
(662, 42, '10:30:00', 0, NULL, '2025-06-25 23:19:44'),
(663, 42, '11:00:00', 0, NULL, '2025-06-25 23:19:44'),
(664, 42, '11:30:00', 0, NULL, '2025-06-25 23:19:44'),
(665, 42, '13:00:00', 0, NULL, '2025-06-25 23:19:44'),
(666, 42, '13:30:00', 0, NULL, '2025-06-25 23:19:44'),
(667, 42, '14:00:00', 0, NULL, '2025-06-25 23:19:44'),
(668, 42, '14:30:00', 0, NULL, '2025-06-25 23:19:44'),
(669, 42, '15:00:00', 0, NULL, '2025-06-25 23:19:44'),
(670, 42, '15:30:00', 0, NULL, '2025-06-25 23:19:44'),
(671, 42, '16:00:00', 0, NULL, '2025-06-25 23:19:44'),
(672, 42, '16:30:00', 0, NULL, '2025-06-25 23:19:44'),
(673, 43, '8:00:00', 0, NULL, '2025-06-25 23:19:44'),
(674, 43, '8:30:00', 0, NULL, '2025-06-25 23:19:44'),
(675, 43, '9:00:00', 0, NULL, '2025-06-25 23:19:44'),
(676, 43, '9:30:00', 0, NULL, '2025-06-25 23:19:44'),
(677, 43, '10:00:00', 0, NULL, '2025-06-25 23:19:44'),
(678, 43, '10:30:00', 0, NULL, '2025-06-25 23:19:44'),
(679, 43, '11:00:00', 0, NULL, '2025-06-25 23:19:44'),
(680, 43, '11:30:00', 0, NULL, '2025-06-25 23:19:44'),
(681, 43, '13:00:00', 0, NULL, '2025-06-25 23:19:44'),
(682, 43, '13:30:00', 0, NULL, '2025-06-25 23:19:44'),
(683, 43, '14:00:00', 0, NULL, '2025-06-25 23:19:44'),
(684, 43, '14:30:00', 0, NULL, '2025-06-25 23:19:44'),
(685, 43, '15:00:00', 0, NULL, '2025-06-25 23:19:44'),
(686, 43, '15:30:00', 0, NULL, '2025-06-25 23:19:44'),
(687, 43, '16:00:00', 0, NULL, '2025-06-25 23:19:44'),
(688, 43, '16:30:00', 0, NULL, '2025-06-25 23:19:44'),
(689, 44, '8:00:00', 0, NULL, '2025-06-25 23:19:44'),
(690, 44, '8:30:00', 0, NULL, '2025-06-25 23:19:44'),
(691, 44, '9:00:00', 0, NULL, '2025-06-25 23:19:44'),
(692, 44, '9:30:00', 0, NULL, '2025-06-25 23:19:44'),
(693, 44, '10:00:00', 0, NULL, '2025-06-25 23:19:44'),
(694, 44, '10:30:00', 0, NULL, '2025-06-25 23:19:44'),
(695, 44, '11:00:00', 0, NULL, '2025-06-25 23:19:44'),
(696, 44, '11:30:00', 0, NULL, '2025-06-25 23:19:44'),
(697, 44, '13:00:00', 0, NULL, '2025-06-25 23:19:44'),
(698, 44, '13:30:00', 0, NULL, '2025-06-25 23:19:44'),
(699, 44, '14:00:00', 0, NULL, '2025-06-25 23:19:44'),
(700, 44, '14:30:00', 0, NULL, '2025-06-25 23:19:44'),
(701, 44, '15:00:00', 0, NULL, '2025-06-25 23:19:44'),
(702, 44, '15:30:00', 0, NULL, '2025-06-25 23:19:44'),
(703, 44, '16:00:00', 0, NULL, '2025-06-25 23:19:44'),
(704, 44, '16:30:00', 0, NULL, '2025-06-25 23:19:44'),
(705, 45, '8:00:00', 0, NULL, '2025-06-25 23:19:44'),
(706, 45, '8:30:00', 0, NULL, '2025-06-25 23:19:44'),
(707, 45, '9:00:00', 0, NULL, '2025-06-25 23:19:44'),
(708, 45, '9:30:00', 0, NULL, '2025-06-25 23:19:44'),
(709, 45, '10:00:00', 0, NULL, '2025-06-25 23:19:44'),
(710, 45, '10:30:00', 0, NULL, '2025-06-25 23:19:44'),
(711, 45, '11:00:00', 0, NULL, '2025-06-25 23:19:44'),
(712, 45, '11:30:00', 0, NULL, '2025-06-25 23:19:44'),
(713, 45, '13:00:00', 0, NULL, '2025-06-25 23:19:44'),
(714, 45, '13:30:00', 0, NULL, '2025-06-25 23:19:44'),
(715, 45, '14:00:00', 0, NULL, '2025-06-25 23:19:44'),
(716, 45, '14:30:00', 0, NULL, '2025-06-25 23:19:44'),
(717, 45, '15:00:00', 0, NULL, '2025-06-25 23:19:44'),
(718, 45, '15:30:00', 0, NULL, '2025-06-25 23:19:44'),
(719, 45, '16:00:00', 0, NULL, '2025-06-25 23:19:44'),
(720, 45, '16:30:00', 0, NULL, '2025-06-25 23:19:44'),
(737, 10, '8:00:00', 0, NULL, '2025-06-25 23:23:50'),
(738, 10, '8:30:00', 0, NULL, '2025-06-25 23:23:50'),
(739, 10, '9:00:00', 0, NULL, '2025-06-25 23:23:50'),
(740, 10, '9:30:00', 0, NULL, '2025-06-25 23:23:50'),
(741, 10, '10:00:00', 0, NULL, '2025-06-25 23:23:50'),
(742, 10, '10:30:00', 0, NULL, '2025-06-25 23:23:50'),
(743, 10, '11:00:00', 0, NULL, '2025-06-25 23:23:50'),
(744, 10, '11:30:00', 0, NULL, '2025-06-25 23:23:50'),
(745, 10, '13:00:00', 0, NULL, '2025-06-25 23:23:50'),
(746, 10, '13:30:00', 0, NULL, '2025-06-25 23:23:50'),
(747, 10, '14:00:00', 0, NULL, '2025-06-25 23:23:50'),
(748, 10, '14:30:00', 0, NULL, '2025-06-25 23:23:50'),
(749, 10, '15:00:00', 0, NULL, '2025-06-25 23:23:50'),
(750, 10, '15:30:00', 0, NULL, '2025-06-25 23:23:50'),
(751, 10, '16:00:00', 0, NULL, '2025-06-25 23:23:50'),
(752, 10, '16:30:00', 0, NULL, '2025-06-25 23:23:50'),
(777, 3, '9:00:00', 0, NULL, '2025-06-25 23:26:18'),
(778, 3, '9:30:00', 0, NULL, '2025-06-25 23:26:18'),
(779, 3, '10:00:00', 0, NULL, '2025-06-25 23:26:18'),
(780, 3, '10:30:00', 0, NULL, '2025-06-25 23:26:18'),
(781, 3, '11:00:00', 0, NULL, '2025-06-25 23:26:18'),
(782, 3, '11:30:00', 0, NULL, '2025-06-25 23:26:18'),
(783, 3, '12:00:00', 0, NULL, '2025-06-25 23:26:18'),
(784, 3, '13:30:00', 0, NULL, '2025-06-25 23:26:18'),
(785, 3, '14:00:00', 0, NULL, '2025-06-25 23:26:18'),
(786, 3, '14:30:00', 0, NULL, '2025-06-25 23:26:18'),
(787, 3, '15:00:00', 0, NULL, '2025-06-25 23:26:18'),
(788, 3, '15:30:00', 0, NULL, '2025-06-25 23:26:18'),
(811, 7, '8:00:00', 0, NULL, '2025-06-25 23:30:56'),
(812, 7, '8:30:00', 0, NULL, '2025-06-25 23:30:56'),
(813, 7, '9:00:00', 0, NULL, '2025-06-25 23:30:56'),
(814, 7, '9:30:00', 0, NULL, '2025-06-25 23:30:56'),
(815, 7, '10:00:00', 0, NULL, '2025-06-25 23:30:56'),
(816, 7, '10:30:00', 0, NULL, '2025-06-25 23:30:56'),
(817, 7, '11:00:00', 0, NULL, '2025-06-25 23:30:56'),
(818, 7, '11:30:00', 0, NULL, '2025-06-25 23:30:56'),
(819, 7, '13:00:00', 0, NULL, '2025-06-25 23:30:56'),
(820, 7, '13:30:00', 0, NULL, '2025-06-25 23:30:56'),
(821, 7, '14:00:00', 0, NULL, '2025-06-25 23:30:56'),
(822, 7, '14:30:00', 0, NULL, '2025-06-25 23:30:56'),
(823, 7, '15:00:00', 0, NULL, '2025-06-25 23:30:56'),
(824, 7, '15:30:00', 0, NULL, '2025-06-25 23:30:56'),
(825, 7, '16:00:00', 0, NULL, '2025-06-25 23:30:56'),
(826, 7, '16:30:00', 0, NULL, '2025-06-25 23:30:56'),
(827, 6, '8:00:00', 0, NULL, '2025-06-25 23:35:46'),
(828, 6, '8:30:00', 0, NULL, '2025-06-25 23:35:47'),
(829, 6, '9:00:00', 0, NULL, '2025-06-25 23:35:47'),
(830, 6, '9:30:00', 0, NULL, '2025-06-25 23:35:47'),
(831, 6, '10:00:00', 0, NULL, '2025-06-25 23:35:47'),
(832, 6, '10:30:00', 0, NULL, '2025-06-25 23:35:47'),
(833, 6, '11:00:00', 0, NULL, '2025-06-25 23:35:47'),
(834, 6, '11:30:00', 0, NULL, '2025-06-25 23:35:47'),
(835, 6, '13:00:00', 0, NULL, '2025-06-25 23:35:47'),
(836, 6, '13:30:00', 0, NULL, '2025-06-25 23:35:47'),
(837, 6, '14:00:00', 0, NULL, '2025-06-25 23:35:47'),
(838, 6, '14:30:00', 0, NULL, '2025-06-25 23:35:47'),
(839, 6, '15:00:00', 0, NULL, '2025-06-25 23:35:47'),
(840, 6, '15:30:00', 0, NULL, '2025-06-25 23:35:47'),
(841, 6, '16:00:00', 0, NULL, '2025-06-25 23:35:47'),
(842, 6, '16:30:00', 0, NULL, '2025-06-25 23:35:47'),
(843, 6, '17:00:00', 0, NULL, '2025-06-25 23:35:47');


-- Table: doctor_schedules
DROP TABLE IF EXISTS `doctor_schedules`;
CREATE TABLE `doctor_schedules` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `doctor_id` int(11) NOT NULL,
  `day_of_week` enum('monday','tuesday','wednesday','thursday','friday','saturday','sunday') NOT NULL,
  `start_time` time NOT NULL,
  `end_time` time NOT NULL,
  `consultation_duration` int(11) DEFAULT 30,
  `break_start` time DEFAULT NULL,
  `break_end` time DEFAULT NULL,
  `max_patients_per_day` int(11) DEFAULT 20,
  `is_active` tinyint(1) DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_doctor_day` (`doctor_id`,`day_of_week`),
  KEY `idx_doctor` (`doctor_id`)
) ENGINE=InnoDB AUTO_INCREMENT=96 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

INSERT INTO `doctor_schedules` (`id`, `doctor_id`, `day_of_week`, `start_time`, `end_time`, `consultation_duration`, `break_start`, `break_end`, `max_patients_per_day`, `is_active`, `created_at`, `updated_at`) VALUES
(71, 2, 'monday', '9:00:00', '16:00:00', 45, '12:30:00', '13:30:00', 12, 1, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(72, 2, 'tuesday', '9:00:00', '16:00:00', 45, '12:30:00', '13:30:00', 12, 1, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(73, 2, 'wednesday', '9:00:00', '16:00:00', 45, '12:30:00', '13:30:00', 12, 1, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(74, 2, 'thursday', '9:00:00', '16:00:00', 45, '12:30:00', '13:30:00', 12, 1, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(75, 2, 'friday', '9:00:00', '16:00:00', 45, '12:30:00', '13:30:00', 12, 1, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(76, 17, 'monday', '8:30:00', '16:30:00', 30, '12:00:00', '13:00:00', 14, 1, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(77, 17, 'tuesday', '8:30:00', '16:30:00', 30, '12:00:00', '13:00:00', 14, 1, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(78, 17, 'wednesday', '8:30:00', '16:30:00', 30, '12:00:00', '13:00:00', 14, 1, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(79, 17, 'thursday', '8:30:00', '16:30:00', 30, '12:00:00', '13:00:00', 14, 1, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(80, 17, 'friday', '8:30:00', '16:30:00', 30, '12:00:00', '13:00:00', 14, 1, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(81, 18, 'monday', '8:30:00', '16:30:00', 30, '12:00:00', '13:00:00', 14, 1, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(82, 18, 'tuesday', '8:30:00', '16:30:00', 30, '12:00:00', '13:00:00', 14, 1, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(83, 18, 'wednesday', '8:30:00', '16:30:00', 30, '12:00:00', '13:00:00', 14, 1, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(84, 18, 'thursday', '8:30:00', '16:30:00', 30, '12:00:00', '13:00:00', 14, 1, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(85, 18, 'friday', '8:30:00', '16:30:00', 30, '12:00:00', '13:00:00', 14, 1, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(86, 16, 'monday', '8:30:00', '16:30:00', 30, '12:00:00', '13:00:00', 14, 1, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(87, 16, 'tuesday', '8:30:00', '16:30:00', 30, '12:00:00', '13:00:00', 14, 1, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(88, 16, 'wednesday', '8:30:00', '16:30:00', 30, '12:00:00', '13:00:00', 14, 1, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(89, 16, 'thursday', '8:30:00', '16:30:00', 30, '12:00:00', '13:00:00', 14, 1, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(90, 16, 'friday', '8:30:00', '16:30:00', 30, '12:00:00', '13:00:00', 14, 1, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(91, 11, 'monday', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(92, 11, 'tuesday', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(93, 11, 'wednesday', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(94, 11, 'thursday', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(95, 11, 'friday', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, '2025-06-21 00:01:33', '2025-06-21 00:01:33');


-- Table: drug_interactions
DROP TABLE IF EXISTS `drug_interactions`;
CREATE TABLE `drug_interactions` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `medication1_id` int(11) NOT NULL,
  `medication2_id` int(11) NOT NULL,
  `interaction_type` enum('major','moderate','minor') DEFAULT 'moderate',
  `description` text DEFAULT NULL,
  `recommendation` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_interaction` (`medication1_id`,`medication2_id`),
  KEY `medication2_id` (`medication2_id`),
  CONSTRAINT `drug_interactions_ibfk_1` FOREIGN KEY (`medication1_id`) REFERENCES `medications` (`id`),
  CONSTRAINT `drug_interactions_ibfk_2` FOREIGN KEY (`medication2_id`) REFERENCES `medications` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

INSERT INTO `drug_interactions` (`id`, `medication1_id`, `medication2_id`, `interaction_type`, `description`, `recommendation`, `created_at`) VALUES
(1, 2, 3, 'moderate', 'Risque d\'augmentation des effets anticoagulants', 'Surveiller les signes de saignement', '2025-06-20 16:30:25'),
(2, 3, 4, 'major', 'Risque d\'ulcération gastrique majeur', 'Éviter l\'association, prescrire un protecteur gastrique', '2025-06-20 16:30:25'),
(3, 1, 5, 'minor', 'Interaction mineure', 'Pas de précaution particulière', '2025-06-20 16:30:25');


-- Table: financial_reports
DROP TABLE IF EXISTS `financial_reports`;
CREATE TABLE `financial_reports` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `report_type` enum('daily','weekly','monthly','yearly','custom') NOT NULL,
  `report_date` date NOT NULL,
  `start_date` date NOT NULL,
  `end_date` date NOT NULL,
  `total_revenue` decimal(15,2) DEFAULT 0.00,
  `consultation_revenue` decimal(15,2) DEFAULT 0.00,
  `lab_revenue` decimal(15,2) DEFAULT 0.00,
  `hospitalisation_revenue` decimal(15,2) DEFAULT 0.00,
  `total_pending` decimal(15,2) DEFAULT 0.00,
  `total_transactions` int(11) DEFAULT 0,
  `generated_by` bigint(20) unsigned DEFAULT NULL,
  `report_data` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`report_data`)),
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `generated_by` (`generated_by`),
  KEY `idx_report_date` (`report_date`),
  KEY `idx_report_type` (`report_type`),
  CONSTRAINT `financial_reports_ibfk_1` FOREIGN KEY (`generated_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

INSERT INTO `financial_reports` (`id`, `report_type`, `report_date`, `start_date`, `end_date`, `total_revenue`, `consultation_revenue`, `lab_revenue`, `hospitalisation_revenue`, `total_pending`, `total_transactions`, `generated_by`, `report_data`, `created_at`) VALUES
(1, 'daily', '2025-06-19', '2025-06-19', '2025-06-19', '429000.00', '231000.00', '155000.00', '43000.00', '206000.00', 30, 1, ', '2025-06-19 22:35:47');


-- Table: hospitalisation_bill_items
DROP TABLE IF EXISTS `hospitalisation_bill_items`;
CREATE TABLE `hospitalisation_bill_items` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `bill_id` bigint(20) unsigned NOT NULL,
  `service_type` enum('room_day','lab_test','medication','medical_act','consultation','nursing_care','other') NOT NULL,
  `service_id` bigint(20) unsigned DEFAULT NULL,
  `description` text NOT NULL,
  `quantity` int(11) NOT NULL DEFAULT 1,
  `unit_price` decimal(10,2) NOT NULL,
  `total_price` decimal(10,2) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `paid` tinyint(1) DEFAULT 0,
  PRIMARY KEY (`id`),
  KEY `bill_id` (`bill_id`),
  KEY `idx_bill_items_type` (`service_type`),
  CONSTRAINT `hospitalisation_bill_items_ibfk_1` FOREIGN KEY (`bill_id`) REFERENCES `hospitalisation_bills` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=1015 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

INSERT INTO `hospitalisation_bill_items` (`id`, `bill_id`, `service_type`, `service_id`, `description`, `quantity`, `unit_price`, `total_price`, `created_at`, `paid`) VALUES
(3, 1, 'other', 8, 'Kinésithérapie en chambre', 1, '12000.00', '12000.00', '2025-05-25 20:54:29', 1),
(4, 2, 'other', 6, 'ECG au lit', 1, '12000.00', '12000.00', '2025-05-25 21:36:01', 1),
(5, 2, 'other', 8, 'Kinésithérapie en chambre', 1, '12000.00', '12000.00', '2025-05-25 21:36:50', 1),
(7, 1, 'nursing_care', 9, ', 1, '5000.00', '5000.00', '2025-05-26 15:48:52', 1),
(10, 1, 'nursing_care', 4, ', 2, '2000.00', '4000.00', '2025-05-26 15:59:17', 1),
(13, 3, 'medical_act', 6, ', 1, '12000.00', '12000.00', '2025-05-26 16:46:04', 0),
(14, 3, 'nursing_care', 3, ', 1, '5000.00', '5000.00', '2025-05-26 16:46:10', 0),
(31, 1, 'consultation', 5, ', 1, '15000.00', '15000.00', '2025-05-28 04:13:17', 1),
(32, 3, 'medical_act', 7, ', 1, '8000.00', '8000.00', '2025-05-28 04:40:26', 0),
(33, 3, 'nursing_care', 4, ', 1, '2000.00', '2000.00', '2025-05-28 04:40:35', 0),
(34, 3, 'nursing_care', 10, ', 1, '20000.00', '20000.00', '2025-05-28 07:08:51', 0),
(35, 1, 'medical_act', 6, ', 2, '12000.00', '24000.00', '2025-05-28 10:13:58', 1),
(36, 2, 'nursing_care', 1, ', 3, '3000.00', '9000.00', '2025-05-28 10:39:27', 1),
(37, 1, 'medical_act', 7, ', 1, '8000.00', '8000.00', '2025-05-28 10:56:31', 1),
(41, 2, 'nursing_care', 3, ', 1, '5000.00', '5000.00', '2025-05-29 16:56:25', 0),
(42, 2, 'nursing_care', 10, ', 1, '20000.00', '20000.00', '2025-05-29 16:56:33', 0),
(44, 4, 'medical_act', 6, ', 2, '12000.00', '24000.00', '2025-05-29 16:57:16', 0),
(45, 4, 'nursing_care', 3, ', 3, '5000.00', '15000.00', '2025-05-29 16:57:42', 0),
(46, 1, 'nursing_care', 3, ', 3, '5000.00', '15000.00', '2025-05-29 16:58:43', 0),
(47, 2, 'consultation', 5, ', 3, '15000.00', '45000.00', '2025-05-29 16:59:01', 0),
(49, 6, 'nursing_care', 4, ', 1, '2000.00', '2000.00', '2025-05-30 00:22:11', 0),
(50, 6, 'medical_act', 6, ', 1, '12000.00', '12000.00', '2025-05-30 00:22:23', 0),
(51, 6, 'consultation', 5, ', 1, '15000.00', '15000.00', '2025-05-30 00:22:31', 0),
(53, 4, 'nursing_care', 9, ', 1, '5000.00', '5000.00', '2025-05-30 00:23:00', 0),
(54, 4, 'nursing_care', 2, ', 1, '2000.00', '2000.00', '2025-05-30 00:23:06', 0),
(56, 3, 'consultation', 5, ', 1, '15000.00', '15000.00', '2025-05-30 00:33:49', 0),
(59, 5, 'nursing_care', 4, ', 3, '2000.00', '6000.00', '2025-05-30 00:34:44', 0),
(935, 1, 'nursing_care', 1, ', 1, '3000.00', '3000.00', '2025-06-26 16:43:14', 0),
(936, 1, 'nursing_care', 1, ', 1, '3000.00', '3000.00', '2025-06-26 16:43:18', 0),
(937, 1, 'nursing_care', 1, ', 1, '3000.00', '3000.00', '2025-06-26 16:43:22', 0),
(944, 1, 'nursing_care', 1, ', 1, '3000.00', '3000.00', '2025-06-26 16:45:32', 0),
(953, 27, 'nursing_care', 4, ', 2, '2000.00', '4000.00', '2025-06-26 17:09:17', 0),
(976, 4, 'room_day', 1, 'Chambre - Jour 1 (25/05/2025)', 1, '25000.00', '25000.00', '2025-05-25 00:00:00', 0),
(977, 27, 'room_day', 1, 'Chambre - Jour 1 (25/06/2025)', 1, '25000.00', '25000.00', '2025-06-25 21:17:23', 0),
(978, 28, 'room_day', 10, 'Chambre - Jour 1 (25/06/2025)', 1, '25000.00', '25000.00', '2025-06-25 21:23:39', 0),
(979, 29, 'room_day', 1, 'Chambre - Jour 1 (25/06/2025)', 1, '25000.00', '25000.00', '2025-06-25 21:46:38', 0),
(980, 11, 'room_day', 1, 'Chambre - Jour 1 (25/06/2025)', 1, '25000.00', '25000.00', '2025-06-25 21:51:09', 0),
(981, 14, 'room_day', 9, 'Chambre - Jour 1 (25/06/2025)', 1, '25000.00', '25000.00', '2025-06-25 21:52:34', 0),
(994, 1, 'nursing_care', 1, 'Test service médecin', 1, '3000.00', '3000.00', '2025-06-26 17:38:03', 0),
(997, 14, 'nursing_care', 11, ', 1, '3000.00', '3000.00', '2025-06-26 17:39:10', 0),
(1007, 11, 'nursing_care', 11, ', 1, '3000.00', '3000.00', '2025-06-26 17:39:42', 0);


-- Table: hospitalisation_bills
DROP TABLE IF EXISTS `hospitalisation_bills`;
CREATE TABLE `hospitalisation_bills` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `hospitalisation_id` int(11) NOT NULL,
  `total_amount` decimal(10,2) NOT NULL DEFAULT 0.00,
  `status` enum('pending','partially_paid','paid') DEFAULT 'pending',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `hospitalisation_id` (`hospitalisation_id`),
  KEY `idx_hosp_bills_status` (`status`),
  CONSTRAINT `hospitalisation_bills_ibfk_1` FOREIGN KEY (`hospitalisation_id`) REFERENCES `hospitalisations` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=30 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

INSERT INTO `hospitalisation_bills` (`id`, `hospitalisation_id`, `total_amount`, `status`, `created_at`, `updated_at`) VALUES
(1, 1, '98000.00', 'partially_paid', '2025-05-25 20:43:42', '2025-06-26 17:38:03'),
(2, 2, '2605000.00', 'paid', '2025-05-25 21:36:01', '2025-06-18 07:04:56'),
(3, 3, '212000.00', 'partially_paid', '2025-05-26 16:45:57', '2025-05-30 00:33:49'),
(4, 6, '196000.00', 'paid', '2025-05-28 02:42:44', '2025-05-30 00:23:06'),
(5, 9, '156000.00', 'partially_paid', '2025-05-28 02:42:55', '2025-05-30 00:34:44'),
(6, 10, '479000.00', 'pending', '2025-05-30 00:05:18', '2025-06-04 15:26:22'),
(11, 16, '28000.00', 'pending', '2025-06-25 21:51:09', '2025-06-26 17:39:42'),
(14, 17, '28000.00', 'pending', '2025-06-25 21:52:34', '2025-06-26 17:39:10'),
(27, 11, '4000.00', 'pending', '2025-06-25 22:22:37', '2025-06-26 17:09:17'),
(28, 12, '50000.00', 'pending', '2025-06-25 22:23:39', '2025-06-25 22:23:39'),
(29, 14, '50000.00', 'pending', '2025-06-25 22:23:39', '2025-06-25 22:23:39');


-- Table: hospitalisation_payments
DROP TABLE IF EXISTS `hospitalisation_payments`;
CREATE TABLE `hospitalisation_payments` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `bill_id` bigint(20) unsigned NOT NULL,
  `amount` decimal(10,2) NOT NULL,
  `payment_method` enum('cash','card','insurance','other') NOT NULL,
  `cashier_id` bigint(20) unsigned NOT NULL,
  `reference_number` varchar(50) DEFAULT NULL,
  `notes` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `status` varchar(32) DEFAULT 'pending',
  `payer_name` varchar(100) DEFAULT NULL,
  `completed_at` timestamp NULL DEFAULT NULL,
  `payment_date` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `cashier_id` (`cashier_id`),
  KEY `idx_hosp_payments_bill` (`bill_id`),
  CONSTRAINT `hospitalisation_payments_ibfk_1` FOREIGN KEY (`bill_id`) REFERENCES `hospitalisation_bills` (`id`),
  CONSTRAINT `hospitalisation_payments_ibfk_2` FOREIGN KEY (`cashier_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=36 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

INSERT INTO `hospitalisation_payments` (`id`, `bill_id`, `amount`, `payment_method`, `cashier_id`, `reference_number`, `notes`, `created_at`, `status`, `payer_name`, `completed_at`, `payment_date`) VALUES
(15, 2, '26000.00', 'cash', 9, NULL, NULL, '2025-05-25 21:48:11', 'completed', 'cc', '2025-05-25 21:48:11', '2025-06-19 22:35:47'),
(16, 1, '17000.00', 'cash', 9, NULL, NULL, '2025-05-25 21:48:44', 'completed', 'cc', '2025-05-25 21:48:44', '2025-06-19 22:35:47'),
(17, 5, '100000.00', 'cash', 9, 'nono', ', '2025-05-28 04:02:27', 'pending', NULL, NULL, '2025-06-19 22:35:47'),
(18, 4, '100000.00', 'cash', 9, 'nono', ', '2025-05-28 04:02:40', 'pending', NULL, NULL, '2025-06-19 22:35:47'),
(19, 1, '169000.00', 'cash', 9, 'nono', ', '2025-05-28 04:02:53', 'pending', NULL, NULL, '2025-06-19 22:35:47'),
(20, 3, '147000.00', 'cash', 9, 'cc', ', '2025-05-28 10:12:26', 'pending', NULL, NULL, '2025-06-19 22:35:47'),
(21, 2, '109000.00', 'cash', 9, 'xx', ', '2025-05-28 10:49:01', 'pending', NULL, NULL, '2025-06-19 22:35:47'),
(22, 1, '79000.00', 'cash', 9, 'cc', ', '2025-05-28 10:49:45', 'pending', NULL, NULL, '2025-06-19 22:35:47'),
(23, 1, '8000.00', 'cash', 9, 'cc', ', '2025-05-28 10:56:49', 'pending', NULL, NULL, '2025-06-19 22:35:47'),
(24, 1, '40000.00', 'cash', 9, 'cc', ', '2025-05-29 16:38:13', 'pending', NULL, NULL, '2025-06-19 22:35:47'),
(25, 1, '45000.00', 'cash', 9, 'cc', ', '2025-05-29 16:38:36', 'pending', NULL, NULL, '2025-06-19 22:35:47'),
(26, 1, '45000.00', 'cash', 9, 'cc', ', '2025-05-29 16:38:56', 'pending', NULL, NULL, '2025-06-19 22:35:47'),
(27, 1, '44000.00', 'cash', 9, 'cc', ', '2025-05-29 16:39:50', 'pending', NULL, NULL, '2025-06-19 22:35:47'),
(28, 2, '100000.00', 'cash', 9, 'cc', ', '2025-05-29 16:47:35', 'pending', NULL, NULL, '2025-06-19 22:35:47'),
(29, 2, '12000.00', 'cash', 9, 'cc', ', '2025-05-29 16:47:41', 'pending', NULL, NULL, '2025-06-19 22:35:47'),
(30, 2, '12000.00', 'cash', 9, 'cc', ', '2025-05-29 16:47:47', 'pending', NULL, NULL, '2025-06-19 22:35:47'),
(31, 2, '2000.00', 'cash', 9, 'cc', ', '2025-05-29 16:47:55', 'pending', NULL, NULL, '2025-06-19 22:35:47'),
(32, 2, '100000.00', 'cash', 9, 'cc', ', '2025-05-29 16:48:09', 'pending', NULL, NULL, '2025-06-19 22:35:47'),
(33, 2, '100000.00', 'cash', 9, 'cc', ', '2025-05-29 16:48:28', 'pending', NULL, NULL, '2025-06-19 22:35:47'),
(34, 2, '100000.00', 'cash', 9, 'cc', ', '2025-05-29 16:48:50', 'pending', NULL, NULL, '2025-06-19 22:35:47'),
(35, 1, '12000.00', 'cash', 9, 'cc', ', '2025-05-29 16:52:08', 'pending', NULL, NULL, '2025-06-19 22:35:47');


-- Table: hospitalisation_services
DROP TABLE IF EXISTS `hospitalisation_services`;
CREATE TABLE `hospitalisation_services` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `price` decimal(10,2) NOT NULL,
  `category` enum('medical_act','consultation','nursing_care','other') NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

INSERT INTO `hospitalisation_services` (`id`, `name`, `description`, `price`, `category`, `created_at`) VALUES
(1, 'Pose de Perfusion', 'Installation d\'une perfusion intraveineuse', '3000.00', 'nursing_care', '2025-05-23 12:58:23'),
(2, 'Pansement Simple', 'Changement de pansement basique', '2000.00', 'nursing_care', '2025-05-23 12:58:23'),
(3, 'Pansement Complexe', 'Soin de plaie complexe', '5000.00', 'nursing_care', '2025-05-23 12:58:23'),
(4, 'Injection IM/IV', 'Administration de médicament par injection', '2000.00', 'nursing_care', '2025-05-23 12:58:23'),
(5, 'Consultation Spécialiste', 'Visite d\'un médecin spécialiste', '15000.00', 'consultation', '2025-05-23 12:58:23'),
(6, 'ECG au lit', 'Électrocardiogramme en chambre', '12000.00', 'medical_act', '2025-05-23 12:58:23'),
(7, 'Oxygénothérapie', 'Administration d\'oxygène', '8000.00', 'medical_act', '2025-05-23 12:58:23'),
(8, 'Kinésithérapie en chambre', 'Séance de kinésithérapie', '12000.00', 'medical_act', '2025-05-23 12:58:23'),
(9, 'Aspiration bronchique', 'Aspiration des sécrétions bronchiques', '5000.00', 'nursing_care', '2025-05-23 12:58:23'),
(10, 'Surveillance intensive', 'Surveillance rapprochée sur 24h', '20000.00', 'nursing_care', '2025-05-23 12:58:23'),
(11, 'Pose de Perfusion', 'Installation d\'une perfusion intraveineuse', '3000.00', 'nursing_care', '2025-06-19 20:06:45'),
(12, 'Pansement Simple', 'Changement de pansement basique', '2000.00', 'nursing_care', '2025-06-19 20:06:45'),
(13, 'Consultation Spécialiste', 'Visite d\'un médecin spécialiste', '15000.00', 'consultation', '2025-06-19 20:06:45'),
(14, 'ECG au lit', 'Électrocardiogramme en chambre', '12000.00', 'medical_act', '2025-06-19 20:06:45'),
(15, 'Surveillance intensive', 'Surveillance rapprochée sur 24h', '20000.00', 'nursing_care', '2025-06-19 20:06:45');


-- Table: hospitalisations
DROP TABLE IF EXISTS `hospitalisations`;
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

INSERT INTO `hospitalisations` (`id`, `visit_id`, `service`, `room_id`, `bed_id`, `doctor_id`, `notes`, `admission_date`, `discharge_date`, `discharge_notes`, `discharge_summary`, `discharged_by`, `status`, `created_at`, `updated_at`, `reason`, `care_type`, `medical_history`, `allergies`, `companion_name`, `companion_phone`, `expected_duration`, `medical_condition`, `special_instructions`, `payment_status`) VALUES
(1, 1, 'Pédiatrie', 2, 3, 11, 'Avant le repas : 1,35 g/L

Après le repas (2h postprandial) : 2,10 g/L', '2025-05-25 00:00:00', '2025-05-30 08:44:04', ', ', 11, 'active', '2025-05-25 19:35:58', '2025-05-30 08:44:04', 'malade', 'programmee', 'Avant le repas : 1,35 g/L

Après le repas (2h postprandial) : 2,10 g/L', 'Avant le repas : 1,35 g/L

Après le repas (2h postprandial) : 2,10 g/L', 'nono', '695870231', 6, 'Avant le repas : 1,35 g/L

Après le repas (2h postprandial) : 2,10 g/L', 'Avant le repas : 1,35 g/L

Après le repas (2h postprandial) : 2,10 g/L', 'paid'),
(2, 3, 'Pédiatrie', 8, 17, 11, 'Valeur trouvée : 1,25 g/L (soit 6,9 mmol/L)

Interprétation : Glycémie élevée à jeun → hyperglycémie modérée, compatible avec une intolérance au glucose (prédiabète).', '2025-05-25 00:00:00', '2025-06-18 13:10:37', ', 'test terminé', 11, 'discharged', '2025-05-25 19:40:41', '2025-06-18 13:10:37', 'malade', 'programmee', 'Valeur trouvée : 1,25 g/L (soit 6,9 mmol/L)

Interprétation : Glycémie élevée à jeun → hyperglycémie modérée, compatible avec une intolérance au glucose (prédiabète).', 'Valeur trouvée : 1,25 g/L (soit 6,9 mmol/L)

Interprétation : Glycémie élevée à jeun → hyperglycémie modérée, compatible avec une intolérance au glucose (prédiabète).', 'nono', '695870534', 6, 'normal', 'Valeur trouvée : 1,25 g/L (soit 6,9 mmol/L)

Interprétation : Glycémie élevée à jeun → hyperglycémie modérée, compatible avec une intolérance au glucose (prédiabète).', 'paid'),
(3, 2, 'Neurologie', 1, 2, 11, 'Valeur trouvée : 1,25 g/L (soit 6,9 mmol/L)

Interprétation : Glycémie élevée à jeun → hyperglycémie modérée, compatible avec une intolérance au glucose (prédiabète).', '2025-05-25 00:00:00', '2025-06-21 13:18:58', ', 'termié', 11, 'discharged', '2025-05-25 19:48:58', '2025-06-21 13:18:58', 'malade', 'programmee', 'Valeur trouvée : 1,25 g/L (soit 6,9 mmol/L)

Interprétation : Glycémie élevée à jeun → hyperglycémie modérée, compatible avec une intolérance au glucose (prédiabète).', 'Valeur trouvée : 1,25 g/L (soit 6,9 mmol/L)

Interprétation : Glycémie élevée à jeun → hyperglycémie modérée, compatible avec une intolérance au glucose (prédiabète).', 'nono', '658968574', 3, 'stable', 'Valeur trouvée : 1,25 g/L (soit 6,9 mmol/L)

Interprétation : Glycémie élevée à jeun → hyperglycémie modérée, compatible avec une intolérance au glucose (prédiabète).', 'pending'),
(6, 2, 'Neurologie', 1, 2, 11, 'Valeur trouvée : 1,25 g/L (soit 6,9 mmol/L)

Interprétation : Glycémie élevée à jeun → hyperglycémie modérée, compatible avec une intolérance au glucose (prédiabète).', '2025-05-25 00:00:00', '2025-05-30 13:48:35', 'Insuffisance cardiaque congestive : essoufflement d’effort progressif, fatigue et œdèmes des membres inférieurs, signes classiques d’insuffisance cardiaque chronique
hug.ch
.
Cardiomyopathie hypertrophique obstructive : dyspnée à l’effort, précordialgies et syncope, évoquant une hypertrophie ventriculaire gauche obstructive
msdmanuals.com
. Un souffle systolique intensifié par la manœuvre de Valsalva peut être présent.', 'Insuffisance cardiaque congestive : essoufflement d’effort progressif, fatigue et œdèmes des membres inférieurs, signes classiques d’insuffisance cardiaque chronique
hug.ch
.
Cardiomyopathie hypertrophique obstructive : dyspnée à l’effort, précordialgies et syncope, évoquant une hypertrophie ventriculaire gauche obstructive
msdmanuals.com
. Un souffle systolique intensifié par la manœuvre de Valsalva peut être présent.', 11, 'active', '2025-05-25 19:49:37', '2025-05-30 13:48:35', 'malade', 'programmee', 'Valeur trouvée : 1,25 g/L (soit 6,9 mmol/L)

Interprétation : Glycémie élevée à jeun → hyperglycémie modérée, compatible avec une intolérance au glucose (prédiabète).', 'Valeur trouvée : 1,25 g/L (soit 6,9 mmol/L)

Interprétation : Glycémie élevée à jeun → hyperglycémie modérée, compatible avec une intolérance au glucose (prédiabète).', 'nono', '658968574', 3, 'stable', 'Valeur trouvée : 1,25 g/L (soit 6,9 mmol/L)

Interprétation : Glycémie élevée à jeun → hyperglycémie modérée, compatible avec une intolérance au glucose (prédiabète).', 'pending'),
(9, 2, 'Neurologie', 1, 2, 11, 'Valeur trouvée : 1,25 g/L (soit 6,9 mmol/L)

Interprétation : Glycémie élevée à jeun → hyperglycémie modérée, compatible avec une intolérance au glucose (prédiabète).', '2025-05-25 00:00:00', '2025-06-21 13:19:26', ', 'terminé', 11, 'discharged', '2025-05-25 20:00:12', '2025-06-21 13:19:26', 'malade', 'programmee', 'Valeur trouvée : 1,25 g/L (soit 6,9 mmol/L)

Interprétation : Glycémie élevée à jeun → hyperglycémie modérée, compatible avec une intolérance au glucose (prédiabète).', 'Valeur trouvée : 1,25 g/L (soit 6,9 mmol/L)

Interprétation : Glycémie élevée à jeun → hyperglycémie modérée, compatible avec une intolérance au glucose (prédiabète).', 'nono', '658968574', 3, 'stable', 'Valeur trouvée : 1,25 g/L (soit 6,9 mmol/L)

Interprétation : Glycémie élevée à jeun → hyperglycémie modérée, compatible avec une intolérance au glucose (prédiabète).', 'pending'),
(10, 5, 'Pédiatrie', 3, 4, 11, 'Insuffisance cardiaque congestive : essoufflement d’effort progressif, fatigue et œdèmes des membres inférieurs, signes classiques d’insuffisance cardiaque chronique
hug.ch
.
Cardiomyopathie hypertrophique obstructive : dyspnée à l’effort, précordialgies et syncope, évoquant une hypertrophie ventriculaire gauche obstructive
msdmanuals.com
. Un souffle systolique intensifié par la manœuvre de Valsalva peut être présent.', '2025-05-30 00:03:57', '2025-06-17 12:00:17', ', ', 11, 'discharged', '2025-05-30 00:03:57', '2025-06-17 12:00:17', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'pending'),
(11, 25, 'Cardiologie', 1, 2, 11, ', '2025-06-25 21:17:23', NULL, NULL, NULL, NULL, 'active', '2025-06-25 21:17:23', '2025-06-25 21:17:23', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'pending'),
(12, 18, 'Dermatologie', 10, 22, 11, ', '2025-06-25 21:23:39', NULL, NULL, NULL, NULL, 'active', '2025-06-25 21:23:39', '2025-06-25 21:23:39', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'pending'),
(14, 35, 'Cardiologie', 1, 1, 1, 'Test hospitalisation simple sans services', '2025-06-25 21:46:38', NULL, NULL, NULL, NULL, 'active', '2025-06-25 21:46:38', '2025-06-25 21:46:38', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'pending'),
(16, 37, 'Cardiologie', 1, 3, 1, 'Test hospitalisation avec un service additionnel', '2025-06-25 21:51:09', NULL, NULL, NULL, NULL, 'active', '2025-06-25 21:51:09', '2025-06-25 21:51:09', NULL, NULL, NULL, NULL, NULL, NULL, 3, 'Test condition médicale', 'Test instructions spéciales', 'pending'),
(17, 21, 'Réanimation', 9, 20, 11, ', '2025-06-25 21:52:34', NULL, NULL, NULL, NULL, 'active', '2025-06-25 21:52:34', '2025-06-25 21:52:34', NULL, NULL, NULL, NULL, NULL, NULL, 2, ', ', 'pending');


-- Table: inventory
DROP TABLE IF EXISTS `inventory`;
CREATE TABLE `inventory` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `medication_id` int(11) NOT NULL,
  `batch_number` varchar(100) DEFAULT NULL,
  `quantity_in_stock` int(11) NOT NULL DEFAULT 0,
  `minimum_stock` int(11) DEFAULT 10,
  `expiry_date` date DEFAULT NULL,
  `supplier` varchar(255) DEFAULT NULL,
  `purchase_price` decimal(10,2) DEFAULT NULL,
  `sale_price` decimal(10,2) DEFAULT NULL,
  `location` varchar(100) DEFAULT NULL,
  `status` enum('available','expired','recalled') DEFAULT 'available',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `medication_id` (`medication_id`),
  CONSTRAINT `inventory_ibfk_1` FOREIGN KEY (`medication_id`) REFERENCES `medications` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

INSERT INTO `inventory` (`id`, `medication_id`, `batch_number`, `quantity_in_stock`, `minimum_stock`, `expiry_date`, `supplier`, `purchase_price`, `sale_price`, `location`, `status`, `created_at`, `updated_at`) VALUES
(1, 1, 'LOT001', 500, 50, '2025-12-31', 'Pharma Distrib', '1.20', '2.50', 'Étagère A1', 'available', '2025-06-20 16:30:25', '2025-06-20 16:30:25'),
(2, 2, 'LOT002', 200, 20, '2025-06-30', 'Pharma Distrib', '4.50', '8.90', 'Étagère A2', 'available', '2025-06-20 16:30:25', '2025-06-20 16:30:25'),
(3, 3, 'LOT003', 300, 30, '2026-03-15', 'Pharma Distrib', '1.60', '3.20', 'Étagère A3', 'available', '2025-06-20 16:30:25', '2025-06-20 16:30:25'),
(4, 4, 'LOT004', 150, 25, '2025-09-20', 'Pharma Distrib', '2.05', '4.10', 'Étagère A4', 'available', '2025-06-20 16:30:25', '2025-06-20 16:30:25'),
(5, 5, 'LOT005', 100, 15, '2025-11-10', 'Pharma Distrib', '3.40', '6.80', 'Étagère B1', 'available', '2025-06-20 16:30:25', '2025-06-20 16:30:25'),
(6, 6, 'LOT006', 80, 10, '2025-08-25', 'Pharma Distrib', '1.75', '3.50', 'Étagère C1', 'available', '2025-06-20 16:30:25', '2025-06-20 16:30:25'),
(7, 7, 'LOT007', 50, 10, '2025-07-15', 'Pharma Distrib', '2.10', '4.20', 'Frigo', 'available', '2025-06-20 16:30:25', '2025-06-20 16:30:25'),
(8, 8, 'LOT008', 200, 20, '2027-01-30', 'Pharma Distrib', '0.90', '1.80', 'Étagère C2', 'available', '2025-06-20 16:30:25', '2025-06-20 16:30:25');


-- Table: invoice_templates
DROP TABLE IF EXISTS `invoice_templates`;
CREATE TABLE `invoice_templates` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `template_name` varchar(100) NOT NULL,
  `template_type` enum('consultation','laboratory','hospitalisation','general') NOT NULL,
  `header_html` text DEFAULT NULL,
  `body_html` text DEFAULT NULL,
  `footer_html` text DEFAULT NULL,
  `css_styles` text DEFAULT NULL,
  `is_default` tinyint(1) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

INSERT INTO `invoice_templates` (`id`, `template_name`, `template_type`, `header_html`, `body_html`, `footer_html`, `css_styles`, `is_default`, `created_at`, `updated_at`) VALUES
(1, 'Modèle Standard', 'general', NULL, '
        <div class="invoice-header">
            <h1>{{hospital_name}}</h1>
            <p>{{hospital_address}}</p>
            <p>Tél: {{hospital_phone}} | Email: {{hospital_email}}</p>
        </div>
        <div class="invoice-details">
            <h2>Facture N° {{invoice_number}}</h2>
            <p>Date: {{invoice_date}}</p>
            <p>Patient: {{patient_name}} ({{patient_number}})</p>
        </div>
        <table class="invoice-items">
            <thead>
                <tr><th>Description</th><th>Quantité</th><th>Prix unitaire</th><th>Total</th></tr>
            </thead>
            <tbody>
                {{invoice_items}}
            </tbody>
        </table>
        <div class="invoice-total">
            <p>Sous-total: {{subtotal}} {{currency}}</p>
            <p>TVA ({{tax_rate}}%): {{tax_amount}} {{currency}}</p>
            <p><strong>Total: {{total_amount}} {{currency}}</strong></p>
        </div>
        ', NULL, NULL, 1, '2025-06-19 22:17:27', '2025-06-19 22:17:27');


-- Table: lab_test_payments
DROP TABLE IF EXISTS `lab_test_payments`;
CREATE TABLE `lab_test_payments` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `lab_test_id` bigint(20) unsigned NOT NULL,
  `visit_id` bigint(20) unsigned NOT NULL,
  `amount` decimal(10,2) NOT NULL,
  `payment_status` enum('pending','paid','cancelled') DEFAULT 'pending',
  `payment_date` timestamp NULL DEFAULT NULL,
  `cashier_id` bigint(20) unsigned DEFAULT NULL,
  `payer_name` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `lab_test_id` (`lab_test_id`),
  KEY `visit_id` (`visit_id`),
  KEY `cashier_id` (`cashier_id`),
  CONSTRAINT `lab_test_payments_ibfk_1` FOREIGN KEY (`lab_test_id`) REFERENCES `lab_tests` (`id`),
  CONSTRAINT `lab_test_payments_ibfk_2` FOREIGN KEY (`visit_id`) REFERENCES `visits` (`id`),
  CONSTRAINT `lab_test_payments_ibfk_3` FOREIGN KEY (`cashier_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=20 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

INSERT INTO `lab_test_payments` (`id`, `lab_test_id`, `visit_id`, `amount`, `payment_status`, `payment_date`, `cashier_id`, `payer_name`) VALUES
(1, 6, 1, '15000.00', 'paid', '2025-05-28 16:45:21', 9, 'vv'),
(2, 7, 1, '8000.00', 'paid', '2025-05-28 16:49:44', 9, 'nono'),
(3, 8, 1, '7000.00', 'paid', '2025-05-28 16:49:55', 9, 'nn'),
(4, 9, 1, '15000.00', 'paid', '2025-05-28 16:50:32', 9, 'cc'),
(5, 1, 2, '15000.00', 'paid', '2025-05-28 16:56:00', 9, 'cc'),
(6, 18, 7, '20000.00', 'paid', '2025-05-28 17:08:36', 9, 'cc'),
(11, 2, 2, '5000.00', 'paid', '2025-05-28 17:15:59', 9, 'cc'),
(12, 21, 9, '6000.00', 'paid', '2025-05-28 17:18:56', 9, 'cc'),
(13, 25, 9, '20000.00', 'paid', '2025-05-28 17:19:25', 9, 'cc'),
(14, 27, 9, '8000.00', 'paid', '2025-05-28 17:20:15', 9, 'cc'),
(15, 26, 9, '5000.00', 'paid', '2025-05-29 09:50:32', 9, 'vv'),
(16, 4, 3, '8000.00', 'paid', '2025-05-29 11:05:24', 9, 'cc'),
(17, 10, 1, '8000.00', 'paid', '2025-05-29 11:05:55', 9, 'cc'),
(18, 20, 9, '15000.00', 'paid', '2025-05-29 17:02:46', 9, 'cc'),
(19, 11, 1, '8000.00', 'paid', '2025-06-20 05:05:55', 9, 'bb');


-- Table: lab_test_types
DROP TABLE IF EXISTS `lab_test_types`;
CREATE TABLE `lab_test_types` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `price` decimal(10,2) NOT NULL,
  `department` varchar(50) DEFAULT 'laboratory',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

INSERT INTO `lab_test_types` (`id`, `name`, `description`, `price`, `department`, `created_at`) VALUES
(1, 'Numération Formule Sanguine', 'Analyse complète du sang', '15000.00', 'laboratory', '2025-05-23 12:58:23'),
(2, 'Glycémie', 'Mesure du taux de sucre dans le sang', '5000.00', 'laboratory', '2025-05-23 12:58:23'),
(3, 'Créatinine', 'Évaluation de la fonction rénale', '7000.00', 'laboratory', '2025-05-23 12:58:23'),
(4, 'Test de Paludisme', 'Recherche de parasites du paludisme', '5000.00', 'laboratory', '2025-05-23 12:58:23'),
(5, 'Groupe Sanguin Rhésus', 'Détermination du groupe sanguin', '8000.00', 'laboratory', '2025-05-23 12:58:23'),
(6, 'Temps de Saignement', 'Test de coagulation', '6000.00', 'laboratory', '2025-05-23 12:58:23'),
(7, 'VIH', 'Test de dépistage du VIH', '12000.00', 'laboratory', '2025-05-23 12:58:23'),
(8, 'Hépatite B', 'Recherche du virus de l\'hépatite B', '15000.00', 'laboratory', '2025-05-23 12:58:23'),
(9, 'Électrolytes', 'Mesure des électrolytes sanguins', '20000.00', 'laboratory', '2025-05-23 12:58:23'),
(10, 'Urée Sanguine', 'Mesure de l\'urée dans le sang', '8000.00', 'laboratory', '2025-05-23 12:58:23'),
(11, 'Numération Formule Sanguine', 'Analyse complète du sang', '15000.00', 'laboratory', '2025-06-19 20:06:45'),
(12, 'Glycémie', 'Mesure du taux de sucre dans le sang', '5000.00', 'laboratory', '2025-06-19 20:06:45'),
(13, 'Créatinine', 'Évaluation de la fonction rénale', '7000.00', 'laboratory', '2025-06-19 20:06:45'),
(14, 'Test de Paludisme', 'Recherche de parasites du paludisme', '5000.00', 'laboratory', '2025-06-19 20:06:45'),
(15, 'Groupe Sanguin Rhésus', 'Détermination du groupe sanguin', '8000.00', 'laboratory', '2025-06-19 20:06:45');


-- Table: lab_tests
DROP TABLE IF EXISTS `lab_tests`;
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

INSERT INTO `lab_tests` (`id`, `visit_id`, `hospitalisation_id`, `test_type_id`, `doctor_id`, `technician_id`, `findings`, `observations`, `conclusion`, `status`, `price`, `is_paid`, `created_at`, `completed_at`, `validated_at`, `payment_date`, `invoice_number`, `payer_name`, `cashier_id`) VALUES
(1, 2, NULL, 1, 11, 13, 'Les résultats de la Numération Formule Sanguine (NFS) montrent une légère anémie hypochrome microcytaire, suggérant une carence en fer. Il serait pertinent de compléter ce bilan par un dosage de la ferritine sérique pour confirmer l\'origine martiale.', 'Les résultats de la Numération Formule Sanguine (NFS) montrent une légère anémie hypochrome microcytaire, suggérant une carence en fer. Il serait pertinent de compléter ce bilan par un dosage de la ferritine sérique pour confirmer l\'origine martiale.', 'Les résultats de la Numération Formule Sanguine (NFS) montrent une légère anémie hypochrome microcytaire, suggérant une carence en fer. Il serait pertinent de compléter ce bilan par un dosage de la ferritine sérique pour confirmer l\'origine martiale.', 'completed', '15000.00', 1, '2025-05-23 13:56:31', NULL, '2025-05-23 14:47:49', '2025-06-19 22:17:27', 'LAB-2025-000001', 'Patient', NULL),
(2, 2, NULL, 2, 11, 13, 'Les résultats de la Numération Formule Sanguine (NFS) montrent une légère anémie hypochrome microcytaire, suggérant une carence en fer. Il serait pertinent de compléter ce bilan par un dosage de la ferritine sérique pour confirmer l\'origine martiale.', 'Les résultats de la Numération Formule Sanguine (NFS) montrent une légère anémie hypochrome microcytaire, suggérant une carence en fer. Il serait pertinent de compléter ce bilan par un dosage de la ferritine sérique pour confirmer l\'origine martiale.', 'Les résultats de la Numération Formule Sanguine (NFS) montrent une légère anémie hypochrome microcytaire, suggérant une carence en fer. Il serait pertinent de compléter ce bilan par un dosage de la ferritine sérique pour confirmer l\'origine martiale.', 'paid', '5000.00', 1, '2025-05-23 13:56:31', NULL, '2025-05-23 15:08:44', '2025-06-19 22:17:27', 'LAB-2025-000002', 'Patient', NULL),
(3, 2, NULL, 5, 11, 13, 'Les résultats de la Numération Formule Sanguine (NFS) montrent une légère anémie hypochrome microcytaire, suggérant une carence en fer. Il serait pertinent de compléter ce bilan par un dosage de la ferritine sérique pour confirmer l\'origine martiale.', 'Les résultats de la Numération Formule Sanguine (NFS) montrent une légère anémie hypochrome microcytaire, suggérant une carence en fer. Il serait pertinent de compléter ce bilan par un dosage de la ferritine sérique pour confirmer l\'origine martiale.', 'Les résultats de la Numération Formule Sanguine (NFS) montrent une légère anémie hypochrome microcytaire, suggérant une carence en fer. Il serait pertinent de compléter ce bilan par un dosage de la ferritine sérique pour confirmer l\'origine martiale.', 'completed', '8000.00', 0, '2025-05-23 14:00:05', NULL, '2025-05-23 14:03:14', NULL, 'LAB-2025-000003', NULL, NULL),
(4, 3, NULL, 5, 11, 13, NULL, NULL, NULL, 'in_progress', '8000.00', 1, '2025-05-23 15:34:15', NULL, NULL, '2025-06-19 22:17:27', 'LAB-2025-000004', 'Patient', NULL),
(5, 3, NULL, 3, 11, 13, 'Ces examens permettront de confirmer l’origine pulpaire ou carieuse de la douleur et d’orienter vers un traitement conservateur (type obturation) ou endodontique (dévitalisation). Une évaluation rapide est essentielle pour éviter une aggravation de la lésion ou une infection.', 'Ces examens permettront de confirmer l’origine pulpaire ou carieuse de la douleur et d’orienter vers un traitement conservateur (type obturation) ou endodontique (dévitalisation). Une évaluation rapide est essentielle pour éviter une aggravation de la lésion ou une infection.', 'Ces examens permettront de confirmer l’origine pulpaire ou carieuse de la douleur et d’orienter vers un traitement conservateur (type obturation) ou endodontique (dévitalisation). Une évaluation rapide est essentielle pour éviter une aggravation de la lésion ou une infection.', 'completed', '7000.00', 0, '2025-05-23 15:34:15', NULL, '2025-05-23 15:35:26', NULL, 'LAB-2025-000005', NULL, NULL),
(6, 1, NULL, 1, 11, 13, 'Ces examens permettront de confirmer l’origine pulpaire ou carieuse de la douleur et d’orienter vers un traitement conservateur (type obturation) ou endodontique (dévitalisation). Une évaluation rapide est essentielle pour éviter une aggravation de la lésion ou une infection.', 'Ces examens permettront de confirmer l’origine pulpaire ou carieuse de la douleur et d’orienter vers un traitement conservateur (type obturation) ou endodontique (dévitalisation). Une évaluation rapide est essentielle pour éviter une aggravation de la lésion ou une infection.', 'Ces examens permettront de confirmer l’origine pulpaire ou carieuse de la douleur et d’orienter vers un traitement conservateur (type obturation) ou endodontique (dévitalisation). Une évaluation rapide est essentielle pour éviter une aggravation de la lésion ou une infection.', 'completed', '15000.00', 1, '2025-05-23 16:56:49', NULL, '2025-05-23 16:57:12', '2025-06-19 22:17:27', 'LAB-2025-000006', 'Patient', NULL),
(7, 1, NULL, 5, 11, 13, 'Insuffisance cardiaque congestive : essoufflement d’effort progressif, fatigue et œdèmes des membres inférieurs, signes classiques d’insuffisance cardiaque chronique
hug.ch
.
Cardiomyopathie hypertrophique obstructive : dyspnée à l’effort, précordialgies et syncope, évoquant une hypertrophie ventriculaire gauche obstructive
msdmanuals.com
. Un souffle systolique intensifié par la manœuvre de Valsalva peut être présent.', 'Insuffisance cardiaque congestive : essoufflement d’effort progressif, fatigue et œdèmes des membres inférieurs, signes classiques d’insuffisance cardiaque chronique
hug.ch
.
Cardiomyopathie hypertrophique obstructive : dyspnée à l’effort, précordialgies et syncope, évoquant une hypertrophie ventriculaire gauche obstructive
msdmanuals.com
. Un souffle systolique intensifié par la manœuvre de Valsalva peut être présent.', 'Insuffisance cardiaque congestive : essoufflement d’effort progressif, fatigue et œdèmes des membres inférieurs, signes classiques d’insuffisance cardiaque chronique
hug.ch
.
Cardiomyopathie hypertrophique obstructive : dyspnée à l’effort, précordialgies et syncope, évoquant une hypertrophie ventriculaire gauche obstructive
msdmanuals.com
. Un souffle systolique intensifié par la manœuvre de Valsalva peut être présent.', 'completed', '8000.00', 1, '2025-05-23 16:56:49', NULL, '2025-05-29 10:49:38', '2025-06-19 22:17:27', 'LAB-2025-000007', 'Patient', NULL),
(8, 1, NULL, 3, 11, 13, 'Légère anémie hypochrome microcytaire. Le taux d’hémoglobine est à 11,2 g/dL, les globules rouges sont microcytaires (VGM à 75 fL) et hypochromes (TCMH à 26 pg). Le taux de leucocytes et de plaquettes est dans les normes.', 'Suspicion de carence martiale (carence en fer), probablement liée à une alimentation inadéquate ou à une perte chronique légère. À confirmer par dosage du fer sérique et de la ferritine.', 'Suspicion de carence martiale (carence en fer), probablement liée à une alimentation inadéquate ou à une perte chronique légère. À confirmer par dosage du fer sérique et de la ferritine.', 'completed', '7000.00', 1, '2025-05-23 16:56:49', NULL, '2025-05-25 17:37:34', '2025-06-19 22:17:27', 'LAB-2025-000008', 'Patient', NULL),
(9, 1, NULL, 1, 11, 13, 'Insuffisance cardiaque congestive : essoufflement d’effort progressif, fatigue et œdèmes des membres inférieurs, signes classiques d’insuffisance cardiaque chronique
hug.ch
.
Cardiomyopathie hypertrophique obstructive : dyspnée à l’effort, précordialgies et syncope, évoquant une hypertrophie ventriculaire gauche obstructive
msdmanuals.com
. Un souffle systolique intensifié par la manœuvre de Valsalva peut être présent.', 'Insuffisance cardiaque congestive : essoufflement d’effort progressif, fatigue et œdèmes des membres inférieurs, signes classiques d’insuffisance cardiaque chronique
hug.ch
.
Cardiomyopathie hypertrophique obstructive : dyspnée à l’effort, précordialgies et syncope, évoquant une hypertrophie ventriculaire gauche obstructive
msdmanuals.com
. Un souffle systolique intensifié par la manœuvre de Valsalva peut être présent.', 'Insuffisance cardiaque congestive : essoufflement d’effort progressif, fatigue et œdèmes des membres inférieurs, signes classiques d’insuffisance cardiaque chronique
hug.ch
.
Cardiomyopathie hypertrophique obstructive : dyspnée à l’effort, précordialgies et syncope, évoquant une hypertrophie ventriculaire gauche obstructive
msdmanuals.com
. Un souffle systolique intensifié par la manœuvre de Valsalva peut être présent.', 'completed', '15000.00', 1, '2025-05-25 17:34:44', NULL, '2025-05-29 10:50:06', '2025-06-19 22:17:27', 'LAB-2025-000009', 'Patient', NULL),
(10, 1, NULL, 5, 11, 13, 'Insuffisance cardiaque congestive : essoufflement d’effort progressif, fatigue et œdèmes des membres inférieurs, signes classiques d’insuffisance cardiaque chronique
hug.ch
.
Cardiomyopathie hypertrophique obstructive : dyspnée à l’effort, précordialgies et syncope, évoquant une hypertrophie ventriculaire gauche obstructive
msdmanuals.com
. Un souffle systolique intensifié par la manœuvre de Valsalva peut être présent.', 'Insuffisance cardiaque congestive : essoufflement d’effort progressif, fatigue et œdèmes des membres inférieurs, signes classiques d’insuffisance cardiaque chronique
hug.ch
.
Cardiomyopathie hypertrophique obstructive : dyspnée à l’effort, précordialgies et syncope, évoquant une hypertrophie ventriculaire gauche obstructive
msdmanuals.com
. Un souffle systolique intensifié par la manœuvre de Valsalva peut être présent.', 'Insuffisance cardiaque congestive : essoufflement d’effort progressif, fatigue et œdèmes des membres inférieurs, signes classiques d’insuffisance cardiaque chronique
hug.ch
.
Cardiomyopathie hypertrophique obstructive : dyspnée à l’effort, précordialgies et syncope, évoquant une hypertrophie ventriculaire gauche obstructive
msdmanuals.com
. Un souffle systolique intensifié par la manœuvre de Valsalva peut être présent.', 'completed', '8000.00', 1, '2025-05-25 17:34:44', NULL, '2025-05-29 16:33:05', '2025-06-19 22:17:27', 'LAB-2025-000010', 'Patient', NULL),
(11, 1, NULL, 5, 11, NULL, NULL, NULL, NULL, 'pending', '8000.00', 1, '2025-05-25 17:58:18', NULL, NULL, NULL, 'LAB-2025-000011', NULL, NULL),
(12, 1, NULL, 2, 11, 13, 'Valeur trouv e : 1,25 g/L (soit 6,9 mmol/L)

Interpr tation : Glyc mie  lev e   jeun   hyperglyc mie mod r e, compatible avec une intol rance au glucose (pr diab te).', 'Valeur trouv e : 1,25 g/L (soit 6,9 mmol/L)

Interpr tation : Glyc mie  lev e   jeun   hyperglyc mie mod r e, compatible avec une intol rance au glucose (pr diab te).', 'Valeur trouv e : 1,25 g/L (soit 6,9 mmol/L)

Interpr tation : Glyc mie  lev e   jeun   hyperglyc mie mod r e, compatible avec une intol rance au glucose (pr diab te).', 'completed', '5000.00', 0, '2025-05-25 17:58:18', NULL, '2025-05-25 19:00:35', NULL, 'LAB-2025-000012', NULL, NULL),
(13, 3, NULL, 4, 11, 13, 'Valeur trouv e : 1,25 g/L (soit 6,9 mmol/L)

Interpr tation : Glyc mie  lev e   jeun   hyperglyc mie mod r e, compatible avec une intol rance au glucose (pr diab te).', 'Valeur trouv e : 1,25 g/L (soit 6,9 mmol/L)

Interpr tation : Glyc mie  lev e   jeun   hyperglyc mie mod r e, compatible avec une intol rance au glucose (pr diab te).', 'Valeur trouv e : 1,25 g/L (soit 6,9 mmol/L)

Interpr tation : Glyc mie  lev e   jeun   hyperglyc mie mod r e, compatible avec une intol rance au glucose (pr diab te).', 'completed', '5000.00', 0, '2025-05-25 18:42:09', NULL, '2025-05-25 19:01:23', NULL, 'LAB-2025-000013', NULL, NULL),
(14, 3, NULL, 5, 11, NULL, NULL, NULL, NULL, 'pending', '8000.00', 0, '2025-05-25 18:42:09', NULL, NULL, NULL, 'LAB-2025-000014', NULL, NULL),
(15, 8, NULL, 9, 11, 13, 'Cholestérol total : 6,4 mmol/L
LDL (mauvais cholestérol) : 4,1 mmol/L
HDL (bon cholestérol) : 1,0 mmol/L
Triglycérides : 1,8 mmol/L', 'Hypercholestérolémie modérée avec élévation du LDL-cholestérol. Ce profil lipidique augmente le risque cardiovasculaire, surtout en présence de facteurs associés (HTA, tabac, diabète). Une modification du régime alimentaire et une éventuelle statine peuvent être envisagées selon le score de risque global.', 'Hypercholestérolémie modérée avec élévation du LDL-cholestérol. Ce profil lipidique augmente le risque cardiovasculaire, surtout en présence de facteurs associés (HTA, tabac, diabète). Une modification du régime alimentaire et une éventuelle statine peuvent être envisagées selon le score de risque global.', 'completed', '20000.00', 0, '2025-05-28 12:39:46', NULL, '2025-05-28 12:40:52', NULL, 'LAB-2025-000015', NULL, NULL),
(16, 8, NULL, 5, 11, NULL, NULL, NULL, NULL, 'pending', '8000.00', 0, '2025-05-28 12:39:46', NULL, NULL, NULL, 'LAB-2025-000016', NULL, NULL),
(17, 8, NULL, 2, 11, NULL, NULL, NULL, NULL, 'pending', '5000.00', 0, '2025-05-28 12:39:46', NULL, NULL, NULL, 'LAB-2025-000017', NULL, NULL),
(18, 7, NULL, 9, 11, 13, 'Biopsie buccale ciblée (si nécessaire selon l’examen clinique)

Indication : En présence d’une lésion buccale suspecte (plaie persistante, kératose, zone indurée, pigmentation anormale), pour analyse histopathologique et élimination d’un processus tumoral ou précancéreux.', 'Biopsie buccale ciblée (si nécessaire selon l’examen clinique)

Indication : En présence d’une lésion buccale suspecte (plaie persistante, kératose, zone indurée, pigmentation anormale), pour analyse histopathologique et élimination d’un processus tumoral ou précancéreux.', 'Biopsie buccale ciblée (si nécessaire selon l’examen clinique)

Indication : En présence d’une lésion buccale suspecte (plaie persistante, kératose, zone indurée, pigmentation anormale), pour analyse histopathologique et élimination d’un processus tumoral ou précancéreux.', 'completed', '20000.00', 1, '2025-05-28 12:51:21', NULL, '2025-05-28 13:09:28', '2025-06-19 22:17:27', 'LAB-2025-000018', 'Patient', NULL),
(19, 6, NULL, 8, 11, 13, 'Biopsie buccale ciblée (si nécessaire selon l’examen clinique)

Indication : En présence d’une lésion buccale suspecte (plaie persistante, kératose, zone indurée, pigmentation anormale), pour analyse histopathologique et élimination d’un processus tumoral ou précancéreux.', 'Biopsie buccale ciblée (si nécessaire selon l’examen clinique)

Indication : En présence d’une lésion buccale suspecte (plaie persistante, kératose, zone indurée, pigmentation anormale), pour analyse histopathologique et élimination d’un processus tumoral ou précancéreux.', 'Biopsie buccale ciblée (si nécessaire selon l’examen clinique)

Indication : En présence d’une lésion buccale suspecte (plaie persistante, kératose, zone indurée, pigmentation anormale), pour analyse histopathologique et élimination d’un processus tumoral ou précancéreux.', 'completed', '15000.00', 0, '2025-05-28 13:08:29', NULL, '2025-05-28 13:08:57', NULL, 'LAB-2025-000019', NULL, NULL),
(20, 9, NULL, 1, 11, NULL, NULL, NULL, NULL, 'pending', '15000.00', 1, '2025-05-28 13:19:17', NULL, NULL, '2025-06-19 22:17:27', 'LAB-2025-000020', 'Patient', NULL),
(21, 9, NULL, 6, 11, 13, 'Biopsie buccale ciblée (si nécessaire selon l’examen clinique)

Indication : En présence d’une lésion buccale suspecte (plaie persistante, kératose, zone indurée, pigmentation anormale), pour analyse histopathologique et élimination d’un processus tumoral ou précancéreux.', 'Biopsie buccale ciblée (si nécessaire selon l’examen clinique)

Indication : En présence d’une lésion buccale suspecte (plaie persistante, kératose, zone indurée, pigmentation anormale), pour analyse histopathologique et élimination d’un processus tumoral ou précancéreux.', 'Biopsie buccale ciblée (si nécessaire selon l’examen clinique)

Indication : En présence d’une lésion buccale suspecte (plaie persistante, kératose, zone indurée, pigmentation anormale), pour analyse histopathologique et élimination d’un processus tumoral ou précancéreux.', 'paid', '6000.00', 1, '2025-05-28 13:19:17', NULL, '2025-05-28 13:22:29', '2025-06-19 22:17:27', 'LAB-2025-000021', 'Patient', NULL),
(22, 9, NULL, 1, 11, NULL, NULL, NULL, NULL, 'pending', '15000.00', 0, '2025-05-28 14:59:05', NULL, NULL, NULL, 'LAB-2025-000022', NULL, NULL),
(23, 9, NULL, 6, 11, NULL, NULL, NULL, NULL, 'pending', '6000.00', 0, '2025-05-28 14:59:05', NULL, NULL, NULL, 'LAB-2025-000023', NULL, NULL),
(24, 9, NULL, 3, 11, NULL, NULL, NULL, NULL, 'pending', '7000.00', 0, '2025-05-28 15:39:25', NULL, NULL, NULL, 'LAB-2025-000024', NULL, NULL),
(25, 9, NULL, 9, 11, NULL, NULL, NULL, NULL, 'paid', '20000.00', 1, '2025-05-28 15:39:25', NULL, NULL, '2025-06-19 22:17:27', 'LAB-2025-000025', 'Patient', NULL),
(26, 9, NULL, 4, 11, 13, 'Insuffisance cardiaque congestive : essoufflement d’effort progressif, fatigue et œdèmes des membres inférieurs, signes classiques d’insuffisance cardiaque chronique
hug.ch
.
Cardiomyopathie hypertrophique obstructive : dyspnée à l’effort, précordialgies et syncope, évoquant une hypertrophie ventriculaire gauche obstructive
msdmanuals.com
. Un souffle systolique intensifié par la manœuvre de Valsalva peut être présent.', 'Insuffisance cardiaque congestive : essoufflement d’effort progressif, fatigue et œdèmes des membres inférieurs, signes classiques d’insuffisance cardiaque chronique
hug.ch
.
Cardiomyopathie hypertrophique obstructive : dyspnée à l’effort, précordialgies et syncope, évoquant une hypertrophie ventriculaire gauche obstructive
msdmanuals.com
. Un souffle systolique intensifié par la manœuvre de Valsalva peut être présent.', 'Insuffisance cardiaque congestive : essoufflement d’effort progressif, fatigue et œdèmes des membres inférieurs, signes classiques d’insuffisance cardiaque chronique
hug.ch
.
Cardiomyopathie hypertrophique obstructive : dyspnée à l’effort, précordialgies et syncope, évoquant une hypertrophie ventriculaire gauche obstructive
msdmanuals.com
. Un souffle systolique intensifié par la manœuvre de Valsalva peut être présent.', 'completed', '5000.00', 1, '2025-05-28 16:42:32', NULL, '2025-05-29 10:51:15', '2025-06-19 22:17:27', 'LAB-2025-000026', 'Patient', NULL),
(27, 9, NULL, 10, 11, NULL, NULL, NULL, NULL, 'paid', '8000.00', 1, '2025-05-28 16:42:32', NULL, NULL, '2025-06-19 22:17:27', 'LAB-2025-000027', 'Patient', NULL),
(28, 9, NULL, 3, 11, NULL, NULL, NULL, NULL, 'pending', '7000.00', 0, '2025-05-29 17:00:42', NULL, NULL, NULL, 'LAB-2025-000028', NULL, NULL),
(29, 9, NULL, 9, 11, NULL, NULL, NULL, NULL, 'pending', '20000.00', 0, '2025-05-29 17:00:42', NULL, NULL, NULL, 'LAB-2025-000029', NULL, NULL),
(30, 9, NULL, 7, 11, NULL, NULL, NULL, NULL, 'pending', '12000.00', 0, '2025-05-29 17:00:42', NULL, NULL, NULL, 'LAB-2025-000030', NULL, NULL),
(31, 27, NULL, 1, 11, NULL, NULL, NULL, NULL, 'pending', '15000.00', 0, '2025-06-23 12:56:40', NULL, NULL, NULL, NULL, NULL, NULL),
(32, 27, NULL, 6, 11, NULL, NULL, NULL, NULL, 'pending', '6000.00', 0, '2025-06-23 12:56:40', NULL, NULL, NULL, NULL, NULL, NULL),
(33, 39, NULL, 1, 11, NULL, NULL, NULL, NULL, 'pending', '15000.00', 0, '2025-06-26 06:42:12', NULL, NULL, NULL, NULL, NULL, NULL),
(34, 39, NULL, 6, 11, NULL, NULL, NULL, NULL, 'pending', '6000.00', 0, '2025-06-26 06:42:12', NULL, NULL, NULL, NULL, NULL, NULL);


-- Table: medical_appointments
DROP TABLE IF EXISTS `medical_appointments`;
CREATE TABLE `medical_appointments` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `patient_id` int(11) NOT NULL,
  `doctor_id` int(11) NOT NULL,
  `scheduled_by` int(11) NOT NULL,
  `appointment_date` date NOT NULL,
  `appointment_time` time NOT NULL,
  `duration` int(11) DEFAULT 30,
  `type` enum('consultation','follow_up','emergency','surgery','examination') DEFAULT 'consultation',
  `status` enum('scheduled','confirmed','in_progress','completed','cancelled','no_show') DEFAULT 'scheduled',
  `priority` enum('low','normal','high','urgent') DEFAULT 'normal',
  `reason` text DEFAULT NULL,
  `notes` text DEFAULT NULL,
  `preparation_notes` text DEFAULT NULL,
  `preparation_status` enum('pending','in_progress','completed') DEFAULT 'pending',
  `prepared_by` int(11) DEFAULT NULL,
  `prepared_at` timestamp NULL DEFAULT NULL,
  `cancelled_by` int(11) DEFAULT NULL,
  `cancelled_at` timestamp NULL DEFAULT NULL,
  `cancellation_reason` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_patient` (`patient_id`),
  KEY `idx_doctor` (`doctor_id`),
  KEY `idx_scheduled_by` (`scheduled_by`),
  KEY `idx_prepared_by` (`prepared_by`),
  KEY `idx_cancelled_by` (`cancelled_by`),
  KEY `idx_appointment_date` (`appointment_date`),
  KEY `idx_doctor_date` (`doctor_id`,`appointment_date`),
  KEY `idx_patient_date` (`patient_id`,`appointment_date`)
) ENGINE=InnoDB AUTO_INCREMENT=32 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

INSERT INTO `medical_appointments` (`id`, `patient_id`, `doctor_id`, `scheduled_by`, `appointment_date`, `appointment_time`, `duration`, `type`, `status`, `priority`, `reason`, `notes`, `preparation_notes`, `preparation_status`, `prepared_by`, `prepared_at`, `cancelled_by`, `cancelled_at`, `cancellation_reason`, `created_at`, `updated_at`) VALUES
(14, 23, 2, 8, '2025-06-21', '8:30:00', 30, 'consultation', 'in_progress', 'normal', 'Consultation de routine', 'Test de mise à jour des notes', NULL, 'completed', NULL, NULL, NULL, NULL, NULL, '2025-06-21 00:01:33', '2025-06-25 23:05:26'),
(15, 19, 2, 8, '2025-06-21', '9:00:00', 30, 'follow_up', 'scheduled', 'normal', 'Suivi traitement', NULL, NULL, 'pending', NULL, NULL, NULL, NULL, NULL, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(16, 20, 17, 8, '2025-06-21', '9:30:00', 45, 'consultation', 'confirmed', 'high', 'Consultation cardiologique', NULL, NULL, 'pending', NULL, NULL, NULL, NULL, NULL, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(17, 17, 2, 8, '2025-06-21', '14:00:00', 30, 'examination', 'scheduled', 'urgent', 'Contrôle urgent', NULL, NULL, 'pending', NULL, NULL, NULL, NULL, NULL, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(18, 15, 2, 8, '2025-06-22', '8:30:00', 30, 'consultation', 'scheduled', 'normal', 'Première consultation', NULL, NULL, 'pending', NULL, NULL, NULL, NULL, NULL, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(19, 16, 17, 8, '2025-06-22', '10:00:00', 45, 'follow_up', 'scheduled', 'normal', 'Suivi cardiologique', NULL, NULL, 'pending', NULL, NULL, NULL, NULL, NULL, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(20, 18, 2, 8, '2025-06-22', '15:00:00', 30, 'consultation', 'scheduled', 'normal', 'Consultation générale', NULL, NULL, 'pending', NULL, NULL, NULL, NULL, NULL, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(21, 14, 17, 8, '2025-06-22', '11:00:00', 45, 'examination', 'confirmed', 'high', 'Examen spécialisé', NULL, NULL, 'pending', NULL, NULL, NULL, NULL, NULL, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(22, 13, 2, 8, '2025-06-23', '9:00:00', 30, 'consultation', 'scheduled', 'normal', 'Bilan de santé', NULL, NULL, 'pending', NULL, NULL, NULL, NULL, NULL, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(23, 12, 17, 8, '2025-06-23', '14:30:00', 45, 'consultation', 'scheduled', 'normal', 'Consultation spécialisée', NULL, NULL, 'pending', NULL, NULL, NULL, NULL, NULL, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(24, 12, 11, 8, '2025-06-25', '12:00:00', 30, 'consultation', 'completed', 'normal', 'Suivi de Nono', ', NULL, 'pending', NULL, NULL, NULL, NULL, NULL, '2025-06-25 11:57:01', '2025-06-26 07:23:26'),
(25, 9, 11, 8, '2025-06-26', '13:00:00', 60, 'examination', 'confirmed', 'normal', 'Prise des informations pour un examen
', ', NULL, 'pending', NULL, NULL, NULL, NULL, NULL, '2025-06-25 12:04:17', '2025-06-26 07:23:52'),
(26, 9, 11, 8, '2025-06-25', '9:00:00', 30, 'examination', 'completed', 'high', 'prise de paramètre pour examen', ', NULL, 'pending', NULL, NULL, NULL, NULL, NULL, '2025-06-25 12:06:27', '2025-06-25 23:11:09'),
(27, 20, 2, 8, '2025-06-27', '12:00:00', 30, 'consultation', 'scheduled', 'normal', ', ', NULL, 'pending', NULL, NULL, NULL, NULL, NULL, '2025-06-25 12:20:56', '2025-06-25 12:20:56'),
(28, 15, 2, 8, '2025-06-25', '11:30:00', 30, 'consultation', 'scheduled', 'normal', ', ', NULL, 'pending', NULL, NULL, NULL, NULL, NULL, '2025-06-25 12:21:26', '2025-06-25 12:21:26'),
(29, 29, 11, 8, '2025-06-28', '10:30:00', 60, 'follow_up', 'confirmed', 'normal', 'Résultat des examens', ', NULL, 'pending', NULL, NULL, NULL, NULL, NULL, '2025-06-26 00:03:56', '2025-06-26 07:26:11'),
(30, 29, 11, 8, '2025-09-28', '10:30:00', 60, 'follow_up', 'scheduled', 'normal', 'Résultats d\'examens', ', NULL, 'pending', NULL, NULL, NULL, NULL, NULL, '2025-06-26 00:05:07', '2025-06-26 00:05:07'),
(31, 1, 11, 8, '2025-06-26', '16:00:00', 30, 'follow_up', 'confirmed', 'normal', 'Suivi du patient Larry', ', NULL, 'pending', NULL, NULL, NULL, NULL, NULL, '2025-06-26 16:48:28', '2025-06-26 16:49:10');


-- Table: medications
DROP TABLE IF EXISTS `medications`;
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

INSERT INTO `medications` (`id`, `name`, `generic_name`, `brand_name`, `dosage`, `form`, `category`, `description`, `contraindications`, `side_effects`, `price`, `requires_prescription`, `active`, `created_at`, `updated_at`) VALUES
(1, 'Paracétamol', 'Paracétamol', 'Doliprane', '500mg', 'Comprimé', 'Antalgique', 'Antalgique et antipyrétique', 'Allergie au paracétamol', 'Rares: éruptions cutanées', '2.50', 1, 1, '2025-06-20 16:30:25', '2025-06-20 16:30:25'),
(2, 'Amoxicilline', 'Amoxicilline', 'Clamoxyl', '1g', 'Comprimé', 'Antibiotique', 'Antibiotique à large spectre', 'Allergie aux pénicillines', 'Troubles digestifs, allergies', '8.90', 1, 1, '2025-06-20 16:30:25', '2025-06-20 16:30:25'),
(3, 'Aspirine', 'Acide acétylsalicylique', 'Aspégic', '75mg', 'Comprimé', 'Antiagrégant', 'Antiagrégant plaquettaire', 'Ulcère gastrique, allergie', 'Troubles digestifs, saignements', '3.20', 1, 1, '2025-06-20 16:30:25', '2025-06-20 16:30:25'),
(4, 'Ibuprofène', 'Ibuprofène', 'Advil', '400mg', 'Comprimé', 'Anti-inflammatoire', 'Anti-inflammatoire non stéroïdien', 'Ulcère, insuffisance rénale', 'Troubles digestifs, vertiges', '4.10', 1, 1, '2025-06-20 16:30:25', '2025-06-20 16:30:25'),
(5, 'Oméprazole', 'Oméprazole', 'Mopral', '20mg', 'Gélule', 'Inhibiteur pompe à protons', 'Traitement de l\'acidité gastrique', 'Hypersensibilité', 'Maux de tête, diarrhée', '6.80', 1, 1, '2025-06-20 16:30:25', '2025-06-20 16:30:25'),
(6, 'Vitamine C', 'Acide ascorbique', 'Laroscorbine', '500mg', 'Comprimé effervescent', 'Vitamine', 'Supplément vitaminique', 'Calculs rénaux', 'Troubles digestifs à forte dose', '3.50', 0, 1, '2025-06-20 16:30:25', '2025-06-20 16:30:25'),
(7, 'Doliprane Sirop', 'Paracétamol', 'Doliprane', '2.4%', 'Sirop', 'Antalgique pédiatrique', 'Antalgique pour enfants', 'Allergie au paracétamol', 'Rares: éruptions cutanées', '4.20', 0, 1, '2025-06-20 16:30:25', '2025-06-20 16:30:25'),
(8, 'Sérum physiologique', 'Chlorure de sodium', 'Gilbert', '0.9%', 'Solution', 'Soin', 'Nettoyage et hydratation', 'Aucune', 'Aucun', '1.80', 0, 1, '2025-06-20 16:30:25', '2025-06-20 16:30:25');


-- Table: notification_preferences
DROP TABLE IF EXISTS `notification_preferences`;
CREATE TABLE `notification_preferences` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) unsigned NOT NULL,
  `category` varchar(50) NOT NULL,
  `email_enabled` tinyint(1) DEFAULT 1,
  `push_enabled` tinyint(1) DEFAULT 1,
  `sound_enabled` tinyint(1) DEFAULT 0,
  `priority_threshold` int(11) DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_user_category` (`user_id`,`category`),
  KEY `idx_notification_preferences_user_id` (`user_id`),
  KEY `idx_notification_preferences_category` (`category`),
  CONSTRAINT `notification_preferences_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=20 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

INSERT INTO `notification_preferences` (`id`, `user_id`, `category`, `email_enabled`, `push_enabled`, `sound_enabled`, `priority_threshold`, `created_at`, `updated_at`) VALUES
(1, 4, 'new_patient', 1, 1, 0, 1, '2025-06-19 16:42:34', '2025-06-19 16:42:34'),
(2, 8, 'new_patient', 1, 1, 0, 1, '2025-06-19 16:42:34', '2025-06-19 16:42:34'),
(4, 4, 'payment_alert', 1, 1, 0, 2, '2025-06-19 16:42:34', '2025-06-19 16:42:34'),
(5, 8, 'payment_alert', 1, 1, 0, 2, '2025-06-19 16:42:34', '2025-06-19 16:42:34'),
(7, 1, 'urgency_alert', 1, 1, 1, 3, '2025-06-19 16:42:34', '2025-06-19 16:42:34'),
(8, 9, 'urgency_alert', 1, 1, 1, 3, '2025-06-19 16:42:34', '2025-06-19 16:42:34'),
(9, 11, 'urgency_alert', 1, 1, 1, 3, '2025-06-19 16:42:34', '2025-06-19 16:42:34'),
(10, 5, 'urgency_alert', 1, 1, 1, 3, '2025-06-19 16:42:34', '2025-06-19 16:42:34'),
(11, 10, 'urgency_alert', 1, 1, 1, 3, '2025-06-19 16:42:34', '2025-06-19 16:42:34'),
(12, 12, 'urgency_alert', 1, 1, 1, 3, '2025-06-19 16:42:34', '2025-06-19 16:42:34'),
(13, 2, 'urgency_alert', 1, 1, 1, 3, '2025-06-19 16:42:34', '2025-06-19 16:42:34'),
(14, 3, 'urgency_alert', 1, 1, 1, 3, '2025-06-19 16:42:34', '2025-06-19 16:42:34'),
(15, 6, 'urgency_alert', 1, 1, 1, 3, '2025-06-19 16:42:34', '2025-06-19 16:42:34'),
(16, 13, 'urgency_alert', 1, 1, 1, 3, '2025-06-19 16:42:34', '2025-06-19 16:42:34'),
(17, 8, 'urgency_alert', 1, 1, 1, 3, '2025-06-19 16:42:34', '2025-06-19 16:42:34'),
(18, 7, 'urgency_alert', 1, 1, 1, 3, '2025-06-19 16:42:34', '2025-06-19 16:42:34'),
(19, 4, 'urgency_alert', 1, 1, 1, 3, '2025-06-19 16:42:34', '2025-06-19 16:42:34');


-- Table: notifications
DROP TABLE IF EXISTS `notifications`;
CREATE TABLE `notifications` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) unsigned NOT NULL,
  `type` enum('info','warning','error','success','urgent') NOT NULL DEFAULT 'info',
  `category` enum('patient','appointment','lab_result','prescription','system','alert','reminder') NOT NULL,
  `title` varchar(255) NOT NULL,
  `message` text NOT NULL,
  `data` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`data`)),
  `is_read` tinyint(1) DEFAULT 0,
  `is_archived` tinyint(1) DEFAULT 0,
  `priority` enum('low','normal','high','critical') DEFAULT 'normal',
  `expires_at` timestamp NULL DEFAULT NULL,
  `action_url` varchar(500) DEFAULT NULL,
  `action_label` varchar(100) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `read_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_notifications_user` (`user_id`),
  KEY `idx_notifications_read` (`is_read`),
  KEY `idx_notifications_type` (`type`),
  KEY `idx_notifications_category` (`category`),
  KEY `idx_notifications_priority` (`priority`),
  KEY `idx_notifications_created` (`created_at`),
  CONSTRAINT `notifications_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

INSERT INTO `notifications` (`id`, `user_id`, `type`, `category`, `title`, `message`, `data`, `is_read`, `is_archived`, `priority`, `expires_at`, `action_url`, `action_label`, `created_at`, `read_at`) VALUES
(1, 2, 'info', 'patient', 'Nouveau patient assigné', 'Le patient Marie Dupont vous a été assigné pour consultation.', ', 0, 0, 'normal', NULL, NULL, NULL, '2025-06-19 20:11:57', NULL),
(2, 2, 'warning', 'lab_result', 'Résultat critique', 'Résultat de glycémie critique pour le patient Jean Martin (2.5 g/L).', ', 0, 0, 'high', NULL, NULL, NULL, '2025-06-19 20:11:57', NULL),
(3, 2, 'success', 'prescription', 'Prescription dispensée', 'La prescription pour Paul Durand a été dispensée par la pharmacie.', ', 0, 0, 'normal', NULL, NULL, NULL, '2025-06-19 20:11:57', NULL),
(4, 2, 'urgent', 'alert', 'Patient en urgence', 'Patient en salle d\'attente présente des signes de détresse.', ', 0, 0, 'critical', NULL, NULL, NULL, '2025-06-19 20:11:57', NULL),
(5, 4, 'info', 'reminder', 'Prise de constantes', 'Rappel: Prise de constantes pour les patients de 14h.', ', 0, 0, 'normal', NULL, NULL, NULL, '2025-06-19 20:11:57', NULL),
(6, 7, 'info', 'lab_result', 'Analyses terminées', '5 analyses de sang ont été terminées et sont prêtes pour validation.', ', 0, 0, 'normal', NULL, NULL, NULL, '2025-06-19 20:11:57', NULL),
(7, 8, 'warning', 'prescription', 'Stock faible', 'Stock de Paracétamol 500mg faible (moins de 10 unités).', ', 0, 0, 'high', NULL, NULL, NULL, '2025-06-19 20:11:57', NULL);


-- Table: nurse_assignments
DROP TABLE IF EXISTS `nurse_assignments`;
CREATE TABLE `nurse_assignments` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `nurse_id` bigint(20) unsigned NOT NULL,
  `hospitalisation_id` int(11) NOT NULL,
  `shift` enum('morning','evening','night') NOT NULL,
  `start_date` date NOT NULL,
  `end_date` date DEFAULT NULL,
  `status` enum('active','completed','transferred') DEFAULT 'active',
  `notes` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_nurse_assignments_nurse` (`nurse_id`),
  KEY `idx_nurse_assignments_hosp` (`hospitalisation_id`),
  KEY `idx_nurse_assignments_status` (`status`),
  CONSTRAINT `nurse_assignments_ibfk_1` FOREIGN KEY (`nurse_id`) REFERENCES `users` (`id`),
  CONSTRAINT `nurse_assignments_ibfk_2` FOREIGN KEY (`hospitalisation_id`) REFERENCES `hospitalisations` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;


-- Table: nursing_followups
DROP TABLE IF EXISTS `nursing_followups`;
CREATE TABLE `nursing_followups` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `hospitalisation_id` int(11) NOT NULL,
  `nurse_id` bigint(20) unsigned NOT NULL,
  `vital_signs_id` bigint(20) unsigned DEFAULT NULL,
  `consciousness_level` enum('alert','verbal','pain','unresponsive') NOT NULL,
  `pain_level` int(11) DEFAULT NULL CHECK (`pain_level` between 0 and 10),
  `mobility_status` enum('autonomous','needs_assistance','bedridden') NOT NULL,
  `nutrition_status` enum('normal','reduced','null') NOT NULL,
  `fluid_intake` int(11) DEFAULT NULL,
  `fluid_output` int(11) DEFAULT NULL,
  `notes` text DEFAULT NULL,
  `next_checkup_time` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `vital_signs_id` (`vital_signs_id`),
  KEY `idx_nursing_followups_hosp` (`hospitalisation_id`),
  KEY `idx_nursing_followups_nurse` (`nurse_id`),
  CONSTRAINT `nursing_followups_ibfk_1` FOREIGN KEY (`hospitalisation_id`) REFERENCES `hospitalisations` (`id`),
  CONSTRAINT `nursing_followups_ibfk_2` FOREIGN KEY (`nurse_id`) REFERENCES `users` (`id`),
  CONSTRAINT `nursing_followups_ibfk_3` FOREIGN KEY (`vital_signs_id`) REFERENCES `vital_signs` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;


-- Table: nursing_tasks
DROP TABLE IF EXISTS `nursing_tasks`;
CREATE TABLE `nursing_tasks` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `hospitalisation_id` int(11) NOT NULL,
  `assigned_nurse_id` bigint(20) unsigned NOT NULL,
  `created_by_id` bigint(20) unsigned NOT NULL,
  `task_type` enum('medication','vital_signs','care','observation','other') NOT NULL,
  `description` text NOT NULL,
  `scheduled_time` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `completed_time` timestamp NOT NULL DEFAULT '0000-00-00 00:00:00',
  `status` enum('pending','completed','cancelled') DEFAULT 'pending',
  `priority` enum('low','normal','high','urgent') DEFAULT 'normal',
  `notes` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `created_by_id` (`created_by_id`),
  KEY `idx_nursing_tasks_hosp` (`hospitalisation_id`),
  KEY `idx_nursing_tasks_nurse` (`assigned_nurse_id`),
  KEY `idx_nursing_tasks_status` (`status`),
  CONSTRAINT `nursing_tasks_ibfk_1` FOREIGN KEY (`hospitalisation_id`) REFERENCES `hospitalisations` (`id`),
  CONSTRAINT `nursing_tasks_ibfk_2` FOREIGN KEY (`assigned_nurse_id`) REFERENCES `users` (`id`),
  CONSTRAINT `nursing_tasks_ibfk_3` FOREIGN KEY (`created_by_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;


-- Table: patients
DROP TABLE IF EXISTS `patients`;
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

INSERT INTO `patients` (`id`, `patient_number`, `name`, `date_of_birth`, `gender`, `blood_group`, `address`, `phone`, `email`, `emergency_contact_name`, `emergency_contact_phone`, `created_at`) VALUES
(1, 'P000001', 'Kandem Larry (Test Corrigé)', '1999-05-02', 'male', 'AB+', 'Yaoundé, Cameroun (Test)', '035678965', 'larry.test@email.com', 'Nono Brice', '+237695875232', '2025-05-23 13:04:22'),
(2, 'P000002', 'nono Brice1', '2000-03-02', 'male', 'AB+', 'Douala/Cameroun', '0695870534', 'makou@gmail.com', 'Brice', '674274500', '2025-05-23 13:05:08'),
(3, 'P000003', 'Makou  Tapita', '1995-03-02', 'female', 'AB+', 'Douala/Cameroun', '674274500', 'makou@gmail.com', 'Brice', '6958725324', '2025-05-23 13:05:37'),
(4, 'P000004', 'Nguendap Cedric', '1999-03-02', 'male', 'B-', 'Douala/Cameroun', '6958725324', 'cedric@gmail.com', 'brice', '6958725324', '2025-05-25 17:31:45'),
(5, 'P000005', 'cv', '1999-03-02', 'male', ', 'bangangte/cameroun', '695870534', 'cv@gmail.com', 'cn', '6958725324', '2025-05-25 17:32:32'),
(6, 'P000006', 'Nguendap Cedric', '2000-03-02', 'male', 'AB+', 'Bangangte/Cameroun', '658545652', 'cedric@gmail.com', 'Nono', '6958725324', '2025-05-26 17:14:02'),
(7, 'P000007', 'KAMGA EWANE', '2000-02-05', 'male', 'AB+', 'Bangangte/Cameroun', '695870534', 'brielle@gmail.com', 'Nono', '695870534', '2025-05-28 11:17:53'),
(8, 'P000008', 'Mekoudjou Stella', '2000-03-02', 'female', 'AB+', 'Bangangte/Cameroun', '695870235', 'stella@gmail.com', 'Armand', '695870534', '2025-05-28 12:18:30'),
(9, 'P000009', 'Kenne Cedric', '2000-03-02', 'male', ', 'Douala/Cameroun', '6958725324', 'briel@gmail.com', 'Armand', '0695870534', '2025-05-28 13:11:07'),
(10, 'P000010', 'nana', '2000-02-01', 'female', 'AB+', 'Douala/Cameroun', '95870534', 'bricenonocarles@gmail.com', 'Nono', '674274500', '2025-05-29 23:38:05'),
(11, 'P000011', 'KENNE Yannick', '2000-02-05', 'male', 'AB-', 'Douala/Cameroun', '674274500', 'yannick@gmail.com', 'Nono', '6958725324', '2025-06-04 15:10:47'),
(12, 'P-2025-0012', 'Nono Brice', '1999-04-05', 'male', 'B+', 'Bangangte/Cameroun', '0695870534', 'nonobrice441@gmail.com', 'Nono Moise', '674274500', '2025-06-19 14:25:17'),
(13, 'P-2025-0013', 'Nono cares', '1999-04-05', 'male', 'AB+', 'Douala/Cameroun', '0695870534', 'nonobrice441@gmail.com', 'Nono Moise', '674274500', '2025-06-19 14:26:50'),
(14, 'P-2025-0003', 'Marie Ngozi', '1985-03-15', 'female', NULL, NULL, '+237 123 456 789', NULL, 'Contact Marie Ngozi', '+237 123 456 789', '2025-06-19 19:16:19'),
(15, 'P-2025-0005', 'Jean Mukendi', '1978-07-22', 'male', NULL, NULL, '+237 987 654 321', NULL, 'Contact Jean Mukendi', '+237 987 654 321', '2025-06-19 19:16:20'),
(16, 'P-2025-0007', 'Sophie Kalala', '1990-11-08', 'female', NULL, NULL, '+237 555 123 456', NULL, 'Contact Sophie Kalala', '+237 555 123 456', '2025-06-19 19:16:20'),
(17, 'P-2025-0009', 'Pierre Mbuyi', '1965-12-12', 'male', NULL, NULL, '+237 777 888 999', NULL, 'Contact Pierre Mbuyi', '+237 777 888 999', '2025-06-19 19:16:20'),
(18, 'P-2025-0011', 'Grace Tshala', '2020-05-30', 'female', NULL, NULL, '+237 111 222 333', NULL, 'Contact Grace Tshala', '+237 111 222 333', '2025-06-19 19:16:20'),
(19, 'P-2025-0008', 'Marie Ngozi', '1985-03-15', 'female', NULL, NULL, '+237 123 456 789', NULL, 'Contact Marie Ngozi', '+237 123 456 789', '2025-06-19 19:17:32'),
(20, 'P-2025-0010', 'Jean Mukendi', '1978-07-22', 'male', NULL, NULL, '+237 987 654 321', NULL, 'Contact Jean Mukendi', '+237 987 654 321', '2025-06-19 19:17:32'),
(23, 'P-2025-0014', 'Grace Tshala', '2020-05-30', 'female', NULL, NULL, '+237 111 222 333', NULL, 'Contact Grace Tshala', '+237 111 222 333', '2025-06-19 19:17:32'),
(24, 'P000024', 'TABA ALEX', '1995-01-05', 'male', 'AB+', 'Bangangte/Cameroun', '+237674274500', 'taba@gmail.com', 'Nono', '6958725324', '2025-06-21 08:35:19'),
(25, 'P000025', 'kamdem Alex', '1999-01-02', 'male', 'AB-', 'Bangangte/Cameroun', '+23769875412', 'alex@gmail.com', 'Kamdem', '6958725324', '2025-06-21 08:37:43'),
(26, 'P000026', 'Nana Brice', '1999-02-05', 'male', 'AB+', 'Bangangte/Cameroun', '+237674274500', 'nana@gmail.com', 'Nono Nono Brice Carles', '035678965', '2025-06-23 12:26:27'),
(27, 'P000027', 'brice nono', '2005-02-01', 'male', 'B+', 'Douala/Cameroun', '+237695870534', 'ange@gmail.com', 'brice', '695875232', '2025-06-25 12:38:46'),
(28, 'P000028', 'Nono Brice', '2003-02-05', 'male', 'AB+', 'Douala/Cameroun', '+237695875232', 'nonobrice441@gmail.com', 'brice nono1', '695870534', '2025-06-25 15:44:03'),
(29, 'P000029', 'Tsuwo grâce', '2000-05-02', 'female', 'AB+', 'yaounde/Cameroun', '+237695870534', 'grace@gmail.com', 'Tsuwo', '695875232', '2025-06-25 15:50:49'),
(30, 'P028', 'Jean Dupont Test Hospitalisation', '1985-03-15', 'male', 'A+', '123 Rue de Test Hospitalisation', '0123456789', 'jean.test.hospitalisation@email.com', 'Marie Dupont', '0987654321', '2025-06-25 22:17:50'),
(31, 'P029', 'Jean Dupont Test Hospitalisation', '1985-03-15', 'male', 'A+', '123 Rue de Test Hospitalisation', '0123456789', 'jean.test.hospitalisation@email.com', 'Marie Dupont', '0987654321', '2025-06-25 22:18:20'),
(32, 'P030', 'Jean Dupont Test Hospitalisation', '1985-03-15', 'male', 'A+', '123 Rue de Test Hospitalisation', '0123456789', 'jean.test.hospitalisation@email.com', 'Marie Dupont', '0987654321', '2025-06-25 22:18:47'),
(33, 'P000033', 'Nana Desmond', '1989-08-05', 'male', 'AB+', 'Douala/Cameroun', '+237 698547523', 'nana@gmail.com', 'Nana', '695875232', '2025-06-26 20:04:53');


-- Table: payments
DROP TABLE IF EXISTS `payments`;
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

INSERT INTO `payments` (`id`, `visit_id`, `amount`, `cashier_id`, `payer_name`, `status`, `created_at`, `completed_at`, `invoice_number`) VALUES
(1, 2, '20000.00', 9, 'brice', 'completed', '2025-05-23 13:06:23', '2025-05-23 13:06:23', 'FAC-2025-000001'),
(2, 3, '30000.00', 9, 'brice', 'completed', '2025-05-23 15:31:40', '2025-05-23 15:31:40', 'FAC-2025-000002'),
(3, 1, '5000.00', 9, 'aa', 'completed', '2025-05-23 16:55:35', '2025-05-23 16:55:35', 'FAC-2025-000003'),
(4, 4, '20000.00', 9, 'xx', 'completed', '2025-05-25 17:32:46', '2025-05-25 17:32:46', 'FAC-2025-000004'),
(5, 1, '8000.00', 9, 'laura baba', 'completed', '2025-05-25 17:58:18', '2025-05-25 17:59:01', 'FAC-2025-000005'),
(6, 1, '5000.00', 9, 'cc', 'completed', '2025-05-25 17:58:18', '2025-05-25 17:59:22', 'FAC-2025-000006'),
(7, 3, '5000.00', 9, 'hh', 'completed', '2025-05-25 18:42:09', '2025-05-25 18:43:27', 'FAC-2025-000007'),
(8, 3, '8000.00', 9, 'hh', 'completed', '2025-05-25 18:42:09', '2025-05-25 18:43:32', 'FAC-2025-000008'),
(9, 5, '25000.00', 9, 'vv', 'completed', '2025-05-26 17:10:20', '2025-05-26 17:10:20', 'FAC-2025-000009'),
(10, 6, '5000.00', 9, 'nono', 'completed', '2025-05-26 17:15:02', '2025-05-26 17:15:02', 'FAC-2025-000010'),
(11, 7, '15000.00', 9, 'cc', 'completed', '2025-05-28 11:18:17', '2025-05-28 11:18:17', 'FAC-2025-000011'),
(12, 8, '5000.00', 9, 'cc', 'completed', '2025-05-28 12:20:05', '2025-05-28 12:20:05', 'FAC-2025-000012'),
(13, 9, '5000.00', 9, 'cc', 'completed', '2025-05-28 13:11:51', '2025-05-28 13:11:51', 'FAC-2025-000013'),
(14, 10, '50000.00', 9, 'cc', 'completed', '2025-05-29 23:38:33', '2025-05-29 23:38:33', 'FAC-2025-000014'),
(15, 18, '15000.00', 5, 'Sophie Kalala', 'completed', '2025-06-19 19:16:20', '2025-06-19 19:16:20', 'FAC-2025-000015'),
(16, 19, '10000.00', 5, 'Pierre Mbuyi', 'completed', '2025-06-19 19:16:20', '2025-06-19 19:16:20', 'FAC-2025-000016'),
(17, 11, '5000.00', 9, 'nn', 'completed', '2025-06-20 05:08:05', '2025-06-20 05:08:05', 'CONS-2025-000017'),
(18, 21, '5000.00', 9, 'Marie Ngozi', 'completed', '2025-06-20 15:05:39', '2025-06-20 15:05:39', 'CONS-20250620-000021'),
(19, 15, '15000.00', 9, 'Nono cares', 'completed', '2025-06-21 08:41:29', '2025-06-21 08:41:29', 'CONS-20250621-000015'),
(20, 25, '15000.00', 9, 'kamdem Alex', 'completed', '2025-06-21 08:41:47', '2025-06-21 08:41:47', 'CONS-20250621-000025'),
(21, 16, '5000.00', 9, 'Marie Ngozi', 'completed', '2025-06-23 12:29:35', '2025-06-23 12:29:35', 'CONS-20250623-000016'),
(22, 20, '10000.00', 9, 'Grace Tshala', 'completed', '2025-06-23 12:29:43', '2025-06-23 12:29:43', 'CONS-20250623-000020'),
(23, 24, '20000.00', 9, 'TABA ALEX', 'completed', '2025-06-25 16:14:39', '2025-06-25 16:14:39', 'CONS-20250625-000024');


-- Table: preliminary_diagnoses
DROP TABLE IF EXISTS `preliminary_diagnoses`;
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

INSERT INTO `preliminary_diagnoses` (`id`, `visit_id`, `nurse_id`, `doctor_id`, `symptoms`, `preliminary_diagnosis`, `notes`, `created_at`) VALUES
(1, 2, 10, 11, 'Indication : Recommandé en cas de planification d’une chirurgie implantaire, ou en cas de suspicion de lésions osseuses profondes (kyste, tumeur, résorption osseuse). Permet une visualisation 3D précise des structures maxillo-faciales.', 'Indication : Recommandé en cas de planification d’une chirurgie implantaire, ou en cas de suspicion de lésions osseuses profondes (kyste, tumeur, résorption osseuse). Permet une visualisation 3D précise des structures maxillo-faciales.', 'Indication : Recommandé en cas de planification d’une chirurgie implantaire, ou en cas de suspicion de lésions osseuses profondes (kyste, tumeur, résorption osseuse). Permet une visualisation 3D précise des structures maxillo-faciales.', '2025-05-23 13:07:10'),
(2, 3, 10, 11, 'Les résultats de la Numération Formule Sanguine (NFS) montrent une légère anémie hypochrome microcytaire, suggérant une carence en fer. Il serait pertinent de compléter ce bilan par un dosage de la ferritine sérique pour confirmer l\'origine martiale.', 'Les résultats de la Numération Formule Sanguine (NFS) montrent une légère anémie hypochrome microcytaire, suggérant une carence en fer. Il serait pertinent de compléter ce bilan par un dosage de la ferritine sérique pour confirmer l\'origine martiale.', 'Les résultats de la Numération Formule Sanguine (NFS) montrent une légère anémie hypochrome microcytaire, suggérant une carence en fer. Il serait pertinent de compléter ce bilan par un dosage de la ferritine sérique pour confirmer l\'origine martiale.', '2025-05-23 15:32:19'),
(3, 1, 10, 11, 'Ces examens permettront de confirmer l’origine pulpaire ou carieuse de la douleur et d’orienter vers un traitement conservateur (type obturation) ou endodontique (dévitalisation). Une évaluation rapide est essentielle pour éviter une aggravation de la lésion ou une infection.', 'Ces examens permettront de confirmer l’origine pulpaire ou carieuse de la douleur et d’orienter vers un traitement conservateur (type obturation) ou endodontique (dévitalisation). Une évaluation rapide est essentielle pour éviter une aggravation de la lésion ou une infection.', 'Ces examens permettront de confirmer l’origine pulpaire ou carieuse de la douleur et d’orienter vers un traitement conservateur (type obturation) ou endodontique (dévitalisation). Une évaluation rapide est essentielle pour éviter une aggravation de la lésion ou une infection.', '2025-05-23 16:56:03'),
(4, 4, 10, 11, 'Le patient présente des douleurs thoraciques d’effort compatibles avec une angine de poitrine stable. Les palpitations et la fatigue associées orientent également vers une possible arythmie cardiaque, suspectée de fibrillation auriculaire paroxystique. La tension artérielle élevée suggère une hypertension non encore traitée. Une insuffisance coronarienne sous-jacente est à exclure par des examens complémentaires. La prise en charge initiale comprend un traitement médical adapté et une orientation rapide vers un cardiologue pour approfondissement diagnostique.', 'Le patient présente des douleurs thoraciques d’effort compatibles avec une angine de poitrine stable. Les palpitations et la fatigue associées orientent également vers une possible arythmie cardiaque, suspectée de fibrillation auriculaire paroxystique. La tension artérielle élevée suggère une hypertension non encore traitée. Une insuffisance coronarienne sous-jacente est à exclure par des examens complémentaires. La prise en charge initiale comprend un traitement médical adapté et une orientation rapide vers un cardiologue pour approfondissement diagnostique.', 'Le patient présente des douleurs thoraciques d’effort compatibles avec une angine de poitrine stable. Les palpitations et la fatigue associées orientent également vers une possible arythmie cardiaque, suspectée de fibrillation auriculaire paroxystique. La tension artérielle élevée suggère une hypertension non encore traitée. Une insuffisance coronarienne sous-jacente est à exclure par des examens complémentaires. La prise en charge initiale comprend un traitement médical adapté et une orientation rapide vers un cardiologue pour approfondissement diagnostique.', '2025-05-25 17:33:42'),
(5, 6, 10, 11, 'Indication : En présence d’une lésion buccale suspecte (plaie persistante, kératose, zone indurée, pigmentation anormale), pour analyse histopathologique et élimination d’un processus tumoral ou précancéreux.', 'Indication : En présence d’une lésion buccale suspecte (plaie persistante, kératose, zone indurée, pigmentation anormale), pour analyse histopathologique et élimination d’un processus tumoral ou précancéreux.', 'Indication : En présence d’une lésion buccale suspecte (plaie persistante, kératose, zone indurée, pigmentation anormale), pour analyse histopathologique et élimination d’un processus tumoral ou précancéreux.', '2025-05-26 17:17:57'),
(6, 7, 10, 11, 'Indication : Recommandé en cas de planification d’une chirurgie implantaire, ou en cas de suspicion de lésions osseuses profondes (kyste, tumeur, résorption osseuse). Permet une visualisation 3D précise des structures maxillo-faciales.', 'Indication : Recommandé en cas de planification d’une chirurgie implantaire, ou en cas de suspicion de lésions osseuses profondes (kyste, tumeur, résorption osseuse). Permet une visualisation 3D précise des structures maxillo-faciales.', 'Indication : Recommandé en cas de planification d’une chirurgie implantaire, ou en cas de suspicion de lésions osseuses profondes (kyste, tumeur, résorption osseuse). Permet une visualisation 3D précise des structures maxillo-faciales.', '2025-05-28 11:19:17'),
(7, 8, 10, 11, 'Objectif : Évaluer l’état général de la dentition, des racines, des structures osseuses maxillaires et mandibulaires, et détecter d’éventuelles infections ou anomalies non visibles cliniquement.', 'Objectif : Évaluer l’état général de la dentition, des racines, des structures osseuses maxillaires et mandibulaires, et détecter d’éventuelles infections ou anomalies non visibles cliniquement.', 'Objectif : Évaluer l’état général de la dentition, des racines, des structures osseuses maxillaires et mandibulaires, et détecter d’éventuelles infections ou anomalies non visibles cliniquement.', '2025-05-28 12:23:15'),
(8, 9, 10, 11, 'Biopsie buccale ciblée (si nécessaire selon l’examen clinique)

Indication : En présence d’une lésion buccale suspecte (plaie persistante, kératose, zone indurée, pigmentation anormale), pour analyse histopathologique et élimination d’un processus tumoral ou précancéreux.', 'Biopsie buccale ciblée (si nécessaire selon l’examen clinique)

Indication : En présence d’une lésion buccale suspecte (plaie persistante, kératose, zone indurée, pigmentation anormale), pour analyse histopathologique et élimination d’un processus tumoral ou précancéreux.', 'Biopsie buccale ciblée (si nécessaire selon l’examen clinique)

Indication : En présence d’une lésion buccale suspecte (plaie persistante, kératose, zone indurée, pigmentation anormale), pour analyse histopathologique et élimination d’un processus tumoral ou précancéreux.', '2025-05-28 13:13:02'),
(9, 10, 10, 11, 'Insuffisance cardiaque congestive : essoufflement d’effort progressif, fatigue et œdèmes des membres inférieurs, signes classiques d’insuffisance cardiaque chronique
hug.ch
.
Cardiomyopathie hypertrophique obstructive : dyspnée à l’effort, précordialgies et syncope, évoquant une hypertrophie ventriculaire gauche obstructive
msdmanuals.com
. Un souffle systolique intensifié par la manœuvre de Valsalva peut être présent.', 'Insuffisance cardiaque congestive : essoufflement d’effort progressif, fatigue et œdèmes des membres inférieurs, signes classiques d’insuffisance cardiaque chronique
hug.ch
.
Cardiomyopathie hypertrophique obstructive : dyspnée à l’effort, précordialgies et syncope, évoquant une hypertrophie ventriculaire gauche obstructive
msdmanuals.com
. Un souffle systolique intensifié par la manœuvre de Valsalva peut être présent.', 'Insuffisance cardiaque congestive : essoufflement d’effort progressif, fatigue et œdèmes des membres inférieurs, signes classiques d’insuffisance cardiaque chronique
hug.ch
.
Cardiomyopathie hypertrophique obstructive : dyspnée à l’effort, précordialgies et syncope, évoquant une hypertrophie ventriculaire gauche obstructive
msdmanuals.com
. Un souffle systolique intensifié par la manœuvre de Valsalva peut être présent.', '2025-05-29 23:39:56'),
(10, 5, 10, 11, 'Insuffisance cardiaque congestive : essoufflement d’effort progressif, fatigue et œdèmes des membres inférieurs, signes classiques d’insuffisance cardiaque chronique
hug.ch
.
Cardiomyopathie hypertrophique obstructive : dyspnée à l’effort, précordialgies et syncope, évoquant une hypertrophie ventriculaire gauche obstructive
msdmanuals.com
. Un souffle systolique intensifié par la manœuvre de Valsalva peut être présent.', 'Insuffisance cardiaque congestive : essoufflement d’effort progressif, fatigue et œdèmes des membres inférieurs, signes classiques d’insuffisance cardiaque chronique
hug.ch
.
Cardiomyopathie hypertrophique obstructive : dyspnée à l’effort, précordialgies et syncope, évoquant une hypertrophie ventriculaire gauche obstructive
msdmanuals.com
. Un souffle systolique intensifié par la manœuvre de Valsalva peut être présent.', 'Insuffisance cardiaque congestive : essoufflement d’effort progressif, fatigue et œdèmes des membres inférieurs, signes classiques d’insuffisance cardiaque chronique
hug.ch
.
Cardiomyopathie hypertrophique obstructive : dyspnée à l’effort, précordialgies et syncope, évoquant une hypertrophie ventriculaire gauche obstructive
msdmanuals.com
. Un souffle systolique intensifié par la manœuvre de Valsalva peut être présent.', '2025-05-29 23:40:17'),
(11, 11, 10, 11, 'Fièvre élevée (souvent cyclique)

Frissons

Transpiration abondante

Douleurs musculaires

Maux de tête

Nausées, vomissements', 'Un diagnostic est le résultat d’un raisonnement médical ou technique, basé sur des symptômes et d’autres observations (examens, tests, etc.).

Ce sont les maladies, pas les diagnostics, qui ont des symptômes.', ', '2025-06-21 08:54:55'),
(12, 21, 10, 11, 'Fièvre persistante (39°C)

Toux sèche depuis 5 jours

Fatigue intense

Douleurs musculaires

Perte de goût et d’odorat', 'Suspicion de COVID-19

Possibilité de grippe saisonnière à exclure

Déshydratation modérée', 'Patient non vacciné contre le COVID-19

Aucun antécédent de maladie chronique

Prise d’antalgiques sans amélioration

En attente de résultats du test PCR', '2025-06-23 12:51:22'),
(13, 25, 10, 11, 'Fièvre persistante (39°C)

Toux sèche depuis 5 jours

Fatigue intense

Douleurs musculaires

Perte de goût et d’odorat', 'Suspicion de COVID-19

Possibilité de grippe saisonnière à exclure

Déshydratation modérée', 'Patient non vacciné contre le COVID-19

Aucun antécédent de maladie chronique

Prise d’antalgiques sans amélioration

En attente de résultats du test PCR', '2025-06-23 12:54:04'),
(14, 18, 10, 11, 'Pour lancer MySQL facilement avec XAMPP, voici une commande simple si tu es sur Windows ou Linux/macOS en ligne de commande, mais aussi une méthode via l\'interface graphique de XAMPP.', 'Pour lancer MySQL facilement avec XAMPP, voici une commande simple si tu es sur Windows ou Linux/macOS en ligne de commande, mais aussi une méthode via l\'interface graphique de XAMPP.', ', '2025-06-24 16:49:10'),
(15, 16, 10, 11, '   1. Connectez-vous en tant que médecin
   2. Allez dans les détails d\'hospitalisation
   3. Vérifiez qu\'aucun service ne s\'ajoute automatiquement
   4. Testez l\'ajout manuel de services', '   1. Connectez-vous en tant que médecin
   2. Allez dans les détails d\'hospitalisation
   3. Vérifiez qu\'aucun service ne s\'ajoute automatiquement
   4. Testez l\'ajout manuel de services', ', '2025-06-26 17:05:40');


-- Table: prescription_items
DROP TABLE IF EXISTS `prescription_items`;
CREATE TABLE `prescription_items` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `prescription_id` bigint(20) unsigned NOT NULL,
  `medication_id` int(11) DEFAULT NULL,
  `medication_name` varchar(255) NOT NULL,
  `dosage` varchar(100) DEFAULT NULL,
  `frequency` varchar(100) DEFAULT NULL,
  `duration` varchar(100) DEFAULT NULL,
  `quantity_prescribed` int(11) DEFAULT NULL,
  `quantity_dispensed` int(11) DEFAULT 0,
  `instructions` text DEFAULT NULL,
  `substitution_allowed` tinyint(1) DEFAULT 1,
  `dispensed` tinyint(1) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `prescription_id` (`prescription_id`),
  KEY `medication_id` (`medication_id`),
  CONSTRAINT `prescription_items_ibfk_1` FOREIGN KEY (`prescription_id`) REFERENCES `prescriptions` (`id`),
  CONSTRAINT `prescription_items_ibfk_2` FOREIGN KEY (`medication_id`) REFERENCES `medications` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;


-- Table: prescriptions
DROP TABLE IF EXISTS `prescriptions`;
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

INSERT INTO `prescriptions` (`id`, `visit_id`, `doctor_id`, `pharmacist_id`, `prescription_text`, `notes`, `status`, `created_at`, `dispensed_at`, `updated_at`) VALUES
(1, 2, 11, 12, 'Amoxicilline 1 g – 1 comprimé matin et soir pendant 7 jours
(ou Clindamycine 300 mg si allergie à la pénicilline – 1 comprimé 3 fois/jour pendant 7 jours)

Ibuprofène 400 mg – 1 comprimé 3 fois/jour pendant 5 jours

Paracétamol 500 mg – en cas de douleurs persistantes

Chlorhexidine bain de bouche 0,12 % – 2 fois/jour pendant 7 jours', 'Amoxicilline 1 g – 2 comprimé matin et soir pendant 7 jours (ou Clindamycine 300 mg si allergie à la pénicilline – 2 comprimé 3 fois/jour pendant 7 jours) Ibuprofène 400 mg – 2 comprimé 3 fois/jour pendant 5 jours Paracétamol 500 mg – en cas de douleurs persistantes Chlorhexidine bain de bouche 0,12 % – 2 fois/jour pendant 7 jours', 'dispensed', '2025-05-23 13:08:21', '2025-05-23 13:09:47', '2025-05-23 13:09:47'),
(2, 3, 11, NULL, 'Paracétamol 500 mg : 1 à 2 comprimés toutes les 6 heures en cas de douleur, sans dépasser 4 g par jour.

Ibuprofène 400 mg : 1 comprimé toutes les 8 heures en cas de douleur persistante (à prendre après un repas et uniquement si pas de contre-indications gastriques ou rénales).

Bain de bouche antiseptique (Chlorhexidine 0,12%) : 1 bain de bouche matin et soir pendant 7 jours, après le brossage. Ne pas rincer après usage.', ', 'pending', '2025-05-23 15:33:36', NULL, '2025-05-23 15:33:36'),
(3, 1, 11, 12, 'Paracétamol 500 mg : 1 à 2 comprimés toutes les 6 heures en cas de douleur, sans dépasser 4 g par jour.

Ibuprofène 400 mg : 1 comprimé toutes les 8 heures en cas de douleur persistante (à prendre après un repas et uniquement si pas de contre-indications gastriques ou rénales).

Bain de bouche antiseptique (Chlorhexidine 0,12%) : 1 bain de bouche matin et soir pendant 7 jours, après le brossage. Ne pas rincer après usage.', 'Paracétamol 500 mg : 1 à 2 comprimés toutes les 6 heures en cas de douleur, sans dépasser 4 g par jour. Ibuprofène 400 mg : 2 comprimé toutes les 8 heures en cas de douleur persistante (à prendre après un repas et uniquement si pas de contre-indications gastriques ou rénales). Bain de bouche antiseptique (Chlorhexidine 0,12%) : 2 bain de bouche matin et soir pendant 7 jours, après le brossage. Ne pas rincer après usage.', 'dispensed', '2025-05-23 16:57:54', '2025-05-28 11:28:07', '2025-05-28 11:28:07'),
(4, 1, 11, 12, 'Aspirine 75 mg : 1 comprimé par jour au matin, à prendre avec un verre d’eau.

Bisoprolol 2,5 mg : 1 comprimé par jour, à ajuster selon la tolérance et la fréquence cardiaque.

Ramipril 5 mg : 1 comprimé par jour, en cas d’hypertension persistante.

Statines (Atorvastatine 10 mg) : 1 comprimé par jour, pour la gestion du cholestérol.', 'Aspirine 75 mg : 1 comprimé par jour au matin, à prendre avec un verre d’eau. Bisoprolol 2,5 mg : 2 comprimé par jour, à ajuster selon la tolérance et la fréquence cardiaque. Ramipril 5 mg : 2 comprimé par jour, en cas d’hypertension persistante. Statines (Atorvastatine 10 mg) : 1 comprimé par jour, pour la gestion du cholestérol.', 'dispensed', '2025-05-25 17:34:27', '2025-05-25 19:02:37', '2025-05-25 19:02:37'),
(5, 7, 11, NULL, 'Amoxicilline 1 g – 1 comprimé matin et soir pendant 7 jours
(ou Clindamycine 300 mg si allergie à la pénicilline – 1 comprimé 3 fois/jour pendant 7 jours)

Ibuprofène 400 mg – 1 comprimé 3 fois/jour pendant 5 jours

Paracétamol 500 mg – en cas de douleurs persistantes

Chlorhexidine bain de bouche 0,12 % – 2 fois/jour pendant 7 jours', ', 'pending', '2025-05-28 11:45:57', NULL, '2025-05-28 11:45:57'),
(6, 8, 11, 12, 'Paracétamol 500 mg – 1 comprimé toutes les 6 heures en cas de douleur, maximum 4 g/jour.

Ibuprofène 400 mg – 1 comprimé 3 fois par jour après les repas, pendant 3 à 5 jours (si pas de contre-indication digestive ou rénale).', '
Paracétamol 500 mg – 2 comprimé toutes les 6 heures en cas de douleur, maximum 4 g/jour. Ibuprofène 400 mg – 2 comprimé 3 fois par jour après les repas, pendant 3 à 5 jours (si pas de contre-indication digestive ou rénale).', 'dispensed', '2025-05-28 12:25:04', '2025-05-28 12:26:25', '2025-05-28 12:26:25'),
(7, 9, 11, 12, 'Paracétamol 500 mg : 1 à 2 comprimés toutes les 6 heures en cas de douleur, sans dépasser 4 g par jour.

Ibuprofène 400 mg : 1 comprimé toutes les 8 heures en cas de douleur persistante (à prendre après un repas et uniquement si pas de contre-indications gastriques ou rénales).

Bain de bouche antiseptique (Chlorhexidine 0,12%) : 1 bain de bouche matin et soir pendant 7 jours, après le brossage. Ne pas rincer après usage.', 'Paracétamol 500 mg : 1 à 2 comprimés toutes les 6 heures en cas de douleur, sans dépasser 4 g par jour. Ibuprofène 400 mg : 3 comprimé toutes les 8 heures en cas de douleur persistante (à prendre après un repas et uniquement si pas de contre-indications gastriques ou rénales). Bain de bouche antiseptique (Chlorhexidine 0,12%) : 1 bain de bouche matin et soir pendant 7 jours, après le brossage. Ne pas rincer après usage.', 'dispensed', '2025-05-28 13:15:48', '2025-05-28 13:18:23', '2025-05-28 13:18:23'),
(8, 10, 11, NULL, 'Basé sur une anamnèse complète (historique du patient),

Corrélé à des symptômes typiques et signes cliniques objectifs,

Confirmé par des examens complémentaires (imagerie, biologie),

Reproductible par un autre professionnel avec les mêmes données,

Tenant compte des facteurs différentiels (distinguer d\'autres maladies proches).', ', 'pending', '2025-06-21 13:23:15', NULL, '2025-06-21 13:23:15'),
(9, 27, 11, NULL, 'Patient non vacciné contre le COVID-19

Aucun antécédent de maladie chronique

Prise d’antalgiques sans amélioration

En attente de résultats du test PCR', 'Patient non vacciné contre le COVID-19  Aucun antécédent de maladie chronique  Prise d’antalgiques sans amélioration  En attente de résultats du test PCR', 'pending', '2025-06-23 12:56:40', NULL, '2025-06-23 12:56:40'),
(10, 39, 11, NULL, 'Biopsie buccale ciblée (si nécessaire selon l’examen clinique) Indication : En présence d’une lésion buccale suspecte (plaie persistante, kératose, zone indurée, pigmentation anormale), pour analyse histopathologique et élimination d’un processus tumoral ou précancéreux.', ', 'pending', '2025-06-26 06:42:12', NULL, '2025-06-26 06:42:12');


-- Table: rooms
DROP TABLE IF EXISTS `rooms`;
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

INSERT INTO `rooms` (`id`, `name`, `service`, `capacity`, `status`, `price_per_day`, `category`, `created_at`) VALUES
(1, 'Cardio-101', 'Cardiologie', 2, 'active', '25000.00', 'standard', '2025-05-23 12:58:23'),
(2, 'Cardio-102', 'Cardiologie', 1, 'active', '40000.00', 'vip', '2025-05-23 12:58:23'),
(3, 'Cardio-Suite', 'Cardiologie', 1, 'active', '75000.00', 'suite', '2025-05-23 12:58:23'),
(4, 'Ped-201', 'Pédiatrie', 4, 'active', '15000.00', 'standard', '2025-05-23 12:58:23'),
(5, 'Ped-202', 'Pédiatrie', 2, 'active', '30000.00', 'vip', '2025-05-23 12:58:23'),
(6, 'Chir-301', 'Chirurgie', 4, 'active', '30000.00', 'standard', '2025-05-23 12:58:23'),
(7, 'Chir-302', 'Chirurgie', 2, 'active', '50000.00', 'vip', '2025-05-23 12:58:23'),
(8, 'Chir-Suite', 'Chirurgie', 1, 'active', '100000.00', 'suite', '2025-05-23 12:58:23'),
(9, 'Mat-401', 'Maternité', 4, 'active', '20000.00', 'standard', '2025-05-23 12:58:23'),
(10, 'Mat-402', 'Maternité', 1, 'active', '45000.00', 'vip', '2025-05-23 12:58:23'),
(11, 'Rea-501', 'Réanimation', 4, 'active', '50000.00', 'standard', '2025-05-23 12:58:23'),
(12, 'Rea-502', 'Réanimation', 2, 'active', '75000.00', 'vip', '2025-05-23 12:58:23'),
(13, 'Cardio-101', 'Cardiologie', 2, 'active', '25000.00', 'standard', '2025-06-19 20:06:45'),
(14, 'Cardio-102', 'Cardiologie', 1, 'active', '40000.00', 'vip', '2025-06-19 20:06:45'),
(15, 'Ped-201', 'Pédiatrie', 4, 'active', '15000.00', 'standard', '2025-06-19 20:06:45'),
(16, 'Chir-301', 'Chirurgie', 4, 'active', '30000.00', 'standard', '2025-06-19 20:06:45'),
(17, 'Mat-401', 'Maternité', 4, 'active', '20000.00', 'standard', '2025-06-19 20:06:45');


-- Table: services
DROP TABLE IF EXISTS `services`;
CREATE TABLE `services` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `price` decimal(10,2) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

INSERT INTO `services` (`id`, `name`, `description`, `price`, `created_at`) VALUES
(1, 'Consultation Générale', 'Consultation médicale générale avec un médecin', '5000.00', '2025-05-23 12:58:23'),
(2, 'Consultation Spécialiste', 'Consultation avec un médecin spécialiste', '15000.00', '2025-05-23 12:58:23'),
(3, 'Urgences', 'Prise en charge aux urgences', '10000.00', '2025-05-23 12:58:23'),
(4, 'Radiographie', 'Examen radiologique standard', '20000.00', '2025-05-23 12:58:23'),
(5, 'Échographie', 'Examen échographique', '25000.00', '2025-05-23 12:58:23'),
(6, 'Analyse de sang complète', 'Bilan sanguin complet avec NFS, glycémie, etc.', '15000.00', '2025-05-23 12:58:23'),
(7, 'ECG', 'Électrocardiogramme', '12000.00', '2025-05-23 12:58:23'),
(8, 'Vaccination', 'Service de vaccination standard', '5000.00', '2025-05-23 12:58:23'),
(9, 'Consultation Pédiatrique', 'Consultation spécialisée pour enfants', '10000.00', '2025-05-23 12:58:23'),
(10, 'Consultation Gynécologique', 'Consultation spécialisée en gynécologie', '15000.00', '2025-05-23 12:58:23'),
(11, 'Soins dentaires', 'Consultation et soins dentaires de base', '20000.00', '2025-05-23 12:58:23'),
(12, 'Kinésithérapie', 'Séance de rééducation physique', '12000.00', '2025-05-23 12:58:23'),
(13, 'Consultation Cardiologique', 'Consultation spécialisée en cardiologie', '20000.00', '2025-05-23 12:58:23'),
(14, 'Test COVID-19', 'Test de dépistage COVID-19', '25000.00', '2025-05-23 12:58:23'),
(15, 'Consultation Dermatologique', 'Consultation spécialisée en dermatologie', '15000.00', '2025-05-23 12:58:23'),
(16, 'Consultation Ophtalmologique', 'Examen de la vue et consultation', '15000.00', '2025-05-23 12:58:23'),
(17, 'Hospitalisation Journalière', 'Hospitalisation de jour', '30000.00', '2025-05-23 12:58:23'),
(18, 'Petite Chirurgie', 'Interventions chirurgicales mineures', '50000.00', '2025-05-23 12:58:23'),
(19, 'Consultation Psychiatrique', 'Consultation en santé mentale', '20000.00', '2025-05-23 12:58:23'),
(20, 'Soins Infirmiers', 'Prestations de soins infirmiers', '5000.00', '2025-05-23 12:58:23');


-- Table: system_alerts
DROP TABLE IF EXISTS `system_alerts`;
CREATE TABLE `system_alerts` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `type` enum('maintenance','security','update','emergency','info') NOT NULL,
  `severity` enum('low','medium','high','critical') NOT NULL,
  `title` varchar(255) NOT NULL,
  `message` text NOT NULL,
  `affected_roles` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`affected_roles`)),
  `is_active` tinyint(1) DEFAULT 1,
  `start_time` timestamp NOT NULL DEFAULT current_timestamp(),
  `end_time` timestamp NULL DEFAULT NULL,
  `created_by` bigint(20) unsigned NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `created_by` (`created_by`),
  KEY `idx_alerts_active` (`is_active`),
  KEY `idx_alerts_severity` (`severity`),
  KEY `idx_alerts_type` (`type`),
  CONSTRAINT `system_alerts_ibfk_1` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

INSERT INTO `system_alerts` (`id`, `type`, `severity`, `title`, `message`, `affected_roles`, `is_active`, `start_time`, `end_time`, `created_by`, `created_at`, `updated_at`) VALUES
(1, 'maintenance', 'medium', 'Maintenance programmée', 'Maintenance du système prévue dimanche de 2h à 6h du matin.', ', 1, '2025-06-19 20:11:57', NULL, 1, '2025-06-19 20:11:57', '2025-06-19 20:11:57'),
(2, 'info', 'low', 'Nouvelle fonctionnalité', 'Le module de gestion des allergies est maintenant disponible.', ', 1, '2025-06-19 20:11:57', NULL, 1, '2025-06-19 20:11:57', '2025-06-19 20:11:57'),
(3, 'security', 'high', 'Mise à jour sécurité', 'Mise à jour de sécurité importante. Veuillez vous reconnecter.', ', 1, '2025-06-19 20:11:57', NULL, 1, '2025-06-19 20:11:57', '2025-06-19 20:11:57');


-- Table: system_logs
DROP TABLE IF EXISTS `system_logs`;
CREATE TABLE `system_logs` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `level` enum('info','warning','error','debug') DEFAULT 'info',
  `message` text DEFAULT NULL,
  `user_id` int(11) DEFAULT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_level` (`level`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB AUTO_INCREMENT=127 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `system_logs` (`id`, `level`, `message`, `user_id`, `ip_address`, `user_agent`, `created_at`) VALUES
(1, 'info', 'Système démarré avec succès', NULL, NULL, NULL, '2025-06-26 01:16:48'),
(2, 'info', 'Connexion utilisateur: Dr. Nono', NULL, NULL, NULL, '2025-06-25 23:16:48'),
(3, 'warning', 'Tentative de connexion échouée', NULL, NULL, NULL, '2025-06-26 16:16:48'),
(4, 'info', 'Sauvegarde automatique effectuée', NULL, NULL, NULL, '2025-06-26 16:16:48'),
(5, 'warning', 'Espace disque faible', NULL, NULL, NULL, '2025-06-26 13:16:48'),
(6, 'info', 'Maintenance système programmée', NULL, NULL, NULL, '2025-06-26 20:16:48'),
(7, 'error', 'Erreur de connexion base de données (résolu)', NULL, NULL, NULL, '2025-06-26 14:16:48'),
(8, 'info', 'Mise à jour système appliquée', NULL, NULL, NULL, '2025-06-26 16:16:48'),
(9, 'info', 'Nouveau patient enregistré', NULL, NULL, NULL, '2025-06-26 16:16:48'),
(10, 'warning', 'Session utilisateur expirée', NULL, NULL, NULL, '2025-06-26 10:16:48'),
(11, 'info', 'Services redémarrés: Service Web, Service Base de Données, Service Cache, Service Logs', NULL, NULL, NULL, '2025-06-26 20:23:23'),
(12, 'info', '🎉 Test emoji dans les logs système', NULL, NULL, NULL, '2025-06-26 20:34:30'),
(13, 'info', '🌐 SYSTÈME: Système - Système démarré', NULL, NULL, ', '2025-06-26 20:34:30'),
(14, 'info', '🌐 SYSTÈME: Système - Test de sauvegarde', NULL, NULL, ', '2025-06-26 20:34:30'),
(15, 'warning', '🌐 SYSTÈME: Système - Attention: Espace disque faible', NULL, NULL, ', '2025-06-26 20:34:30'),
(16, 'error', '🌐 SYSTÈME: Système - Test d\'erreur simulée', NULL, NULL, ', '2025-06-26 20:34:30'),
(17, 'info', '🌐 SYSTÈME: Administration - Test des fonctionnalités admin', NULL, NULL, ', '2025-06-26 20:34:30'),
(18, 'info', '🌐 SYSTÈME: Système - Application démarrée - Système de logging activé', NULL, NULL, ', '2025-06-26 20:34:55'),
(19, 'info', '🌐 SYSTÈME: Système - Application démarrée - Système de logging activé', NULL, NULL, ', '2025-06-26 20:34:55'),
(20, 'info', '🌐 SYSTÈME: Accès login - Endpoint: login', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:36:20'),
(21, 'info', '🌐 SYSTÈME: Accès create_backup - Endpoint: create_backup', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:36:22'),
(22, 'info', '🔐 ADMIN: Administration - Début de sauvegarde de la base de données [POST create_backup]', 33, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:36:22'),
(23, 'info', 'Sauvegarde Python créée: backups/hospital_db_backup_20250626_203622.sql', NULL, NULL, NULL, '2025-06-26 20:36:23'),
(24, 'info', '🔐 ADMIN: Système - Sauvegarde créée - Fichier: backups/hospital_db_backup_20250626_203622.sql, Taille: 225368 bytes [POST create_backup]', 33, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:36:23'),
(25, 'info', '🔐 ADMIN: Administration - Sauvegarde créée avec succès: 0.21 MB [POST create_backup]', 33, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:36:23'),
(26, 'info', '🌐 SYSTÈME: Accès cleanup_system - Endpoint: cleanup_system', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:36:27'),
(27, 'info', '🔐 ADMIN: Administration - Début du nettoyage système [POST cleanup_system]', 33, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:36:27'),
(28, 'error', '🔐 ADMIN: Erreur HTTP 500 - Endpoint: cleanup_system, Durée: 0.08s [POST cleanup_system]', 33, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:36:27'),
(29, 'info', '🌐 SYSTÈME: Accès restart_services - Endpoint: restart_services', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:36:33'),
(30, 'info', 'Services redémarrés: Service Web, Service Base de Données, Service Cache, Service Logs', NULL, NULL, NULL, '2025-06-26 20:36:33'),
(31, 'info', '🌐 SYSTÈME: Accès login - Endpoint: login', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:36:35'),
(32, 'info', '🌐 SYSTÈME: Accès login - Endpoint: login', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:36:40'),
(33, 'warning', '🌐 SYSTÈME: Erreur HTTP 405 - Endpoint: None, Durée: 0.00s', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:36:42'),
(34, 'info', '🌐 SYSTÈME: Accès login - Endpoint: login', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:36:44'),
(35, 'info', '🌐 SYSTÈME: Système - Application démarrée - Système de logging activé', NULL, NULL, ', '2025-06-26 20:37:05'),
(36, 'info', '🌐 SYSTÈME: Système - Application démarrée - Système de logging activé', NULL, NULL, ', '2025-06-26 20:37:22'),
(37, 'info', '🌐 SYSTÈME: Accès login - Endpoint: login', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:38:49'),
(38, 'info', '🌐 SYSTÈME: Accès create_backup - Endpoint: create_backup', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:38:51'),
(39, 'info', '🔐 ADMIN: Administration - Début de sauvegarde de la base de données [POST create_backup]', 33, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:38:51'),
(40, 'info', 'Sauvegarde Python créée: backups/hospital_db_backup_20250626_203851.sql', NULL, NULL, NULL, '2025-06-26 20:38:51'),
(41, 'info', '🔐 ADMIN: Système - Sauvegarde créée - Fichier: backups/hospital_db_backup_20250626_203851.sql, Taille: 227975 bytes [POST create_backup]', 33, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:38:51'),
(42, 'info', '🔐 ADMIN: Administration - Sauvegarde créée avec succès: 0.22 MB [POST create_backup]', 33, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:38:51'),
(43, 'info', '🌐 SYSTÈME: Accès cleanup_system - Endpoint: cleanup_system', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:38:57'),
(44, 'info', '🔐 ADMIN: Administration - Début du nettoyage système [POST cleanup_system]', 33, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:38:57'),
(45, 'error', '🔐 ADMIN: Erreur HTTP 500 - Endpoint: cleanup_system, Durée: 0.09s [POST cleanup_system]', 33, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:38:57'),
(46, 'info', '🌐 SYSTÈME: Accès login - Endpoint: login', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:39:00'),
(47, 'info', '🌐 SYSTÈME: Accès get_admin_stats - Endpoint: get_admin_stats', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36 Edg/137.0.0.0', '2025-06-26 20:39:25'),
(48, 'info', '🌐 SYSTÈME: Accès get_admin_stats - Endpoint: get_admin_stats', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36 Edg/137.0.0.0', '2025-06-26 20:39:26'),
(49, 'info', '🌐 SYSTÈME: Accès login - Endpoint: login', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:39:52'),
(50, 'info', '🌐 SYSTÈME: Accès cleanup_system - Endpoint: cleanup_system', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:39:54'),
(51, 'info', '🔐 ADMIN: Administration - Début du nettoyage système [POST cleanup_system]', 33, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:39:54'),
(52, 'error', '🔐 ADMIN: Erreur HTTP 500 - Endpoint: cleanup_system, Durée: 0.06s [POST cleanup_system]', 33, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:39:54'),
(53, 'info', '🌐 SYSTÈME: Système - Application démarrée - Système de logging activé', NULL, NULL, ', '2025-06-26 20:40:30'),
(54, 'info', '🌐 SYSTÈME: Accès login - Endpoint: login', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:40:54'),
(55, 'info', '🌐 SYSTÈME: Accès cleanup_system - Endpoint: cleanup_system', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:40:57'),
(56, 'info', '🔐 ADMIN: Administration - Début du nettoyage système [POST cleanup_system]', 33, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:40:57'),
(57, 'info', '🔐 ADMIN: Système - Nettoyage système - Résultats: Logs supprimés: 0/0, Sessions nettoyées: 0/0, Tables optimisées: 4/4 [POST cleanup_system]', 33, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:40:57'),
(58, 'info', '🔐 ADMIN: Administration - Nettoyage système terminé: 3 actions [POST cleanup_system]', 33, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:40:57'),
(59, 'info', '🌐 SYSTÈME: Accès login - Endpoint: login', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:41:21'),
(60, 'info', '🌐 SYSTÈME: Accès create_backup - Endpoint: create_backup', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:41:24'),
(61, 'info', '🔐 ADMIN: Administration - Début de sauvegarde de la base de données [POST create_backup]', 33, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:41:24'),
(62, 'info', 'Sauvegarde Python créée: backups/hospital_db_backup_20250626_204124.sql', NULL, NULL, NULL, '2025-06-26 20:41:24'),
(63, 'info', '🔐 ADMIN: Système - Sauvegarde créée - Fichier: backups/hospital_db_backup_20250626_204124.sql, Taille: 231714 bytes [POST create_backup]', 33, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:41:24'),
(64, 'info', '🔐 ADMIN: Administration - Sauvegarde créée avec succès: 0.22 MB [POST create_backup]', 33, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:41:24'),
(65, 'info', '🌐 SYSTÈME: Accès cleanup_system - Endpoint: cleanup_system', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:41:30'),
(66, 'info', '🔐 ADMIN: Administration - Début du nettoyage système [POST cleanup_system]', 33, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:41:30'),
(67, 'info', '🔐 ADMIN: Système - Nettoyage système - Résultats: Logs supprimés: 0/0, Sessions nettoyées: 0/0, Tables optimisées: 4/4 [POST cleanup_system]', 33, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:41:30'),
(68, 'info', '🔐 ADMIN: Administration - Nettoyage système terminé: 3 actions [POST cleanup_system]', 33, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:41:30'),
(69, 'info', '🌐 SYSTÈME: Accès login - Endpoint: login', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:41:33'),
(70, 'warning', '🌐 SYSTÈME: Erreur HTTP 401 - Endpoint: get_pending_patients, Durée: 0.00s', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36 Edg/137.0.0.0', '2025-06-26 20:47:57'),
(71, 'warning', '🌐 SYSTÈME: Erreur HTTP 401 - Endpoint: cashier_stats, Durée: 0.00s', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36 Edg/137.0.0.0', '2025-06-26 20:47:57'),
(72, 'info', '🌐 SYSTÈME: Accès login - Endpoint: login', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36 Edg/137.0.0.0', '2025-06-26 20:49:18'),
(73, 'info', '🌐 SYSTÈME: Système - Application démarrée - Système de logging activé', NULL, NULL, ', '2025-06-26 21:03:39'),
(74, 'info', '🌐 SYSTÈME: Système - Application démarrée - Système de logging activé', NULL, NULL, ', '2025-06-26 21:04:10'),
(75, 'info', '🌐 SYSTÈME: Système - Application démarrée - Système de logging activé', NULL, NULL, ', '2025-06-26 21:04:56'),
(76, 'info', '🌐 SYSTÈME: Système - Application démarrée - Système de logging activé', NULL, NULL, ', '2025-06-26 21:05:16'),
(77, 'info', '🌐 SYSTÈME: Système - Application démarrée - Système de logging activé', NULL, NULL, ', '2025-06-26 21:10:37'),
(78, 'info', '🌐 SYSTÈME: Système - Application démarrée - Système de logging activé', NULL, NULL, ', '2025-06-26 21:10:38'),
(79, 'info', '🌐 SYSTÈME: Accès page de connexion - [POST] Création/Action', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 21:11:07'),
(80, 'info', '🌐 SYSTÈME: Connexion réussie - Utilisateur: Administrateur Principal (admin@afmed.cm)', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 21:11:07'),
(81, 'info', '🌐 SYSTÈME: Consultation statistiques admin - [GET]', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 21:11:09'),
(82, 'info', '🌐 SYSTÈME: Accès page de connexion - [POST] Création/Action', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 21:11:16'),
(83, 'info', '🌐 SYSTÈME: Connexion réussie - Utilisateur: nono (bcnono@udm.cm)', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 21:11:16'),
(84, 'info', '🌐 SYSTÈME: Accès page de connexion - [POST] Création/Action', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 21:11:23'),
(85, 'info', '🌐 SYSTÈME: Connexion réussie - Utilisateur: laura baba (laura@gmail.com)', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 21:11:23'),
(86, 'warning', '🌐 SYSTÈME: Erreur HTTP 405 - Endpoint: None, Durée: 0.00s', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 21:11:27'),
(87, 'info', '🌐 SYSTÈME: Accès page de connexion - [POST] Création/Action', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 21:11:29'),
(88, 'info', '🌐 SYSTÈME: Connexion réussie - Utilisateur: cela (cela@gmail.com)', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 21:11:30'),
(89, 'info', '🌐 SYSTÈME: Accès page de connexion - [POST] Création/Action', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 21:11:34'),
(90, 'warning', '🌐 SYSTÈME: Tentative de connexion échouée - Email: ange@gmail.com', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 21:11:34'),
(91, 'warning', '🌐 SYSTÈME: Erreur HTTP 401 - Endpoint: login, Durée: 0.18s', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 21:11:34'),
(92, 'info', '🌐 SYSTÈME: Accès page de connexion - [POST] Création/Action', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 21:11:39'),
(93, 'info', '🌐 SYSTÈME: Connexion réussie - Utilisateur: Administrateur Principal (admin@afmed.cm)', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 21:11:39'),
(94, 'warning', '🌐 SYSTÈME: Erreur HTTP 401 - Endpoint: get_pending_patients, Durée: 0.00s', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36 Edg/137.0.0.0', '2025-06-26 21:21:02'),
(95, 'warning', '🌐 SYSTÈME: Erreur HTTP 401 - Endpoint: cashier_stats, Durée: 0.00s', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36 Edg/137.0.0.0', '2025-06-26 21:21:03'),
(96, 'warning', '🌐 SYSTÈME: Erreur HTTP 401 - Endpoint: get_pending_patients, Durée: 0.00s', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36 Edg/137.0.0.0', '2025-06-26 21:21:03'),
(97, 'warning', '🌐 SYSTÈME: Erreur HTTP 401 - Endpoint: payments_history, Durée: 0.00s', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36 Edg/137.0.0.0', '2025-06-26 21:21:03'),
(98, 'warning', '🌐 SYSTÈME: Erreur HTTP 401 - Endpoint: get_pending_lab_bills, Durée: 0.01s', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36 Edg/137.0.0.0', '2025-06-26 21:21:03'),
(99, 'info', '🌐 SYSTÈME: Accès page de connexion - [POST] Création/Action', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36 Edg/137.0.0.0', '2025-06-26 21:21:28'),
(100, 'info', '🌐 SYSTÈME: Connexion réussie - Utilisateur: Enock Briel (briel@gmail.com)', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36 Edg/137.0.0.0', '2025-06-26 21:21:28'),
(101, 'info', '🌐 SYSTÈME: Consultation statistiques admin - [GET]', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36 Edg/137.0.0.0', '2025-06-26 21:21:29'),
(102, 'info', '🌐 SYSTÈME: Consultation statistiques admin - [GET]', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36 Edg/137.0.0.0', '2025-06-26 21:21:30'),
(103, 'info', '🌐 SYSTÈME: Accès page de connexion - [POST] Création/Action', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36 Edg/137.0.0.0', '2025-06-26 21:21:39'),
(104, 'info', '🌐 SYSTÈME: Connexion réussie - Utilisateur: Ange Bakam (ange@gmail.com)', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36 Edg/137.0.0.0', '2025-06-26 21:21:39'),
(105, 'info', '🌐 SYSTÈME: Sauvegarde système - [POST] Création/Action', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36 Edg/137.0.0.0', '2025-06-26 21:21:56'),
(106, 'info', '🔐 ADMIN: Administration - Début de sauvegarde de la base de données [POST create_backup]', 32, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36 Edg/137.0.0.0', '2025-06-26 21:21:56'),
(107, 'info', 'Sauvegarde Python créée: backups/hospital_db_backup_20250626_212156.sql', NULL, NULL, NULL, '2025-06-26 21:21:56'),
(108, 'info', '🔐 ADMIN: Système - Sauvegarde créée - Fichier: backups/hospital_db_backup_20250626_212156.sql, Taille: 240557 bytes [POST create_backup]', 32, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36 Edg/137.0.0.0', '2025-06-26 21:21:56'),
(109, 'info', '🔐 ADMIN: Administration - Sauvegarde créée avec succès: 0.23 MB [POST create_backup]', 32, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36 Edg/137.0.0.0', '2025-06-26 21:21:56'),
(110, 'info', '🌐 SYSTÈME: Accès page de connexion - [POST] Création/Action', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 21:36:20'),
(111, 'info', '🌐 SYSTÈME: Connexion réussie - Utilisateur: Administrateur Principal (admin@afmed.cm)', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 21:36:21'),
(112, 'info', '🌐 SYSTÈME: Consultation statistiques admin - [GET]', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 21:36:23'),
(113, 'info', '🌐 SYSTÈME: Sauvegarde système - [POST] Création/Action', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 21:36:33'),
(114, 'info', '🔐 ADMIN: Administration - Début de sauvegarde de la base de données [POST create_backup]', 33, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 21:36:33'),
(115, 'info', 'Sauvegarde Python créée: backups/hospital_db_backup_20250626_213633.sql', NULL, NULL, NULL, '2025-06-26 21:36:33'),
(116, 'info', '🔐 ADMIN: Système - Sauvegarde créée - Fichier: backups/hospital_db_backup_20250626_213633.sql, Taille: 242101 bytes [POST create_backup]', 33, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 21:36:33'),
(117, 'info', '🔐 ADMIN: Administration - Sauvegarde créée avec succès: 0.23 MB [POST create_backup]', 33, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 21:36:33'),
(118, 'info', '🌐 SYSTÈME: Nettoyage système - [POST] Création/Action', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 21:36:35'),
(119, 'info', '🔐 ADMIN: Administration - Début du nettoyage système [POST cleanup_system]', 33, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 21:36:35'),
(120, 'info', '🔐 ADMIN: Système - Nettoyage système - Résultats: Logs supprimés: 0/0, Sessions nettoyées: 0/0, Tables optimisées: 4/4 [POST cleanup_system]', 33, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 21:36:35'),
(121, 'info', '🔐 ADMIN: Administration - Nettoyage système terminé: 3 actions [POST cleanup_system]', 33, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 21:36:35'),
(122, 'info', '🌐 SYSTÈME: Accès page de connexion - [POST] Création/Action', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 21:41:43'),
(123, 'info', '🌐 SYSTÈME: Connexion réussie - Utilisateur: Administrateur Principal (admin@afmed.cm)', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 21:41:43'),
(124, 'info', '🌐 SYSTÈME: Consultation statistiques admin - [GET]', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 21:41:45'),
(125, 'info', '🌐 SYSTÈME: Sauvegarde système - [POST] Création/Action', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 21:41:55'),
(126, 'info', '🔐 ADMIN: Administration - Début de sauvegarde de la base de données [POST create_backup]', 33, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 21:41:55');


-- Table: user_sessions
DROP TABLE IF EXISTS `user_sessions`;
CREATE TABLE `user_sessions` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) unsigned NOT NULL,
  `session_token` varchar(255) NOT NULL,
  `device_info` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`device_info`)),
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` text DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `last_activity` timestamp NOT NULL DEFAULT current_timestamp(),
  `expires_at` timestamp NOT NULL DEFAULT '0000-00-00 00:00:00',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `session_token` (`session_token`),
  KEY `idx_sessions_user` (`user_id`),
  KEY `idx_sessions_token` (`session_token`),
  KEY `idx_sessions_active` (`is_active`),
  KEY `idx_sessions_expires` (`expires_at`),
  CONSTRAINT `user_sessions_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;


-- Table: user_settings
DROP TABLE IF EXISTS `user_settings`;
CREATE TABLE `user_settings` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) unsigned NOT NULL,
  `theme` varchar(20) DEFAULT 'light',
  `language` varchar(10) DEFAULT 'fr',
  `timezone` varchar(50) DEFAULT 'Africa/Kinshasa',
  `email_notifications` tinyint(1) DEFAULT 1,
  `push_notifications` tinyint(1) DEFAULT 1,
  `sound_notifications` tinyint(1) DEFAULT 0,
  `notification_preferences` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`notification_preferences`)),
  `phone_number` varchar(20) DEFAULT NULL,
  `department` varchar(100) DEFAULT NULL,
  `specialization` varchar(100) DEFAULT NULL,
  `license_number` varchar(50) DEFAULT NULL,
  `working_hours` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`working_hours`)),
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `signature` text DEFAULT NULL,
  `avatar_url` varchar(500) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_user_settings` (`user_id`),
  KEY `idx_user_settings_user_id` (`user_id`),
  CONSTRAINT `user_settings_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

INSERT INTO `user_settings` (`id`, `user_id`, `theme`, `language`, `timezone`, `email_notifications`, `push_notifications`, `sound_notifications`, `notification_preferences`, `phone_number`, `department`, `specialization`, `license_number`, `working_hours`, `created_at`, `updated_at`, `signature`, `avatar_url`) VALUES
(1, 1, 'light', 'fr', 'Africa/Kinshasa', 1, 1, 0, ', NULL, NULL, NULL, NULL, ', '2025-06-19 16:42:34', '2025-06-19 16:42:34', NULL, NULL),
(2, 9, 'light', 'fr', 'Africa/Kinshasa', 1, 1, 0, ', NULL, NULL, NULL, NULL, ', '2025-06-19 16:42:34', '2025-06-19 16:42:34', NULL, NULL),
(3, 11, 'light', 'fr', 'Africa/Kinshasa', 1, 1, 0, ', NULL, NULL, NULL, NULL, ', '2025-06-19 16:42:34', '2025-06-19 16:42:34', NULL, NULL),
(4, 5, 'light', 'fr', 'Africa/Kinshasa', 1, 1, 0, ', NULL, 'Accueil', 'Secrétariat Médical', 'SEC-2024-001', ', '2025-06-19 16:42:34', '2025-06-19 20:06:45', NULL, NULL),
(5, 10, 'light', 'fr', 'Africa/Kinshasa', 1, 1, 0, ', NULL, NULL, NULL, NULL, ', '2025-06-19 16:42:34', '2025-06-19 16:42:34', NULL, NULL),
(6, 12, 'light', 'fr', 'Africa/Kinshasa', 1, 1, 0, ', NULL, NULL, NULL, NULL, ', '2025-06-19 16:42:34', '2025-06-19 16:42:34', NULL, NULL),
(7, 2, 'light', 'fr', 'Africa/Kinshasa', 1, 1, 0, ', NULL, 'Consultation', 'Médecine Générale', 'MD-2024-001', ', '2025-06-19 16:42:34', '2025-06-19 20:06:45', NULL, NULL),
(8, 3, 'light', 'fr', 'Africa/Kinshasa', 1, 1, 0, ', NULL, 'Consultation', 'Cardiologie', 'MD-2024-002', ', '2025-06-19 16:42:34', '2025-06-19 20:06:45', NULL, NULL),
(9, 6, 'light', 'fr', 'Africa/Kinshasa', 1, 1, 0, ', NULL, NULL, NULL, NULL, ', '2025-06-19 16:42:34', '2025-06-19 16:42:34', NULL, NULL),
(10, 13, 'light', 'fr', 'Africa/Kinshasa', 1, 1, 0, ', NULL, NULL, NULL, NULL, ', '2025-06-19 16:42:34', '2025-06-19 16:42:34', NULL, NULL),
(11, 8, 'light', 'fr', 'Africa/Kinshasa', 1, 1, 0, ', '+237 695 870 534', NULL, NULL, NULL, ', '2025-06-19 16:42:34', '2025-06-19 20:25:06', NULL, NULL),
(12, 7, 'light', 'fr', 'Africa/Kinshasa', 1, 1, 0, ', NULL, NULL, NULL, NULL, ', '2025-06-19 16:42:34', '2025-06-19 16:42:34', NULL, NULL),
(13, 4, 'light', 'fr', 'Africa/Kinshasa', 1, 1, 0, ', NULL, 'Hospitalisation', 'Soins Infirmiers', 'INF-2024-001', ', '2025-06-19 16:42:34', '2025-06-19 20:06:45', NULL, NULL),
(14, 16, 'light', 'fr', 'Africa/Kinshasa', 1, 1, 0, NULL, ', ', 'Ophtalmologie', ', ', '2025-06-25 13:00:36', '2025-06-25 13:00:36', NULL, NULL),
(15, 24, 'light', 'fr', 'Africa/Kinshasa', 1, 1, 0, NULL, ', ', 'Ophtalmologie', ', ', '2025-06-25 18:52:53', '2025-06-25 18:52:53', NULL, NULL);


-- Table: users
DROP TABLE IF EXISTS `users`;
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
(14, 'Pharmacien Test', 'pharmacist@hopital.com', '$2b$12$ITFwcSJUpI9SnSWAXHh4a.RajWiIHY0KjM2Bc8WLvH8JregNsqOhW', 'pharmacist', '2025-06-20 20:03:32', NULL),
(15, 'Pharmacien Test', 'test@pharmacie.com', 'pbkdf2:sha256:260000$r39WhmBJYWJyVxmg$8a48fd9e109ac372f25fc2b91c2e9685dafceffb27d2805386b4a54a4aeb9f2a', 'pharmacist', '2025-06-20 20:15:09', NULL),
(16, 'Dr. Test', 'doctor@test.com', 'pbkdf2:sha256:260000$9rJw7puMmL1Y3AaW$aef18da3ac4188b4a4c6fe930c3958cbf42417180b20237a34c36a730ed65ae1', 'doctor', '2025-06-20 21:31:21', NULL),
(17, 'Dr. Martin Dubois', 'dr.martin@hopital.com', 'pbkdf2:sha256:260000$lK6jKHV9gaT6ibxc$9255aa887445226cdcedb5728fd0cbd6dec7e4f73b4702964c7baebef5538c2a', 'doctor', '2025-06-20 23:56:22', NULL),
(18, 'Dr. Sarah Leroy', 'dr.sarah@hopital.com', 'pbkdf2:sha256:260000$6xKCg3nhk3orxVXI$c172810333ba08b0d582950e64a247419423ccf2451a8903207d55ba4ff79fb5', 'doctor', '2025-06-20 23:56:22', NULL),
(19, 'Marie Secrétaire', 'marie.secretaire@hopital.com', 'pbkdf2:sha256:260000$n0ubecrg85Y8WJfi$30564cd002005890853595d9366ae34e9116765e1950378ffd3d8ac7a1beae49', 'secretary', '2025-06-20 23:56:22', NULL),
(20, 'Julie Infirmière', 'julie.infirmiere@hopital.com', 'pbkdf2:sha256:260000$CNww9bxhH0m9mVRk$01feb704d65c4be6b720c56b1c21addf8acc141f91432f1bd0ceb81869f26853', 'nurse', '2025-06-20 23:56:22', NULL),
(21, 'Test Médecin', 'medecin@test.com', 'pbkdf2:sha256:260000$JqoxPPKItZdFq0HE$9eda930a36cc1a8a5429078b8181bd9173627f2a2611a2c971d04521798acdce', 'doctor', '2025-06-21 00:06:58', NULL),
(22, 'Test Secrétaire', 'secretaire@test.com', 'pbkdf2:sha256:260000$6nD9Sspe3vmp0Bqj$fa68d287d3e2fea0bde3ffea5267414d5a7f1d32ed5ef57702426b118701d0af', 'secretary', '2025-06-21 00:06:58', NULL),
(23, 'Test Infirmière', 'infirmiere@test.com', 'pbkdf2:sha256:260000$nyMPJdx22P9fAk3E$61a6a038bae7d29902be37ac2c195ef87c0ab557aa0d46aa374ad26f03601175', 'nurse', '2025-06-21 00:06:58', NULL),
(24, 'Test Login', 'test@login.com', 'pbkdf2:sha256:260000$mVRMSpZyCGEA8c2y$903047380061a8441873789913f512ca77f853a4fa23a2a2266090ed4cde00ad', 'doctor', '2025-06-21 00:31:50', NULL),
(25, 'Test Médecin', 'test@doctor.com', 'pbkdf2:sha256:260000$GCOGKIM7BTwop1vu$cfed9f9710e748a022290378dc06b7ae557f31a15e7b39c14d0bcea6b2835fc0', 'doctor', '2025-06-21 00:37:04', NULL),
(26, 'Test Secrétaire', 'test@secretary.com', 'pbkdf2:sha256:260000$Ed6RkcxyBraG955e$7e424d31a38de8e8d889f13640aa4585210ffec42bb02926f36203d2fcc5ad6f', 'secretary', '2025-06-21 00:37:04', NULL),
(27, 'Test Infirmière', 'test@nurse.com', 'pbkdf2:sha256:260000$wiKPwcBRaNY7Q1Dy$aa23ed85d43143db275f833f28daba21e1d2abbb186a6173330ebe21718d4562', 'nurse', '2025-06-21 00:37:04', NULL),
(28, 'Simple Test', 'simple@test.com', 'pbkdf2:sha256:260000$kqtkIJc8XtMRoAB2$e0137c253d57144d50725283af9b1b0b6a896a2534e0252c7dd20d151d6c6492', 'doctor', '2025-06-21 00:37:04', NULL),
(29, 'Admin Test', 'admin@test.com', 'pbkdf2:sha256:260000$TvTPqFlI2yMvRKsS$7a3185676ea47f7be3d3e08464cda06d8240a4a2f34fe6fac28f5553ac79bed8', 'admin', '2025-06-21 01:56:46', NULL),
(30, 'Laura Test', 'laura@test.com', 'pbkdf2:sha256:260000$vwo5fHCOn0rPtFbN$70845c1f9bce84e4f092b0bbc1253cec3e7c8bb0498921af389749ff539699f0', 'secretary', '2025-06-21 07:31:01', NULL),
(31, 'Marie Test', 'marie@test.com', 'pbkdf2:sha256:260000$UA3wbqymYQJCwHbh$4cf41fbc14b319eae9822b866eca9add52715e2218cef20618f60447026919ce', 'secretary', '2025-06-21 07:31:01', NULL),
(32, 'Enock Briel', 'briel@gmail.com', 'pbkdf2:sha256:260000$ndf9e3t2v2WIpOnj$7ac5c4138fb61371a3bea5389567991b1764576578e873ddefcf88f76d99ef49', 'admin', '2025-06-25 18:50:44', '2025-06-26 21:21:28'),
(33, 'Administrateur Principal', 'admin@afmed.cm', 'pbkdf2:sha256:260000$QYqtCMQR0iMzR7NK$c4af5c93dc1c4d55e01870c2bca8a30c4b40c394273a72279e474538c3c1c057', 'admin', '2025-06-26 17:53:03', '2025-06-26 21:41:43');


-- Table: visits
DROP TABLE IF EXISTS `visits`;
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

INSERT INTO `visits` (`id`, `patient_id`, `service_id`, `status`, `created_at`, `completed_at`) VALUES
(1, 1, 1, 'completed', '2025-05-23 13:04:22', '2025-05-29 16:33:05'),
(2, 2, 4, 'completed', '2025-05-23 13:05:08', '2025-05-29 10:54:26'),
(3, 3, 17, 'completed', '2025-05-23 13:05:37', '2025-05-29 16:33:18'),
(4, 4, 4, 'consulted', '2025-05-25 17:31:45', '2025-05-25 17:33:42'),
(5, 5, 14, 'completed', '2025-05-25 17:32:32', '2025-06-17 12:00:17'),
(6, 6, 1, 'completed', '2025-05-26 17:14:02', '2025-05-28 13:08:57'),
(7, 7, 15, 'completed', '2025-05-28 11:17:53', '2025-05-28 13:09:28'),
(8, 8, 1, 'completed', '2025-05-28 12:18:30', '2025-05-28 12:40:52'),
(9, 9, 8, 'completed', '2025-05-28 13:11:07', '2025-05-29 16:33:34'),
(10, 10, 18, 'consulted', '2025-05-29 23:38:05', '2025-05-29 23:39:55'),
(11, 11, 1, 'consulted', '2025-06-04 15:10:47', NULL),
(12, 5, 1, 'with_doctor', '2025-06-18 22:07:54', NULL),
(13, 5, 1, 'with_doctor', '2025-06-18 22:08:32', NULL),
(14, 5, 1, 'with_doctor', '2025-06-18 22:08:34', NULL),
(15, 13, 15, 'paid', '2025-06-19 14:27:36', NULL),
(16, 14, 1, 'with_doctor', '2025-06-19 19:16:19', NULL),
(17, 15, 3, 'with_doctor', '2025-06-19 19:16:20', NULL),
(18, 16, 2, 'hospitalised', '2025-06-19 19:16:20', NULL),
(19, 17, 9, 'completed', '2025-06-19 19:16:20', NULL),
(20, 18, 9, 'paid', '2025-06-19 19:16:20', NULL),
(21, 19, 1, 'hospitalised', '2025-06-19 19:17:32', NULL),
(22, 20, 3, 'with_doctor', '2025-06-19 19:17:32', NULL),
(23, 23, 9, 'registered', '2025-06-19 19:17:32', NULL),
(24, 24, 4, 'paid', '2025-06-21 08:35:19', NULL),
(25, 25, 6, 'hospitalised', '2025-06-21 08:37:43', NULL),
(26, 26, 15, 'registered', '2025-06-23 12:26:27', NULL),
(27, 26, 1, 'consulted', '2025-06-23 12:56:40', NULL),
(28, 27, 12, 'registered', '2025-06-25 12:38:46', NULL),
(29, 28, 11, 'registered', '2025-06-25 15:44:03', NULL),
(30, 29, 6, 'registered', '2025-06-25 15:50:49', NULL),
(31, 29, 1, 'paid', '2025-06-25 21:41:42', NULL),
(32, 29, 1, 'paid', '2025-06-25 21:42:46', NULL),
(33, 29, 1, 'paid', '2025-06-25 21:44:08', NULL),
(34, 29, 1, 'paid', '2025-06-25 21:45:05', NULL),
(35, 29, 1, 'hospitalised', '2025-06-25 21:46:31', NULL),
(36, 29, 1, 'paid', '2025-06-25 21:47:27', NULL),
(37, 29, 1, 'hospitalised', '2025-06-25 21:50:59', NULL),
(38, 32, 1, 'paid', '2025-06-25 22:18:47', NULL),
(39, 29, 1, 'consulted', '2025-06-26 06:42:12', NULL),
(40, 33, 17, 'registered', '2025-06-26 20:04:53', NULL);


-- Table: vital_signs
DROP TABLE IF EXISTS `vital_signs`;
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

INSERT INTO `vital_signs` (`id`, `visit_id`, `nurse_id`, `temperature`, `blood_pressure`, `heart_rate`, `respiratory_rate`, `weight`, `height`, `created_at`) VALUES
(1, 2, 10, '12.0', '111', 12, 58, '86.00', 123, '2025-05-23 13:07:09'),
(2, 3, 10, '12.0', '111', 12, 58, '86.00', 123, '2025-05-23 15:32:19'),
(3, 1, 10, '12.0', '111', 12, 58, '86.00', 123, '2025-05-23 16:56:02'),
(4, 4, 10, '12.0', '111', 12, 58, '86.00', 123, '2025-05-25 17:33:41'),
(5, 6, 10, '45.0', '120', 56, 56, '112.00', 123, '2025-05-26 17:17:56'),
(6, 7, 10, '45.0', '111', 56, 12, '85.00', 111, '2025-05-28 11:19:17'),
(7, 8, 10, '45.0', '111', 56, 12, '85.00', 111, '2025-05-28 12:23:14'),
(8, 9, 10, '45.0', '111', 56, 12, '85.00', 111, '2025-05-28 13:13:01'),
(9, 10, 10, '12.0', '111', 56, 12, '23.00', 121, '2025-05-29 23:39:55'),
(10, 5, 10, '12.0', '111', 56, 12, '23.00', 121, '2025-05-29 23:40:16'),
(11, 11, 10, '36.5', '120', 72, 16, '70.00', 170, '2025-06-21 08:54:54'),
(12, 21, 10, '37.0', '100', 77, 17, '80.00', 180, '2025-06-23 12:51:22'),
(13, 25, 10, '39.0', '130', 77, 17, '90.00', 178, '2025-06-23 12:54:04'),
(14, 18, 10, '37.0', '100', 77, 18, '80.00', 160, '2025-06-24 16:49:10'),
(15, 16, 10, '37.0', '120', 80, 20, '120.00', 190, '2025-06-26 17:05:39');


-- Table: waiting_queue
DROP TABLE IF EXISTS `waiting_queue`;
CREATE TABLE `waiting_queue` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `appointment_id` int(11) NOT NULL,
  `patient_id` int(11) NOT NULL,
  `doctor_id` int(11) NOT NULL,
  `queue_number` int(11) NOT NULL,
  `status` enum('waiting','called','in_consultation','completed','left') DEFAULT 'waiting',
  `arrived_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `called_at` timestamp NULL DEFAULT NULL,
  `consultation_started_at` timestamp NULL DEFAULT NULL,
  `consultation_ended_at` timestamp NULL DEFAULT NULL,
  `estimated_wait_time` int(11) DEFAULT NULL,
  `notes` text DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_appointment_queue` (`appointment_id`),
  KEY `idx_patient_queue` (`patient_id`),
  KEY `idx_doctor_queue` (`doctor_id`),
  KEY `idx_doctor_status` (`doctor_id`,`status`),
  KEY `idx_queue_number` (`doctor_id`,`queue_number`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

INSERT INTO `waiting_queue` (`id`, `appointment_id`, `patient_id`, `doctor_id`, `queue_number`, `status`, `arrived_at`, `called_at`, `consultation_started_at`, `consultation_ended_at`, `estimated_wait_time`, `notes`) VALUES
(8, 14, 23, 2, 1, 'waiting', '2025-06-21 00:01:33', NULL, NULL, NULL, 20, NULL),
(9, 15, 19, 2, 2, 'waiting', '2025-06-21 00:01:33', NULL, NULL, NULL, 40, NULL),
(10, 16, 20, 17, 3, 'waiting', '2025-06-21 00:01:33', NULL, NULL, NULL, 60, NULL),
(11, 17, 17, 2, 4, 'waiting', '2025-06-21 00:01:33', NULL, NULL, NULL, 80, NULL);


SET FOREIGN_KEY_CHECKS=1;
-- Sauvegarde AF-MED Hospital Database
-- GÃ©nÃ©rÃ© le: 2025-06-26 21:41:55
-- Base de donnÃ©es: hospital_db


-- Table: activity_logs
DROP TABLE IF EXISTS `activity_logs`;
CREATE TABLE `activity_logs` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) unsigned NOT NULL,
  `action` varchar(100) NOT NULL,
  `entity_type` varchar(50) DEFAULT NULL,
  `entity_id` bigint(20) unsigned DEFAULT NULL,
  `description` text DEFAULT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` text DEFAULT NULL,
  `metadata` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`metadata`)),
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_activity_user` (`user_id`),
  KEY `idx_activity_action` (`action`),
  KEY `idx_activity_entity` (`entity_type`,`entity_id`),
  KEY `idx_activity_created` (`created_at`),
  CONSTRAINT `activity_logs_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

INSERT INTO `activity_logs` (`id`, `user_id`, `action`, `entity_type`, `entity_id`, `description`, `ip_address`, `user_agent`, `metadata`, `created_at`) VALUES
(1, 2, 'consultation_created', 'consultation', 1, 'Consultation crÃ©Ã©e pour Marie Dupont', NULL, NULL, NULL, '2025-06-19 20:11:57'),
(2, 2, 'prescription_created', 'prescription', 1, 'Prescription crÃ©Ã©e pour Marie Dupont', NULL, NULL, NULL, '2025-06-19 20:11:57'),
(3, 2, 'patient_viewed', 'patient', 4, 'Dossier patient Sophie Kalala consultÃ©', NULL, NULL, NULL, '2025-06-19 20:11:57'),
(4, 2, 'patient_viewed', 'patient', 5, 'Dossier patient Pierre Mukendi consultÃ©', NULL, NULL, NULL, '2025-06-19 20:11:57'),
(5, 5, 'patient_registered', 'patient', 1, 'Nouveau patient enregistrÃ©', NULL, NULL, NULL, '2025-06-19 20:11:57'),
(6, 6, 'payment_processed', 'payment', 1, 'Paiement traitÃ© pour consultation', NULL, NULL, NULL, '2025-06-19 20:11:57');


-- Table: appointment_notifications
DROP TABLE IF EXISTS `appointment_notifications`;
CREATE TABLE `appointment_notifications` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `appointment_id` int(11) NOT NULL,
  `recipient_id` int(11) NOT NULL,
  `type` enum('appointment_created','appointment_modified','appointment_cancelled','appointment_reminder','preparation_needed','patient_arrived') NOT NULL,
  `title` varchar(255) NOT NULL,
  `message` text NOT NULL,
  `is_read` tinyint(1) DEFAULT 0,
  `read_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_appointment_notif` (`appointment_id`),
  KEY `idx_recipient` (`recipient_id`),
  KEY `idx_recipient_unread` (`recipient_id`,`is_read`)
) ENGINE=InnoDB AUTO_INCREMENT=33 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

INSERT INTO `appointment_notifications` (`id`, `appointment_id`, `recipient_id`, `type`, `title`, `message`, `is_read`, `read_at`, `created_at`) VALUES
(9, 14, 10, 'preparation_needed', 'Patient Ã  prÃ©parer - NORMAL', 'PrÃ©parer Grace Tshala pour RDV avec Dr. Jean Michel le 2025-06-21 Ã  8:30:00', 0, NULL, '2025-06-21 00:01:33'),
(10, 15, 10, 'preparation_needed', 'Patient Ã  prÃ©parer - NORMAL', 'PrÃ©parer Marie Ngozi pour RDV avec Dr. Jean Michel le 2025-06-21 Ã  9:00:00', 0, NULL, '2025-06-21 00:01:33'),
(11, 16, 10, 'preparation_needed', 'Patient Ã  prÃ©parer - HIGH', 'PrÃ©parer Jean Mukendi pour RDV avec Dr. Martin Dubois le 2025-06-21 Ã  9:30:00', 0, NULL, '2025-06-21 00:01:33'),
(12, 17, 10, 'preparation_needed', 'Patient Ã  prÃ©parer - URGENT', 'PrÃ©parer Pierre Mbuyi pour RDV avec Dr. Jean Michel le 2025-06-21 Ã  14:00:00', 0, NULL, '2025-06-21 00:01:33'),
(13, 18, 10, 'preparation_needed', 'Patient Ã  prÃ©parer - NORMAL', 'PrÃ©parer Jean Mukendi pour RDV avec Dr. Jean Michel le 2025-06-22 Ã  8:30:00', 0, NULL, '2025-06-21 00:01:33'),
(14, 19, 10, 'preparation_needed', 'Patient Ã  prÃ©parer - NORMAL', 'PrÃ©parer Sophie Kalala pour RDV avec Dr. Martin Dubois le 2025-06-22 Ã  10:00:00', 0, NULL, '2025-06-21 00:01:33'),
(15, 20, 10, 'preparation_needed', 'Patient Ã  prÃ©parer - NORMAL', 'PrÃ©parer Grace Tshala pour RDV avec Dr. Jean Michel le 2025-06-22 Ã  15:00:00', 0, NULL, '2025-06-21 00:01:33'),
(16, 21, 10, 'preparation_needed', 'Patient Ã  prÃ©parer - HIGH', 'PrÃ©parer Marie Ngozi pour RDV avec Dr. Martin Dubois le 2025-06-22 Ã  11:00:00', 0, NULL, '2025-06-21 00:01:33'),
(17, 14, 3, 'preparation_needed', 'Patient Ã  prÃ©parer - NORMAL', 'PrÃ©parer Grace Tshala pour RDV avec Dr. Jean Michel le 2025-06-21 Ã  8:30:00', 0, NULL, '2025-06-21 00:01:33'),
(18, 15, 3, 'preparation_needed', 'Patient Ã  prÃ©parer - NORMAL', 'PrÃ©parer Marie Ngozi pour RDV avec Dr. Jean Michel le 2025-06-21 Ã  9:00:00', 0, NULL, '2025-06-21 00:01:33'),
(19, 16, 3, 'preparation_needed', 'Patient Ã  prÃ©parer - HIGH', 'PrÃ©parer Jean Mukendi pour RDV avec Dr. Martin Dubois le 2025-06-21 Ã  9:30:00', 0, NULL, '2025-06-21 00:01:33'),
(20, 17, 3, 'preparation_needed', 'Patient Ã  prÃ©parer - URGENT', 'PrÃ©parer Pierre Mbuyi pour RDV avec Dr. Jean Michel le 2025-06-21 Ã  14:00:00', 0, NULL, '2025-06-21 00:01:33'),
(21, 18, 3, 'preparation_needed', 'Patient Ã  prÃ©parer - NORMAL', 'PrÃ©parer Jean Mukendi pour RDV avec Dr. Jean Michel le 2025-06-22 Ã  8:30:00', 0, NULL, '2025-06-21 00:01:33'),
(22, 19, 3, 'preparation_needed', 'Patient Ã  prÃ©parer - NORMAL', 'PrÃ©parer Sophie Kalala pour RDV avec Dr. Martin Dubois le 2025-06-22 Ã  10:00:00', 0, NULL, '2025-06-21 00:01:33'),
(23, 20, 3, 'preparation_needed', 'Patient Ã  prÃ©parer - NORMAL', 'PrÃ©parer Grace Tshala pour RDV avec Dr. Jean Michel le 2025-06-22 Ã  15:00:00', 0, NULL, '2025-06-21 00:01:33'),
(24, 21, 3, 'preparation_needed', 'Patient Ã  prÃ©parer - HIGH', 'PrÃ©parer Marie Ngozi pour RDV avec Dr. Martin Dubois le 2025-06-22 Ã  11:00:00', 0, NULL, '2025-06-21 00:01:33'),
(25, 14, 20, 'preparation_needed', 'Patient Ã  prÃ©parer - NORMAL', 'PrÃ©parer Grace Tshala pour RDV avec Dr. Jean Michel le 2025-06-21 Ã  8:30:00', 0, NULL, '2025-06-21 00:01:33'),
(26, 15, 20, 'preparation_needed', 'Patient Ã  prÃ©parer - NORMAL', 'PrÃ©parer Marie Ngozi pour RDV avec Dr. Jean Michel le 2025-06-21 Ã  9:00:00', 0, NULL, '2025-06-21 00:01:33'),
(27, 16, 20, 'preparation_needed', 'Patient Ã  prÃ©parer - HIGH', 'PrÃ©parer Jean Mukendi pour RDV avec Dr. Martin Dubois le 2025-06-21 Ã  9:30:00', 0, NULL, '2025-06-21 00:01:33'),
(28, 17, 20, 'preparation_needed', 'Patient Ã  prÃ©parer - URGENT', 'PrÃ©parer Pierre Mbuyi pour RDV avec Dr. Jean Michel le 2025-06-21 Ã  14:00:00', 0, NULL, '2025-06-21 00:01:33'),
(29, 18, 20, 'preparation_needed', 'Patient Ã  prÃ©parer - NORMAL', 'PrÃ©parer Jean Mukendi pour RDV avec Dr. Jean Michel le 2025-06-22 Ã  8:30:00', 0, NULL, '2025-06-21 00:01:33'),
(30, 19, 20, 'preparation_needed', 'Patient Ã  prÃ©parer - NORMAL', 'PrÃ©parer Sophie Kalala pour RDV avec Dr. Martin Dubois le 2025-06-22 Ã  10:00:00', 0, NULL, '2025-06-21 00:01:33'),
(31, 20, 20, 'preparation_needed', 'Patient Ã  prÃ©parer - NORMAL', 'PrÃ©parer Grace Tshala pour RDV avec Dr. Jean Michel le 2025-06-22 Ã  15:00:00', 0, NULL, '2025-06-21 00:01:33'),
(32, 21, 20, 'preparation_needed', 'Patient Ã  prÃ©parer - HIGH', 'PrÃ©parer Marie Ngozi pour RDV avec Dr. Martin Dubois le 2025-06-22 Ã  11:00:00', 0, NULL, '2025-06-21 00:01:33');


-- Table: appointments
DROP TABLE IF EXISTS `appointments`;
CREATE TABLE `appointments` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `patient_id` int(11) DEFAULT NULL,
  `doctor_id` int(11) DEFAULT NULL,
  `appointment_date` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `status` varchar(20) DEFAULT NULL CHECK (`status` in ('scheduled','completed','cancelled')),
  `notes` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;


-- Table: beds
DROP TABLE IF EXISTS `beds`;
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

INSERT INTO `beds` (`id`, `room_id`, `bed_number`, `status`, `additional_price_per_day`, `features`, `created_at`) VALUES
(1, 1, 'A', 'occupied', '0.00', 'Lit mÃ©dical standard', '2025-05-23 12:58:23'),
(2, 1, 'B', 'occupied', '0.00', 'Lit mÃ©dical standard', '2025-05-23 12:58:23'),
(3, 2, 'A', 'occupied', '5000.00', 'Lit Ã©lectrique confort, TV privÃ©e', '2025-05-23 12:58:23'),
(4, 3, 'A', 'free', '10000.00', 'Lit premium Ã©lectrique, TV, Minibar, Vue jardin', '2025-05-23 12:58:23'),
(5, 4, 'A', 'free', '0.00', 'Lit enfant standard', '2025-05-23 12:58:23'),
(6, 4, 'B', 'free', '0.00', 'Lit enfant standard', '2025-05-23 12:58:23'),
(7, 4, 'C', 'free', '0.00', 'Lit enfant standard', '2025-05-23 12:58:23'),
(8, 4, 'D', 'free', '0.00', 'Lit enfant standard', '2025-05-23 12:58:23'),
(9, 5, 'A', 'free', '3000.00', 'Lit enfant Ã©lectrique, TV', '2025-05-23 12:58:23'),
(10, 5, 'B', 'free', '3000.00', 'Lit enfant Ã©lectrique, TV', '2025-05-23 12:58:23'),
(11, 6, 'A', 'free', '0.00', 'Lit mÃ©dical post-opÃ©ratoire', '2025-05-23 12:58:23'),
(12, 6, 'B', 'free', '0.00', 'Lit mÃ©dical post-opÃ©ratoire', '2025-05-23 12:58:23'),
(13, 6, 'C', 'free', '0.00', 'Lit mÃ©dical post-opÃ©ratoire', '2025-05-23 12:58:23'),
(14, 6, 'D', 'free', '0.00', 'Lit mÃ©dical post-opÃ©ratoire', '2025-05-23 12:58:23'),
(15, 7, 'A', 'free', '5000.00', 'Lit Ã©lectrique post-op confort', '2025-05-23 12:58:23'),
(16, 7, 'B', 'free', '5000.00', 'Lit Ã©lectrique post-op confort', '2025-05-23 12:58:23'),
(17, 8, 'A', 'free', '15000.00', 'Lit premium post-op, Ã©quipement complet', '2025-05-23 12:58:23'),
(18, 9, 'A', 'free', '0.00', 'Lit maternitÃ© standard', '2025-05-23 12:58:23'),
(19, 9, 'B', 'free', '0.00', 'Lit maternitÃ© standard', '2025-05-23 12:58:23'),
(20, 9, 'C', 'occupied', '0.00', 'Lit maternitÃ© standard', '2025-05-23 12:58:23'),
(21, 9, 'D', 'free', '0.00', 'Lit maternitÃ© standard', '2025-05-23 12:58:23'),
(22, 10, 'A', 'occupied', '7000.00', 'Lit maternitÃ© premium, berceau luxe', '2025-05-23 12:58:23'),
(23, 11, 'A', 'free', '0.00', 'Lit mÃ©dicalisÃ© soins intensifs', '2025-05-23 12:58:23'),
(24, 11, 'B', 'free', '0.00', 'Lit mÃ©dicalisÃ© soins intensifs', '2025-05-23 12:58:23'),
(25, 11, 'C', 'free', '0.00', 'Lit mÃ©dicalisÃ© soins intensifs', '2025-05-23 12:58:23'),
(26, 11, 'D', 'free', '0.00', 'Lit mÃ©dicalisÃ© soins intensifs', '2025-05-23 12:58:23'),
(27, 12, 'A', 'free', '10000.00', 'Lit rÃ©a premium, monitoring avancÃ©', '2025-05-23 12:58:23'),
(28, 12, 'B', 'free', '10000.00', 'Lit rÃ©a premium, monitoring avancÃ©', '2025-05-23 12:58:23'),
(33, 3, 'B', 'free', '0.00', 'Lit enfant standard', '2025-06-19 20:06:45');


-- Table: billing_settings
DROP TABLE IF EXISTS `billing_settings`;
CREATE TABLE `billing_settings` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `setting_name` varchar(100) NOT NULL,
  `setting_value` text DEFAULT NULL,
  `description` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `setting_name` (`setting_name`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

INSERT INTO `billing_settings` (`id`, `setting_name`, `setting_value`, `description`, `created_at`, `updated_at`) VALUES
(1, 'hospital_name', 'HÃ´pital GÃ©nÃ©ral', 'Nom de l\'hÃ´pital', '2025-06-19 22:17:27', '2025-06-19 22:17:27'),
(2, 'hospital_address', '123 Rue de la SantÃ©, Kinshasa, RDC', 'Adresse de l\'hÃ´pital', '2025-06-19 22:17:27', '2025-06-19 22:17:27'),
(3, 'hospital_phone', '+243 123 456 789', 'TÃ©lÃ©phone de l\'hÃ´pital', '2025-06-19 22:17:27', '2025-06-19 22:17:27'),
(4, 'hospital_email', 'contact@hopital.cd', 'Email de l\'hÃ´pital', '2025-06-19 22:17:27', '2025-06-19 22:17:27'),
(5, 'tax_rate', '16', 'Taux de TVA en pourcentage', '2025-06-19 22:17:27', '2025-06-19 22:17:27'),
(6, 'invoice_prefix', 'FAC', 'PrÃ©fixe des numÃ©ros de facture', '2025-06-19 22:17:27', '2025-06-19 22:17:27'),
(7, 'currency', 'XAF', 'Devise utilisÃ©e', '2025-06-19 22:17:27', '2025-06-19 22:17:27'),
(8, 'payment_terms', '30', 'DÃ©lai de paiement en jours', '2025-06-19 22:17:27', '2025-06-19 22:17:27');


-- Table: care_notes
DROP TABLE IF EXISTS `care_notes`;
CREATE TABLE `care_notes` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `hospitalisation_id` int(11) NOT NULL,
  `type` enum('medication','observation','treatment','other') NOT NULL,
  `note` mediumtext NOT NULL,
  `created_by` bigint(20) unsigned NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `created_by` (`created_by`),
  KEY `idx_care_notes_hosp` (`hospitalisation_id`),
  CONSTRAINT `care_notes_ibfk_1` FOREIGN KEY (`hospitalisation_id`) REFERENCES `hospitalisations` (`id`),
  CONSTRAINT `care_notes_ibfk_2` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `care_notes` (`id`, `hospitalisation_id`, `type`, `note`, `created_by`, `created_at`) VALUES
(1, 1, 'observation', 'Valeur trouvÃ©e : 1,25 g/L (soit 6,9 mmol/L)

InterprÃ©tation : GlycÃ©mie Ã©levÃ©e Ã  jeun â†’ hyperglycÃ©mie modÃ©rÃ©e, compatible avec une intolÃ©rance au glucose (prÃ©diabÃ¨te).', 11, '2025-05-25 20:11:58'),
(2, 1, 'treatment', 'Valeur trouvÃ©e : 1,25 g/L (soit 6,9 mmol/L)

InterprÃ©tation : GlycÃ©mie Ã©levÃ©e Ã  jeun â†’ hyperglycÃ©mie modÃ©rÃ©e, compatible avec une intolÃ©rance au glucose (prÃ©diabÃ¨te).', 11, '2025-05-25 20:12:10'),
(3, 1, 'treatment', 'Valeur trouvÃ©e : 1,25 g/L (soit 6,9 mmol/L)

InterprÃ©tation : GlycÃ©mie Ã©levÃ©e Ã  jeun â†’ hyperglycÃ©mie modÃ©rÃ©e, compatible avec une intolÃ©rance au glucose (prÃ©diabÃ¨te).', 11, '2025-05-25 20:14:03'),
(4, 1, 'medication', 'Avant le repas : 1,35 g/L

AprÃ¨s le repas (2h postprandial) : 2,10 g/L

InterprÃ©tation : Valeurs anormalement Ã©levÃ©es â†’ probable diabÃ¨te de type 2 (Ã  confirmer par bilan biologique complet : HbA1c, glycÃ©mie Ã  jeun rÃ©pÃ©tÃ©e).', 11, '2025-05-25 20:21:20'),
(5, 2, 'medication', 'Avant le repas : 1,35 g/L

AprÃ¨s le repas (2h postprandial) : 2,10 g/L

InterprÃ©tation : Valeurs anormalement Ã©levÃ©es â†’ probable diabÃ¨te de type 2 (Ã  confirmer par bilan biologique complet : HbA1c, glycÃ©mie Ã  jeun rÃ©pÃ©tÃ©e).', 11, '2025-05-25 20:23:50'),
(6, 2, 'treatment', 'ParacÃ©tamol 500 mg â€“ 1 comprimÃ© toutes les 6 heures en cas de douleur, maximum 4 g/jour.

IbuprofÃ¨ne 400 mg â€“ 1 comprimÃ© 3 fois par jour aprÃ¨s les repas, pendant 3 Ã  5 jours (si pas de contre-indication digestive ou rÃ©nale).

Gel fluorÃ© topique (ex. : Elmex Sensitive) â€“ Application locale 2 fois par jour aprÃ¨s le brossage.

RinÃ§age antiseptique : Bain de bouche Ã  base de chl', 11, '2025-05-25 20:24:35'),
(7, 3, 'treatment', 'ParacÃ©tamol 500 mg â€“ 1 comprimÃ© toutes les 6 heures en cas de douleur, maximum 4 g/jour.

IbuprofÃ¨ne 400 mg â€“ 1 comprimÃ© 3 fois par jour aprÃ¨s les repas, pendant 3 Ã  5 jours (si pas de contre-indication digestive ou rÃ©nale).

Gel fluorÃ© topique (ex. : Elmex Sensitive) â€“ Application locale 2 fois par jour aprÃ¨s le brossage.

RinÃ§age antiseptique : Bain de bouche Ã  base de chl', 11, '2025-05-25 20:26:16'),
(8, 3, 'observation', 'ParacÃ©tamol 500 mg â€“ 1 comprimÃ© toutes les 6 heures en cas de douleur, maximum 4 g/jour.

IbuprofÃ¨ne 400 mg â€“ 1 comprimÃ© 3 fois par jour aprÃ¨s les repas, pendant 3 Ã  5 jours (si pas de contre-indication digestive ou rÃ©nale).

Gel fluorÃ© topique (ex. : Elmex Sensitive) â€“ Application locale 2 fois par jour aprÃ¨s le brossage.

RinÃ§age antiseptique : Bain de bouche Ã  base de chl', 11, '2025-05-25 20:26:23'),
(9, 1, 'medication', '1,25 g/L (soit 6,9 mmol/L) InterprÃ©tation : GlycÃ©mie Ã©levÃ©e Ã  jeun â†’ hyperglycÃ©mie modÃ©rÃ©e, compatible avec une intolÃ©rance au glucose (prÃ©diabÃ¨te).', 11, '2025-05-26 10:52:24'),
(10, 2, 'observation', 'te
ParacÃ©tamol 500 mg : 1 Ã  2 comprimÃ©s toutes les 6 heures en cas de douleur, sans dÃ©passer 4 g par jour. IbuprofÃ¨ne 400 mg : 1 comprimÃ© toutes les 8 heures en cas de douleur persistante (Ã  prendre aprÃ¨s un repas et uniquement si pas de contre-indications gastriques ou rÃ©nales). Bain de bouche antiseptique (Chlorhexidine 0,12%) : 1 bain de bouche matin et soir pendant 7 jours, aprÃ¨s le brossage. Ne pas rincer aprÃ¨s usage.', 11, '2025-05-28 13:25:09'),
(11, 3, 'observation', 'Insuffisance cardiaque congestive : essoufflement dâ€™effort progressif, fatigue et Å“dÃ¨mes des membres infÃ©rieurs, signes classiques dâ€™insuffisance cardiaque chronique
hug.ch
.
Cardiomyopathie hypertrophique obstructive : dyspnÃ©e Ã  lâ€™effort, prÃ©cordialgies et syncope, Ã©voquant une hypertrophie ventriculaire gauche obstructive
msdmanuals.com
. Un souffle systolique intensifiÃ© par la manÅ“uvre de Valsalva peut Ãªtre prÃ©sent.', 11, '2025-05-29 16:55:29'),
(12, 6, 'observation', 'Insuffisance cardiaque congestive : essoufflement dâ€™effort progressif, fatigue et Å“dÃ¨mes des membres infÃ©rieurs, signes classiques dâ€™insuffisance cardiaque chronique
hug.ch
.
Cardiomyopathie hypertrophique obstructive : dyspnÃ©e Ã  lâ€™effort, prÃ©cordialgies et syncope, Ã©voquant une hypertrophie ventriculaire gauche obstructive
msdmanuals.com
. Un souffle systolique intensifiÃ© par la manÅ“uvre de Valsalva peut Ãªtre prÃ©sent.', 11, '2025-05-29 16:56:51'),
(13, 6, 'treatment', 'Insuffisance cardiaque congestive : essoufflement dâ€™effort progressif, fatigue et Å“dÃ¨mes des membres infÃ©rieurs, signes classiques dâ€™insuffisance cardiaque chronique
hug.ch
.
Cardiomyopathie hypertrophique obstructive : dyspnÃ©e Ã  lâ€™effort, prÃ©cordialgies et syncope, Ã©voquant une hypertrophie ventriculaire gauche obstructive
msdmanuals.com
. Un souffle systolique intensifiÃ© par la manÅ“uvre de Valsalva peut Ãªtre prÃ©sent.', 11, '2025-05-29 16:56:58'),
(14, 6, 'medication', 'Insuffisance cardiaque congestive : essoufflement dâ€™effort progressif, fatigue et Å“dÃ¨mes des membres infÃ©rieurs, signes classiques dâ€™insuffisance cardiaque chronique
hug.ch
.
Cardiomyopathie hypertrophique obstructive : dyspnÃ©e Ã  lâ€™effort, prÃ©cordialgies et syncope, Ã©voquant une hypertrophie ventriculaire gauche obstructive
msdmanuals.com
. Un souffle systolique intensifiÃ© par la manÅ“uvre de Valsalva peut Ãªtre prÃ©sent.', 11, '2025-05-29 16:57:03'),
(15, 2, 'medication', 'sdsqsfdsfdsfsd', 11, '2025-06-18 12:41:53'),
(16, 11, 'observation', '   1. Connectez-vous en tant que mÃ©decin
   2. Allez dans les dÃ©tails d\'hospitalisation
   3. VÃ©rifiez qu\'aucun service ne s\'ajoute automatiquement
   4. Testez l\'ajout manuel de services', 11, '2025-06-26 17:08:37');


-- Table: consultations
DROP TABLE IF EXISTS `consultations`;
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

INSERT INTO `consultations` (`id`, `visit_id`, `doctor_id`, `diagnosis`, `notes`, `created_at`) VALUES
(1, 2, 11, 'Indication : RecommandÃ© en cas de planification dâ€™une chirurgie implantaire, ou en cas de suspicion de lÃ©sions osseuses profondes (kyste, tumeur, rÃ©sorption osseuse). Permet une visualisation 3D prÃ©cise des structures maxillo-faciales.', 'Indication : RecommandÃ© en cas de planification dâ€™une chirurgie implantaire, ou en cas de suspicion de lÃ©sions osseuses profondes (kyste, tumeur, rÃ©sorption osseuse). Permet une visualisation 3D prÃ©cise des structures maxillo-faciales.', '2025-05-23 13:07:26'),
(2, 3, 11, 'Les rÃ©sultats de la NumÃ©ration Formule Sanguine (NFS) montrent une lÃ©gÃ¨re anÃ©mie hypochrome microcytaire, suggÃ©rant une carence en fer. Il serait pertinent de complÃ©ter ce bilan par un dosage de la ferritine sÃ©rique pour confirmer l\'origine martiale.', 'Les rÃ©sultats de la NumÃ©ration Formule Sanguine (NFS) montrent une lÃ©gÃ¨re anÃ©mie hypochrome microcytaire, suggÃ©rant une carence en fer. Il serait pertinent de complÃ©ter ce bilan par un dosage de la ferritine sÃ©rique pour confirmer l\'origine martiale.', '2025-05-23 15:32:45'),
(3, 1, 11, 'Ces examens permettront de confirmer lâ€™origine pulpaire ou carieuse de la douleur et dâ€™orienter vers un traitement conservateur (type obturation) ou endodontique (dÃ©vitalisation). Une Ã©valuation rapide est essentielle pour Ã©viter une aggravation de la lÃ©sion ou une infection.', 'Ces examens permettront de confirmer lâ€™origine pulpaire ou carieuse de la douleur et dâ€™orienter vers un traitement conservateur (type obturation) ou endodontique (dÃ©vitalisation). Une Ã©valuation rapide est essentielle pour Ã©viter une aggravation de la lÃ©sion ou une infection.', '2025-05-23 16:56:24'),
(4, 4, 11, 'ParacÃ©tamol 500 mg â€“ 1 comprimÃ© toutes les 6 heures en cas de douleur, maximum 4 g/jour.

IbuprofÃ¨ne 400 mg â€“ 1 comprimÃ© 3 fois par jour aprÃ¨s les repas, pendant 3 Ã  5 jours (si pas de contre-indication digestive ou rÃ©nale).

Gel fluorÃ© topique (ex. : Elmex Sensitive) â€“ Application locale 2 fois par jour aprÃ¨s le brossage.

RinÃ§age antiseptique : Bain de bouche Ã  base de chl', 'ParacÃ©tamol 500 mg â€“ 1 comprimÃ© toutes les 6 heures en cas de douleur, maximum 4 g/jour.

IbuprofÃ¨ne 400 mg â€“ 1 comprimÃ© 3 fois par jour aprÃ¨s les repas, pendant 3 Ã  5 jours (si pas de contre-indication digestive ou rÃ©nale).

Gel fluorÃ© topique (ex. : Elmex Sensitive) â€“ Application locale 2 fois par jour aprÃ¨s le brossage.

RinÃ§age antiseptique : Bain de bouche Ã  base de chl', '2025-05-25 22:14:16'),
(5, 6, 11, 'Indication : En prÃ©sence dâ€™une lÃ©sion buccale suspecte (plaie persistante, kÃ©ratose, zone indurÃ©e, pigmentation anormale), pour analyse histopathologique et Ã©limination dâ€™un processus tumoral ou prÃ©cancÃ©reux.', 'Indication : En prÃ©sence dâ€™une lÃ©sion buccale suspecte (plaie persistante, kÃ©ratose, zone indurÃ©e, pigmentation anormale), pour analyse histopathologique et Ã©limination dâ€™un processus tumoral ou prÃ©cancÃ©reux.', '2025-05-26 17:19:02'),
(6, 7, 11, 'Radiographie panoramique dentaire (Orthopantomogramme)

Objectif : Ã‰valuer lâ€™Ã©tat gÃ©nÃ©ral de la dentition, des racines, des structures osseuses maxillaires et mandibulaires, et dÃ©tecter dâ€™Ã©ventuelles infections ou anomalies non visibles cliniquement.

Scanner Cone Beam (CBCT 3D)

Indication : RecommandÃ© en cas de planification dâ€™une chirurgie implantaire, ou en cas de suspicion de lÃ©sions osseuses profondes (kyste, tumeur, rÃ©sorption osseuse). Permet une visualisation 3D prÃ©cise des structures maxillo-faciales.

Biopsie buccale ciblÃ©e (si nÃ©cessaire selon lâ€™examen clinique)

Indication : En prÃ©sence dâ€™une lÃ©sion buccale suspecte (plaie persistante, kÃ©ratose, zone indurÃ©e, pigmentation anormale), pour analyse histopathologique et Ã©limination dâ€™un processus tumoral ou prÃ©cancÃ©reux.

', 'Radiographie panoramique dentaire (Orthopantomogramme)

Objectif : Ã‰valuer lâ€™Ã©tat gÃ©nÃ©ral de la dentition, des racines, des structures osseuses maxillaires et mandibulaires, et dÃ©tecter dâ€™Ã©ventuelles infections ou anomalies non visibles cliniquement.

Scanner Cone Beam (CBCT 3D)

Indication : RecommandÃ© en cas de planification dâ€™une chirurgie implantaire, ou en cas de suspicion de lÃ©sions osseuses profondes (kyste, tumeur, rÃ©sorption osseuse). Permet une visualisation 3D prÃ©cise des structures maxillo-faciales.

Biopsie buccale ciblÃ©e (si nÃ©cessaire selon lâ€™examen clinique)

Indication : En prÃ©sence dâ€™une lÃ©sion buccale suspecte (plaie persistante, kÃ©ratose, zone indurÃ©e, pigmentation anormale), pour analyse histopathologique et Ã©limination dâ€™un processus tumoral ou prÃ©cancÃ©reux.

', '2025-05-28 11:20:25'),
(7, 7, 11, 'Radiographie panoramique dentaire (Orthopantomogramme)

Objectif : Ã‰valuer lâ€™Ã©tat gÃ©nÃ©ral de la dentition, des racines, des structures osseuses maxillaires et mandibulaires, et dÃ©tecter dâ€™Ã©ventuelles infections ou anomalies non visibles cliniquement.

Scanner Cone Beam (CBCT 3D)

Indication : RecommandÃ© en cas de planification dâ€™une chirurgie implantaire, ou en cas de suspicion de lÃ©sions osseuses profondes (kyste, tumeur, rÃ©sorption osseuse). Permet une visualisation 3D prÃ©cise des structures maxillo-faciales.

Biopsie buccale ciblÃ©e (si nÃ©cessaire selon lâ€™examen clinique)

Indication : En prÃ©sence dâ€™une lÃ©sion buccale suspecte (plaie persistante, kÃ©ratose, zone indurÃ©e, pigmentation anormale), pour analyse histopathologique et Ã©limination dâ€™un processus tumoral ou prÃ©cancÃ©reux.

', '', '2025-05-28 11:45:57'),
(9, 8, 11, 'Objectif : Ã‰valuer lâ€™Ã©tat gÃ©nÃ©ral de la dentition, des racines, des structures osseuses maxillaires et mandibulaires, et dÃ©tecter dâ€™Ã©ventuelles infections ou anomalies non visibles cliniquement.', 'Objectif : Ã‰valuer lâ€™Ã©tat gÃ©nÃ©ral de la dentition, des racines, des structures osseuses maxillaires et mandibulaires, et dÃ©tecter dâ€™Ã©ventuelles infections ou anomalies non visibles cliniquement.', '2025-05-28 12:23:59'),
(10, 8, 11, 'Objectif : Ã‰valuer lâ€™Ã©tat gÃ©nÃ©ral de la dentition, des racines, des structures osseuses maxillaires et mandibulaires, et dÃ©tecter dâ€™Ã©ventuelles infections ou anomalies non visibles cliniquement.', '', '2025-05-28 12:25:04'),
(13, 8, 11, 'Objectif : Ã‰valuer lâ€™Ã©tat gÃ©nÃ©ral de la dentition, des racines, des structures osseuses maxillaires et mandibulaires, et dÃ©tecter dâ€™Ã©ventuelles infections ou anomalies non visibles cliniquement.', '', '2025-05-28 12:39:46'),
(14, 7, 11, 'Radiographie panoramique dentaire (Orthopantomogramme)

Objectif : Ã‰valuer lâ€™Ã©tat gÃ©nÃ©ral de la dentition, des racines, des structures osseuses maxillaires et mandibulaires, et dÃ©tecter dâ€™Ã©ventuelles infections ou anomalies non visibles cliniquement.

Scanner Cone Beam (CBCT 3D)

Indication : RecommandÃ© en cas de planification dâ€™une chirurgie implantaire, ou en cas de suspicion de lÃ©sions osseuses profondes (kyste, tumeur, rÃ©sorption osseuse). Permet une visualisation 3D prÃ©cise des structures maxillo-faciales.

Biopsie buccale ciblÃ©e (si nÃ©cessaire selon lâ€™examen clinique)

Indication : En prÃ©sence dâ€™une lÃ©sion buccale suspecte (plaie persistante, kÃ©ratose, zone indurÃ©e, pigmentation anormale), pour analyse histopathologique et Ã©limination dâ€™un processus tumoral ou prÃ©cancÃ©reux.

', '', '2025-05-28 12:51:21'),
(15, 6, 11, 'Indication : En prÃ©sence dâ€™une lÃ©sion buccale suspecte (plaie persistante, kÃ©ratose, zone indurÃ©e, pigmentation anormale), pour analyse histopathologique et Ã©limination dâ€™un processus tumoral ou prÃ©cancÃ©reux.', '', '2025-05-28 13:08:29'),
(16, 9, 11, 'Biopsie buccale ciblÃ©e (si nÃ©cessaire selon lâ€™examen clinique)

Indication : En prÃ©sence dâ€™une lÃ©sion buccale suspecte (plaie persistante, kÃ©ratose, zone indurÃ©e, pigmentation anormale), pour analyse histopathologique et Ã©limination dâ€™un processus tumoral ou prÃ©cancÃ©reux.', 'Biopsie buccale ciblÃ©e (si nÃ©cessaire selon lâ€™examen clinique)

Indication : En prÃ©sence dâ€™une lÃ©sion buccale suspecte (plaie persistante, kÃ©ratose, zone indurÃ©e, pigmentation anormale), pour analyse histopathologique et Ã©limination dâ€™un processus tumoral ou prÃ©cancÃ©reux.', '2025-05-28 13:14:34'),
(17, 9, 11, 'Biopsie buccale ciblÃ©e (si nÃ©cessaire selon lâ€™examen clinique)

Indication : En prÃ©sence dâ€™une lÃ©sion buccale suspecte (plaie persistante, kÃ©ratose, zone indurÃ©e, pigmentation anormale), pour analyse histopathologique et Ã©limination dâ€™un processus tumoral ou prÃ©cancÃ©reux.', '', '2025-05-28 13:15:48'),
(18, 9, 11, 'Biopsie buccale ciblÃ©e (si nÃ©cessaire selon lâ€™examen clinique)

Indication : En prÃ©sence dâ€™une lÃ©sion buccale suspecte (plaie persistante, kÃ©ratose, zone indurÃ©e, pigmentation anormale), pour analyse histopathologique et Ã©limination dâ€™un processus tumoral ou prÃ©cancÃ©reux.', '', '2025-05-28 13:19:17'),
(19, 9, 11, 'Biopsie buccale ciblÃ©e (si nÃ©cessaire selon lâ€™examen clinique)

Indication : En prÃ©sence dâ€™une lÃ©sion buccale suspecte (plaie persistante, kÃ©ratose, zone indurÃ©e, pigmentation anormale), pour analyse histopathologique et Ã©limination dâ€™un processus tumoral ou prÃ©cancÃ©reux.', '', '2025-05-28 14:59:05'),
(20, 9, 11, 'Biopsie buccale ciblÃ©e (si nÃ©cessaire selon lâ€™examen clinique)

Indication : En prÃ©sence dâ€™une lÃ©sion buccale suspecte (plaie persistante, kÃ©ratose, zone indurÃ©e, pigmentation anormale), pour analyse histopathologique et Ã©limination dâ€™un processus tumoral ou prÃ©cancÃ©reux.', '', '2025-05-28 15:39:25'),
(21, 9, 11, 'Biopsie buccale ciblÃ©e (si nÃ©cessaire selon lâ€™examen clinique)

Indication : En prÃ©sence dâ€™une lÃ©sion buccale suspecte (plaie persistante, kÃ©ratose, zone indurÃ©e, pigmentation anormale), pour analyse histopathologique et Ã©limination dâ€™un processus tumoral ou prÃ©cancÃ©reux.', '', '2025-05-28 16:42:32'),
(22, 9, 11, 'Biopsie buccale ciblÃ©e (si nÃ©cessaire selon lâ€™examen clinique)

Indication : En prÃ©sence dâ€™une lÃ©sion buccale suspecte (plaie persistante, kÃ©ratose, zone indurÃ©e, pigmentation anormale), pour analyse histopathologique et Ã©limination dâ€™un processus tumoral ou prÃ©cancÃ©reux.', '', '2025-05-29 17:00:42'),
(23, 11, 11, 'FiÃ¨vre Ã©levÃ©e (souvent cyclique)

Frissons

Transpiration abondante

Douleurs musculaires

Maux de tÃªte

NausÃ©es, vomissements', 'FiÃ¨vre Ã©levÃ©e (souvent cyclique)

Frissons

Transpiration abondante

Douleurs musculaires

Maux de tÃªte

NausÃ©es, vomissements', '2025-06-21 09:03:54'),
(24, 10, 11, 'FiÃ¨vre Ã©levÃ©e (souvent cyclique)

Frissons

Transpiration abondante

Douleurs musculaires

Maux de tÃªte

NausÃ©es, vomissements', '', '2025-06-21 13:21:56'),
(25, 10, 11, 'FiÃ¨vre Ã©levÃ©e (souvent cyclique)

Frissons

Transpiration abondante

Douleurs musculaires

Maux de tÃªte

NausÃ©es, vomissements', '', '2025-06-21 13:23:15'),
(26, 27, 11, 'Patient non vaccinÃ© contre le COVID-19

Aucun antÃ©cÃ©dent de maladie chronique

Prise dâ€™antalgiques sans amÃ©lioration

En attente de rÃ©sultats du test PCR', 'Patient non vaccinÃ© contre le COVID-19

Aucun antÃ©cÃ©dent de maladie chronique

Prise dâ€™antalgiques sans amÃ©lioration

En attente de rÃ©sultats du test PCR', '2025-06-23 12:56:40'),
(27, 39, 11, 'Biopsie buccale ciblÃ©e (si nÃ©cessaire selon lâ€™examen clinique) Indication : En prÃ©sence dâ€™une lÃ©sion buccale suspecte (plaie persistante, kÃ©ratose, zone indurÃ©e, pigmentation anormale), pour analyse histopathologique et Ã©limination dâ€™un processus tumoral ou prÃ©cancÃ©reux.', 'Biopsie buccale ciblÃ©e (si nÃ©cessaire selon lâ€™examen clinique) Indication : En prÃ©sence dâ€™une lÃ©sion buccale suspecte (plaie persistante, kÃ©ratose, zone indurÃ©e, pigmentation anormale), pour analyse histopathologique et Ã©limination dâ€™un processus tumoral ou prÃ©cancÃ©reux.', '2025-06-26 06:42:12');


-- Table: dispensing_log
DROP TABLE IF EXISTS `dispensing_log`;
CREATE TABLE `dispensing_log` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `prescription_id` bigint(20) unsigned NOT NULL,
  `prescription_item_id` int(11) DEFAULT NULL,
  `pharmacist_id` int(11) NOT NULL,
  `patient_id` int(11) NOT NULL,
  `medication_id` int(11) DEFAULT NULL,
  `quantity_dispensed` int(11) NOT NULL,
  `batch_number` varchar(100) DEFAULT NULL,
  `dispensed_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `notes` text DEFAULT NULL,
  `price` decimal(10,2) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_prescription` (`prescription_id`),
  KEY `idx_pharmacist` (`pharmacist_id`),
  KEY `idx_patient` (`patient_id`),
  KEY `idx_medication` (`medication_id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;


-- Table: doctor_availability
DROP TABLE IF EXISTS `doctor_availability`;
CREATE TABLE `doctor_availability` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `doctor_id` bigint(20) unsigned NOT NULL,
  `date` date NOT NULL,
  `start_time` time NOT NULL,
  `end_time` time NOT NULL,
  `duration` int(11) DEFAULT 30 COMMENT 'DurÃ©e en minutes par consultation',
  `break_start` time DEFAULT NULL COMMENT 'DÃ©but de la pause dÃ©jeuner',
  `break_end` time DEFAULT NULL COMMENT 'Fin de la pause dÃ©jeuner',
  `max_patients` int(11) DEFAULT 8 COMMENT 'Nombre maximum de patients',
  `is_available` tinyint(1) DEFAULT 1,
  `notes` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_doctor_date` (`doctor_id`,`date`),
  KEY `idx_doctor` (`doctor_id`),
  KEY `idx_date` (`date`),
  KEY `idx_available` (`is_available`),
  CONSTRAINT `doctor_availability_ibfk_1` FOREIGN KEY (`doctor_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=55 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

INSERT INTO `doctor_availability` (`id`, `doctor_id`, `date`, `start_time`, `end_time`, `duration`, `break_start`, `break_end`, `max_patients`, `is_available`, `notes`, `created_at`, `updated_at`) VALUES
(1, 2, '2025-06-25', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'DisponibilitÃ© standard pour Wednesday 25/06/2025', '2025-06-25 23:19:42', '2025-06-25 23:19:42'),
(2, 2, '2025-06-26', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'DisponibilitÃ© standard pour Thursday 26/06/2025', '2025-06-25 23:19:42', '2025-06-25 23:19:42'),
(3, 2, '2025-06-27', '9:00:00', '16:00:00', 30, '12:30:00', '13:30:00', 14, 1, 'DisponibilitÃ©s modifiÃ©es via API de test', '2025-06-25 23:19:42', '2025-06-25 23:26:18'),
(4, 2, '2025-06-30', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'DisponibilitÃ© standard pour Monday 30/06/2025', '2025-06-25 23:19:43', '2025-06-25 23:19:43'),
(5, 2, '2025-07-01', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'DisponibilitÃ© standard pour Tuesday 01/07/2025', '2025-06-25 23:19:43', '2025-06-25 23:19:43'),
(6, 11, '2025-06-25', '8:00:00', '17:30:00', 30, '12:00:00', '13:00:00', 10, 1, '', '2025-06-25 23:19:43', '2025-06-25 23:35:46'),
(7, 11, '2025-06-26', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 10, 1, 'Rendez-vous vaccination uniquement', '2025-06-25 23:19:43', '2025-06-25 23:30:56'),
(8, 11, '2025-06-27', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'DisponibilitÃ© standard pour Friday 27/06/2025', '2025-06-25 23:19:43', '2025-06-25 23:19:43'),
(9, 11, '2025-06-30', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'DisponibilitÃ© standard pour Monday 30/06/2025', '2025-06-25 23:19:43', '2025-06-25 23:19:43'),
(10, 11, '2025-07-01', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, '', '2025-06-25 23:19:43', '2025-06-25 23:23:50'),
(11, 16, '2025-06-25', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'DisponibilitÃ© standard pour Wednesday 25/06/2025', '2025-06-25 23:19:43', '2025-06-25 23:19:43'),
(12, 16, '2025-06-26', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'DisponibilitÃ© standard pour Thursday 26/06/2025', '2025-06-25 23:19:43', '2025-06-25 23:19:43'),
(13, 16, '2025-06-27', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'DisponibilitÃ© standard pour Friday 27/06/2025', '2025-06-25 23:19:43', '2025-06-25 23:19:43'),
(14, 16, '2025-06-30', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'DisponibilitÃ© standard pour Monday 30/06/2025', '2025-06-25 23:19:43', '2025-06-25 23:19:43'),
(15, 16, '2025-07-01', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'DisponibilitÃ© standard pour Tuesday 01/07/2025', '2025-06-25 23:19:43', '2025-06-25 23:19:43'),
(16, 17, '2025-06-25', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'DisponibilitÃ© standard pour Wednesday 25/06/2025', '2025-06-25 23:19:43', '2025-06-25 23:19:43'),
(17, 17, '2025-06-26', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'DisponibilitÃ© standard pour Thursday 26/06/2025', '2025-06-25 23:19:43', '2025-06-25 23:19:43'),
(18, 17, '2025-06-27', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'DisponibilitÃ© standard pour Friday 27/06/2025', '2025-06-25 23:19:43', '2025-06-25 23:19:43'),
(19, 17, '2025-06-30', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'DisponibilitÃ© standard pour Monday 30/06/2025', '2025-06-25 23:19:43', '2025-06-25 23:19:43'),
(20, 17, '2025-07-01', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'DisponibilitÃ© standard pour Tuesday 01/07/2025', '2025-06-25 23:19:43', '2025-06-25 23:19:43'),
(21, 18, '2025-06-25', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'DisponibilitÃ© standard pour Wednesday 25/06/2025', '2025-06-25 23:19:43', '2025-06-25 23:19:43'),
(22, 18, '2025-06-26', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'DisponibilitÃ© standard pour Thursday 26/06/2025', '2025-06-25 23:19:43', '2025-06-25 23:19:43'),
(23, 18, '2025-06-27', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'DisponibilitÃ© standard pour Friday 27/06/2025', '2025-06-25 23:19:43', '2025-06-25 23:19:43'),
(24, 18, '2025-06-30', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'DisponibilitÃ© standard pour Monday 30/06/2025', '2025-06-25 23:19:43', '2025-06-25 23:19:43'),
(25, 18, '2025-07-01', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'DisponibilitÃ© standard pour Tuesday 01/07/2025', '2025-06-25 23:19:43', '2025-06-25 23:19:43'),
(26, 21, '2025-06-25', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'DisponibilitÃ© standard pour Wednesday 25/06/2025', '2025-06-25 23:19:43', '2025-06-25 23:19:43'),
(27, 21, '2025-06-26', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'DisponibilitÃ© standard pour Thursday 26/06/2025', '2025-06-25 23:19:43', '2025-06-25 23:19:43'),
(28, 21, '2025-06-27', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'DisponibilitÃ© standard pour Friday 27/06/2025', '2025-06-25 23:19:43', '2025-06-25 23:19:43'),
(29, 21, '2025-06-30', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'DisponibilitÃ© standard pour Monday 30/06/2025', '2025-06-25 23:19:43', '2025-06-25 23:19:43'),
(30, 21, '2025-07-01', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'DisponibilitÃ© standard pour Tuesday 01/07/2025', '2025-06-25 23:19:43', '2025-06-25 23:19:43'),
(31, 24, '2025-06-25', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'DisponibilitÃ© standard pour Wednesday 25/06/2025', '2025-06-25 23:19:43', '2025-06-25 23:19:43'),
(32, 24, '2025-06-26', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'DisponibilitÃ© standard pour Thursday 26/06/2025', '2025-06-25 23:19:43', '2025-06-25 23:19:43'),
(33, 24, '2025-06-27', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'DisponibilitÃ© standard pour Friday 27/06/2025', '2025-06-25 23:19:43', '2025-06-25 23:19:43'),
(34, 24, '2025-06-30', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'DisponibilitÃ© standard pour Monday 30/06/2025', '2025-06-25 23:19:43', '2025-06-25 23:19:43'),
(35, 24, '2025-07-01', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'DisponibilitÃ© standard pour Tuesday 01/07/2025', '2025-06-25 23:19:44', '2025-06-25 23:19:44'),
(36, 25, '2025-06-25', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'DisponibilitÃ© standard pour Wednesday 25/06/2025', '2025-06-25 23:19:44', '2025-06-25 23:19:44'),
(37, 25, '2025-06-26', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'DisponibilitÃ© standard pour Thursday 26/06/2025', '2025-06-25 23:19:44', '2025-06-25 23:19:44'),
(38, 25, '2025-06-27', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'DisponibilitÃ© standard pour Friday 27/06/2025', '2025-06-25 23:19:44', '2025-06-25 23:19:44'),
(39, 25, '2025-06-30', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'DisponibilitÃ© standard pour Monday 30/06/2025', '2025-06-25 23:19:44', '2025-06-25 23:19:44'),
(40, 25, '2025-07-01', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'DisponibilitÃ© standard pour Tuesday 01/07/2025', '2025-06-25 23:19:44', '2025-06-25 23:19:44'),
(41, 28, '2025-06-25', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'DisponibilitÃ© standard pour Wednesday 25/06/2025', '2025-06-25 23:19:44', '2025-06-25 23:19:44'),
(42, 28, '2025-06-26', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'DisponibilitÃ© standard pour Thursday 26/06/2025', '2025-06-25 23:19:44', '2025-06-25 23:19:44'),
(43, 28, '2025-06-27', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'DisponibilitÃ© standard pour Friday 27/06/2025', '2025-06-25 23:19:44', '2025-06-25 23:19:44'),
(44, 28, '2025-06-30', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'DisponibilitÃ© standard pour Monday 30/06/2025', '2025-06-25 23:19:44', '2025-06-25 23:19:44'),
(45, 28, '2025-07-01', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, 'DisponibilitÃ© standard pour Tuesday 01/07/2025', '2025-06-25 23:19:44', '2025-06-25 23:19:44');


-- Table: doctor_availability_slots
DROP TABLE IF EXISTS `doctor_availability_slots`;
CREATE TABLE `doctor_availability_slots` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `availability_id` int(11) NOT NULL,
  `slot_time` time NOT NULL,
  `is_booked` tinyint(1) DEFAULT 0,
  `appointment_id` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_availability` (`availability_id`),
  KEY `idx_time` (`slot_time`),
  KEY `idx_booked` (`is_booked`),
  KEY `appointment_id` (`appointment_id`),
  CONSTRAINT `doctor_availability_slots_ibfk_1` FOREIGN KEY (`availability_id`) REFERENCES `doctor_availability` (`id`) ON DELETE CASCADE,
  CONSTRAINT `doctor_availability_slots_ibfk_2` FOREIGN KEY (`appointment_id`) REFERENCES `medical_appointments` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=844 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

INSERT INTO `doctor_availability_slots` (`id`, `availability_id`, `slot_time`, `is_booked`, `appointment_id`, `created_at`) VALUES
(1, 1, '8:00:00', 0, NULL, '2025-06-25 23:19:42'),
(2, 1, '8:30:00', 0, NULL, '2025-06-25 23:19:42'),
(3, 1, '9:00:00', 0, NULL, '2025-06-25 23:19:42'),
(4, 1, '9:30:00', 0, NULL, '2025-06-25 23:19:42'),
(5, 1, '10:00:00', 0, NULL, '2025-06-25 23:19:42'),
(6, 1, '10:30:00', 0, NULL, '2025-06-25 23:19:42'),
(7, 1, '11:00:00', 0, NULL, '2025-06-25 23:19:42'),
(8, 1, '11:30:00', 0, NULL, '2025-06-25 23:19:42'),
(9, 1, '13:00:00', 0, NULL, '2025-06-25 23:19:42'),
(10, 1, '13:30:00', 0, NULL, '2025-06-25 23:19:42'),
(11, 1, '14:00:00', 0, NULL, '2025-06-25 23:19:42'),
(12, 1, '14:30:00', 0, NULL, '2025-06-25 23:19:42'),
(13, 1, '15:00:00', 0, NULL, '2025-06-25 23:19:42'),
(14, 1, '15:30:00', 0, NULL, '2025-06-25 23:19:42'),
(15, 1, '16:00:00', 0, NULL, '2025-06-25 23:19:42'),
(16, 1, '16:30:00', 0, NULL, '2025-06-25 23:19:42'),
(17, 2, '8:00:00', 0, NULL, '2025-06-25 23:19:42'),
(18, 2, '8:30:00', 0, NULL, '2025-06-25 23:19:42'),
(19, 2, '9:00:00', 0, NULL, '2025-06-25 23:19:42'),
(20, 2, '9:30:00', 0, NULL, '2025-06-25 23:19:42'),
(21, 2, '10:00:00', 0, NULL, '2025-06-25 23:19:42'),
(22, 2, '10:30:00', 0, NULL, '2025-06-25 23:19:42'),
(23, 2, '11:00:00', 0, NULL, '2025-06-25 23:19:42'),
(24, 2, '11:30:00', 0, NULL, '2025-06-25 23:19:42'),
(25, 2, '13:00:00', 0, NULL, '2025-06-25 23:19:42'),
(26, 2, '13:30:00', 0, NULL, '2025-06-25 23:19:42'),
(27, 2, '14:00:00', 0, NULL, '2025-06-25 23:19:42'),
(28, 2, '14:30:00', 0, NULL, '2025-06-25 23:19:42'),
(29, 2, '15:00:00', 0, NULL, '2025-06-25 23:19:42'),
(30, 2, '15:30:00', 0, NULL, '2025-06-25 23:19:42'),
(31, 2, '16:00:00', 0, NULL, '2025-06-25 23:19:42'),
(32, 2, '16:30:00', 0, NULL, '2025-06-25 23:19:42'),
(49, 4, '8:00:00', 0, NULL, '2025-06-25 23:19:43'),
(50, 4, '8:30:00', 0, NULL, '2025-06-25 23:19:43'),
(51, 4, '9:00:00', 0, NULL, '2025-06-25 23:19:43'),
(52, 4, '9:30:00', 0, NULL, '2025-06-25 23:19:43'),
(53, 4, '10:00:00', 0, NULL, '2025-06-25 23:19:43'),
(54, 4, '10:30:00', 0, NULL, '2025-06-25 23:19:43'),
(55, 4, '11:00:00', 0, NULL, '2025-06-25 23:19:43'),
(56, 4, '11:30:00', 0, NULL, '2025-06-25 23:19:43'),
(57, 4, '13:00:00', 0, NULL, '2025-06-25 23:19:43'),
(58, 4, '13:30:00', 0, NULL, '2025-06-25 23:19:43'),
(59, 4, '14:00:00', 0, NULL, '2025-06-25 23:19:43'),
(60, 4, '14:30:00', 0, NULL, '2025-06-25 23:19:43'),
(61, 4, '15:00:00', 0, NULL, '2025-06-25 23:19:43'),
(62, 4, '15:30:00', 0, NULL, '2025-06-25 23:19:43'),
(63, 4, '16:00:00', 0, NULL, '2025-06-25 23:19:43'),
(64, 4, '16:30:00', 0, NULL, '2025-06-25 23:19:43'),
(65, 5, '8:00:00', 0, NULL, '2025-06-25 23:19:43'),
(66, 5, '8:30:00', 0, NULL, '2025-06-25 23:19:43'),
(67, 5, '9:00:00', 0, NULL, '2025-06-25 23:19:43'),
(68, 5, '9:30:00', 0, NULL, '2025-06-25 23:19:43'),
(69, 5, '10:00:00', 0, NULL, '2025-06-25 23:19:43'),
(70, 5, '10:30:00', 0, NULL, '2025-06-25 23:19:43'),
(71, 5, '11:00:00', 0, NULL, '2025-06-25 23:19:43'),
(72, 5, '11:30:00', 0, NULL, '2025-06-25 23:19:43'),
(73, 5, '13:00:00', 0, NULL, '2025-06-25 23:19:43'),
(74, 5, '13:30:00', 0, NULL, '2025-06-25 23:19:43'),
(75, 5, '14:00:00', 0, NULL, '2025-06-25 23:19:43'),
(76, 5, '14:30:00', 0, NULL, '2025-06-25 23:19:43'),
(77, 5, '15:00:00', 0, NULL, '2025-06-25 23:19:43'),
(78, 5, '15:30:00', 0, NULL, '2025-06-25 23:19:43'),
(79, 5, '16:00:00', 0, NULL, '2025-06-25 23:19:43'),
(80, 5, '16:30:00', 0, NULL, '2025-06-25 23:19:43'),
(113, 8, '8:00:00', 0, NULL, '2025-06-25 23:19:43'),
(114, 8, '8:30:00', 0, NULL, '2025-06-25 23:19:43'),
(115, 8, '9:00:00', 0, NULL, '2025-06-25 23:19:43'),
(116, 8, '9:30:00', 0, NULL, '2025-06-25 23:19:43'),
(117, 8, '10:00:00', 0, NULL, '2025-06-25 23:19:43'),
(118, 8, '10:30:00', 0, NULL, '2025-06-25 23:19:43'),
(119, 8, '11:00:00', 0, NULL, '2025-06-25 23:19:43'),
(120, 8, '11:30:00', 0, NULL, '2025-06-25 23:19:43'),
(121, 8, '13:00:00', 0, NULL, '2025-06-25 23:19:43'),
(122, 8, '13:30:00', 0, NULL, '2025-06-25 23:19:43'),
(123, 8, '14:00:00', 0, NULL, '2025-06-25 23:19:43'),
(124, 8, '14:30:00', 0, NULL, '2025-06-25 23:19:43'),
(125, 8, '15:00:00', 0, NULL, '2025-06-25 23:19:43'),
(126, 8, '15:30:00', 0, NULL, '2025-06-25 23:19:43'),
(127, 8, '16:00:00', 0, NULL, '2025-06-25 23:19:43'),
(128, 8, '16:30:00', 0, NULL, '2025-06-25 23:19:43'),
(129, 9, '8:00:00', 0, NULL, '2025-06-25 23:19:43'),
(130, 9, '8:30:00', 0, NULL, '2025-06-25 23:19:43'),
(131, 9, '9:00:00', 0, NULL, '2025-06-25 23:19:43'),
(132, 9, '9:30:00', 0, NULL, '2025-06-25 23:19:43'),
(133, 9, '10:00:00', 0, NULL, '2025-06-25 23:19:43'),
(134, 9, '10:30:00', 0, NULL, '2025-06-25 23:19:43'),
(135, 9, '11:00:00', 0, NULL, '2025-06-25 23:19:43'),
(136, 9, '11:30:00', 0, NULL, '2025-06-25 23:19:43'),
(137, 9, '13:00:00', 0, NULL, '2025-06-25 23:19:43'),
(138, 9, '13:30:00', 0, NULL, '2025-06-25 23:19:43'),
(139, 9, '14:00:00', 0, NULL, '2025-06-25 23:19:43'),
(140, 9, '14:30:00', 0, NULL, '2025-06-25 23:19:43'),
(141, 9, '15:00:00', 0, NULL, '2025-06-25 23:19:43'),
(142, 9, '15:30:00', 0, NULL, '2025-06-25 23:19:43'),
(143, 9, '16:00:00', 0, NULL, '2025-06-25 23:19:43'),
(144, 9, '16:30:00', 0, NULL, '2025-06-25 23:19:43'),
(161, 11, '8:00:00', 0, NULL, '2025-06-25 23:19:43'),
(162, 11, '8:30:00', 0, NULL, '2025-06-25 23:19:43'),
(163, 11, '9:00:00', 0, NULL, '2025-06-25 23:19:43'),
(164, 11, '9:30:00', 0, NULL, '2025-06-25 23:19:43'),
(165, 11, '10:00:00', 0, NULL, '2025-06-25 23:19:43'),
(166, 11, '10:30:00', 0, NULL, '2025-06-25 23:19:43'),
(167, 11, '11:00:00', 0, NULL, '2025-06-25 23:19:43'),
(168, 11, '11:30:00', 0, NULL, '2025-06-25 23:19:43'),
(169, 11, '13:00:00', 0, NULL, '2025-06-25 23:19:43'),
(170, 11, '13:30:00', 0, NULL, '2025-06-25 23:19:43'),
(171, 11, '14:00:00', 0, NULL, '2025-06-25 23:19:43'),
(172, 11, '14:30:00', 0, NULL, '2025-06-25 23:19:43'),
(173, 11, '15:00:00', 0, NULL, '2025-06-25 23:19:43'),
(174, 11, '15:30:00', 0, NULL, '2025-06-25 23:19:43'),
(175, 11, '16:00:00', 0, NULL, '2025-06-25 23:19:43'),
(176, 11, '16:30:00', 0, NULL, '2025-06-25 23:19:43'),
(177, 12, '8:00:00', 0, NULL, '2025-06-25 23:19:43'),
(178, 12, '8:30:00', 0, NULL, '2025-06-25 23:19:43'),
(179, 12, '9:00:00', 0, NULL, '2025-06-25 23:19:43'),
(180, 12, '9:30:00', 0, NULL, '2025-06-25 23:19:43'),
(181, 12, '10:00:00', 0, NULL, '2025-06-25 23:19:43'),
(182, 12, '10:30:00', 0, NULL, '2025-06-25 23:19:43'),
(183, 12, '11:00:00', 0, NULL, '2025-06-25 23:19:43'),
(184, 12, '11:30:00', 0, NULL, '2025-06-25 23:19:43'),
(185, 12, '13:00:00', 0, NULL, '2025-06-25 23:19:43'),
(186, 12, '13:30:00', 0, NULL, '2025-06-25 23:19:43'),
(187, 12, '14:00:00', 0, NULL, '2025-06-25 23:19:43'),
(188, 12, '14:30:00', 0, NULL, '2025-06-25 23:19:43'),
(189, 12, '15:00:00', 0, NULL, '2025-06-25 23:19:43'),
(190, 12, '15:30:00', 0, NULL, '2025-06-25 23:19:43'),
(191, 12, '16:00:00', 0, NULL, '2025-06-25 23:19:43'),
(192, 12, '16:30:00', 0, NULL, '2025-06-25 23:19:43'),
(193, 13, '8:00:00', 0, NULL, '2025-06-25 23:19:43'),
(194, 13, '8:30:00', 0, NULL, '2025-06-25 23:19:43'),
(195, 13, '9:00:00', 0, NULL, '2025-06-25 23:19:43'),
(196, 13, '9:30:00', 0, NULL, '2025-06-25 23:19:43'),
(197, 13, '10:00:00', 0, NULL, '2025-06-25 23:19:43'),
(198, 13, '10:30:00', 0, NULL, '2025-06-25 23:19:43'),
(199, 13, '11:00:00', 0, NULL, '2025-06-25 23:19:43'),
(200, 13, '11:30:00', 0, NULL, '2025-06-25 23:19:43'),
(201, 13, '13:00:00', 0, NULL, '2025-06-25 23:19:43'),
(202, 13, '13:30:00', 0, NULL, '2025-06-25 23:19:43'),
(203, 13, '14:00:00', 0, NULL, '2025-06-25 23:19:43'),
(204, 13, '14:30:00', 0, NULL, '2025-06-25 23:19:43'),
(205, 13, '15:00:00', 0, NULL, '2025-06-25 23:19:43'),
(206, 13, '15:30:00', 0, NULL, '2025-06-25 23:19:43'),
(207, 13, '16:00:00', 0, NULL, '2025-06-25 23:19:43'),
(208, 13, '16:30:00', 0, NULL, '2025-06-25 23:19:43'),
(209, 14, '8:00:00', 0, NULL, '2025-06-25 23:19:43'),
(210, 14, '8:30:00', 0, NULL, '2025-06-25 23:19:43'),
(211, 14, '9:00:00', 0, NULL, '2025-06-25 23:19:43'),
(212, 14, '9:30:00', 0, NULL, '2025-06-25 23:19:43'),
(213, 14, '10:00:00', 0, NULL, '2025-06-25 23:19:43'),
(214, 14, '10:30:00', 0, NULL, '2025-06-25 23:19:43'),
(215, 14, '11:00:00', 0, NULL, '2025-06-25 23:19:43'),
(216, 14, '11:30:00', 0, NULL, '2025-06-25 23:19:43'),
(217, 14, '13:00:00', 0, NULL, '2025-06-25 23:19:43'),
(218, 14, '13:30:00', 0, NULL, '2025-06-25 23:19:43'),
(219, 14, '14:00:00', 0, NULL, '2025-06-25 23:19:43'),
(220, 14, '14:30:00', 0, NULL, '2025-06-25 23:19:43'),
(221, 14, '15:00:00', 0, NULL, '2025-06-25 23:19:43'),
(222, 14, '15:30:00', 0, NULL, '2025-06-25 23:19:43'),
(223, 14, '16:00:00', 0, NULL, '2025-06-25 23:19:43'),
(224, 14, '16:30:00', 0, NULL, '2025-06-25 23:19:43'),
(225, 15, '8:00:00', 0, NULL, '2025-06-25 23:19:43'),
(226, 15, '8:30:00', 0, NULL, '2025-06-25 23:19:43'),
(227, 15, '9:00:00', 0, NULL, '2025-06-25 23:19:43'),
(228, 15, '9:30:00', 0, NULL, '2025-06-25 23:19:43'),
(229, 15, '10:00:00', 0, NULL, '2025-06-25 23:19:43'),
(230, 15, '10:30:00', 0, NULL, '2025-06-25 23:19:43'),
(231, 15, '11:00:00', 0, NULL, '2025-06-25 23:19:43'),
(232, 15, '11:30:00', 0, NULL, '2025-06-25 23:19:43'),
(233, 15, '13:00:00', 0, NULL, '2025-06-25 23:19:43'),
(234, 15, '13:30:00', 0, NULL, '2025-06-25 23:19:43'),
(235, 15, '14:00:00', 0, NULL, '2025-06-25 23:19:43'),
(236, 15, '14:30:00', 0, NULL, '2025-06-25 23:19:43'),
(237, 15, '15:00:00', 0, NULL, '2025-06-25 23:19:43'),
(238, 15, '15:30:00', 0, NULL, '2025-06-25 23:19:43'),
(239, 15, '16:00:00', 0, NULL, '2025-06-25 23:19:43'),
(240, 15, '16:30:00', 0, NULL, '2025-06-25 23:19:43'),
(241, 16, '8:00:00', 0, NULL, '2025-06-25 23:19:43'),
(242, 16, '8:30:00', 0, NULL, '2025-06-25 23:19:43'),
(243, 16, '9:00:00', 0, NULL, '2025-06-25 23:19:43'),
(244, 16, '9:30:00', 0, NULL, '2025-06-25 23:19:43'),
(245, 16, '10:00:00', 0, NULL, '2025-06-25 23:19:43'),
(246, 16, '10:30:00', 0, NULL, '2025-06-25 23:19:43'),
(247, 16, '11:00:00', 0, NULL, '2025-06-25 23:19:43'),
(248, 16, '11:30:00', 0, NULL, '2025-06-25 23:19:43'),
(249, 16, '13:00:00', 0, NULL, '2025-06-25 23:19:43'),
(250, 16, '13:30:00', 0, NULL, '2025-06-25 23:19:43'),
(251, 16, '14:00:00', 0, NULL, '2025-06-25 23:19:43'),
(252, 16, '14:30:00', 0, NULL, '2025-06-25 23:19:43'),
(253, 16, '15:00:00', 0, NULL, '2025-06-25 23:19:43'),
(254, 16, '15:30:00', 0, NULL, '2025-06-25 23:19:43'),
(255, 16, '16:00:00', 0, NULL, '2025-06-25 23:19:43'),
(256, 16, '16:30:00', 0, NULL, '2025-06-25 23:19:43'),
(257, 17, '8:00:00', 0, NULL, '2025-06-25 23:19:43'),
(258, 17, '8:30:00', 0, NULL, '2025-06-25 23:19:43'),
(259, 17, '9:00:00', 0, NULL, '2025-06-25 23:19:43'),
(260, 17, '9:30:00', 0, NULL, '2025-06-25 23:19:43'),
(261, 17, '10:00:00', 0, NULL, '2025-06-25 23:19:43'),
(262, 17, '10:30:00', 0, NULL, '2025-06-25 23:19:43'),
(263, 17, '11:00:00', 0, NULL, '2025-06-25 23:19:43'),
(264, 17, '11:30:00', 0, NULL, '2025-06-25 23:19:43'),
(265, 17, '13:00:00', 0, NULL, '2025-06-25 23:19:43'),
(266, 17, '13:30:00', 0, NULL, '2025-06-25 23:19:43'),
(267, 17, '14:00:00', 0, NULL, '2025-06-25 23:19:43'),
(268, 17, '14:30:00', 0, NULL, '2025-06-25 23:19:43'),
(269, 17, '15:00:00', 0, NULL, '2025-06-25 23:19:43'),
(270, 17, '15:30:00', 0, NULL, '2025-06-25 23:19:43'),
(271, 17, '16:00:00', 0, NULL, '2025-06-25 23:19:43'),
(272, 17, '16:30:00', 0, NULL, '2025-06-25 23:19:43'),
(273, 18, '8:00:00', 0, NULL, '2025-06-25 23:19:43'),
(274, 18, '8:30:00', 0, NULL, '2025-06-25 23:19:43'),
(275, 18, '9:00:00', 0, NULL, '2025-06-25 23:19:43'),
(276, 18, '9:30:00', 0, NULL, '2025-06-25 23:19:43'),
(277, 18, '10:00:00', 0, NULL, '2025-06-25 23:19:43'),
(278, 18, '10:30:00', 0, NULL, '2025-06-25 23:19:43'),
(279, 18, '11:00:00', 0, NULL, '2025-06-25 23:19:43'),
(280, 18, '11:30:00', 0, NULL, '2025-06-25 23:19:43'),
(281, 18, '13:00:00', 0, NULL, '2025-06-25 23:19:43'),
(282, 18, '13:30:00', 0, NULL, '2025-06-25 23:19:43'),
(283, 18, '14:00:00', 0, NULL, '2025-06-25 23:19:43'),
(284, 18, '14:30:00', 0, NULL, '2025-06-25 23:19:43'),
(285, 18, '15:00:00', 0, NULL, '2025-06-25 23:19:43'),
(286, 18, '15:30:00', 0, NULL, '2025-06-25 23:19:43'),
(287, 18, '16:00:00', 0, NULL, '2025-06-25 23:19:43'),
(288, 18, '16:30:00', 0, NULL, '2025-06-25 23:19:43'),
(289, 19, '8:00:00', 0, NULL, '2025-06-25 23:19:43'),
(290, 19, '8:30:00', 0, NULL, '2025-06-25 23:19:43'),
(291, 19, '9:00:00', 0, NULL, '2025-06-25 23:19:43'),
(292, 19, '9:30:00', 0, NULL, '2025-06-25 23:19:43'),
(293, 19, '10:00:00', 0, NULL, '2025-06-25 23:19:43'),
(294, 19, '10:30:00', 0, NULL, '2025-06-25 23:19:43'),
(295, 19, '11:00:00', 0, NULL, '2025-06-25 23:19:43'),
(296, 19, '11:30:00', 0, NULL, '2025-06-25 23:19:43'),
(297, 19, '13:00:00', 0, NULL, '2025-06-25 23:19:43'),
(298, 19, '13:30:00', 0, NULL, '2025-06-25 23:19:43'),
(299, 19, '14:00:00', 0, NULL, '2025-06-25 23:19:43'),
(300, 19, '14:30:00', 0, NULL, '2025-06-25 23:19:43'),
(301, 19, '15:00:00', 0, NULL, '2025-06-25 23:19:43'),
(302, 19, '15:30:00', 0, NULL, '2025-06-25 23:19:43'),
(303, 19, '16:00:00', 0, NULL, '2025-06-25 23:19:43'),
(304, 19, '16:30:00', 0, NULL, '2025-06-25 23:19:43'),
(305, 20, '8:00:00', 0, NULL, '2025-06-25 23:19:43'),
(306, 20, '8:30:00', 0, NULL, '2025-06-25 23:19:43'),
(307, 20, '9:00:00', 0, NULL, '2025-06-25 23:19:43'),
(308, 20, '9:30:00', 0, NULL, '2025-06-25 23:19:43'),
(309, 20, '10:00:00', 0, NULL, '2025-06-25 23:19:43'),
(310, 20, '10:30:00', 0, NULL, '2025-06-25 23:19:43'),
(311, 20, '11:00:00', 0, NULL, '2025-06-25 23:19:43'),
(312, 20, '11:30:00', 0, NULL, '2025-06-25 23:19:43'),
(313, 20, '13:00:00', 0, NULL, '2025-06-25 23:19:43'),
(314, 20, '13:30:00', 0, NULL, '2025-06-25 23:19:43'),
(315, 20, '14:00:00', 0, NULL, '2025-06-25 23:19:43'),
(316, 20, '14:30:00', 0, NULL, '2025-06-25 23:19:43'),
(317, 20, '15:00:00', 0, NULL, '2025-06-25 23:19:43'),
(318, 20, '15:30:00', 0, NULL, '2025-06-25 23:19:43'),
(319, 20, '16:00:00', 0, NULL, '2025-06-25 23:19:43'),
(320, 20, '16:30:00', 0, NULL, '2025-06-25 23:19:43'),
(321, 21, '8:00:00', 0, NULL, '2025-06-25 23:19:43'),
(322, 21, '8:30:00', 0, NULL, '2025-06-25 23:19:43'),
(323, 21, '9:00:00', 0, NULL, '2025-06-25 23:19:43'),
(324, 21, '9:30:00', 0, NULL, '2025-06-25 23:19:43'),
(325, 21, '10:00:00', 0, NULL, '2025-06-25 23:19:43'),
(326, 21, '10:30:00', 0, NULL, '2025-06-25 23:19:43'),
(327, 21, '11:00:00', 0, NULL, '2025-06-25 23:19:43'),
(328, 21, '11:30:00', 0, NULL, '2025-06-25 23:19:43'),
(329, 21, '13:00:00', 0, NULL, '2025-06-25 23:19:43'),
(330, 21, '13:30:00', 0, NULL, '2025-06-25 23:19:43'),
(331, 21, '14:00:00', 0, NULL, '2025-06-25 23:19:43'),
(332, 21, '14:30:00', 0, NULL, '2025-06-25 23:19:43'),
(333, 21, '15:00:00', 0, NULL, '2025-06-25 23:19:43'),
(334, 21, '15:30:00', 0, NULL, '2025-06-25 23:19:43'),
(335, 21, '16:00:00', 0, NULL, '2025-06-25 23:19:43'),
(336, 21, '16:30:00', 0, NULL, '2025-06-25 23:19:43'),
(337, 22, '8:00:00', 0, NULL, '2025-06-25 23:19:43'),
(338, 22, '8:30:00', 0, NULL, '2025-06-25 23:19:43'),
(339, 22, '9:00:00', 0, NULL, '2025-06-25 23:19:43'),
(340, 22, '9:30:00', 0, NULL, '2025-06-25 23:19:43'),
(341, 22, '10:00:00', 0, NULL, '2025-06-25 23:19:43'),
(342, 22, '10:30:00', 0, NULL, '2025-06-25 23:19:43'),
(343, 22, '11:00:00', 0, NULL, '2025-06-25 23:19:43'),
(344, 22, '11:30:00', 0, NULL, '2025-06-25 23:19:43'),
(345, 22, '13:00:00', 0, NULL, '2025-06-25 23:19:43'),
(346, 22, '13:30:00', 0, NULL, '2025-06-25 23:19:43'),
(347, 22, '14:00:00', 0, NULL, '2025-06-25 23:19:43'),
(348, 22, '14:30:00', 0, NULL, '2025-06-25 23:19:43'),
(349, 22, '15:00:00', 0, NULL, '2025-06-25 23:19:43'),
(350, 22, '15:30:00', 0, NULL, '2025-06-25 23:19:43'),
(351, 22, '16:00:00', 0, NULL, '2025-06-25 23:19:43'),
(352, 22, '16:30:00', 0, NULL, '2025-06-25 23:19:43'),
(353, 23, '8:00:00', 0, NULL, '2025-06-25 23:19:43'),
(354, 23, '8:30:00', 0, NULL, '2025-06-25 23:19:43'),
(355, 23, '9:00:00', 0, NULL, '2025-06-25 23:19:43'),
(356, 23, '9:30:00', 0, NULL, '2025-06-25 23:19:43'),
(357, 23, '10:00:00', 0, NULL, '2025-06-25 23:19:43'),
(358, 23, '10:30:00', 0, NULL, '2025-06-25 23:19:43'),
(359, 23, '11:00:00', 0, NULL, '2025-06-25 23:19:43'),
(360, 23, '11:30:00', 0, NULL, '2025-06-25 23:19:43'),
(361, 23, '13:00:00', 0, NULL, '2025-06-25 23:19:43'),
(362, 23, '13:30:00', 0, NULL, '2025-06-25 23:19:43'),
(363, 23, '14:00:00', 0, NULL, '2025-06-25 23:19:43'),
(364, 23, '14:30:00', 0, NULL, '2025-06-25 23:19:43'),
(365, 23, '15:00:00', 0, NULL, '2025-06-25 23:19:43'),
(366, 23, '15:30:00', 0, NULL, '2025-06-25 23:19:43'),
(367, 23, '16:00:00', 0, NULL, '2025-06-25 23:19:43'),
(368, 23, '16:30:00', 0, NULL, '2025-06-25 23:19:43'),
(369, 24, '8:00:00', 0, NULL, '2025-06-25 23:19:43'),
(370, 24, '8:30:00', 0, NULL, '2025-06-25 23:19:43'),
(371, 24, '9:00:00', 0, NULL, '2025-06-25 23:19:43'),
(372, 24, '9:30:00', 0, NULL, '2025-06-25 23:19:43'),
(373, 24, '10:00:00', 0, NULL, '2025-06-25 23:19:43'),
(374, 24, '10:30:00', 0, NULL, '2025-06-25 23:19:43'),
(375, 24, '11:00:00', 0, NULL, '2025-06-25 23:19:43'),
(376, 24, '11:30:00', 0, NULL, '2025-06-25 23:19:43'),
(377, 24, '13:00:00', 0, NULL, '2025-06-25 23:19:43'),
(378, 24, '13:30:00', 0, NULL, '2025-06-25 23:19:43'),
(379, 24, '14:00:00', 0, NULL, '2025-06-25 23:19:43'),
(380, 24, '14:30:00', 0, NULL, '2025-06-25 23:19:43'),
(381, 24, '15:00:00', 0, NULL, '2025-06-25 23:19:43'),
(382, 24, '15:30:00', 0, NULL, '2025-06-25 23:19:43'),
(383, 24, '16:00:00', 0, NULL, '2025-06-25 23:19:43'),
(384, 24, '16:30:00', 0, NULL, '2025-06-25 23:19:43'),
(385, 25, '8:00:00', 0, NULL, '2025-06-25 23:19:43'),
(386, 25, '8:30:00', 0, NULL, '2025-06-25 23:19:43'),
(387, 25, '9:00:00', 0, NULL, '2025-06-25 23:19:43'),
(388, 25, '9:30:00', 0, NULL, '2025-06-25 23:19:43'),
(389, 25, '10:00:00', 0, NULL, '2025-06-25 23:19:43'),
(390, 25, '10:30:00', 0, NULL, '2025-06-25 23:19:43'),
(391, 25, '11:00:00', 0, NULL, '2025-06-25 23:19:43'),
(392, 25, '11:30:00', 0, NULL, '2025-06-25 23:19:43'),
(393, 25, '13:00:00', 0, NULL, '2025-06-25 23:19:43'),
(394, 25, '13:30:00', 0, NULL, '2025-06-25 23:19:43'),
(395, 25, '14:00:00', 0, NULL, '2025-06-25 23:19:43'),
(396, 25, '14:30:00', 0, NULL, '2025-06-25 23:19:43'),
(397, 25, '15:00:00', 0, NULL, '2025-06-25 23:19:43'),
(398, 25, '15:30:00', 0, NULL, '2025-06-25 23:19:43'),
(399, 25, '16:00:00', 0, NULL, '2025-06-25 23:19:43'),
(400, 25, '16:30:00', 0, NULL, '2025-06-25 23:19:43'),
(401, 26, '8:00:00', 0, NULL, '2025-06-25 23:19:43'),
(402, 26, '8:30:00', 0, NULL, '2025-06-25 23:19:43'),
(403, 26, '9:00:00', 0, NULL, '2025-06-25 23:19:43'),
(404, 26, '9:30:00', 0, NULL, '2025-06-25 23:19:43'),
(405, 26, '10:00:00', 0, NULL, '2025-06-25 23:19:43'),
(406, 26, '10:30:00', 0, NULL, '2025-06-25 23:19:43'),
(407, 26, '11:00:00', 0, NULL, '2025-06-25 23:19:43'),
(408, 26, '11:30:00', 0, NULL, '2025-06-25 23:19:43'),
(409, 26, '13:00:00', 0, NULL, '2025-06-25 23:19:43'),
(410, 26, '13:30:00', 0, NULL, '2025-06-25 23:19:43'),
(411, 26, '14:00:00', 0, NULL, '2025-06-25 23:19:43'),
(412, 26, '14:30:00', 0, NULL, '2025-06-25 23:19:43'),
(413, 26, '15:00:00', 0, NULL, '2025-06-25 23:19:43'),
(414, 26, '15:30:00', 0, NULL, '2025-06-25 23:19:43'),
(415, 26, '16:00:00', 0, NULL, '2025-06-25 23:19:43'),
(416, 26, '16:30:00', 0, NULL, '2025-06-25 23:19:43'),
(417, 27, '8:00:00', 0, NULL, '2025-06-25 23:19:43'),
(418, 27, '8:30:00', 0, NULL, '2025-06-25 23:19:43'),
(419, 27, '9:00:00', 0, NULL, '2025-06-25 23:19:43'),
(420, 27, '9:30:00', 0, NULL, '2025-06-25 23:19:43'),
(421, 27, '10:00:00', 0, NULL, '2025-06-25 23:19:43'),
(422, 27, '10:30:00', 0, NULL, '2025-06-25 23:19:43'),
(423, 27, '11:00:00', 0, NULL, '2025-06-25 23:19:43'),
(424, 27, '11:30:00', 0, NULL, '2025-06-25 23:19:43'),
(425, 27, '13:00:00', 0, NULL, '2025-06-25 23:19:43'),
(426, 27, '13:30:00', 0, NULL, '2025-06-25 23:19:43'),
(427, 27, '14:00:00', 0, NULL, '2025-06-25 23:19:43'),
(428, 27, '14:30:00', 0, NULL, '2025-06-25 23:19:43'),
(429, 27, '15:00:00', 0, NULL, '2025-06-25 23:19:43'),
(430, 27, '15:30:00', 0, NULL, '2025-06-25 23:19:43'),
(431, 27, '16:00:00', 0, NULL, '2025-06-25 23:19:43'),
(432, 27, '16:30:00', 0, NULL, '2025-06-25 23:19:43'),
(433, 28, '8:00:00', 0, NULL, '2025-06-25 23:19:43'),
(434, 28, '8:30:00', 0, NULL, '2025-06-25 23:19:43'),
(435, 28, '9:00:00', 0, NULL, '2025-06-25 23:19:43'),
(436, 28, '9:30:00', 0, NULL, '2025-06-25 23:19:43'),
(437, 28, '10:00:00', 0, NULL, '2025-06-25 23:19:43'),
(438, 28, '10:30:00', 0, NULL, '2025-06-25 23:19:43'),
(439, 28, '11:00:00', 0, NULL, '2025-06-25 23:19:43'),
(440, 28, '11:30:00', 0, NULL, '2025-06-25 23:19:43'),
(441, 28, '13:00:00', 0, NULL, '2025-06-25 23:19:43'),
(442, 28, '13:30:00', 0, NULL, '2025-06-25 23:19:43'),
(443, 28, '14:00:00', 0, NULL, '2025-06-25 23:19:43'),
(444, 28, '14:30:00', 0, NULL, '2025-06-25 23:19:43'),
(445, 28, '15:00:00', 0, NULL, '2025-06-25 23:19:43'),
(446, 28, '15:30:00', 0, NULL, '2025-06-25 23:19:43'),
(447, 28, '16:00:00', 0, NULL, '2025-06-25 23:19:43'),
(448, 28, '16:30:00', 0, NULL, '2025-06-25 23:19:43'),
(449, 29, '8:00:00', 0, NULL, '2025-06-25 23:19:43'),
(450, 29, '8:30:00', 0, NULL, '2025-06-25 23:19:43'),
(451, 29, '9:00:00', 0, NULL, '2025-06-25 23:19:43'),
(452, 29, '9:30:00', 0, NULL, '2025-06-25 23:19:43'),
(453, 29, '10:00:00', 0, NULL, '2025-06-25 23:19:43'),
(454, 29, '10:30:00', 0, NULL, '2025-06-25 23:19:43'),
(455, 29, '11:00:00', 0, NULL, '2025-06-25 23:19:43'),
(456, 29, '11:30:00', 0, NULL, '2025-06-25 23:19:43'),
(457, 29, '13:00:00', 0, NULL, '2025-06-25 23:19:43'),
(458, 29, '13:30:00', 0, NULL, '2025-06-25 23:19:43'),
(459, 29, '14:00:00', 0, NULL, '2025-06-25 23:19:43'),
(460, 29, '14:30:00', 0, NULL, '2025-06-25 23:19:43'),
(461, 29, '15:00:00', 0, NULL, '2025-06-25 23:19:43'),
(462, 29, '15:30:00', 0, NULL, '2025-06-25 23:19:43'),
(463, 29, '16:00:00', 0, NULL, '2025-06-25 23:19:43'),
(464, 29, '16:30:00', 0, NULL, '2025-06-25 23:19:43'),
(465, 30, '8:00:00', 0, NULL, '2025-06-25 23:19:43'),
(466, 30, '8:30:00', 0, NULL, '2025-06-25 23:19:43'),
(467, 30, '9:00:00', 0, NULL, '2025-06-25 23:19:43'),
(468, 30, '9:30:00', 0, NULL, '2025-06-25 23:19:43'),
(469, 30, '10:00:00', 0, NULL, '2025-06-25 23:19:43'),
(470, 30, '10:30:00', 0, NULL, '2025-06-25 23:19:43'),
(471, 30, '11:00:00', 0, NULL, '2025-06-25 23:19:43'),
(472, 30, '11:30:00', 0, NULL, '2025-06-25 23:19:43'),
(473, 30, '13:00:00', 0, NULL, '2025-06-25 23:19:43'),
(474, 30, '13:30:00', 0, NULL, '2025-06-25 23:19:43'),
(475, 30, '14:00:00', 0, NULL, '2025-06-25 23:19:43'),
(476, 30, '14:30:00', 0, NULL, '2025-06-25 23:19:43'),
(477, 30, '15:00:00', 0, NULL, '2025-06-25 23:19:43'),
(478, 30, '15:30:00', 0, NULL, '2025-06-25 23:19:43'),
(479, 30, '16:00:00', 0, NULL, '2025-06-25 23:19:43'),
(480, 30, '16:30:00', 0, NULL, '2025-06-25 23:19:43'),
(481, 31, '8:00:00', 0, NULL, '2025-06-25 23:19:43'),
(482, 31, '8:30:00', 0, NULL, '2025-06-25 23:19:43'),
(483, 31, '9:00:00', 0, NULL, '2025-06-25 23:19:43'),
(484, 31, '9:30:00', 0, NULL, '2025-06-25 23:19:43'),
(485, 31, '10:00:00', 0, NULL, '2025-06-25 23:19:43'),
(486, 31, '10:30:00', 0, NULL, '2025-06-25 23:19:43'),
(487, 31, '11:00:00', 0, NULL, '2025-06-25 23:19:43'),
(488, 31, '11:30:00', 0, NULL, '2025-06-25 23:19:43'),
(489, 31, '13:00:00', 0, NULL, '2025-06-25 23:19:43'),
(490, 31, '13:30:00', 0, NULL, '2025-06-25 23:19:43'),
(491, 31, '14:00:00', 0, NULL, '2025-06-25 23:19:43'),
(492, 31, '14:30:00', 0, NULL, '2025-06-25 23:19:43'),
(493, 31, '15:00:00', 0, NULL, '2025-06-25 23:19:43'),
(494, 31, '15:30:00', 0, NULL, '2025-06-25 23:19:43'),
(495, 31, '16:00:00', 0, NULL, '2025-06-25 23:19:43'),
(496, 31, '16:30:00', 0, NULL, '2025-06-25 23:19:43'),
(497, 32, '8:00:00', 0, NULL, '2025-06-25 23:19:43'),
(498, 32, '8:30:00', 0, NULL, '2025-06-25 23:19:43'),
(499, 32, '9:00:00', 0, NULL, '2025-06-25 23:19:43'),
(500, 32, '9:30:00', 0, NULL, '2025-06-25 23:19:43'),
(501, 32, '10:00:00', 0, NULL, '2025-06-25 23:19:43'),
(502, 32, '10:30:00', 0, NULL, '2025-06-25 23:19:43'),
(503, 32, '11:00:00', 0, NULL, '2025-06-25 23:19:43'),
(504, 32, '11:30:00', 0, NULL, '2025-06-25 23:19:43'),
(505, 32, '13:00:00', 0, NULL, '2025-06-25 23:19:43'),
(506, 32, '13:30:00', 0, NULL, '2025-06-25 23:19:43'),
(507, 32, '14:00:00', 0, NULL, '2025-06-25 23:19:43'),
(508, 32, '14:30:00', 0, NULL, '2025-06-25 23:19:43'),
(509, 32, '15:00:00', 0, NULL, '2025-06-25 23:19:43'),
(510, 32, '15:30:00', 0, NULL, '2025-06-25 23:19:43'),
(511, 32, '16:00:00', 0, NULL, '2025-06-25 23:19:43'),
(512, 32, '16:30:00', 0, NULL, '2025-06-25 23:19:43'),
(513, 33, '8:00:00', 0, NULL, '2025-06-25 23:19:43'),
(514, 33, '8:30:00', 0, NULL, '2025-06-25 23:19:43'),
(515, 33, '9:00:00', 0, NULL, '2025-06-25 23:19:43'),
(516, 33, '9:30:00', 0, NULL, '2025-06-25 23:19:43'),
(517, 33, '10:00:00', 0, NULL, '2025-06-25 23:19:43'),
(518, 33, '10:30:00', 0, NULL, '2025-06-25 23:19:43'),
(519, 33, '11:00:00', 0, NULL, '2025-06-25 23:19:43'),
(520, 33, '11:30:00', 0, NULL, '2025-06-25 23:19:43'),
(521, 33, '13:00:00', 0, NULL, '2025-06-25 23:19:43'),
(522, 33, '13:30:00', 0, NULL, '2025-06-25 23:19:43'),
(523, 33, '14:00:00', 0, NULL, '2025-06-25 23:19:43'),
(524, 33, '14:30:00', 0, NULL, '2025-06-25 23:19:43'),
(525, 33, '15:00:00', 0, NULL, '2025-06-25 23:19:43'),
(526, 33, '15:30:00', 0, NULL, '2025-06-25 23:19:43'),
(527, 33, '16:00:00', 0, NULL, '2025-06-25 23:19:43'),
(528, 33, '16:30:00', 0, NULL, '2025-06-25 23:19:43'),
(529, 34, '8:00:00', 0, NULL, '2025-06-25 23:19:43'),
(530, 34, '8:30:00', 0, NULL, '2025-06-25 23:19:43'),
(531, 34, '9:00:00', 0, NULL, '2025-06-25 23:19:43'),
(532, 34, '9:30:00', 0, NULL, '2025-06-25 23:19:43'),
(533, 34, '10:00:00', 0, NULL, '2025-06-25 23:19:43'),
(534, 34, '10:30:00', 0, NULL, '2025-06-25 23:19:43'),
(535, 34, '11:00:00', 0, NULL, '2025-06-25 23:19:43'),
(536, 34, '11:30:00', 0, NULL, '2025-06-25 23:19:43'),
(537, 34, '13:00:00', 0, NULL, '2025-06-25 23:19:43'),
(538, 34, '13:30:00', 0, NULL, '2025-06-25 23:19:43'),
(539, 34, '14:00:00', 0, NULL, '2025-06-25 23:19:44'),
(540, 34, '14:30:00', 0, NULL, '2025-06-25 23:19:44'),
(541, 34, '15:00:00', 0, NULL, '2025-06-25 23:19:44'),
(542, 34, '15:30:00', 0, NULL, '2025-06-25 23:19:44'),
(543, 34, '16:00:00', 0, NULL, '2025-06-25 23:19:44'),
(544, 34, '16:30:00', 0, NULL, '2025-06-25 23:19:44'),
(545, 35, '8:00:00', 0, NULL, '2025-06-25 23:19:44'),
(546, 35, '8:30:00', 0, NULL, '2025-06-25 23:19:44'),
(547, 35, '9:00:00', 0, NULL, '2025-06-25 23:19:44'),
(548, 35, '9:30:00', 0, NULL, '2025-06-25 23:19:44'),
(549, 35, '10:00:00', 0, NULL, '2025-06-25 23:19:44'),
(550, 35, '10:30:00', 0, NULL, '2025-06-25 23:19:44'),
(551, 35, '11:00:00', 0, NULL, '2025-06-25 23:19:44'),
(552, 35, '11:30:00', 0, NULL, '2025-06-25 23:19:44'),
(553, 35, '13:00:00', 0, NULL, '2025-06-25 23:19:44'),
(554, 35, '13:30:00', 0, NULL, '2025-06-25 23:19:44'),
(555, 35, '14:00:00', 0, NULL, '2025-06-25 23:19:44'),
(556, 35, '14:30:00', 0, NULL, '2025-06-25 23:19:44'),
(557, 35, '15:00:00', 0, NULL, '2025-06-25 23:19:44'),
(558, 35, '15:30:00', 0, NULL, '2025-06-25 23:19:44'),
(559, 35, '16:00:00', 0, NULL, '2025-06-25 23:19:44'),
(560, 35, '16:30:00', 0, NULL, '2025-06-25 23:19:44'),
(561, 36, '8:00:00', 0, NULL, '2025-06-25 23:19:44'),
(562, 36, '8:30:00', 0, NULL, '2025-06-25 23:19:44'),
(563, 36, '9:00:00', 0, NULL, '2025-06-25 23:19:44'),
(564, 36, '9:30:00', 0, NULL, '2025-06-25 23:19:44'),
(565, 36, '10:00:00', 0, NULL, '2025-06-25 23:19:44'),
(566, 36, '10:30:00', 0, NULL, '2025-06-25 23:19:44'),
(567, 36, '11:00:00', 0, NULL, '2025-06-25 23:19:44'),
(568, 36, '11:30:00', 0, NULL, '2025-06-25 23:19:44'),
(569, 36, '13:00:00', 0, NULL, '2025-06-25 23:19:44'),
(570, 36, '13:30:00', 0, NULL, '2025-06-25 23:19:44'),
(571, 36, '14:00:00', 0, NULL, '2025-06-25 23:19:44'),
(572, 36, '14:30:00', 0, NULL, '2025-06-25 23:19:44'),
(573, 36, '15:00:00', 0, NULL, '2025-06-25 23:19:44'),
(574, 36, '15:30:00', 0, NULL, '2025-06-25 23:19:44'),
(575, 36, '16:00:00', 0, NULL, '2025-06-25 23:19:44'),
(576, 36, '16:30:00', 0, NULL, '2025-06-25 23:19:44'),
(577, 37, '8:00:00', 0, NULL, '2025-06-25 23:19:44'),
(578, 37, '8:30:00', 0, NULL, '2025-06-25 23:19:44'),
(579, 37, '9:00:00', 0, NULL, '2025-06-25 23:19:44'),
(580, 37, '9:30:00', 0, NULL, '2025-06-25 23:19:44'),
(581, 37, '10:00:00', 0, NULL, '2025-06-25 23:19:44'),
(582, 37, '10:30:00', 0, NULL, '2025-06-25 23:19:44'),
(583, 37, '11:00:00', 0, NULL, '2025-06-25 23:19:44'),
(584, 37, '11:30:00', 0, NULL, '2025-06-25 23:19:44'),
(585, 37, '13:00:00', 0, NULL, '2025-06-25 23:19:44'),
(586, 37, '13:30:00', 0, NULL, '2025-06-25 23:19:44'),
(587, 37, '14:00:00', 0, NULL, '2025-06-25 23:19:44'),
(588, 37, '14:30:00', 0, NULL, '2025-06-25 23:19:44'),
(589, 37, '15:00:00', 0, NULL, '2025-06-25 23:19:44'),
(590, 37, '15:30:00', 0, NULL, '2025-06-25 23:19:44'),
(591, 37, '16:00:00', 0, NULL, '2025-06-25 23:19:44'),
(592, 37, '16:30:00', 0, NULL, '2025-06-25 23:19:44'),
(593, 38, '8:00:00', 0, NULL, '2025-06-25 23:19:44'),
(594, 38, '8:30:00', 0, NULL, '2025-06-25 23:19:44'),
(595, 38, '9:00:00', 0, NULL, '2025-06-25 23:19:44'),
(596, 38, '9:30:00', 0, NULL, '2025-06-25 23:19:44'),
(597, 38, '10:00:00', 0, NULL, '2025-06-25 23:19:44'),
(598, 38, '10:30:00', 0, NULL, '2025-06-25 23:19:44'),
(599, 38, '11:00:00', 0, NULL, '2025-06-25 23:19:44'),
(600, 38, '11:30:00', 0, NULL, '2025-06-25 23:19:44'),
(601, 38, '13:00:00', 0, NULL, '2025-06-25 23:19:44'),
(602, 38, '13:30:00', 0, NULL, '2025-06-25 23:19:44'),
(603, 38, '14:00:00', 0, NULL, '2025-06-25 23:19:44'),
(604, 38, '14:30:00', 0, NULL, '2025-06-25 23:19:44'),
(605, 38, '15:00:00', 0, NULL, '2025-06-25 23:19:44'),
(606, 38, '15:30:00', 0, NULL, '2025-06-25 23:19:44'),
(607, 38, '16:00:00', 0, NULL, '2025-06-25 23:19:44'),
(608, 38, '16:30:00', 0, NULL, '2025-06-25 23:19:44'),
(609, 39, '8:00:00', 0, NULL, '2025-06-25 23:19:44'),
(610, 39, '8:30:00', 0, NULL, '2025-06-25 23:19:44'),
(611, 39, '9:00:00', 0, NULL, '2025-06-25 23:19:44'),
(612, 39, '9:30:00', 0, NULL, '2025-06-25 23:19:44'),
(613, 39, '10:00:00', 0, NULL, '2025-06-25 23:19:44'),
(614, 39, '10:30:00', 0, NULL, '2025-06-25 23:19:44'),
(615, 39, '11:00:00', 0, NULL, '2025-06-25 23:19:44'),
(616, 39, '11:30:00', 0, NULL, '2025-06-25 23:19:44'),
(617, 39, '13:00:00', 0, NULL, '2025-06-25 23:19:44'),
(618, 39, '13:30:00', 0, NULL, '2025-06-25 23:19:44'),
(619, 39, '14:00:00', 0, NULL, '2025-06-25 23:19:44'),
(620, 39, '14:30:00', 0, NULL, '2025-06-25 23:19:44'),
(621, 39, '15:00:00', 0, NULL, '2025-06-25 23:19:44'),
(622, 39, '15:30:00', 0, NULL, '2025-06-25 23:19:44'),
(623, 39, '16:00:00', 0, NULL, '2025-06-25 23:19:44'),
(624, 39, '16:30:00', 0, NULL, '2025-06-25 23:19:44'),
(625, 40, '8:00:00', 0, NULL, '2025-06-25 23:19:44'),
(626, 40, '8:30:00', 0, NULL, '2025-06-25 23:19:44'),
(627, 40, '9:00:00', 0, NULL, '2025-06-25 23:19:44'),
(628, 40, '9:30:00', 0, NULL, '2025-06-25 23:19:44'),
(629, 40, '10:00:00', 0, NULL, '2025-06-25 23:19:44'),
(630, 40, '10:30:00', 0, NULL, '2025-06-25 23:19:44'),
(631, 40, '11:00:00', 0, NULL, '2025-06-25 23:19:44'),
(632, 40, '11:30:00', 0, NULL, '2025-06-25 23:19:44'),
(633, 40, '13:00:00', 0, NULL, '2025-06-25 23:19:44'),
(634, 40, '13:30:00', 0, NULL, '2025-06-25 23:19:44'),
(635, 40, '14:00:00', 0, NULL, '2025-06-25 23:19:44'),
(636, 40, '14:30:00', 0, NULL, '2025-06-25 23:19:44'),
(637, 40, '15:00:00', 0, NULL, '2025-06-25 23:19:44'),
(638, 40, '15:30:00', 0, NULL, '2025-06-25 23:19:44'),
(639, 40, '16:00:00', 0, NULL, '2025-06-25 23:19:44'),
(640, 40, '16:30:00', 0, NULL, '2025-06-25 23:19:44'),
(641, 41, '8:00:00', 0, NULL, '2025-06-25 23:19:44'),
(642, 41, '8:30:00', 0, NULL, '2025-06-25 23:19:44'),
(643, 41, '9:00:00', 0, NULL, '2025-06-25 23:19:44'),
(644, 41, '9:30:00', 0, NULL, '2025-06-25 23:19:44'),
(645, 41, '10:00:00', 0, NULL, '2025-06-25 23:19:44'),
(646, 41, '10:30:00', 0, NULL, '2025-06-25 23:19:44'),
(647, 41, '11:00:00', 0, NULL, '2025-06-25 23:19:44'),
(648, 41, '11:30:00', 0, NULL, '2025-06-25 23:19:44'),
(649, 41, '13:00:00', 0, NULL, '2025-06-25 23:19:44'),
(650, 41, '13:30:00', 0, NULL, '2025-06-25 23:19:44'),
(651, 41, '14:00:00', 0, NULL, '2025-06-25 23:19:44'),
(652, 41, '14:30:00', 0, NULL, '2025-06-25 23:19:44'),
(653, 41, '15:00:00', 0, NULL, '2025-06-25 23:19:44'),
(654, 41, '15:30:00', 0, NULL, '2025-06-25 23:19:44'),
(655, 41, '16:00:00', 0, NULL, '2025-06-25 23:19:44'),
(656, 41, '16:30:00', 0, NULL, '2025-06-25 23:19:44'),
(657, 42, '8:00:00', 0, NULL, '2025-06-25 23:19:44'),
(658, 42, '8:30:00', 0, NULL, '2025-06-25 23:19:44'),
(659, 42, '9:00:00', 0, NULL, '2025-06-25 23:19:44'),
(660, 42, '9:30:00', 0, NULL, '2025-06-25 23:19:44'),
(661, 42, '10:00:00', 0, NULL, '2025-06-25 23:19:44'),
(662, 42, '10:30:00', 0, NULL, '2025-06-25 23:19:44'),
(663, 42, '11:00:00', 0, NULL, '2025-06-25 23:19:44'),
(664, 42, '11:30:00', 0, NULL, '2025-06-25 23:19:44'),
(665, 42, '13:00:00', 0, NULL, '2025-06-25 23:19:44'),
(666, 42, '13:30:00', 0, NULL, '2025-06-25 23:19:44'),
(667, 42, '14:00:00', 0, NULL, '2025-06-25 23:19:44'),
(668, 42, '14:30:00', 0, NULL, '2025-06-25 23:19:44'),
(669, 42, '15:00:00', 0, NULL, '2025-06-25 23:19:44'),
(670, 42, '15:30:00', 0, NULL, '2025-06-25 23:19:44'),
(671, 42, '16:00:00', 0, NULL, '2025-06-25 23:19:44'),
(672, 42, '16:30:00', 0, NULL, '2025-06-25 23:19:44'),
(673, 43, '8:00:00', 0, NULL, '2025-06-25 23:19:44'),
(674, 43, '8:30:00', 0, NULL, '2025-06-25 23:19:44'),
(675, 43, '9:00:00', 0, NULL, '2025-06-25 23:19:44'),
(676, 43, '9:30:00', 0, NULL, '2025-06-25 23:19:44'),
(677, 43, '10:00:00', 0, NULL, '2025-06-25 23:19:44'),
(678, 43, '10:30:00', 0, NULL, '2025-06-25 23:19:44'),
(679, 43, '11:00:00', 0, NULL, '2025-06-25 23:19:44'),
(680, 43, '11:30:00', 0, NULL, '2025-06-25 23:19:44'),
(681, 43, '13:00:00', 0, NULL, '2025-06-25 23:19:44'),
(682, 43, '13:30:00', 0, NULL, '2025-06-25 23:19:44'),
(683, 43, '14:00:00', 0, NULL, '2025-06-25 23:19:44'),
(684, 43, '14:30:00', 0, NULL, '2025-06-25 23:19:44'),
(685, 43, '15:00:00', 0, NULL, '2025-06-25 23:19:44'),
(686, 43, '15:30:00', 0, NULL, '2025-06-25 23:19:44'),
(687, 43, '16:00:00', 0, NULL, '2025-06-25 23:19:44'),
(688, 43, '16:30:00', 0, NULL, '2025-06-25 23:19:44'),
(689, 44, '8:00:00', 0, NULL, '2025-06-25 23:19:44'),
(690, 44, '8:30:00', 0, NULL, '2025-06-25 23:19:44'),
(691, 44, '9:00:00', 0, NULL, '2025-06-25 23:19:44'),
(692, 44, '9:30:00', 0, NULL, '2025-06-25 23:19:44'),
(693, 44, '10:00:00', 0, NULL, '2025-06-25 23:19:44'),
(694, 44, '10:30:00', 0, NULL, '2025-06-25 23:19:44'),
(695, 44, '11:00:00', 0, NULL, '2025-06-25 23:19:44'),
(696, 44, '11:30:00', 0, NULL, '2025-06-25 23:19:44'),
(697, 44, '13:00:00', 0, NULL, '2025-06-25 23:19:44'),
(698, 44, '13:30:00', 0, NULL, '2025-06-25 23:19:44'),
(699, 44, '14:00:00', 0, NULL, '2025-06-25 23:19:44'),
(700, 44, '14:30:00', 0, NULL, '2025-06-25 23:19:44'),
(701, 44, '15:00:00', 0, NULL, '2025-06-25 23:19:44'),
(702, 44, '15:30:00', 0, NULL, '2025-06-25 23:19:44'),
(703, 44, '16:00:00', 0, NULL, '2025-06-25 23:19:44'),
(704, 44, '16:30:00', 0, NULL, '2025-06-25 23:19:44'),
(705, 45, '8:00:00', 0, NULL, '2025-06-25 23:19:44'),
(706, 45, '8:30:00', 0, NULL, '2025-06-25 23:19:44'),
(707, 45, '9:00:00', 0, NULL, '2025-06-25 23:19:44'),
(708, 45, '9:30:00', 0, NULL, '2025-06-25 23:19:44'),
(709, 45, '10:00:00', 0, NULL, '2025-06-25 23:19:44'),
(710, 45, '10:30:00', 0, NULL, '2025-06-25 23:19:44'),
(711, 45, '11:00:00', 0, NULL, '2025-06-25 23:19:44'),
(712, 45, '11:30:00', 0, NULL, '2025-06-25 23:19:44'),
(713, 45, '13:00:00', 0, NULL, '2025-06-25 23:19:44'),
(714, 45, '13:30:00', 0, NULL, '2025-06-25 23:19:44'),
(715, 45, '14:00:00', 0, NULL, '2025-06-25 23:19:44'),
(716, 45, '14:30:00', 0, NULL, '2025-06-25 23:19:44'),
(717, 45, '15:00:00', 0, NULL, '2025-06-25 23:19:44'),
(718, 45, '15:30:00', 0, NULL, '2025-06-25 23:19:44'),
(719, 45, '16:00:00', 0, NULL, '2025-06-25 23:19:44'),
(720, 45, '16:30:00', 0, NULL, '2025-06-25 23:19:44'),
(737, 10, '8:00:00', 0, NULL, '2025-06-25 23:23:50'),
(738, 10, '8:30:00', 0, NULL, '2025-06-25 23:23:50'),
(739, 10, '9:00:00', 0, NULL, '2025-06-25 23:23:50'),
(740, 10, '9:30:00', 0, NULL, '2025-06-25 23:23:50'),
(741, 10, '10:00:00', 0, NULL, '2025-06-25 23:23:50'),
(742, 10, '10:30:00', 0, NULL, '2025-06-25 23:23:50'),
(743, 10, '11:00:00', 0, NULL, '2025-06-25 23:23:50'),
(744, 10, '11:30:00', 0, NULL, '2025-06-25 23:23:50'),
(745, 10, '13:00:00', 0, NULL, '2025-06-25 23:23:50'),
(746, 10, '13:30:00', 0, NULL, '2025-06-25 23:23:50'),
(747, 10, '14:00:00', 0, NULL, '2025-06-25 23:23:50'),
(748, 10, '14:30:00', 0, NULL, '2025-06-25 23:23:50'),
(749, 10, '15:00:00', 0, NULL, '2025-06-25 23:23:50'),
(750, 10, '15:30:00', 0, NULL, '2025-06-25 23:23:50'),
(751, 10, '16:00:00', 0, NULL, '2025-06-25 23:23:50'),
(752, 10, '16:30:00', 0, NULL, '2025-06-25 23:23:50'),
(777, 3, '9:00:00', 0, NULL, '2025-06-25 23:26:18'),
(778, 3, '9:30:00', 0, NULL, '2025-06-25 23:26:18'),
(779, 3, '10:00:00', 0, NULL, '2025-06-25 23:26:18'),
(780, 3, '10:30:00', 0, NULL, '2025-06-25 23:26:18'),
(781, 3, '11:00:00', 0, NULL, '2025-06-25 23:26:18'),
(782, 3, '11:30:00', 0, NULL, '2025-06-25 23:26:18'),
(783, 3, '12:00:00', 0, NULL, '2025-06-25 23:26:18'),
(784, 3, '13:30:00', 0, NULL, '2025-06-25 23:26:18'),
(785, 3, '14:00:00', 0, NULL, '2025-06-25 23:26:18'),
(786, 3, '14:30:00', 0, NULL, '2025-06-25 23:26:18'),
(787, 3, '15:00:00', 0, NULL, '2025-06-25 23:26:18'),
(788, 3, '15:30:00', 0, NULL, '2025-06-25 23:26:18'),
(811, 7, '8:00:00', 0, NULL, '2025-06-25 23:30:56'),
(812, 7, '8:30:00', 0, NULL, '2025-06-25 23:30:56'),
(813, 7, '9:00:00', 0, NULL, '2025-06-25 23:30:56'),
(814, 7, '9:30:00', 0, NULL, '2025-06-25 23:30:56'),
(815, 7, '10:00:00', 0, NULL, '2025-06-25 23:30:56'),
(816, 7, '10:30:00', 0, NULL, '2025-06-25 23:30:56'),
(817, 7, '11:00:00', 0, NULL, '2025-06-25 23:30:56'),
(818, 7, '11:30:00', 0, NULL, '2025-06-25 23:30:56'),
(819, 7, '13:00:00', 0, NULL, '2025-06-25 23:30:56'),
(820, 7, '13:30:00', 0, NULL, '2025-06-25 23:30:56'),
(821, 7, '14:00:00', 0, NULL, '2025-06-25 23:30:56'),
(822, 7, '14:30:00', 0, NULL, '2025-06-25 23:30:56'),
(823, 7, '15:00:00', 0, NULL, '2025-06-25 23:30:56'),
(824, 7, '15:30:00', 0, NULL, '2025-06-25 23:30:56'),
(825, 7, '16:00:00', 0, NULL, '2025-06-25 23:30:56'),
(826, 7, '16:30:00', 0, NULL, '2025-06-25 23:30:56'),
(827, 6, '8:00:00', 0, NULL, '2025-06-25 23:35:46'),
(828, 6, '8:30:00', 0, NULL, '2025-06-25 23:35:47'),
(829, 6, '9:00:00', 0, NULL, '2025-06-25 23:35:47'),
(830, 6, '9:30:00', 0, NULL, '2025-06-25 23:35:47'),
(831, 6, '10:00:00', 0, NULL, '2025-06-25 23:35:47'),
(832, 6, '10:30:00', 0, NULL, '2025-06-25 23:35:47'),
(833, 6, '11:00:00', 0, NULL, '2025-06-25 23:35:47'),
(834, 6, '11:30:00', 0, NULL, '2025-06-25 23:35:47'),
(835, 6, '13:00:00', 0, NULL, '2025-06-25 23:35:47'),
(836, 6, '13:30:00', 0, NULL, '2025-06-25 23:35:47'),
(837, 6, '14:00:00', 0, NULL, '2025-06-25 23:35:47'),
(838, 6, '14:30:00', 0, NULL, '2025-06-25 23:35:47'),
(839, 6, '15:00:00', 0, NULL, '2025-06-25 23:35:47'),
(840, 6, '15:30:00', 0, NULL, '2025-06-25 23:35:47'),
(841, 6, '16:00:00', 0, NULL, '2025-06-25 23:35:47'),
(842, 6, '16:30:00', 0, NULL, '2025-06-25 23:35:47'),
(843, 6, '17:00:00', 0, NULL, '2025-06-25 23:35:47');


-- Table: doctor_schedules
DROP TABLE IF EXISTS `doctor_schedules`;
CREATE TABLE `doctor_schedules` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `doctor_id` int(11) NOT NULL,
  `day_of_week` enum('monday','tuesday','wednesday','thursday','friday','saturday','sunday') NOT NULL,
  `start_time` time NOT NULL,
  `end_time` time NOT NULL,
  `consultation_duration` int(11) DEFAULT 30,
  `break_start` time DEFAULT NULL,
  `break_end` time DEFAULT NULL,
  `max_patients_per_day` int(11) DEFAULT 20,
  `is_active` tinyint(1) DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_doctor_day` (`doctor_id`,`day_of_week`),
  KEY `idx_doctor` (`doctor_id`)
) ENGINE=InnoDB AUTO_INCREMENT=96 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

INSERT INTO `doctor_schedules` (`id`, `doctor_id`, `day_of_week`, `start_time`, `end_time`, `consultation_duration`, `break_start`, `break_end`, `max_patients_per_day`, `is_active`, `created_at`, `updated_at`) VALUES
(71, 2, 'monday', '9:00:00', '16:00:00', 45, '12:30:00', '13:30:00', 12, 1, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(72, 2, 'tuesday', '9:00:00', '16:00:00', 45, '12:30:00', '13:30:00', 12, 1, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(73, 2, 'wednesday', '9:00:00', '16:00:00', 45, '12:30:00', '13:30:00', 12, 1, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(74, 2, 'thursday', '9:00:00', '16:00:00', 45, '12:30:00', '13:30:00', 12, 1, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(75, 2, 'friday', '9:00:00', '16:00:00', 45, '12:30:00', '13:30:00', 12, 1, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(76, 17, 'monday', '8:30:00', '16:30:00', 30, '12:00:00', '13:00:00', 14, 1, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(77, 17, 'tuesday', '8:30:00', '16:30:00', 30, '12:00:00', '13:00:00', 14, 1, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(78, 17, 'wednesday', '8:30:00', '16:30:00', 30, '12:00:00', '13:00:00', 14, 1, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(79, 17, 'thursday', '8:30:00', '16:30:00', 30, '12:00:00', '13:00:00', 14, 1, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(80, 17, 'friday', '8:30:00', '16:30:00', 30, '12:00:00', '13:00:00', 14, 1, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(81, 18, 'monday', '8:30:00', '16:30:00', 30, '12:00:00', '13:00:00', 14, 1, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(82, 18, 'tuesday', '8:30:00', '16:30:00', 30, '12:00:00', '13:00:00', 14, 1, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(83, 18, 'wednesday', '8:30:00', '16:30:00', 30, '12:00:00', '13:00:00', 14, 1, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(84, 18, 'thursday', '8:30:00', '16:30:00', 30, '12:00:00', '13:00:00', 14, 1, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(85, 18, 'friday', '8:30:00', '16:30:00', 30, '12:00:00', '13:00:00', 14, 1, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(86, 16, 'monday', '8:30:00', '16:30:00', 30, '12:00:00', '13:00:00', 14, 1, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(87, 16, 'tuesday', '8:30:00', '16:30:00', 30, '12:00:00', '13:00:00', 14, 1, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(88, 16, 'wednesday', '8:30:00', '16:30:00', 30, '12:00:00', '13:00:00', 14, 1, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(89, 16, 'thursday', '8:30:00', '16:30:00', 30, '12:00:00', '13:00:00', 14, 1, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(90, 16, 'friday', '8:30:00', '16:30:00', 30, '12:00:00', '13:00:00', 14, 1, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(91, 11, 'monday', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(92, 11, 'tuesday', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(93, 11, 'wednesday', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(94, 11, 'thursday', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(95, 11, 'friday', '8:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16, 1, '2025-06-21 00:01:33', '2025-06-21 00:01:33');


-- Table: drug_interactions
DROP TABLE IF EXISTS `drug_interactions`;
CREATE TABLE `drug_interactions` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `medication1_id` int(11) NOT NULL,
  `medication2_id` int(11) NOT NULL,
  `interaction_type` enum('major','moderate','minor') DEFAULT 'moderate',
  `description` text DEFAULT NULL,
  `recommendation` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_interaction` (`medication1_id`,`medication2_id`),
  KEY `medication2_id` (`medication2_id`),
  CONSTRAINT `drug_interactions_ibfk_1` FOREIGN KEY (`medication1_id`) REFERENCES `medications` (`id`),
  CONSTRAINT `drug_interactions_ibfk_2` FOREIGN KEY (`medication2_id`) REFERENCES `medications` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

INSERT INTO `drug_interactions` (`id`, `medication1_id`, `medication2_id`, `interaction_type`, `description`, `recommendation`, `created_at`) VALUES
(1, 2, 3, 'moderate', 'Risque d\'augmentation des effets anticoagulants', 'Surveiller les signes de saignement', '2025-06-20 16:30:25'),
(2, 3, 4, 'major', 'Risque d\'ulcÃ©ration gastrique majeur', 'Ã‰viter l\'association, prescrire un protecteur gastrique', '2025-06-20 16:30:25'),
(3, 1, 5, 'minor', 'Interaction mineure', 'Pas de prÃ©caution particuliÃ¨re', '2025-06-20 16:30:25');


-- Table: financial_reports
DROP TABLE IF EXISTS `financial_reports`;
CREATE TABLE `financial_reports` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `report_type` enum('daily','weekly','monthly','yearly','custom') NOT NULL,
  `report_date` date NOT NULL,
  `start_date` date NOT NULL,
  `end_date` date NOT NULL,
  `total_revenue` decimal(15,2) DEFAULT 0.00,
  `consultation_revenue` decimal(15,2) DEFAULT 0.00,
  `lab_revenue` decimal(15,2) DEFAULT 0.00,
  `hospitalisation_revenue` decimal(15,2) DEFAULT 0.00,
  `total_pending` decimal(15,2) DEFAULT 0.00,
  `total_transactions` int(11) DEFAULT 0,
  `generated_by` bigint(20) unsigned DEFAULT NULL,
  `report_data` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`report_data`)),
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `generated_by` (`generated_by`),
  KEY `idx_report_date` (`report_date`),
  KEY `idx_report_type` (`report_type`),
  CONSTRAINT `financial_reports_ibfk_1` FOREIGN KEY (`generated_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

INSERT INTO `financial_reports` (`id`, `report_type`, `report_date`, `start_date`, `end_date`, `total_revenue`, `consultation_revenue`, `lab_revenue`, `hospitalisation_revenue`, `total_pending`, `total_transactions`, `generated_by`, `report_data`, `created_at`) VALUES
(1, 'daily', '2025-06-19', '2025-06-19', '2025-06-19', '429000.00', '231000.00', '155000.00', '43000.00', '206000.00', 30, 1, 'b'{"report_date": "2025-06-19", "generated_at": "2025-06-19T22:35:47.439609", "summary": {"total_revenue": 429000.0, "total_today": 180000.0, "total_pending": 206000.0, "collection_rate": 67.55905511811024}, "by_category": {"consultations": {"total_revenue": 231000.0, "today_revenue": 25000.0, "total_transactions": 16, "today_transactions": 2, "pending_amount": 50000.0, "pending_count": 6}, "laboratory": {"total_revenue": 155000.0, "today_revenue": 155000.0, "total_transactions": 14, "today_transactions": 14, "pending_amount": 156000.0, "pending_count": 16}, "hospitalisation": {"total_revenue": 43000.0, "total_transactions": 2}}}'', '2025-06-19 22:35:47');


-- Table: hospitalisation_bill_items
DROP TABLE IF EXISTS `hospitalisation_bill_items`;
CREATE TABLE `hospitalisation_bill_items` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `bill_id` bigint(20) unsigned NOT NULL,
  `service_type` enum('room_day','lab_test','medication','medical_act','consultation','nursing_care','other') NOT NULL,
  `service_id` bigint(20) unsigned DEFAULT NULL,
  `description` text NOT NULL,
  `quantity` int(11) NOT NULL DEFAULT 1,
  `unit_price` decimal(10,2) NOT NULL,
  `total_price` decimal(10,2) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `paid` tinyint(1) DEFAULT 0,
  PRIMARY KEY (`id`),
  KEY `bill_id` (`bill_id`),
  KEY `idx_bill_items_type` (`service_type`),
  CONSTRAINT `hospitalisation_bill_items_ibfk_1` FOREIGN KEY (`bill_id`) REFERENCES `hospitalisation_bills` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=1015 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

INSERT INTO `hospitalisation_bill_items` (`id`, `bill_id`, `service_type`, `service_id`, `description`, `quantity`, `unit_price`, `total_price`, `created_at`, `paid`) VALUES
(3, 1, 'other', 8, 'KinÃ©sithÃ©rapie en chambre', 1, '12000.00', '12000.00', '2025-05-25 20:54:29', 1),
(4, 2, 'other', 6, 'ECG au lit', 1, '12000.00', '12000.00', '2025-05-25 21:36:01', 1),
(5, 2, 'other', 8, 'KinÃ©sithÃ©rapie en chambre', 1, '12000.00', '12000.00', '2025-05-25 21:36:50', 1),
(7, 1, 'nursing_care', 9, '', 1, '5000.00', '5000.00', '2025-05-26 15:48:52', 1),
(10, 1, 'nursing_care', 4, '', 2, '2000.00', '4000.00', '2025-05-26 15:59:17', 1),
(13, 3, 'medical_act', 6, '', 1, '12000.00', '12000.00', '2025-05-26 16:46:04', 0),
(14, 3, 'nursing_care', 3, '', 1, '5000.00', '5000.00', '2025-05-26 16:46:10', 0),
(31, 1, 'consultation', 5, '', 1, '15000.00', '15000.00', '2025-05-28 04:13:17', 1),
(32, 3, 'medical_act', 7, '', 1, '8000.00', '8000.00', '2025-05-28 04:40:26', 0),
(33, 3, 'nursing_care', 4, '', 1, '2000.00', '2000.00', '2025-05-28 04:40:35', 0),
(34, 3, 'nursing_care', 10, '', 1, '20000.00', '20000.00', '2025-05-28 07:08:51', 0),
(35, 1, 'medical_act', 6, '', 2, '12000.00', '24000.00', '2025-05-28 10:13:58', 1),
(36, 2, 'nursing_care', 1, '', 3, '3000.00', '9000.00', '2025-05-28 10:39:27', 1),
(37, 1, 'medical_act', 7, '', 1, '8000.00', '8000.00', '2025-05-28 10:56:31', 1),
(41, 2, 'nursing_care', 3, '', 1, '5000.00', '5000.00', '2025-05-29 16:56:25', 0),
(42, 2, 'nursing_care', 10, '', 1, '20000.00', '20000.00', '2025-05-29 16:56:33', 0),
(44, 4, 'medical_act', 6, '', 2, '12000.00', '24000.00', '2025-05-29 16:57:16', 0),
(45, 4, 'nursing_care', 3, '', 3, '5000.00', '15000.00', '2025-05-29 16:57:42', 0),
(46, 1, 'nursing_care', 3, '', 3, '5000.00', '15000.00', '2025-05-29 16:58:43', 0),
(47, 2, 'consultation', 5, '', 3, '15000.00', '45000.00', '2025-05-29 16:59:01', 0),
(49, 6, 'nursing_care', 4, '', 1, '2000.00', '2000.00', '2025-05-30 00:22:11', 0),
(50, 6, 'medical_act', 6, '', 1, '12000.00', '12000.00', '2025-05-30 00:22:23', 0),
(51, 6, 'consultation', 5, '', 1, '15000.00', '15000.00', '2025-05-30 00:22:31', 0),
(53, 4, 'nursing_care', 9, '', 1, '5000.00', '5000.00', '2025-05-30 00:23:00', 0),
(54, 4, 'nursing_care', 2, '', 1, '2000.00', '2000.00', '2025-05-30 00:23:06', 0),
(56, 3, 'consultation', 5, '', 1, '15000.00', '15000.00', '2025-05-30 00:33:49', 0),
(59, 5, 'nursing_care', 4, '', 3, '2000.00', '6000.00', '2025-05-30 00:34:44', 0),
(935, 1, 'nursing_care', 1, '', 1, '3000.00', '3000.00', '2025-06-26 16:43:14', 0),
(936, 1, 'nursing_care', 1, '', 1, '3000.00', '3000.00', '2025-06-26 16:43:18', 0),
(937, 1, 'nursing_care', 1, '', 1, '3000.00', '3000.00', '2025-06-26 16:43:22', 0),
(944, 1, 'nursing_care', 1, '', 1, '3000.00', '3000.00', '2025-06-26 16:45:32', 0),
(953, 27, 'nursing_care', 4, '', 2, '2000.00', '4000.00', '2025-06-26 17:09:17', 0),
(976, 4, 'room_day', 1, 'Chambre - Jour 1 (25/05/2025)', 1, '25000.00', '25000.00', '2025-05-25 00:00:00', 0),
(977, 27, 'room_day', 1, 'Chambre - Jour 1 (25/06/2025)', 1, '25000.00', '25000.00', '2025-06-25 21:17:23', 0),
(978, 28, 'room_day', 10, 'Chambre - Jour 1 (25/06/2025)', 1, '25000.00', '25000.00', '2025-06-25 21:23:39', 0),
(979, 29, 'room_day', 1, 'Chambre - Jour 1 (25/06/2025)', 1, '25000.00', '25000.00', '2025-06-25 21:46:38', 0),
(980, 11, 'room_day', 1, 'Chambre - Jour 1 (25/06/2025)', 1, '25000.00', '25000.00', '2025-06-25 21:51:09', 0),
(981, 14, 'room_day', 9, 'Chambre - Jour 1 (25/06/2025)', 1, '25000.00', '25000.00', '2025-06-25 21:52:34', 0),
(994, 1, 'nursing_care', 1, 'Test service mÃ©decin', 1, '3000.00', '3000.00', '2025-06-26 17:38:03', 0),
(997, 14, 'nursing_care', 11, '', 1, '3000.00', '3000.00', '2025-06-26 17:39:10', 0),
(1007, 11, 'nursing_care', 11, '', 1, '3000.00', '3000.00', '2025-06-26 17:39:42', 0);


-- Table: hospitalisation_bills
DROP TABLE IF EXISTS `hospitalisation_bills`;
CREATE TABLE `hospitalisation_bills` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `hospitalisation_id` int(11) NOT NULL,
  `total_amount` decimal(10,2) NOT NULL DEFAULT 0.00,
  `status` enum('pending','partially_paid','paid') DEFAULT 'pending',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `hospitalisation_id` (`hospitalisation_id`),
  KEY `idx_hosp_bills_status` (`status`),
  CONSTRAINT `hospitalisation_bills_ibfk_1` FOREIGN KEY (`hospitalisation_id`) REFERENCES `hospitalisations` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=30 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

INSERT INTO `hospitalisation_bills` (`id`, `hospitalisation_id`, `total_amount`, `status`, `created_at`, `updated_at`) VALUES
(1, 1, '98000.00', 'partially_paid', '2025-05-25 20:43:42', '2025-06-26 17:38:03'),
(2, 2, '2605000.00', 'paid', '2025-05-25 21:36:01', '2025-06-18 07:04:56'),
(3, 3, '212000.00', 'partially_paid', '2025-05-26 16:45:57', '2025-05-30 00:33:49'),
(4, 6, '196000.00', 'paid', '2025-05-28 02:42:44', '2025-05-30 00:23:06'),
(5, 9, '156000.00', 'partially_paid', '2025-05-28 02:42:55', '2025-05-30 00:34:44'),
(6, 10, '479000.00', 'pending', '2025-05-30 00:05:18', '2025-06-04 15:26:22'),
(11, 16, '28000.00', 'pending', '2025-06-25 21:51:09', '2025-06-26 17:39:42'),
(14, 17, '28000.00', 'pending', '2025-06-25 21:52:34', '2025-06-26 17:39:10'),
(27, 11, '4000.00', 'pending', '2025-06-25 22:22:37', '2025-06-26 17:09:17'),
(28, 12, '50000.00', 'pending', '2025-06-25 22:23:39', '2025-06-25 22:23:39'),
(29, 14, '50000.00', 'pending', '2025-06-25 22:23:39', '2025-06-25 22:23:39');


-- Table: hospitalisation_payments
DROP TABLE IF EXISTS `hospitalisation_payments`;
CREATE TABLE `hospitalisation_payments` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `bill_id` bigint(20) unsigned NOT NULL,
  `amount` decimal(10,2) NOT NULL,
  `payment_method` enum('cash','card','insurance','other') NOT NULL,
  `cashier_id` bigint(20) unsigned NOT NULL,
  `reference_number` varchar(50) DEFAULT NULL,
  `notes` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `status` varchar(32) DEFAULT 'pending',
  `payer_name` varchar(100) DEFAULT NULL,
  `completed_at` timestamp NULL DEFAULT NULL,
  `payment_date` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `cashier_id` (`cashier_id`),
  KEY `idx_hosp_payments_bill` (`bill_id`),
  CONSTRAINT `hospitalisation_payments_ibfk_1` FOREIGN KEY (`bill_id`) REFERENCES `hospitalisation_bills` (`id`),
  CONSTRAINT `hospitalisation_payments_ibfk_2` FOREIGN KEY (`cashier_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=36 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

INSERT INTO `hospitalisation_payments` (`id`, `bill_id`, `amount`, `payment_method`, `cashier_id`, `reference_number`, `notes`, `created_at`, `status`, `payer_name`, `completed_at`, `payment_date`) VALUES
(15, 2, '26000.00', 'cash', 9, NULL, NULL, '2025-05-25 21:48:11', 'completed', 'cc', '2025-05-25 21:48:11', '2025-06-19 22:35:47'),
(16, 1, '17000.00', 'cash', 9, NULL, NULL, '2025-05-25 21:48:44', 'completed', 'cc', '2025-05-25 21:48:44', '2025-06-19 22:35:47'),
(17, 5, '100000.00', 'cash', 9, 'nono', '', '2025-05-28 04:02:27', 'pending', NULL, NULL, '2025-06-19 22:35:47'),
(18, 4, '100000.00', 'cash', 9, 'nono', '', '2025-05-28 04:02:40', 'pending', NULL, NULL, '2025-06-19 22:35:47'),
(19, 1, '169000.00', 'cash', 9, 'nono', '', '2025-05-28 04:02:53', 'pending', NULL, NULL, '2025-06-19 22:35:47'),
(20, 3, '147000.00', 'cash', 9, 'cc', '', '2025-05-28 10:12:26', 'pending', NULL, NULL, '2025-06-19 22:35:47'),
(21, 2, '109000.00', 'cash', 9, 'xx', '', '2025-05-28 10:49:01', 'pending', NULL, NULL, '2025-06-19 22:35:47'),
(22, 1, '79000.00', 'cash', 9, 'cc', '', '2025-05-28 10:49:45', 'pending', NULL, NULL, '2025-06-19 22:35:47'),
(23, 1, '8000.00', 'cash', 9, 'cc', '', '2025-05-28 10:56:49', 'pending', NULL, NULL, '2025-06-19 22:35:47'),
(24, 1, '40000.00', 'cash', 9, 'cc', '', '2025-05-29 16:38:13', 'pending', NULL, NULL, '2025-06-19 22:35:47'),
(25, 1, '45000.00', 'cash', 9, 'cc', '', '2025-05-29 16:38:36', 'pending', NULL, NULL, '2025-06-19 22:35:47'),
(26, 1, '45000.00', 'cash', 9, 'cc', '', '2025-05-29 16:38:56', 'pending', NULL, NULL, '2025-06-19 22:35:47'),
(27, 1, '44000.00', 'cash', 9, 'cc', '', '2025-05-29 16:39:50', 'pending', NULL, NULL, '2025-06-19 22:35:47'),
(28, 2, '100000.00', 'cash', 9, 'cc', '', '2025-05-29 16:47:35', 'pending', NULL, NULL, '2025-06-19 22:35:47'),
(29, 2, '12000.00', 'cash', 9, 'cc', '', '2025-05-29 16:47:41', 'pending', NULL, NULL, '2025-06-19 22:35:47'),
(30, 2, '12000.00', 'cash', 9, 'cc', '', '2025-05-29 16:47:47', 'pending', NULL, NULL, '2025-06-19 22:35:47'),
(31, 2, '2000.00', 'cash', 9, 'cc', '', '2025-05-29 16:47:55', 'pending', NULL, NULL, '2025-06-19 22:35:47'),
(32, 2, '100000.00', 'cash', 9, 'cc', '', '2025-05-29 16:48:09', 'pending', NULL, NULL, '2025-06-19 22:35:47'),
(33, 2, '100000.00', 'cash', 9, 'cc', '', '2025-05-29 16:48:28', 'pending', NULL, NULL, '2025-06-19 22:35:47'),
(34, 2, '100000.00', 'cash', 9, 'cc', '', '2025-05-29 16:48:50', 'pending', NULL, NULL, '2025-06-19 22:35:47'),
(35, 1, '12000.00', 'cash', 9, 'cc', '', '2025-05-29 16:52:08', 'pending', NULL, NULL, '2025-06-19 22:35:47');


-- Table: hospitalisation_services
DROP TABLE IF EXISTS `hospitalisation_services`;
CREATE TABLE `hospitalisation_services` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `price` decimal(10,2) NOT NULL,
  `category` enum('medical_act','consultation','nursing_care','other') NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

INSERT INTO `hospitalisation_services` (`id`, `name`, `description`, `price`, `category`, `created_at`) VALUES
(1, 'Pose de Perfusion', 'Installation d\'une perfusion intraveineuse', '3000.00', 'nursing_care', '2025-05-23 12:58:23'),
(2, 'Pansement Simple', 'Changement de pansement basique', '2000.00', 'nursing_care', '2025-05-23 12:58:23'),
(3, 'Pansement Complexe', 'Soin de plaie complexe', '5000.00', 'nursing_care', '2025-05-23 12:58:23'),
(4, 'Injection IM/IV', 'Administration de mÃ©dicament par injection', '2000.00', 'nursing_care', '2025-05-23 12:58:23'),
(5, 'Consultation SpÃ©cialiste', 'Visite d\'un mÃ©decin spÃ©cialiste', '15000.00', 'consultation', '2025-05-23 12:58:23'),
(6, 'ECG au lit', 'Ã‰lectrocardiogramme en chambre', '12000.00', 'medical_act', '2025-05-23 12:58:23'),
(7, 'OxygÃ©nothÃ©rapie', 'Administration d\'oxygÃ¨ne', '8000.00', 'medical_act', '2025-05-23 12:58:23'),
(8, 'KinÃ©sithÃ©rapie en chambre', 'SÃ©ance de kinÃ©sithÃ©rapie', '12000.00', 'medical_act', '2025-05-23 12:58:23'),
(9, 'Aspiration bronchique', 'Aspiration des sÃ©crÃ©tions bronchiques', '5000.00', 'nursing_care', '2025-05-23 12:58:23'),
(10, 'Surveillance intensive', 'Surveillance rapprochÃ©e sur 24h', '20000.00', 'nursing_care', '2025-05-23 12:58:23'),
(11, 'Pose de Perfusion', 'Installation d\'une perfusion intraveineuse', '3000.00', 'nursing_care', '2025-06-19 20:06:45'),
(12, 'Pansement Simple', 'Changement de pansement basique', '2000.00', 'nursing_care', '2025-06-19 20:06:45'),
(13, 'Consultation SpÃ©cialiste', 'Visite d\'un mÃ©decin spÃ©cialiste', '15000.00', 'consultation', '2025-06-19 20:06:45'),
(14, 'ECG au lit', 'Ã‰lectrocardiogramme en chambre', '12000.00', 'medical_act', '2025-06-19 20:06:45'),
(15, 'Surveillance intensive', 'Surveillance rapprochÃ©e sur 24h', '20000.00', 'nursing_care', '2025-06-19 20:06:45');


-- Table: hospitalisations
DROP TABLE IF EXISTS `hospitalisations`;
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

INSERT INTO `hospitalisations` (`id`, `visit_id`, `service`, `room_id`, `bed_id`, `doctor_id`, `notes`, `admission_date`, `discharge_date`, `discharge_notes`, `discharge_summary`, `discharged_by`, `status`, `created_at`, `updated_at`, `reason`, `care_type`, `medical_history`, `allergies`, `companion_name`, `companion_phone`, `expected_duration`, `medical_condition`, `special_instructions`, `payment_status`) VALUES
(1, 1, 'PÃ©diatrie', 2, 3, 11, 'Avant le repas : 1,35 g/L

AprÃ¨s le repas (2h postprandial) : 2,10 g/L', '2025-05-25 00:00:00', '2025-05-30 08:44:04', '', '', 11, 'active', '2025-05-25 19:35:58', '2025-05-30 08:44:04', 'malade', 'programmee', 'Avant le repas : 1,35 g/L

AprÃ¨s le repas (2h postprandial) : 2,10 g/L', 'Avant le repas : 1,35 g/L

AprÃ¨s le repas (2h postprandial) : 2,10 g/L', 'nono', '695870231', 6, 'Avant le repas : 1,35 g/L

AprÃ¨s le repas (2h postprandial) : 2,10 g/L', 'Avant le repas : 1,35 g/L

AprÃ¨s le repas (2h postprandial) : 2,10 g/L', 'paid'),
(2, 3, 'PÃ©diatrie', 8, 17, 11, 'Valeur trouvÃ©e : 1,25 g/L (soit 6,9 mmol/L)

InterprÃ©tation : GlycÃ©mie Ã©levÃ©e Ã  jeun â†’ hyperglycÃ©mie modÃ©rÃ©e, compatible avec une intolÃ©rance au glucose (prÃ©diabÃ¨te).', '2025-05-25 00:00:00', '2025-06-18 13:10:37', '', 'test terminÃ©', 11, 'discharged', '2025-05-25 19:40:41', '2025-06-18 13:10:37', 'malade', 'programmee', 'Valeur trouvÃ©e : 1,25 g/L (soit 6,9 mmol/L)

InterprÃ©tation : GlycÃ©mie Ã©levÃ©e Ã  jeun â†’ hyperglycÃ©mie modÃ©rÃ©e, compatible avec une intolÃ©rance au glucose (prÃ©diabÃ¨te).', 'Valeur trouvÃ©e : 1,25 g/L (soit 6,9 mmol/L)

InterprÃ©tation : GlycÃ©mie Ã©levÃ©e Ã  jeun â†’ hyperglycÃ©mie modÃ©rÃ©e, compatible avec une intolÃ©rance au glucose (prÃ©diabÃ¨te).', 'nono', '695870534', 6, 'normal', 'Valeur trouvÃ©e : 1,25 g/L (soit 6,9 mmol/L)

InterprÃ©tation : GlycÃ©mie Ã©levÃ©e Ã  jeun â†’ hyperglycÃ©mie modÃ©rÃ©e, compatible avec une intolÃ©rance au glucose (prÃ©diabÃ¨te).', 'paid'),
(3, 2, 'Neurologie', 1, 2, 11, 'Valeur trouvÃ©e : 1,25 g/L (soit 6,9 mmol/L)

InterprÃ©tation : GlycÃ©mie Ã©levÃ©e Ã  jeun â†’ hyperglycÃ©mie modÃ©rÃ©e, compatible avec une intolÃ©rance au glucose (prÃ©diabÃ¨te).', '2025-05-25 00:00:00', '2025-06-21 13:18:58', '', 'termiÃ©', 11, 'discharged', '2025-05-25 19:48:58', '2025-06-21 13:18:58', 'malade', 'programmee', 'Valeur trouvÃ©e : 1,25 g/L (soit 6,9 mmol/L)

InterprÃ©tation : GlycÃ©mie Ã©levÃ©e Ã  jeun â†’ hyperglycÃ©mie modÃ©rÃ©e, compatible avec une intolÃ©rance au glucose (prÃ©diabÃ¨te).', 'Valeur trouvÃ©e : 1,25 g/L (soit 6,9 mmol/L)

InterprÃ©tation : GlycÃ©mie Ã©levÃ©e Ã  jeun â†’ hyperglycÃ©mie modÃ©rÃ©e, compatible avec une intolÃ©rance au glucose (prÃ©diabÃ¨te).', 'nono', '658968574', 3, 'stable', 'Valeur trouvÃ©e : 1,25 g/L (soit 6,9 mmol/L)

InterprÃ©tation : GlycÃ©mie Ã©levÃ©e Ã  jeun â†’ hyperglycÃ©mie modÃ©rÃ©e, compatible avec une intolÃ©rance au glucose (prÃ©diabÃ¨te).', 'pending'),
(6, 2, 'Neurologie', 1, 2, 11, 'Valeur trouvÃ©e : 1,25 g/L (soit 6,9 mmol/L)

InterprÃ©tation : GlycÃ©mie Ã©levÃ©e Ã  jeun â†’ hyperglycÃ©mie modÃ©rÃ©e, compatible avec une intolÃ©rance au glucose (prÃ©diabÃ¨te).', '2025-05-25 00:00:00', '2025-05-30 13:48:35', 'Insuffisance cardiaque congestive : essoufflement dâ€™effort progressif, fatigue et Å“dÃ¨mes des membres infÃ©rieurs, signes classiques dâ€™insuffisance cardiaque chronique
hug.ch
.
Cardiomyopathie hypertrophique obstructive : dyspnÃ©e Ã  lâ€™effort, prÃ©cordialgies et syncope, Ã©voquant une hypertrophie ventriculaire gauche obstructive
msdmanuals.com
. Un souffle systolique intensifiÃ© par la manÅ“uvre de Valsalva peut Ãªtre prÃ©sent.', 'Insuffisance cardiaque congestive : essoufflement dâ€™effort progressif, fatigue et Å“dÃ¨mes des membres infÃ©rieurs, signes classiques dâ€™insuffisance cardiaque chronique
hug.ch
.
Cardiomyopathie hypertrophique obstructive : dyspnÃ©e Ã  lâ€™effort, prÃ©cordialgies et syncope, Ã©voquant une hypertrophie ventriculaire gauche obstructive
msdmanuals.com
. Un souffle systolique intensifiÃ© par la manÅ“uvre de Valsalva peut Ãªtre prÃ©sent.', 11, 'active', '2025-05-25 19:49:37', '2025-05-30 13:48:35', 'malade', 'programmee', 'Valeur trouvÃ©e : 1,25 g/L (soit 6,9 mmol/L)

InterprÃ©tation : GlycÃ©mie Ã©levÃ©e Ã  jeun â†’ hyperglycÃ©mie modÃ©rÃ©e, compatible avec une intolÃ©rance au glucose (prÃ©diabÃ¨te).', 'Valeur trouvÃ©e : 1,25 g/L (soit 6,9 mmol/L)

InterprÃ©tation : GlycÃ©mie Ã©levÃ©e Ã  jeun â†’ hyperglycÃ©mie modÃ©rÃ©e, compatible avec une intolÃ©rance au glucose (prÃ©diabÃ¨te).', 'nono', '658968574', 3, 'stable', 'Valeur trouvÃ©e : 1,25 g/L (soit 6,9 mmol/L)

InterprÃ©tation : GlycÃ©mie Ã©levÃ©e Ã  jeun â†’ hyperglycÃ©mie modÃ©rÃ©e, compatible avec une intolÃ©rance au glucose (prÃ©diabÃ¨te).', 'pending'),
(9, 2, 'Neurologie', 1, 2, 11, 'Valeur trouvÃ©e : 1,25 g/L (soit 6,9 mmol/L)

InterprÃ©tation : GlycÃ©mie Ã©levÃ©e Ã  jeun â†’ hyperglycÃ©mie modÃ©rÃ©e, compatible avec une intolÃ©rance au glucose (prÃ©diabÃ¨te).', '2025-05-25 00:00:00', '2025-06-21 13:19:26', '', 'terminÃ©', 11, 'discharged', '2025-05-25 20:00:12', '2025-06-21 13:19:26', 'malade', 'programmee', 'Valeur trouvÃ©e : 1,25 g/L (soit 6,9 mmol/L)

InterprÃ©tation : GlycÃ©mie Ã©levÃ©e Ã  jeun â†’ hyperglycÃ©mie modÃ©rÃ©e, compatible avec une intolÃ©rance au glucose (prÃ©diabÃ¨te).', 'Valeur trouvÃ©e : 1,25 g/L (soit 6,9 mmol/L)

InterprÃ©tation : GlycÃ©mie Ã©levÃ©e Ã  jeun â†’ hyperglycÃ©mie modÃ©rÃ©e, compatible avec une intolÃ©rance au glucose (prÃ©diabÃ¨te).', 'nono', '658968574', 3, 'stable', 'Valeur trouvÃ©e : 1,25 g/L (soit 6,9 mmol/L)

InterprÃ©tation : GlycÃ©mie Ã©levÃ©e Ã  jeun â†’ hyperglycÃ©mie modÃ©rÃ©e, compatible avec une intolÃ©rance au glucose (prÃ©diabÃ¨te).', 'pending'),
(10, 5, 'PÃ©diatrie', 3, 4, 11, 'Insuffisance cardiaque congestive : essoufflement dâ€™effort progressif, fatigue et Å“dÃ¨mes des membres infÃ©rieurs, signes classiques dâ€™insuffisance cardiaque chronique
hug.ch
.
Cardiomyopathie hypertrophique obstructive : dyspnÃ©e Ã  lâ€™effort, prÃ©cordialgies et syncope, Ã©voquant une hypertrophie ventriculaire gauche obstructive
msdmanuals.com
. Un souffle systolique intensifiÃ© par la manÅ“uvre de Valsalva peut Ãªtre prÃ©sent.', '2025-05-30 00:03:57', '2025-06-17 12:00:17', '', '', 11, 'discharged', '2025-05-30 00:03:57', '2025-06-17 12:00:17', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'pending'),
(11, 25, 'Cardiologie', 1, 2, 11, '', '2025-06-25 21:17:23', NULL, NULL, NULL, NULL, 'active', '2025-06-25 21:17:23', '2025-06-25 21:17:23', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'pending'),
(12, 18, 'Dermatologie', 10, 22, 11, '', '2025-06-25 21:23:39', NULL, NULL, NULL, NULL, 'active', '2025-06-25 21:23:39', '2025-06-25 21:23:39', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'pending'),
(14, 35, 'Cardiologie', 1, 1, 1, 'Test hospitalisation simple sans services', '2025-06-25 21:46:38', NULL, NULL, NULL, NULL, 'active', '2025-06-25 21:46:38', '2025-06-25 21:46:38', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'pending'),
(16, 37, 'Cardiologie', 1, 3, 1, 'Test hospitalisation avec un service additionnel', '2025-06-25 21:51:09', NULL, NULL, NULL, NULL, 'active', '2025-06-25 21:51:09', '2025-06-25 21:51:09', NULL, NULL, NULL, NULL, NULL, NULL, 3, 'Test condition mÃ©dicale', 'Test instructions spÃ©ciales', 'pending'),
(17, 21, 'RÃ©animation', 9, 20, 11, '', '2025-06-25 21:52:34', NULL, NULL, NULL, NULL, 'active', '2025-06-25 21:52:34', '2025-06-25 21:52:34', NULL, NULL, NULL, NULL, NULL, NULL, 2, '', '', 'pending');


-- Table: inventory
DROP TABLE IF EXISTS `inventory`;
CREATE TABLE `inventory` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `medication_id` int(11) NOT NULL,
  `batch_number` varchar(100) DEFAULT NULL,
  `quantity_in_stock` int(11) NOT NULL DEFAULT 0,
  `minimum_stock` int(11) DEFAULT 10,
  `expiry_date` date DEFAULT NULL,
  `supplier` varchar(255) DEFAULT NULL,
  `purchase_price` decimal(10,2) DEFAULT NULL,
  `sale_price` decimal(10,2) DEFAULT NULL,
  `location` varchar(100) DEFAULT NULL,
  `status` enum('available','expired','recalled') DEFAULT 'available',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `medication_id` (`medication_id`),
  CONSTRAINT `inventory_ibfk_1` FOREIGN KEY (`medication_id`) REFERENCES `medications` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

INSERT INTO `inventory` (`id`, `medication_id`, `batch_number`, `quantity_in_stock`, `minimum_stock`, `expiry_date`, `supplier`, `purchase_price`, `sale_price`, `location`, `status`, `created_at`, `updated_at`) VALUES
(1, 1, 'LOT001', 500, 50, '2025-12-31', 'Pharma Distrib', '1.20', '2.50', 'Ã‰tagÃ¨re A1', 'available', '2025-06-20 16:30:25', '2025-06-20 16:30:25'),
(2, 2, 'LOT002', 200, 20, '2025-06-30', 'Pharma Distrib', '4.50', '8.90', 'Ã‰tagÃ¨re A2', 'available', '2025-06-20 16:30:25', '2025-06-20 16:30:25'),
(3, 3, 'LOT003', 300, 30, '2026-03-15', 'Pharma Distrib', '1.60', '3.20', 'Ã‰tagÃ¨re A3', 'available', '2025-06-20 16:30:25', '2025-06-20 16:30:25'),
(4, 4, 'LOT004', 150, 25, '2025-09-20', 'Pharma Distrib', '2.05', '4.10', 'Ã‰tagÃ¨re A4', 'available', '2025-06-20 16:30:25', '2025-06-20 16:30:25'),
(5, 5, 'LOT005', 100, 15, '2025-11-10', 'Pharma Distrib', '3.40', '6.80', 'Ã‰tagÃ¨re B1', 'available', '2025-06-20 16:30:25', '2025-06-20 16:30:25'),
(6, 6, 'LOT006', 80, 10, '2025-08-25', 'Pharma Distrib', '1.75', '3.50', 'Ã‰tagÃ¨re C1', 'available', '2025-06-20 16:30:25', '2025-06-20 16:30:25'),
(7, 7, 'LOT007', 50, 10, '2025-07-15', 'Pharma Distrib', '2.10', '4.20', 'Frigo', 'available', '2025-06-20 16:30:25', '2025-06-20 16:30:25'),
(8, 8, 'LOT008', 200, 20, '2027-01-30', 'Pharma Distrib', '0.90', '1.80', 'Ã‰tagÃ¨re C2', 'available', '2025-06-20 16:30:25', '2025-06-20 16:30:25');


-- Table: invoice_templates
DROP TABLE IF EXISTS `invoice_templates`;
CREATE TABLE `invoice_templates` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `template_name` varchar(100) NOT NULL,
  `template_type` enum('consultation','laboratory','hospitalisation','general') NOT NULL,
  `header_html` text DEFAULT NULL,
  `body_html` text DEFAULT NULL,
  `footer_html` text DEFAULT NULL,
  `css_styles` text DEFAULT NULL,
  `is_default` tinyint(1) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

INSERT INTO `invoice_templates` (`id`, `template_name`, `template_type`, `header_html`, `body_html`, `footer_html`, `css_styles`, `is_default`, `created_at`, `updated_at`) VALUES
(1, 'ModÃ¨le Standard', 'general', NULL, '
        <div class="invoice-header">
            <h1>{{hospital_name}}</h1>
            <p>{{hospital_address}}</p>
            <p>TÃ©l: {{hospital_phone}} | Email: {{hospital_email}}</p>
        </div>
        <div class="invoice-details">
            <h2>Facture NÂ° {{invoice_number}}</h2>
            <p>Date: {{invoice_date}}</p>
            <p>Patient: {{patient_name}} ({{patient_number}})</p>
        </div>
        <table class="invoice-items">
            <thead>
                <tr><th>Description</th><th>QuantitÃ©</th><th>Prix unitaire</th><th>Total</th></tr>
            </thead>
            <tbody>
                {{invoice_items}}
            </tbody>
        </table>
        <div class="invoice-total">
            <p>Sous-total: {{subtotal}} {{currency}}</p>
            <p>TVA ({{tax_rate}}%): {{tax_amount}} {{currency}}</p>
            <p><strong>Total: {{total_amount}} {{currency}}</strong></p>
        </div>
        ', NULL, NULL, 1, '2025-06-19 22:17:27', '2025-06-19 22:17:27');


-- Table: lab_test_payments
DROP TABLE IF EXISTS `lab_test_payments`;
CREATE TABLE `lab_test_payments` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `lab_test_id` bigint(20) unsigned NOT NULL,
  `visit_id` bigint(20) unsigned NOT NULL,
  `amount` decimal(10,2) NOT NULL,
  `payment_status` enum('pending','paid','cancelled') DEFAULT 'pending',
  `payment_date` timestamp NULL DEFAULT NULL,
  `cashier_id` bigint(20) unsigned DEFAULT NULL,
  `payer_name` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `lab_test_id` (`lab_test_id`),
  KEY `visit_id` (`visit_id`),
  KEY `cashier_id` (`cashier_id`),
  CONSTRAINT `lab_test_payments_ibfk_1` FOREIGN KEY (`lab_test_id`) REFERENCES `lab_tests` (`id`),
  CONSTRAINT `lab_test_payments_ibfk_2` FOREIGN KEY (`visit_id`) REFERENCES `visits` (`id`),
  CONSTRAINT `lab_test_payments_ibfk_3` FOREIGN KEY (`cashier_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=20 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

INSERT INTO `lab_test_payments` (`id`, `lab_test_id`, `visit_id`, `amount`, `payment_status`, `payment_date`, `cashier_id`, `payer_name`) VALUES
(1, 6, 1, '15000.00', 'paid', '2025-05-28 16:45:21', 9, 'vv'),
(2, 7, 1, '8000.00', 'paid', '2025-05-28 16:49:44', 9, 'nono'),
(3, 8, 1, '7000.00', 'paid', '2025-05-28 16:49:55', 9, 'nn'),
(4, 9, 1, '15000.00', 'paid', '2025-05-28 16:50:32', 9, 'cc'),
(5, 1, 2, '15000.00', 'paid', '2025-05-28 16:56:00', 9, 'cc'),
(6, 18, 7, '20000.00', 'paid', '2025-05-28 17:08:36', 9, 'cc'),
(11, 2, 2, '5000.00', 'paid', '2025-05-28 17:15:59', 9, 'cc'),
(12, 21, 9, '6000.00', 'paid', '2025-05-28 17:18:56', 9, 'cc'),
(13, 25, 9, '20000.00', 'paid', '2025-05-28 17:19:25', 9, 'cc'),
(14, 27, 9, '8000.00', 'paid', '2025-05-28 17:20:15', 9, 'cc'),
(15, 26, 9, '5000.00', 'paid', '2025-05-29 09:50:32', 9, 'vv'),
(16, 4, 3, '8000.00', 'paid', '2025-05-29 11:05:24', 9, 'cc'),
(17, 10, 1, '8000.00', 'paid', '2025-05-29 11:05:55', 9, 'cc'),
(18, 20, 9, '15000.00', 'paid', '2025-05-29 17:02:46', 9, 'cc'),
(19, 11, 1, '8000.00', 'paid', '2025-06-20 05:05:55', 9, 'bb');


-- Table: lab_test_types
DROP TABLE IF EXISTS `lab_test_types`;
CREATE TABLE `lab_test_types` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `price` decimal(10,2) NOT NULL,
  `department` varchar(50) DEFAULT 'laboratory',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

INSERT INTO `lab_test_types` (`id`, `name`, `description`, `price`, `department`, `created_at`) VALUES
(1, 'NumÃ©ration Formule Sanguine', 'Analyse complÃ¨te du sang', '15000.00', 'laboratory', '2025-05-23 12:58:23'),
(2, 'GlycÃ©mie', 'Mesure du taux de sucre dans le sang', '5000.00', 'laboratory', '2025-05-23 12:58:23'),
(3, 'CrÃ©atinine', 'Ã‰valuation de la fonction rÃ©nale', '7000.00', 'laboratory', '2025-05-23 12:58:23'),
(4, 'Test de Paludisme', 'Recherche de parasites du paludisme', '5000.00', 'laboratory', '2025-05-23 12:58:23'),
(5, 'Groupe Sanguin RhÃ©sus', 'DÃ©termination du groupe sanguin', '8000.00', 'laboratory', '2025-05-23 12:58:23'),
(6, 'Temps de Saignement', 'Test de coagulation', '6000.00', 'laboratory', '2025-05-23 12:58:23'),
(7, 'VIH', 'Test de dÃ©pistage du VIH', '12000.00', 'laboratory', '2025-05-23 12:58:23'),
(8, 'HÃ©patite B', 'Recherche du virus de l\'hÃ©patite B', '15000.00', 'laboratory', '2025-05-23 12:58:23'),
(9, 'Ã‰lectrolytes', 'Mesure des Ã©lectrolytes sanguins', '20000.00', 'laboratory', '2025-05-23 12:58:23'),
(10, 'UrÃ©e Sanguine', 'Mesure de l\'urÃ©e dans le sang', '8000.00', 'laboratory', '2025-05-23 12:58:23'),
(11, 'NumÃ©ration Formule Sanguine', 'Analyse complÃ¨te du sang', '15000.00', 'laboratory', '2025-06-19 20:06:45'),
(12, 'GlycÃ©mie', 'Mesure du taux de sucre dans le sang', '5000.00', 'laboratory', '2025-06-19 20:06:45'),
(13, 'CrÃ©atinine', 'Ã‰valuation de la fonction rÃ©nale', '7000.00', 'laboratory', '2025-06-19 20:06:45'),
(14, 'Test de Paludisme', 'Recherche de parasites du paludisme', '5000.00', 'laboratory', '2025-06-19 20:06:45'),
(15, 'Groupe Sanguin RhÃ©sus', 'DÃ©termination du groupe sanguin', '8000.00', 'laboratory', '2025-06-19 20:06:45');


-- Table: lab_tests
DROP TABLE IF EXISTS `lab_tests`;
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

INSERT INTO `lab_tests` (`id`, `visit_id`, `hospitalisation_id`, `test_type_id`, `doctor_id`, `technician_id`, `findings`, `observations`, `conclusion`, `status`, `price`, `is_paid`, `created_at`, `completed_at`, `validated_at`, `payment_date`, `invoice_number`, `payer_name`, `cashier_id`) VALUES
(1, 2, NULL, 1, 11, 13, 'Les rÃ©sultats de la NumÃ©ration Formule Sanguine (NFS) montrent une lÃ©gÃ¨re anÃ©mie hypochrome microcytaire, suggÃ©rant une carence en fer. Il serait pertinent de complÃ©ter ce bilan par un dosage de la ferritine sÃ©rique pour confirmer l\'origine martiale.', 'Les rÃ©sultats de la NumÃ©ration Formule Sanguine (NFS) montrent une lÃ©gÃ¨re anÃ©mie hypochrome microcytaire, suggÃ©rant une carence en fer. Il serait pertinent de complÃ©ter ce bilan par un dosage de la ferritine sÃ©rique pour confirmer l\'origine martiale.', 'Les rÃ©sultats de la NumÃ©ration Formule Sanguine (NFS) montrent une lÃ©gÃ¨re anÃ©mie hypochrome microcytaire, suggÃ©rant une carence en fer. Il serait pertinent de complÃ©ter ce bilan par un dosage de la ferritine sÃ©rique pour confirmer l\'origine martiale.', 'completed', '15000.00', 1, '2025-05-23 13:56:31', NULL, '2025-05-23 14:47:49', '2025-06-19 22:17:27', 'LAB-2025-000001', 'Patient', NULL),
(2, 2, NULL, 2, 11, 13, 'Les rÃ©sultats de la NumÃ©ration Formule Sanguine (NFS) montrent une lÃ©gÃ¨re anÃ©mie hypochrome microcytaire, suggÃ©rant une carence en fer. Il serait pertinent de complÃ©ter ce bilan par un dosage de la ferritine sÃ©rique pour confirmer l\'origine martiale.', 'Les rÃ©sultats de la NumÃ©ration Formule Sanguine (NFS) montrent une lÃ©gÃ¨re anÃ©mie hypochrome microcytaire, suggÃ©rant une carence en fer. Il serait pertinent de complÃ©ter ce bilan par un dosage de la ferritine sÃ©rique pour confirmer l\'origine martiale.', 'Les rÃ©sultats de la NumÃ©ration Formule Sanguine (NFS) montrent une lÃ©gÃ¨re anÃ©mie hypochrome microcytaire, suggÃ©rant une carence en fer. Il serait pertinent de complÃ©ter ce bilan par un dosage de la ferritine sÃ©rique pour confirmer l\'origine martiale.', 'paid', '5000.00', 1, '2025-05-23 13:56:31', NULL, '2025-05-23 15:08:44', '2025-06-19 22:17:27', 'LAB-2025-000002', 'Patient', NULL),
(3, 2, NULL, 5, 11, 13, 'Les rÃ©sultats de la NumÃ©ration Formule Sanguine (NFS) montrent une lÃ©gÃ¨re anÃ©mie hypochrome microcytaire, suggÃ©rant une carence en fer. Il serait pertinent de complÃ©ter ce bilan par un dosage de la ferritine sÃ©rique pour confirmer l\'origine martiale.', 'Les rÃ©sultats de la NumÃ©ration Formule Sanguine (NFS) montrent une lÃ©gÃ¨re anÃ©mie hypochrome microcytaire, suggÃ©rant une carence en fer. Il serait pertinent de complÃ©ter ce bilan par un dosage de la ferritine sÃ©rique pour confirmer l\'origine martiale.', 'Les rÃ©sultats de la NumÃ©ration Formule Sanguine (NFS) montrent une lÃ©gÃ¨re anÃ©mie hypochrome microcytaire, suggÃ©rant une carence en fer. Il serait pertinent de complÃ©ter ce bilan par un dosage de la ferritine sÃ©rique pour confirmer l\'origine martiale.', 'completed', '8000.00', 0, '2025-05-23 14:00:05', NULL, '2025-05-23 14:03:14', NULL, 'LAB-2025-000003', NULL, NULL),
(4, 3, NULL, 5, 11, 13, NULL, NULL, NULL, 'in_progress', '8000.00', 1, '2025-05-23 15:34:15', NULL, NULL, '2025-06-19 22:17:27', 'LAB-2025-000004', 'Patient', NULL),
(5, 3, NULL, 3, 11, 13, 'Ces examens permettront de confirmer lâ€™origine pulpaire ou carieuse de la douleur et dâ€™orienter vers un traitement conservateur (type obturation) ou endodontique (dÃ©vitalisation). Une Ã©valuation rapide est essentielle pour Ã©viter une aggravation de la lÃ©sion ou une infection.', 'Ces examens permettront de confirmer lâ€™origine pulpaire ou carieuse de la douleur et dâ€™orienter vers un traitement conservateur (type obturation) ou endodontique (dÃ©vitalisation). Une Ã©valuation rapide est essentielle pour Ã©viter une aggravation de la lÃ©sion ou une infection.', 'Ces examens permettront de confirmer lâ€™origine pulpaire ou carieuse de la douleur et dâ€™orienter vers un traitement conservateur (type obturation) ou endodontique (dÃ©vitalisation). Une Ã©valuation rapide est essentielle pour Ã©viter une aggravation de la lÃ©sion ou une infection.', 'completed', '7000.00', 0, '2025-05-23 15:34:15', NULL, '2025-05-23 15:35:26', NULL, 'LAB-2025-000005', NULL, NULL),
(6, 1, NULL, 1, 11, 13, 'Ces examens permettront de confirmer lâ€™origine pulpaire ou carieuse de la douleur et dâ€™orienter vers un traitement conservateur (type obturation) ou endodontique (dÃ©vitalisation). Une Ã©valuation rapide est essentielle pour Ã©viter une aggravation de la lÃ©sion ou une infection.', 'Ces examens permettront de confirmer lâ€™origine pulpaire ou carieuse de la douleur et dâ€™orienter vers un traitement conservateur (type obturation) ou endodontique (dÃ©vitalisation). Une Ã©valuation rapide est essentielle pour Ã©viter une aggravation de la lÃ©sion ou une infection.', 'Ces examens permettront de confirmer lâ€™origine pulpaire ou carieuse de la douleur et dâ€™orienter vers un traitement conservateur (type obturation) ou endodontique (dÃ©vitalisation). Une Ã©valuation rapide est essentielle pour Ã©viter une aggravation de la lÃ©sion ou une infection.', 'completed', '15000.00', 1, '2025-05-23 16:56:49', NULL, '2025-05-23 16:57:12', '2025-06-19 22:17:27', 'LAB-2025-000006', 'Patient', NULL),
(7, 1, NULL, 5, 11, 13, 'Insuffisance cardiaque congestive : essoufflement dâ€™effort progressif, fatigue et Å“dÃ¨mes des membres infÃ©rieurs, signes classiques dâ€™insuffisance cardiaque chronique
hug.ch
.
Cardiomyopathie hypertrophique obstructive : dyspnÃ©e Ã  lâ€™effort, prÃ©cordialgies et syncope, Ã©voquant une hypertrophie ventriculaire gauche obstructive
msdmanuals.com
. Un souffle systolique intensifiÃ© par la manÅ“uvre de Valsalva peut Ãªtre prÃ©sent.', 'Insuffisance cardiaque congestive : essoufflement dâ€™effort progressif, fatigue et Å“dÃ¨mes des membres infÃ©rieurs, signes classiques dâ€™insuffisance cardiaque chronique
hug.ch
.
Cardiomyopathie hypertrophique obstructive : dyspnÃ©e Ã  lâ€™effort, prÃ©cordialgies et syncope, Ã©voquant une hypertrophie ventriculaire gauche obstructive
msdmanuals.com
. Un souffle systolique intensifiÃ© par la manÅ“uvre de Valsalva peut Ãªtre prÃ©sent.', 'Insuffisance cardiaque congestive : essoufflement dâ€™effort progressif, fatigue et Å“dÃ¨mes des membres infÃ©rieurs, signes classiques dâ€™insuffisance cardiaque chronique
hug.ch
.
Cardiomyopathie hypertrophique obstructive : dyspnÃ©e Ã  lâ€™effort, prÃ©cordialgies et syncope, Ã©voquant une hypertrophie ventriculaire gauche obstructive
msdmanuals.com
. Un souffle systolique intensifiÃ© par la manÅ“uvre de Valsalva peut Ãªtre prÃ©sent.', 'completed', '8000.00', 1, '2025-05-23 16:56:49', NULL, '2025-05-29 10:49:38', '2025-06-19 22:17:27', 'LAB-2025-000007', 'Patient', NULL),
(8, 1, NULL, 3, 11, 13, 'LÃ©gÃ¨re anÃ©mie hypochrome microcytaire. Le taux dâ€™hÃ©moglobine est Ã  11,2 g/dL, les globules rouges sont microcytaires (VGM Ã  75 fL) et hypochromes (TCMH Ã  26 pg). Le taux de leucocytes et de plaquettes est dans les normes.', 'Suspicion de carence martiale (carence en fer), probablement liÃ©e Ã  une alimentation inadÃ©quate ou Ã  une perte chronique lÃ©gÃ¨re. Ã€ confirmer par dosage du fer sÃ©rique et de la ferritine.', 'Suspicion de carence martiale (carence en fer), probablement liÃ©e Ã  une alimentation inadÃ©quate ou Ã  une perte chronique lÃ©gÃ¨re. Ã€ confirmer par dosage du fer sÃ©rique et de la ferritine.', 'completed', '7000.00', 1, '2025-05-23 16:56:49', NULL, '2025-05-25 17:37:34', '2025-06-19 22:17:27', 'LAB-2025-000008', 'Patient', NULL),
(9, 1, NULL, 1, 11, 13, 'Insuffisance cardiaque congestive : essoufflement dâ€™effort progressif, fatigue et Å“dÃ¨mes des membres infÃ©rieurs, signes classiques dâ€™insuffisance cardiaque chronique
hug.ch
.
Cardiomyopathie hypertrophique obstructive : dyspnÃ©e Ã  lâ€™effort, prÃ©cordialgies et syncope, Ã©voquant une hypertrophie ventriculaire gauche obstructive
msdmanuals.com
. Un souffle systolique intensifiÃ© par la manÅ“uvre de Valsalva peut Ãªtre prÃ©sent.', 'Insuffisance cardiaque congestive : essoufflement dâ€™effort progressif, fatigue et Å“dÃ¨mes des membres infÃ©rieurs, signes classiques dâ€™insuffisance cardiaque chronique
hug.ch
.
Cardiomyopathie hypertrophique obstructive : dyspnÃ©e Ã  lâ€™effort, prÃ©cordialgies et syncope, Ã©voquant une hypertrophie ventriculaire gauche obstructive
msdmanuals.com
. Un souffle systolique intensifiÃ© par la manÅ“uvre de Valsalva peut Ãªtre prÃ©sent.', 'Insuffisance cardiaque congestive : essoufflement dâ€™effort progressif, fatigue et Å“dÃ¨mes des membres infÃ©rieurs, signes classiques dâ€™insuffisance cardiaque chronique
hug.ch
.
Cardiomyopathie hypertrophique obstructive : dyspnÃ©e Ã  lâ€™effort, prÃ©cordialgies et syncope, Ã©voquant une hypertrophie ventriculaire gauche obstructive
msdmanuals.com
. Un souffle systolique intensifiÃ© par la manÅ“uvre de Valsalva peut Ãªtre prÃ©sent.', 'completed', '15000.00', 1, '2025-05-25 17:34:44', NULL, '2025-05-29 10:50:06', '2025-06-19 22:17:27', 'LAB-2025-000009', 'Patient', NULL),
(10, 1, NULL, 5, 11, 13, 'Insuffisance cardiaque congestive : essoufflement dâ€™effort progressif, fatigue et Å“dÃ¨mes des membres infÃ©rieurs, signes classiques dâ€™insuffisance cardiaque chronique
hug.ch
.
Cardiomyopathie hypertrophique obstructive : dyspnÃ©e Ã  lâ€™effort, prÃ©cordialgies et syncope, Ã©voquant une hypertrophie ventriculaire gauche obstructive
msdmanuals.com
. Un souffle systolique intensifiÃ© par la manÅ“uvre de Valsalva peut Ãªtre prÃ©sent.', 'Insuffisance cardiaque congestive : essoufflement dâ€™effort progressif, fatigue et Å“dÃ¨mes des membres infÃ©rieurs, signes classiques dâ€™insuffisance cardiaque chronique
hug.ch
.
Cardiomyopathie hypertrophique obstructive : dyspnÃ©e Ã  lâ€™effort, prÃ©cordialgies et syncope, Ã©voquant une hypertrophie ventriculaire gauche obstructive
msdmanuals.com
. Un souffle systolique intensifiÃ© par la manÅ“uvre de Valsalva peut Ãªtre prÃ©sent.', 'Insuffisance cardiaque congestive : essoufflement dâ€™effort progressif, fatigue et Å“dÃ¨mes des membres infÃ©rieurs, signes classiques dâ€™insuffisance cardiaque chronique
hug.ch
.
Cardiomyopathie hypertrophique obstructive : dyspnÃ©e Ã  lâ€™effort, prÃ©cordialgies et syncope, Ã©voquant une hypertrophie ventriculaire gauche obstructive
msdmanuals.com
. Un souffle systolique intensifiÃ© par la manÅ“uvre de Valsalva peut Ãªtre prÃ©sent.', 'completed', '8000.00', 1, '2025-05-25 17:34:44', NULL, '2025-05-29 16:33:05', '2025-06-19 22:17:27', 'LAB-2025-000010', 'Patient', NULL),
(11, 1, NULL, 5, 11, NULL, NULL, NULL, NULL, 'pending', '8000.00', 1, '2025-05-25 17:58:18', NULL, NULL, NULL, 'LAB-2025-000011', NULL, NULL),
(12, 1, NULL, 2, 11, 13, 'Valeur trouv e : 1,25 g/L (soit 6,9 mmol/L)

Interpr tation : Glyc mie  lev e   jeun   hyperglyc mie mod r e, compatible avec une intol rance au glucose (pr diab te).', 'Valeur trouv e : 1,25 g/L (soit 6,9 mmol/L)

Interpr tation : Glyc mie  lev e   jeun   hyperglyc mie mod r e, compatible avec une intol rance au glucose (pr diab te).', 'Valeur trouv e : 1,25 g/L (soit 6,9 mmol/L)

Interpr tation : Glyc mie  lev e   jeun   hyperglyc mie mod r e, compatible avec une intol rance au glucose (pr diab te).', 'completed', '5000.00', 0, '2025-05-25 17:58:18', NULL, '2025-05-25 19:00:35', NULL, 'LAB-2025-000012', NULL, NULL),
(13, 3, NULL, 4, 11, 13, 'Valeur trouv e : 1,25 g/L (soit 6,9 mmol/L)

Interpr tation : Glyc mie  lev e   jeun   hyperglyc mie mod r e, compatible avec une intol rance au glucose (pr diab te).', 'Valeur trouv e : 1,25 g/L (soit 6,9 mmol/L)

Interpr tation : Glyc mie  lev e   jeun   hyperglyc mie mod r e, compatible avec une intol rance au glucose (pr diab te).', 'Valeur trouv e : 1,25 g/L (soit 6,9 mmol/L)

Interpr tation : Glyc mie  lev e   jeun   hyperglyc mie mod r e, compatible avec une intol rance au glucose (pr diab te).', 'completed', '5000.00', 0, '2025-05-25 18:42:09', NULL, '2025-05-25 19:01:23', NULL, 'LAB-2025-000013', NULL, NULL),
(14, 3, NULL, 5, 11, NULL, NULL, NULL, NULL, 'pending', '8000.00', 0, '2025-05-25 18:42:09', NULL, NULL, NULL, 'LAB-2025-000014', NULL, NULL),
(15, 8, NULL, 9, 11, 13, 'CholestÃ©rol total : 6,4 mmol/L
LDL (mauvais cholestÃ©rol) : 4,1 mmol/L
HDL (bon cholestÃ©rol) : 1,0 mmol/L
TriglycÃ©rides : 1,8 mmol/L', 'HypercholestÃ©rolÃ©mie modÃ©rÃ©e avec Ã©lÃ©vation du LDL-cholestÃ©rol. Ce profil lipidique augmente le risque cardiovasculaire, surtout en prÃ©sence de facteurs associÃ©s (HTA, tabac, diabÃ¨te). Une modification du rÃ©gime alimentaire et une Ã©ventuelle statine peuvent Ãªtre envisagÃ©es selon le score de risque global.', 'HypercholestÃ©rolÃ©mie modÃ©rÃ©e avec Ã©lÃ©vation du LDL-cholestÃ©rol. Ce profil lipidique augmente le risque cardiovasculaire, surtout en prÃ©sence de facteurs associÃ©s (HTA, tabac, diabÃ¨te). Une modification du rÃ©gime alimentaire et une Ã©ventuelle statine peuvent Ãªtre envisagÃ©es selon le score de risque global.', 'completed', '20000.00', 0, '2025-05-28 12:39:46', NULL, '2025-05-28 12:40:52', NULL, 'LAB-2025-000015', NULL, NULL),
(16, 8, NULL, 5, 11, NULL, NULL, NULL, NULL, 'pending', '8000.00', 0, '2025-05-28 12:39:46', NULL, NULL, NULL, 'LAB-2025-000016', NULL, NULL),
(17, 8, NULL, 2, 11, NULL, NULL, NULL, NULL, 'pending', '5000.00', 0, '2025-05-28 12:39:46', NULL, NULL, NULL, 'LAB-2025-000017', NULL, NULL),
(18, 7, NULL, 9, 11, 13, 'Biopsie buccale ciblÃ©e (si nÃ©cessaire selon lâ€™examen clinique)

Indication : En prÃ©sence dâ€™une lÃ©sion buccale suspecte (plaie persistante, kÃ©ratose, zone indurÃ©e, pigmentation anormale), pour analyse histopathologique et Ã©limination dâ€™un processus tumoral ou prÃ©cancÃ©reux.', 'Biopsie buccale ciblÃ©e (si nÃ©cessaire selon lâ€™examen clinique)

Indication : En prÃ©sence dâ€™une lÃ©sion buccale suspecte (plaie persistante, kÃ©ratose, zone indurÃ©e, pigmentation anormale), pour analyse histopathologique et Ã©limination dâ€™un processus tumoral ou prÃ©cancÃ©reux.', 'Biopsie buccale ciblÃ©e (si nÃ©cessaire selon lâ€™examen clinique)

Indication : En prÃ©sence dâ€™une lÃ©sion buccale suspecte (plaie persistante, kÃ©ratose, zone indurÃ©e, pigmentation anormale), pour analyse histopathologique et Ã©limination dâ€™un processus tumoral ou prÃ©cancÃ©reux.', 'completed', '20000.00', 1, '2025-05-28 12:51:21', NULL, '2025-05-28 13:09:28', '2025-06-19 22:17:27', 'LAB-2025-000018', 'Patient', NULL),
(19, 6, NULL, 8, 11, 13, 'Biopsie buccale ciblÃ©e (si nÃ©cessaire selon lâ€™examen clinique)

Indication : En prÃ©sence dâ€™une lÃ©sion buccale suspecte (plaie persistante, kÃ©ratose, zone indurÃ©e, pigmentation anormale), pour analyse histopathologique et Ã©limination dâ€™un processus tumoral ou prÃ©cancÃ©reux.', 'Biopsie buccale ciblÃ©e (si nÃ©cessaire selon lâ€™examen clinique)

Indication : En prÃ©sence dâ€™une lÃ©sion buccale suspecte (plaie persistante, kÃ©ratose, zone indurÃ©e, pigmentation anormale), pour analyse histopathologique et Ã©limination dâ€™un processus tumoral ou prÃ©cancÃ©reux.', 'Biopsie buccale ciblÃ©e (si nÃ©cessaire selon lâ€™examen clinique)

Indication : En prÃ©sence dâ€™une lÃ©sion buccale suspecte (plaie persistante, kÃ©ratose, zone indurÃ©e, pigmentation anormale), pour analyse histopathologique et Ã©limination dâ€™un processus tumoral ou prÃ©cancÃ©reux.', 'completed', '15000.00', 0, '2025-05-28 13:08:29', NULL, '2025-05-28 13:08:57', NULL, 'LAB-2025-000019', NULL, NULL),
(20, 9, NULL, 1, 11, NULL, NULL, NULL, NULL, 'pending', '15000.00', 1, '2025-05-28 13:19:17', NULL, NULL, '2025-06-19 22:17:27', 'LAB-2025-000020', 'Patient', NULL),
(21, 9, NULL, 6, 11, 13, 'Biopsie buccale ciblÃ©e (si nÃ©cessaire selon lâ€™examen clinique)

Indication : En prÃ©sence dâ€™une lÃ©sion buccale suspecte (plaie persistante, kÃ©ratose, zone indurÃ©e, pigmentation anormale), pour analyse histopathologique et Ã©limination dâ€™un processus tumoral ou prÃ©cancÃ©reux.', 'Biopsie buccale ciblÃ©e (si nÃ©cessaire selon lâ€™examen clinique)

Indication : En prÃ©sence dâ€™une lÃ©sion buccale suspecte (plaie persistante, kÃ©ratose, zone indurÃ©e, pigmentation anormale), pour analyse histopathologique et Ã©limination dâ€™un processus tumoral ou prÃ©cancÃ©reux.', 'Biopsie buccale ciblÃ©e (si nÃ©cessaire selon lâ€™examen clinique)

Indication : En prÃ©sence dâ€™une lÃ©sion buccale suspecte (plaie persistante, kÃ©ratose, zone indurÃ©e, pigmentation anormale), pour analyse histopathologique et Ã©limination dâ€™un processus tumoral ou prÃ©cancÃ©reux.', 'paid', '6000.00', 1, '2025-05-28 13:19:17', NULL, '2025-05-28 13:22:29', '2025-06-19 22:17:27', 'LAB-2025-000021', 'Patient', NULL),
(22, 9, NULL, 1, 11, NULL, NULL, NULL, NULL, 'pending', '15000.00', 0, '2025-05-28 14:59:05', NULL, NULL, NULL, 'LAB-2025-000022', NULL, NULL),
(23, 9, NULL, 6, 11, NULL, NULL, NULL, NULL, 'pending', '6000.00', 0, '2025-05-28 14:59:05', NULL, NULL, NULL, 'LAB-2025-000023', NULL, NULL),
(24, 9, NULL, 3, 11, NULL, NULL, NULL, NULL, 'pending', '7000.00', 0, '2025-05-28 15:39:25', NULL, NULL, NULL, 'LAB-2025-000024', NULL, NULL),
(25, 9, NULL, 9, 11, NULL, NULL, NULL, NULL, 'paid', '20000.00', 1, '2025-05-28 15:39:25', NULL, NULL, '2025-06-19 22:17:27', 'LAB-2025-000025', 'Patient', NULL),
(26, 9, NULL, 4, 11, 13, 'Insuffisance cardiaque congestive : essoufflement dâ€™effort progressif, fatigue et Å“dÃ¨mes des membres infÃ©rieurs, signes classiques dâ€™insuffisance cardiaque chronique
hug.ch
.
Cardiomyopathie hypertrophique obstructive : dyspnÃ©e Ã  lâ€™effort, prÃ©cordialgies et syncope, Ã©voquant une hypertrophie ventriculaire gauche obstructive
msdmanuals.com
. Un souffle systolique intensifiÃ© par la manÅ“uvre de Valsalva peut Ãªtre prÃ©sent.', 'Insuffisance cardiaque congestive : essoufflement dâ€™effort progressif, fatigue et Å“dÃ¨mes des membres infÃ©rieurs, signes classiques dâ€™insuffisance cardiaque chronique
hug.ch
.
Cardiomyopathie hypertrophique obstructive : dyspnÃ©e Ã  lâ€™effort, prÃ©cordialgies et syncope, Ã©voquant une hypertrophie ventriculaire gauche obstructive
msdmanuals.com
. Un souffle systolique intensifiÃ© par la manÅ“uvre de Valsalva peut Ãªtre prÃ©sent.', 'Insuffisance cardiaque congestive : essoufflement dâ€™effort progressif, fatigue et Å“dÃ¨mes des membres infÃ©rieurs, signes classiques dâ€™insuffisance cardiaque chronique
hug.ch
.
Cardiomyopathie hypertrophique obstructive : dyspnÃ©e Ã  lâ€™effort, prÃ©cordialgies et syncope, Ã©voquant une hypertrophie ventriculaire gauche obstructive
msdmanuals.com
. Un souffle systolique intensifiÃ© par la manÅ“uvre de Valsalva peut Ãªtre prÃ©sent.', 'completed', '5000.00', 1, '2025-05-28 16:42:32', NULL, '2025-05-29 10:51:15', '2025-06-19 22:17:27', 'LAB-2025-000026', 'Patient', NULL),
(27, 9, NULL, 10, 11, NULL, NULL, NULL, NULL, 'paid', '8000.00', 1, '2025-05-28 16:42:32', NULL, NULL, '2025-06-19 22:17:27', 'LAB-2025-000027', 'Patient', NULL),
(28, 9, NULL, 3, 11, NULL, NULL, NULL, NULL, 'pending', '7000.00', 0, '2025-05-29 17:00:42', NULL, NULL, NULL, 'LAB-2025-000028', NULL, NULL),
(29, 9, NULL, 9, 11, NULL, NULL, NULL, NULL, 'pending', '20000.00', 0, '2025-05-29 17:00:42', NULL, NULL, NULL, 'LAB-2025-000029', NULL, NULL),
(30, 9, NULL, 7, 11, NULL, NULL, NULL, NULL, 'pending', '12000.00', 0, '2025-05-29 17:00:42', NULL, NULL, NULL, 'LAB-2025-000030', NULL, NULL),
(31, 27, NULL, 1, 11, NULL, NULL, NULL, NULL, 'pending', '15000.00', 0, '2025-06-23 12:56:40', NULL, NULL, NULL, NULL, NULL, NULL),
(32, 27, NULL, 6, 11, NULL, NULL, NULL, NULL, 'pending', '6000.00', 0, '2025-06-23 12:56:40', NULL, NULL, NULL, NULL, NULL, NULL),
(33, 39, NULL, 1, 11, NULL, NULL, NULL, NULL, 'pending', '15000.00', 0, '2025-06-26 06:42:12', NULL, NULL, NULL, NULL, NULL, NULL),
(34, 39, NULL, 6, 11, NULL, NULL, NULL, NULL, 'pending', '6000.00', 0, '2025-06-26 06:42:12', NULL, NULL, NULL, NULL, NULL, NULL);


-- Table: medical_appointments
DROP TABLE IF EXISTS `medical_appointments`;
CREATE TABLE `medical_appointments` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `patient_id` int(11) NOT NULL,
  `doctor_id` int(11) NOT NULL,
  `scheduled_by` int(11) NOT NULL,
  `appointment_date` date NOT NULL,
  `appointment_time` time NOT NULL,
  `duration` int(11) DEFAULT 30,
  `type` enum('consultation','follow_up','emergency','surgery','examination') DEFAULT 'consultation',
  `status` enum('scheduled','confirmed','in_progress','completed','cancelled','no_show') DEFAULT 'scheduled',
  `priority` enum('low','normal','high','urgent') DEFAULT 'normal',
  `reason` text DEFAULT NULL,
  `notes` text DEFAULT NULL,
  `preparation_notes` text DEFAULT NULL,
  `preparation_status` enum('pending','in_progress','completed') DEFAULT 'pending',
  `prepared_by` int(11) DEFAULT NULL,
  `prepared_at` timestamp NULL DEFAULT NULL,
  `cancelled_by` int(11) DEFAULT NULL,
  `cancelled_at` timestamp NULL DEFAULT NULL,
  `cancellation_reason` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_patient` (`patient_id`),
  KEY `idx_doctor` (`doctor_id`),
  KEY `idx_scheduled_by` (`scheduled_by`),
  KEY `idx_prepared_by` (`prepared_by`),
  KEY `idx_cancelled_by` (`cancelled_by`),
  KEY `idx_appointment_date` (`appointment_date`),
  KEY `idx_doctor_date` (`doctor_id`,`appointment_date`),
  KEY `idx_patient_date` (`patient_id`,`appointment_date`)
) ENGINE=InnoDB AUTO_INCREMENT=32 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

INSERT INTO `medical_appointments` (`id`, `patient_id`, `doctor_id`, `scheduled_by`, `appointment_date`, `appointment_time`, `duration`, `type`, `status`, `priority`, `reason`, `notes`, `preparation_notes`, `preparation_status`, `prepared_by`, `prepared_at`, `cancelled_by`, `cancelled_at`, `cancellation_reason`, `created_at`, `updated_at`) VALUES
(14, 23, 2, 8, '2025-06-21', '8:30:00', 30, 'consultation', 'in_progress', 'normal', 'Consultation de routine', 'Test de mise Ã  jour des notes', NULL, 'completed', NULL, NULL, NULL, NULL, NULL, '2025-06-21 00:01:33', '2025-06-25 23:05:26'),
(15, 19, 2, 8, '2025-06-21', '9:00:00', 30, 'follow_up', 'scheduled', 'normal', 'Suivi traitement', NULL, NULL, 'pending', NULL, NULL, NULL, NULL, NULL, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(16, 20, 17, 8, '2025-06-21', '9:30:00', 45, 'consultation', 'confirmed', 'high', 'Consultation cardiologique', NULL, NULL, 'pending', NULL, NULL, NULL, NULL, NULL, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(17, 17, 2, 8, '2025-06-21', '14:00:00', 30, 'examination', 'scheduled', 'urgent', 'ContrÃ´le urgent', NULL, NULL, 'pending', NULL, NULL, NULL, NULL, NULL, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(18, 15, 2, 8, '2025-06-22', '8:30:00', 30, 'consultation', 'scheduled', 'normal', 'PremiÃ¨re consultation', NULL, NULL, 'pending', NULL, NULL, NULL, NULL, NULL, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(19, 16, 17, 8, '2025-06-22', '10:00:00', 45, 'follow_up', 'scheduled', 'normal', 'Suivi cardiologique', NULL, NULL, 'pending', NULL, NULL, NULL, NULL, NULL, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(20, 18, 2, 8, '2025-06-22', '15:00:00', 30, 'consultation', 'scheduled', 'normal', 'Consultation gÃ©nÃ©rale', NULL, NULL, 'pending', NULL, NULL, NULL, NULL, NULL, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(21, 14, 17, 8, '2025-06-22', '11:00:00', 45, 'examination', 'confirmed', 'high', 'Examen spÃ©cialisÃ©', NULL, NULL, 'pending', NULL, NULL, NULL, NULL, NULL, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(22, 13, 2, 8, '2025-06-23', '9:00:00', 30, 'consultation', 'scheduled', 'normal', 'Bilan de santÃ©', NULL, NULL, 'pending', NULL, NULL, NULL, NULL, NULL, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(23, 12, 17, 8, '2025-06-23', '14:30:00', 45, 'consultation', 'scheduled', 'normal', 'Consultation spÃ©cialisÃ©e', NULL, NULL, 'pending', NULL, NULL, NULL, NULL, NULL, '2025-06-21 00:01:33', '2025-06-21 00:01:33'),
(24, 12, 11, 8, '2025-06-25', '12:00:00', 30, 'consultation', 'completed', 'normal', 'Suivi de Nono', '', NULL, 'pending', NULL, NULL, NULL, NULL, NULL, '2025-06-25 11:57:01', '2025-06-26 07:23:26'),
(25, 9, 11, 8, '2025-06-26', '13:00:00', 60, 'examination', 'confirmed', 'normal', 'Prise des informations pour un examen
', '', NULL, 'pending', NULL, NULL, NULL, NULL, NULL, '2025-06-25 12:04:17', '2025-06-26 07:23:52'),
(26, 9, 11, 8, '2025-06-25', '9:00:00', 30, 'examination', 'completed', 'high', 'prise de paramÃ¨tre pour examen', '', NULL, 'pending', NULL, NULL, NULL, NULL, NULL, '2025-06-25 12:06:27', '2025-06-25 23:11:09'),
(27, 20, 2, 8, '2025-06-27', '12:00:00', 30, 'consultation', 'scheduled', 'normal', '', '', NULL, 'pending', NULL, NULL, NULL, NULL, NULL, '2025-06-25 12:20:56', '2025-06-25 12:20:56'),
(28, 15, 2, 8, '2025-06-25', '11:30:00', 30, 'consultation', 'scheduled', 'normal', '', '', NULL, 'pending', NULL, NULL, NULL, NULL, NULL, '2025-06-25 12:21:26', '2025-06-25 12:21:26'),
(29, 29, 11, 8, '2025-06-28', '10:30:00', 60, 'follow_up', 'confirmed', 'normal', 'RÃ©sultat des examens', '', NULL, 'pending', NULL, NULL, NULL, NULL, NULL, '2025-06-26 00:03:56', '2025-06-26 07:26:11'),
(30, 29, 11, 8, '2025-09-28', '10:30:00', 60, 'follow_up', 'scheduled', 'normal', 'RÃ©sultats d\'examens', '', NULL, 'pending', NULL, NULL, NULL, NULL, NULL, '2025-06-26 00:05:07', '2025-06-26 00:05:07'),
(31, 1, 11, 8, '2025-06-26', '16:00:00', 30, 'follow_up', 'confirmed', 'normal', 'Suivi du patient Larry', '', NULL, 'pending', NULL, NULL, NULL, NULL, NULL, '2025-06-26 16:48:28', '2025-06-26 16:49:10');


-- Table: medications
DROP TABLE IF EXISTS `medications`;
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

INSERT INTO `medications` (`id`, `name`, `generic_name`, `brand_name`, `dosage`, `form`, `category`, `description`, `contraindications`, `side_effects`, `price`, `requires_prescription`, `active`, `created_at`, `updated_at`) VALUES
(1, 'ParacÃ©tamol', 'ParacÃ©tamol', 'Doliprane', '500mg', 'ComprimÃ©', 'Antalgique', 'Antalgique et antipyrÃ©tique', 'Allergie au paracÃ©tamol', 'Rares: Ã©ruptions cutanÃ©es', '2.50', 1, 1, '2025-06-20 16:30:25', '2025-06-20 16:30:25'),
(2, 'Amoxicilline', 'Amoxicilline', 'Clamoxyl', '1g', 'ComprimÃ©', 'Antibiotique', 'Antibiotique Ã  large spectre', 'Allergie aux pÃ©nicillines', 'Troubles digestifs, allergies', '8.90', 1, 1, '2025-06-20 16:30:25', '2025-06-20 16:30:25'),
(3, 'Aspirine', 'Acide acÃ©tylsalicylique', 'AspÃ©gic', '75mg', 'ComprimÃ©', 'AntiagrÃ©gant', 'AntiagrÃ©gant plaquettaire', 'UlcÃ¨re gastrique, allergie', 'Troubles digestifs, saignements', '3.20', 1, 1, '2025-06-20 16:30:25', '2025-06-20 16:30:25'),
(4, 'IbuprofÃ¨ne', 'IbuprofÃ¨ne', 'Advil', '400mg', 'ComprimÃ©', 'Anti-inflammatoire', 'Anti-inflammatoire non stÃ©roÃ¯dien', 'UlcÃ¨re, insuffisance rÃ©nale', 'Troubles digestifs, vertiges', '4.10', 1, 1, '2025-06-20 16:30:25', '2025-06-20 16:30:25'),
(5, 'OmÃ©prazole', 'OmÃ©prazole', 'Mopral', '20mg', 'GÃ©lule', 'Inhibiteur pompe Ã  protons', 'Traitement de l\'aciditÃ© gastrique', 'HypersensibilitÃ©', 'Maux de tÃªte, diarrhÃ©e', '6.80', 1, 1, '2025-06-20 16:30:25', '2025-06-20 16:30:25'),
(6, 'Vitamine C', 'Acide ascorbique', 'Laroscorbine', '500mg', 'ComprimÃ© effervescent', 'Vitamine', 'SupplÃ©ment vitaminique', 'Calculs rÃ©naux', 'Troubles digestifs Ã  forte dose', '3.50', 0, 1, '2025-06-20 16:30:25', '2025-06-20 16:30:25'),
(7, 'Doliprane Sirop', 'ParacÃ©tamol', 'Doliprane', '2.4%', 'Sirop', 'Antalgique pÃ©diatrique', 'Antalgique pour enfants', 'Allergie au paracÃ©tamol', 'Rares: Ã©ruptions cutanÃ©es', '4.20', 0, 1, '2025-06-20 16:30:25', '2025-06-20 16:30:25'),
(8, 'SÃ©rum physiologique', 'Chlorure de sodium', 'Gilbert', '0.9%', 'Solution', 'Soin', 'Nettoyage et hydratation', 'Aucune', 'Aucun', '1.80', 0, 1, '2025-06-20 16:30:25', '2025-06-20 16:30:25');


-- Table: notification_preferences
DROP TABLE IF EXISTS `notification_preferences`;
CREATE TABLE `notification_preferences` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) unsigned NOT NULL,
  `category` varchar(50) NOT NULL,
  `email_enabled` tinyint(1) DEFAULT 1,
  `push_enabled` tinyint(1) DEFAULT 1,
  `sound_enabled` tinyint(1) DEFAULT 0,
  `priority_threshold` int(11) DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_user_category` (`user_id`,`category`),
  KEY `idx_notification_preferences_user_id` (`user_id`),
  KEY `idx_notification_preferences_category` (`category`),
  CONSTRAINT `notification_preferences_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=20 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

INSERT INTO `notification_preferences` (`id`, `user_id`, `category`, `email_enabled`, `push_enabled`, `sound_enabled`, `priority_threshold`, `created_at`, `updated_at`) VALUES
(1, 4, 'new_patient', 1, 1, 0, 1, '2025-06-19 16:42:34', '2025-06-19 16:42:34'),
(2, 8, 'new_patient', 1, 1, 0, 1, '2025-06-19 16:42:34', '2025-06-19 16:42:34'),
(4, 4, 'payment_alert', 1, 1, 0, 2, '2025-06-19 16:42:34', '2025-06-19 16:42:34'),
(5, 8, 'payment_alert', 1, 1, 0, 2, '2025-06-19 16:42:34', '2025-06-19 16:42:34'),
(7, 1, 'urgency_alert', 1, 1, 1, 3, '2025-06-19 16:42:34', '2025-06-19 16:42:34'),
(8, 9, 'urgency_alert', 1, 1, 1, 3, '2025-06-19 16:42:34', '2025-06-19 16:42:34'),
(9, 11, 'urgency_alert', 1, 1, 1, 3, '2025-06-19 16:42:34', '2025-06-19 16:42:34'),
(10, 5, 'urgency_alert', 1, 1, 1, 3, '2025-06-19 16:42:34', '2025-06-19 16:42:34'),
(11, 10, 'urgency_alert', 1, 1, 1, 3, '2025-06-19 16:42:34', '2025-06-19 16:42:34'),
(12, 12, 'urgency_alert', 1, 1, 1, 3, '2025-06-19 16:42:34', '2025-06-19 16:42:34'),
(13, 2, 'urgency_alert', 1, 1, 1, 3, '2025-06-19 16:42:34', '2025-06-19 16:42:34'),
(14, 3, 'urgency_alert', 1, 1, 1, 3, '2025-06-19 16:42:34', '2025-06-19 16:42:34'),
(15, 6, 'urgency_alert', 1, 1, 1, 3, '2025-06-19 16:42:34', '2025-06-19 16:42:34'),
(16, 13, 'urgency_alert', 1, 1, 1, 3, '2025-06-19 16:42:34', '2025-06-19 16:42:34'),
(17, 8, 'urgency_alert', 1, 1, 1, 3, '2025-06-19 16:42:34', '2025-06-19 16:42:34'),
(18, 7, 'urgency_alert', 1, 1, 1, 3, '2025-06-19 16:42:34', '2025-06-19 16:42:34'),
(19, 4, 'urgency_alert', 1, 1, 1, 3, '2025-06-19 16:42:34', '2025-06-19 16:42:34');


-- Table: notifications
DROP TABLE IF EXISTS `notifications`;
CREATE TABLE `notifications` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) unsigned NOT NULL,
  `type` enum('info','warning','error','success','urgent') NOT NULL DEFAULT 'info',
  `category` enum('patient','appointment','lab_result','prescription','system','alert','reminder') NOT NULL,
  `title` varchar(255) NOT NULL,
  `message` text NOT NULL,
  `data` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`data`)),
  `is_read` tinyint(1) DEFAULT 0,
  `is_archived` tinyint(1) DEFAULT 0,
  `priority` enum('low','normal','high','critical') DEFAULT 'normal',
  `expires_at` timestamp NULL DEFAULT NULL,
  `action_url` varchar(500) DEFAULT NULL,
  `action_label` varchar(100) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `read_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_notifications_user` (`user_id`),
  KEY `idx_notifications_read` (`is_read`),
  KEY `idx_notifications_type` (`type`),
  KEY `idx_notifications_category` (`category`),
  KEY `idx_notifications_priority` (`priority`),
  KEY `idx_notifications_created` (`created_at`),
  CONSTRAINT `notifications_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

INSERT INTO `notifications` (`id`, `user_id`, `type`, `category`, `title`, `message`, `data`, `is_read`, `is_archived`, `priority`, `expires_at`, `action_url`, `action_label`, `created_at`, `read_at`) VALUES
(1, 2, 'info', 'patient', 'Nouveau patient assignÃ©', 'Le patient Marie Dupont vous a Ã©tÃ© assignÃ© pour consultation.', 'b'{"patient_id": 1, "appointment_time": "2024-01-20 10:00:00"}'', 0, 0, 'normal', NULL, NULL, NULL, '2025-06-19 20:11:57', NULL),
(2, 2, 'warning', 'lab_result', 'RÃ©sultat critique', 'RÃ©sultat de glycÃ©mie critique pour le patient Jean Martin (2.5 g/L).', 'b'{"patient_id": 2, "test_id": 1, "value": "2.5", "normal_range": "0.7-1.1"}'', 0, 0, 'high', NULL, NULL, NULL, '2025-06-19 20:11:57', NULL),
(3, 2, 'success', 'prescription', 'Prescription dispensÃ©e', 'La prescription pour Paul Durand a Ã©tÃ© dispensÃ©e par la pharmacie.', 'b'{"patient_id": 3, "prescription_id": 1}'', 0, 0, 'normal', NULL, NULL, NULL, '2025-06-19 20:11:57', NULL),
(4, 2, 'urgent', 'alert', 'Patient en urgence', 'Patient en salle d\'attente prÃ©sente des signes de dÃ©tresse.', 'b'{"patient_id": 5, "symptoms": "d\xc3\xa9tresse respiratoire"}'', 0, 0, 'critical', NULL, NULL, NULL, '2025-06-19 20:11:57', NULL),
(5, 4, 'info', 'reminder', 'Prise de constantes', 'Rappel: Prise de constantes pour les patients de 14h.', 'b'{"task": "vital_signs", "time": "14:00"}'', 0, 0, 'normal', NULL, NULL, NULL, '2025-06-19 20:11:57', NULL),
(6, 7, 'info', 'lab_result', 'Analyses terminÃ©es', '5 analyses de sang ont Ã©tÃ© terminÃ©es et sont prÃªtes pour validation.', 'b'{"completed_tests": 5}'', 0, 0, 'normal', NULL, NULL, NULL, '2025-06-19 20:11:57', NULL),
(7, 8, 'warning', 'prescription', 'Stock faible', 'Stock de ParacÃ©tamol 500mg faible (moins de 10 unitÃ©s).', 'b'{"medication": "Parac\xc3\xa9tamol 500mg", "stock": 8}'', 0, 0, 'high', NULL, NULL, NULL, '2025-06-19 20:11:57', NULL);


-- Table: nurse_assignments
DROP TABLE IF EXISTS `nurse_assignments`;
CREATE TABLE `nurse_assignments` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `nurse_id` bigint(20) unsigned NOT NULL,
  `hospitalisation_id` int(11) NOT NULL,
  `shift` enum('morning','evening','night') NOT NULL,
  `start_date` date NOT NULL,
  `end_date` date DEFAULT NULL,
  `status` enum('active','completed','transferred') DEFAULT 'active',
  `notes` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_nurse_assignments_nurse` (`nurse_id`),
  KEY `idx_nurse_assignments_hosp` (`hospitalisation_id`),
  KEY `idx_nurse_assignments_status` (`status`),
  CONSTRAINT `nurse_assignments_ibfk_1` FOREIGN KEY (`nurse_id`) REFERENCES `users` (`id`),
  CONSTRAINT `nurse_assignments_ibfk_2` FOREIGN KEY (`hospitalisation_id`) REFERENCES `hospitalisations` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;


-- Table: nursing_followups
DROP TABLE IF EXISTS `nursing_followups`;
CREATE TABLE `nursing_followups` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `hospitalisation_id` int(11) NOT NULL,
  `nurse_id` bigint(20) unsigned NOT NULL,
  `vital_signs_id` bigint(20) unsigned DEFAULT NULL,
  `consciousness_level` enum('alert','verbal','pain','unresponsive') NOT NULL,
  `pain_level` int(11) DEFAULT NULL CHECK (`pain_level` between 0 and 10),
  `mobility_status` enum('autonomous','needs_assistance','bedridden') NOT NULL,
  `nutrition_status` enum('normal','reduced','null') NOT NULL,
  `fluid_intake` int(11) DEFAULT NULL,
  `fluid_output` int(11) DEFAULT NULL,
  `notes` text DEFAULT NULL,
  `next_checkup_time` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `vital_signs_id` (`vital_signs_id`),
  KEY `idx_nursing_followups_hosp` (`hospitalisation_id`),
  KEY `idx_nursing_followups_nurse` (`nurse_id`),
  CONSTRAINT `nursing_followups_ibfk_1` FOREIGN KEY (`hospitalisation_id`) REFERENCES `hospitalisations` (`id`),
  CONSTRAINT `nursing_followups_ibfk_2` FOREIGN KEY (`nurse_id`) REFERENCES `users` (`id`),
  CONSTRAINT `nursing_followups_ibfk_3` FOREIGN KEY (`vital_signs_id`) REFERENCES `vital_signs` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;


-- Table: nursing_tasks
DROP TABLE IF EXISTS `nursing_tasks`;
CREATE TABLE `nursing_tasks` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `hospitalisation_id` int(11) NOT NULL,
  `assigned_nurse_id` bigint(20) unsigned NOT NULL,
  `created_by_id` bigint(20) unsigned NOT NULL,
  `task_type` enum('medication','vital_signs','care','observation','other') NOT NULL,
  `description` text NOT NULL,
  `scheduled_time` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `completed_time` timestamp NOT NULL DEFAULT '0000-00-00 00:00:00',
  `status` enum('pending','completed','cancelled') DEFAULT 'pending',
  `priority` enum('low','normal','high','urgent') DEFAULT 'normal',
  `notes` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `created_by_id` (`created_by_id`),
  KEY `idx_nursing_tasks_hosp` (`hospitalisation_id`),
  KEY `idx_nursing_tasks_nurse` (`assigned_nurse_id`),
  KEY `idx_nursing_tasks_status` (`status`),
  CONSTRAINT `nursing_tasks_ibfk_1` FOREIGN KEY (`hospitalisation_id`) REFERENCES `hospitalisations` (`id`),
  CONSTRAINT `nursing_tasks_ibfk_2` FOREIGN KEY (`assigned_nurse_id`) REFERENCES `users` (`id`),
  CONSTRAINT `nursing_tasks_ibfk_3` FOREIGN KEY (`created_by_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;


-- Table: patients
DROP TABLE IF EXISTS `patients`;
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

INSERT INTO `patients` (`id`, `patient_number`, `name`, `date_of_birth`, `gender`, `blood_group`, `address`, `phone`, `email`, `emergency_contact_name`, `emergency_contact_phone`, `created_at`) VALUES
(1, 'P000001', 'Kandem Larry (Test CorrigÃ©)', '1999-05-02', 'male', 'AB+', 'YaoundÃ©, Cameroun (Test)', '035678965', 'larry.test@email.com', 'Nono Brice', '+237695875232', '2025-05-23 13:04:22'),
(2, 'P000002', 'nono Brice1', '2000-03-02', 'male', 'AB+', 'Douala/Cameroun', '0695870534', 'makou@gmail.com', 'Brice', '674274500', '2025-05-23 13:05:08'),
(3, 'P000003', 'Makou  Tapita', '1995-03-02', 'female', 'AB+', 'Douala/Cameroun', '674274500', 'makou@gmail.com', 'Brice', '6958725324', '2025-05-23 13:05:37'),
(4, 'P000004', 'Nguendap Cedric', '1999-03-02', 'male', 'B-', 'Douala/Cameroun', '6958725324', 'cedric@gmail.com', 'brice', '6958725324', '2025-05-25 17:31:45'),
(5, 'P000005', 'cv', '1999-03-02', 'male', '', 'bangangte/cameroun', '695870534', 'cv@gmail.com', 'cn', '6958725324', '2025-05-25 17:32:32'),
(6, 'P000006', 'Nguendap Cedric', '2000-03-02', 'male', 'AB+', 'Bangangte/Cameroun', '658545652', 'cedric@gmail.com', 'Nono', '6958725324', '2025-05-26 17:14:02'),
(7, 'P000007', 'KAMGA EWANE', '2000-02-05', 'male', 'AB+', 'Bangangte/Cameroun', '695870534', 'brielle@gmail.com', 'Nono', '695870534', '2025-05-28 11:17:53'),
(8, 'P000008', 'Mekoudjou Stella', '2000-03-02', 'female', 'AB+', 'Bangangte/Cameroun', '695870235', 'stella@gmail.com', 'Armand', '695870534', '2025-05-28 12:18:30'),
(9, 'P000009', 'Kenne Cedric', '2000-03-02', 'male', '', 'Douala/Cameroun', '6958725324', 'briel@gmail.com', 'Armand', '0695870534', '2025-05-28 13:11:07'),
(10, 'P000010', 'nana', '2000-02-01', 'female', 'AB+', 'Douala/Cameroun', '95870534', 'bricenonocarles@gmail.com', 'Nono', '674274500', '2025-05-29 23:38:05'),
(11, 'P000011', 'KENNE Yannick', '2000-02-05', 'male', 'AB-', 'Douala/Cameroun', '674274500', 'yannick@gmail.com', 'Nono', '6958725324', '2025-06-04 15:10:47'),
(12, 'P-2025-0012', 'Nono Brice', '1999-04-05', 'male', 'B+', 'Bangangte/Cameroun', '0695870534', 'nonobrice441@gmail.com', 'Nono Moise', '674274500', '2025-06-19 14:25:17'),
(13, 'P-2025-0013', 'Nono cares', '1999-04-05', 'male', 'AB+', 'Douala/Cameroun', '0695870534', 'nonobrice441@gmail.com', 'Nono Moise', '674274500', '2025-06-19 14:26:50'),
(14, 'P-2025-0003', 'Marie Ngozi', '1985-03-15', 'female', NULL, NULL, '+237 123 456 789', NULL, 'Contact Marie Ngozi', '+237 123 456 789', '2025-06-19 19:16:19'),
(15, 'P-2025-0005', 'Jean Mukendi', '1978-07-22', 'male', NULL, NULL, '+237 987 654 321', NULL, 'Contact Jean Mukendi', '+237 987 654 321', '2025-06-19 19:16:20'),
(16, 'P-2025-0007', 'Sophie Kalala', '1990-11-08', 'female', NULL, NULL, '+237 555 123 456', NULL, 'Contact Sophie Kalala', '+237 555 123 456', '2025-06-19 19:16:20'),
(17, 'P-2025-0009', 'Pierre Mbuyi', '1965-12-12', 'male', NULL, NULL, '+237 777 888 999', NULL, 'Contact Pierre Mbuyi', '+237 777 888 999', '2025-06-19 19:16:20'),
(18, 'P-2025-0011', 'Grace Tshala', '2020-05-30', 'female', NULL, NULL, '+237 111 222 333', NULL, 'Contact Grace Tshala', '+237 111 222 333', '2025-06-19 19:16:20'),
(19, 'P-2025-0008', 'Marie Ngozi', '1985-03-15', 'female', NULL, NULL, '+237 123 456 789', NULL, 'Contact Marie Ngozi', '+237 123 456 789', '2025-06-19 19:17:32'),
(20, 'P-2025-0010', 'Jean Mukendi', '1978-07-22', 'male', NULL, NULL, '+237 987 654 321', NULL, 'Contact Jean Mukendi', '+237 987 654 321', '2025-06-19 19:17:32'),
(23, 'P-2025-0014', 'Grace Tshala', '2020-05-30', 'female', NULL, NULL, '+237 111 222 333', NULL, 'Contact Grace Tshala', '+237 111 222 333', '2025-06-19 19:17:32'),
(24, 'P000024', 'TABA ALEX', '1995-01-05', 'male', 'AB+', 'Bangangte/Cameroun', '+237674274500', 'taba@gmail.com', 'Nono', '6958725324', '2025-06-21 08:35:19'),
(25, 'P000025', 'kamdem Alex', '1999-01-02', 'male', 'AB-', 'Bangangte/Cameroun', '+23769875412', 'alex@gmail.com', 'Kamdem', '6958725324', '2025-06-21 08:37:43'),
(26, 'P000026', 'Nana Brice', '1999-02-05', 'male', 'AB+', 'Bangangte/Cameroun', '+237674274500', 'nana@gmail.com', 'Nono Nono Brice Carles', '035678965', '2025-06-23 12:26:27'),
(27, 'P000027', 'brice nono', '2005-02-01', 'male', 'B+', 'Douala/Cameroun', '+237695870534', 'ange@gmail.com', 'brice', '695875232', '2025-06-25 12:38:46'),
(28, 'P000028', 'Nono Brice', '2003-02-05', 'male', 'AB+', 'Douala/Cameroun', '+237695875232', 'nonobrice441@gmail.com', 'brice nono1', '695870534', '2025-06-25 15:44:03'),
(29, 'P000029', 'Tsuwo grÃ¢ce', '2000-05-02', 'female', 'AB+', 'yaounde/Cameroun', '+237695870534', 'grace@gmail.com', 'Tsuwo', '695875232', '2025-06-25 15:50:49'),
(30, 'P028', 'Jean Dupont Test Hospitalisation', '1985-03-15', 'male', 'A+', '123 Rue de Test Hospitalisation', '0123456789', 'jean.test.hospitalisation@email.com', 'Marie Dupont', '0987654321', '2025-06-25 22:17:50'),
(31, 'P029', 'Jean Dupont Test Hospitalisation', '1985-03-15', 'male', 'A+', '123 Rue de Test Hospitalisation', '0123456789', 'jean.test.hospitalisation@email.com', 'Marie Dupont', '0987654321', '2025-06-25 22:18:20'),
(32, 'P030', 'Jean Dupont Test Hospitalisation', '1985-03-15', 'male', 'A+', '123 Rue de Test Hospitalisation', '0123456789', 'jean.test.hospitalisation@email.com', 'Marie Dupont', '0987654321', '2025-06-25 22:18:47'),
(33, 'P000033', 'Nana Desmond', '1989-08-05', 'male', 'AB+', 'Douala/Cameroun', '+237 698547523', 'nana@gmail.com', 'Nana', '695875232', '2025-06-26 20:04:53');


-- Table: payments
DROP TABLE IF EXISTS `payments`;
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

INSERT INTO `payments` (`id`, `visit_id`, `amount`, `cashier_id`, `payer_name`, `status`, `created_at`, `completed_at`, `invoice_number`) VALUES
(1, 2, '20000.00', 9, 'brice', 'completed', '2025-05-23 13:06:23', '2025-05-23 13:06:23', 'FAC-2025-000001'),
(2, 3, '30000.00', 9, 'brice', 'completed', '2025-05-23 15:31:40', '2025-05-23 15:31:40', 'FAC-2025-000002'),
(3, 1, '5000.00', 9, 'aa', 'completed', '2025-05-23 16:55:35', '2025-05-23 16:55:35', 'FAC-2025-000003'),
(4, 4, '20000.00', 9, 'xx', 'completed', '2025-05-25 17:32:46', '2025-05-25 17:32:46', 'FAC-2025-000004'),
(5, 1, '8000.00', 9, 'laura baba', 'completed', '2025-05-25 17:58:18', '2025-05-25 17:59:01', 'FAC-2025-000005'),
(6, 1, '5000.00', 9, 'cc', 'completed', '2025-05-25 17:58:18', '2025-05-25 17:59:22', 'FAC-2025-000006'),
(7, 3, '5000.00', 9, 'hh', 'completed', '2025-05-25 18:42:09', '2025-05-25 18:43:27', 'FAC-2025-000007'),
(8, 3, '8000.00', 9, 'hh', 'completed', '2025-05-25 18:42:09', '2025-05-25 18:43:32', 'FAC-2025-000008'),
(9, 5, '25000.00', 9, 'vv', 'completed', '2025-05-26 17:10:20', '2025-05-26 17:10:20', 'FAC-2025-000009'),
(10, 6, '5000.00', 9, 'nono', 'completed', '2025-05-26 17:15:02', '2025-05-26 17:15:02', 'FAC-2025-000010'),
(11, 7, '15000.00', 9, 'cc', 'completed', '2025-05-28 11:18:17', '2025-05-28 11:18:17', 'FAC-2025-000011'),
(12, 8, '5000.00', 9, 'cc', 'completed', '2025-05-28 12:20:05', '2025-05-28 12:20:05', 'FAC-2025-000012'),
(13, 9, '5000.00', 9, 'cc', 'completed', '2025-05-28 13:11:51', '2025-05-28 13:11:51', 'FAC-2025-000013'),
(14, 10, '50000.00', 9, 'cc', 'completed', '2025-05-29 23:38:33', '2025-05-29 23:38:33', 'FAC-2025-000014'),
(15, 18, '15000.00', 5, 'Sophie Kalala', 'completed', '2025-06-19 19:16:20', '2025-06-19 19:16:20', 'FAC-2025-000015'),
(16, 19, '10000.00', 5, 'Pierre Mbuyi', 'completed', '2025-06-19 19:16:20', '2025-06-19 19:16:20', 'FAC-2025-000016'),
(17, 11, '5000.00', 9, 'nn', 'completed', '2025-06-20 05:08:05', '2025-06-20 05:08:05', 'CONS-2025-000017'),
(18, 21, '5000.00', 9, 'Marie Ngozi', 'completed', '2025-06-20 15:05:39', '2025-06-20 15:05:39', 'CONS-20250620-000021'),
(19, 15, '15000.00', 9, 'Nono cares', 'completed', '2025-06-21 08:41:29', '2025-06-21 08:41:29', 'CONS-20250621-000015'),
(20, 25, '15000.00', 9, 'kamdem Alex', 'completed', '2025-06-21 08:41:47', '2025-06-21 08:41:47', 'CONS-20250621-000025'),
(21, 16, '5000.00', 9, 'Marie Ngozi', 'completed', '2025-06-23 12:29:35', '2025-06-23 12:29:35', 'CONS-20250623-000016'),
(22, 20, '10000.00', 9, 'Grace Tshala', 'completed', '2025-06-23 12:29:43', '2025-06-23 12:29:43', 'CONS-20250623-000020'),
(23, 24, '20000.00', 9, 'TABA ALEX', 'completed', '2025-06-25 16:14:39', '2025-06-25 16:14:39', 'CONS-20250625-000024');


-- Table: preliminary_diagnoses
DROP TABLE IF EXISTS `preliminary_diagnoses`;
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

INSERT INTO `preliminary_diagnoses` (`id`, `visit_id`, `nurse_id`, `doctor_id`, `symptoms`, `preliminary_diagnosis`, `notes`, `created_at`) VALUES
(1, 2, 10, 11, 'Indication : RecommandÃ© en cas de planification dâ€™une chirurgie implantaire, ou en cas de suspicion de lÃ©sions osseuses profondes (kyste, tumeur, rÃ©sorption osseuse). Permet une visualisation 3D prÃ©cise des structures maxillo-faciales.', 'Indication : RecommandÃ© en cas de planification dâ€™une chirurgie implantaire, ou en cas de suspicion de lÃ©sions osseuses profondes (kyste, tumeur, rÃ©sorption osseuse). Permet une visualisation 3D prÃ©cise des structures maxillo-faciales.', 'Indication : RecommandÃ© en cas de planification dâ€™une chirurgie implantaire, ou en cas de suspicion de lÃ©sions osseuses profondes (kyste, tumeur, rÃ©sorption osseuse). Permet une visualisation 3D prÃ©cise des structures maxillo-faciales.', '2025-05-23 13:07:10'),
(2, 3, 10, 11, 'Les rÃ©sultats de la NumÃ©ration Formule Sanguine (NFS) montrent une lÃ©gÃ¨re anÃ©mie hypochrome microcytaire, suggÃ©rant une carence en fer. Il serait pertinent de complÃ©ter ce bilan par un dosage de la ferritine sÃ©rique pour confirmer l\'origine martiale.', 'Les rÃ©sultats de la NumÃ©ration Formule Sanguine (NFS) montrent une lÃ©gÃ¨re anÃ©mie hypochrome microcytaire, suggÃ©rant une carence en fer. Il serait pertinent de complÃ©ter ce bilan par un dosage de la ferritine sÃ©rique pour confirmer l\'origine martiale.', 'Les rÃ©sultats de la NumÃ©ration Formule Sanguine (NFS) montrent une lÃ©gÃ¨re anÃ©mie hypochrome microcytaire, suggÃ©rant une carence en fer. Il serait pertinent de complÃ©ter ce bilan par un dosage de la ferritine sÃ©rique pour confirmer l\'origine martiale.', '2025-05-23 15:32:19'),
(3, 1, 10, 11, 'Ces examens permettront de confirmer lâ€™origine pulpaire ou carieuse de la douleur et dâ€™orienter vers un traitement conservateur (type obturation) ou endodontique (dÃ©vitalisation). Une Ã©valuation rapide est essentielle pour Ã©viter une aggravation de la lÃ©sion ou une infection.', 'Ces examens permettront de confirmer lâ€™origine pulpaire ou carieuse de la douleur et dâ€™orienter vers un traitement conservateur (type obturation) ou endodontique (dÃ©vitalisation). Une Ã©valuation rapide est essentielle pour Ã©viter une aggravation de la lÃ©sion ou une infection.', 'Ces examens permettront de confirmer lâ€™origine pulpaire ou carieuse de la douleur et dâ€™orienter vers un traitement conservateur (type obturation) ou endodontique (dÃ©vitalisation). Une Ã©valuation rapide est essentielle pour Ã©viter une aggravation de la lÃ©sion ou une infection.', '2025-05-23 16:56:03'),
(4, 4, 10, 11, 'Le patient prÃ©sente des douleurs thoraciques dâ€™effort compatibles avec une angine de poitrine stable. Les palpitations et la fatigue associÃ©es orientent Ã©galement vers une possible arythmie cardiaque, suspectÃ©e de fibrillation auriculaire paroxystique. La tension artÃ©rielle Ã©levÃ©e suggÃ¨re une hypertension non encore traitÃ©e. Une insuffisance coronarienne sous-jacente est Ã  exclure par des examens complÃ©mentaires. La prise en charge initiale comprend un traitement mÃ©dical adaptÃ© et une orientation rapide vers un cardiologue pour approfondissement diagnostique.', 'Le patient prÃ©sente des douleurs thoraciques dâ€™effort compatibles avec une angine de poitrine stable. Les palpitations et la fatigue associÃ©es orientent Ã©galement vers une possible arythmie cardiaque, suspectÃ©e de fibrillation auriculaire paroxystique. La tension artÃ©rielle Ã©levÃ©e suggÃ¨re une hypertension non encore traitÃ©e. Une insuffisance coronarienne sous-jacente est Ã  exclure par des examens complÃ©mentaires. La prise en charge initiale comprend un traitement mÃ©dical adaptÃ© et une orientation rapide vers un cardiologue pour approfondissement diagnostique.', 'Le patient prÃ©sente des douleurs thoraciques dâ€™effort compatibles avec une angine de poitrine stable. Les palpitations et la fatigue associÃ©es orientent Ã©galement vers une possible arythmie cardiaque, suspectÃ©e de fibrillation auriculaire paroxystique. La tension artÃ©rielle Ã©levÃ©e suggÃ¨re une hypertension non encore traitÃ©e. Une insuffisance coronarienne sous-jacente est Ã  exclure par des examens complÃ©mentaires. La prise en charge initiale comprend un traitement mÃ©dical adaptÃ© et une orientation rapide vers un cardiologue pour approfondissement diagnostique.', '2025-05-25 17:33:42'),
(5, 6, 10, 11, 'Indication : En prÃ©sence dâ€™une lÃ©sion buccale suspecte (plaie persistante, kÃ©ratose, zone indurÃ©e, pigmentation anormale), pour analyse histopathologique et Ã©limination dâ€™un processus tumoral ou prÃ©cancÃ©reux.', 'Indication : En prÃ©sence dâ€™une lÃ©sion buccale suspecte (plaie persistante, kÃ©ratose, zone indurÃ©e, pigmentation anormale), pour analyse histopathologique et Ã©limination dâ€™un processus tumoral ou prÃ©cancÃ©reux.', 'Indication : En prÃ©sence dâ€™une lÃ©sion buccale suspecte (plaie persistante, kÃ©ratose, zone indurÃ©e, pigmentation anormale), pour analyse histopathologique et Ã©limination dâ€™un processus tumoral ou prÃ©cancÃ©reux.', '2025-05-26 17:17:57'),
(6, 7, 10, 11, 'Indication : RecommandÃ© en cas de planification dâ€™une chirurgie implantaire, ou en cas de suspicion de lÃ©sions osseuses profondes (kyste, tumeur, rÃ©sorption osseuse). Permet une visualisation 3D prÃ©cise des structures maxillo-faciales.', 'Indication : RecommandÃ© en cas de planification dâ€™une chirurgie implantaire, ou en cas de suspicion de lÃ©sions osseuses profondes (kyste, tumeur, rÃ©sorption osseuse). Permet une visualisation 3D prÃ©cise des structures maxillo-faciales.', 'Indication : RecommandÃ© en cas de planification dâ€™une chirurgie implantaire, ou en cas de suspicion de lÃ©sions osseuses profondes (kyste, tumeur, rÃ©sorption osseuse). Permet une visualisation 3D prÃ©cise des structures maxillo-faciales.', '2025-05-28 11:19:17'),
(7, 8, 10, 11, 'Objectif : Ã‰valuer lâ€™Ã©tat gÃ©nÃ©ral de la dentition, des racines, des structures osseuses maxillaires et mandibulaires, et dÃ©tecter dâ€™Ã©ventuelles infections ou anomalies non visibles cliniquement.', 'Objectif : Ã‰valuer lâ€™Ã©tat gÃ©nÃ©ral de la dentition, des racines, des structures osseuses maxillaires et mandibulaires, et dÃ©tecter dâ€™Ã©ventuelles infections ou anomalies non visibles cliniquement.', 'Objectif : Ã‰valuer lâ€™Ã©tat gÃ©nÃ©ral de la dentition, des racines, des structures osseuses maxillaires et mandibulaires, et dÃ©tecter dâ€™Ã©ventuelles infections ou anomalies non visibles cliniquement.', '2025-05-28 12:23:15'),
(8, 9, 10, 11, 'Biopsie buccale ciblÃ©e (si nÃ©cessaire selon lâ€™examen clinique)

Indication : En prÃ©sence dâ€™une lÃ©sion buccale suspecte (plaie persistante, kÃ©ratose, zone indurÃ©e, pigmentation anormale), pour analyse histopathologique et Ã©limination dâ€™un processus tumoral ou prÃ©cancÃ©reux.', 'Biopsie buccale ciblÃ©e (si nÃ©cessaire selon lâ€™examen clinique)

Indication : En prÃ©sence dâ€™une lÃ©sion buccale suspecte (plaie persistante, kÃ©ratose, zone indurÃ©e, pigmentation anormale), pour analyse histopathologique et Ã©limination dâ€™un processus tumoral ou prÃ©cancÃ©reux.', 'Biopsie buccale ciblÃ©e (si nÃ©cessaire selon lâ€™examen clinique)

Indication : En prÃ©sence dâ€™une lÃ©sion buccale suspecte (plaie persistante, kÃ©ratose, zone indurÃ©e, pigmentation anormale), pour analyse histopathologique et Ã©limination dâ€™un processus tumoral ou prÃ©cancÃ©reux.', '2025-05-28 13:13:02'),
(9, 10, 10, 11, 'Insuffisance cardiaque congestive : essoufflement dâ€™effort progressif, fatigue et Å“dÃ¨mes des membres infÃ©rieurs, signes classiques dâ€™insuffisance cardiaque chronique
hug.ch
.
Cardiomyopathie hypertrophique obstructive : dyspnÃ©e Ã  lâ€™effort, prÃ©cordialgies et syncope, Ã©voquant une hypertrophie ventriculaire gauche obstructive
msdmanuals.com
. Un souffle systolique intensifiÃ© par la manÅ“uvre de Valsalva peut Ãªtre prÃ©sent.', 'Insuffisance cardiaque congestive : essoufflement dâ€™effort progressif, fatigue et Å“dÃ¨mes des membres infÃ©rieurs, signes classiques dâ€™insuffisance cardiaque chronique
hug.ch
.
Cardiomyopathie hypertrophique obstructive : dyspnÃ©e Ã  lâ€™effort, prÃ©cordialgies et syncope, Ã©voquant une hypertrophie ventriculaire gauche obstructive
msdmanuals.com
. Un souffle systolique intensifiÃ© par la manÅ“uvre de Valsalva peut Ãªtre prÃ©sent.', 'Insuffisance cardiaque congestive : essoufflement dâ€™effort progressif, fatigue et Å“dÃ¨mes des membres infÃ©rieurs, signes classiques dâ€™insuffisance cardiaque chronique
hug.ch
.
Cardiomyopathie hypertrophique obstructive : dyspnÃ©e Ã  lâ€™effort, prÃ©cordialgies et syncope, Ã©voquant une hypertrophie ventriculaire gauche obstructive
msdmanuals.com
. Un souffle systolique intensifiÃ© par la manÅ“uvre de Valsalva peut Ãªtre prÃ©sent.', '2025-05-29 23:39:56'),
(10, 5, 10, 11, 'Insuffisance cardiaque congestive : essoufflement dâ€™effort progressif, fatigue et Å“dÃ¨mes des membres infÃ©rieurs, signes classiques dâ€™insuffisance cardiaque chronique
hug.ch
.
Cardiomyopathie hypertrophique obstructive : dyspnÃ©e Ã  lâ€™effort, prÃ©cordialgies et syncope, Ã©voquant une hypertrophie ventriculaire gauche obstructive
msdmanuals.com
. Un souffle systolique intensifiÃ© par la manÅ“uvre de Valsalva peut Ãªtre prÃ©sent.', 'Insuffisance cardiaque congestive : essoufflement dâ€™effort progressif, fatigue et Å“dÃ¨mes des membres infÃ©rieurs, signes classiques dâ€™insuffisance cardiaque chronique
hug.ch
.
Cardiomyopathie hypertrophique obstructive : dyspnÃ©e Ã  lâ€™effort, prÃ©cordialgies et syncope, Ã©voquant une hypertrophie ventriculaire gauche obstructive
msdmanuals.com
. Un souffle systolique intensifiÃ© par la manÅ“uvre de Valsalva peut Ãªtre prÃ©sent.', 'Insuffisance cardiaque congestive : essoufflement dâ€™effort progressif, fatigue et Å“dÃ¨mes des membres infÃ©rieurs, signes classiques dâ€™insuffisance cardiaque chronique
hug.ch
.
Cardiomyopathie hypertrophique obstructive : dyspnÃ©e Ã  lâ€™effort, prÃ©cordialgies et syncope, Ã©voquant une hypertrophie ventriculaire gauche obstructive
msdmanuals.com
. Un souffle systolique intensifiÃ© par la manÅ“uvre de Valsalva peut Ãªtre prÃ©sent.', '2025-05-29 23:40:17'),
(11, 11, 10, 11, 'FiÃ¨vre Ã©levÃ©e (souvent cyclique)

Frissons

Transpiration abondante

Douleurs musculaires

Maux de tÃªte

NausÃ©es, vomissements', 'Un diagnostic est le rÃ©sultat dâ€™un raisonnement mÃ©dical ou technique, basÃ© sur des symptÃ´mes et dâ€™autres observations (examens, tests, etc.).

Ce sont les maladies, pas les diagnostics, qui ont des symptÃ´mes.', '', '2025-06-21 08:54:55'),
(12, 21, 10, 11, 'FiÃ¨vre persistante (39Â°C)

Toux sÃ¨che depuis 5 jours

Fatigue intense

Douleurs musculaires

Perte de goÃ»t et dâ€™odorat', 'Suspicion de COVID-19

PossibilitÃ© de grippe saisonniÃ¨re Ã  exclure

DÃ©shydratation modÃ©rÃ©e', 'Patient non vaccinÃ© contre le COVID-19

Aucun antÃ©cÃ©dent de maladie chronique

Prise dâ€™antalgiques sans amÃ©lioration

En attente de rÃ©sultats du test PCR', '2025-06-23 12:51:22'),
(13, 25, 10, 11, 'FiÃ¨vre persistante (39Â°C)

Toux sÃ¨che depuis 5 jours

Fatigue intense

Douleurs musculaires

Perte de goÃ»t et dâ€™odorat', 'Suspicion de COVID-19

PossibilitÃ© de grippe saisonniÃ¨re Ã  exclure

DÃ©shydratation modÃ©rÃ©e', 'Patient non vaccinÃ© contre le COVID-19

Aucun antÃ©cÃ©dent de maladie chronique

Prise dâ€™antalgiques sans amÃ©lioration

En attente de rÃ©sultats du test PCR', '2025-06-23 12:54:04'),
(14, 18, 10, 11, 'Pour lancer MySQL facilement avec XAMPP, voici une commande simple si tu es sur Windows ou Linux/macOS en ligne de commande, mais aussi une mÃ©thode via l\'interface graphique de XAMPP.', 'Pour lancer MySQL facilement avec XAMPP, voici une commande simple si tu es sur Windows ou Linux/macOS en ligne de commande, mais aussi une mÃ©thode via l\'interface graphique de XAMPP.', '', '2025-06-24 16:49:10'),
(15, 16, 10, 11, '   1. Connectez-vous en tant que mÃ©decin
   2. Allez dans les dÃ©tails d\'hospitalisation
   3. VÃ©rifiez qu\'aucun service ne s\'ajoute automatiquement
   4. Testez l\'ajout manuel de services', '   1. Connectez-vous en tant que mÃ©decin
   2. Allez dans les dÃ©tails d\'hospitalisation
   3. VÃ©rifiez qu\'aucun service ne s\'ajoute automatiquement
   4. Testez l\'ajout manuel de services', '', '2025-06-26 17:05:40');


-- Table: prescription_items
DROP TABLE IF EXISTS `prescription_items`;
CREATE TABLE `prescription_items` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `prescription_id` bigint(20) unsigned NOT NULL,
  `medication_id` int(11) DEFAULT NULL,
  `medication_name` varchar(255) NOT NULL,
  `dosage` varchar(100) DEFAULT NULL,
  `frequency` varchar(100) DEFAULT NULL,
  `duration` varchar(100) DEFAULT NULL,
  `quantity_prescribed` int(11) DEFAULT NULL,
  `quantity_dispensed` int(11) DEFAULT 0,
  `instructions` text DEFAULT NULL,
  `substitution_allowed` tinyint(1) DEFAULT 1,
  `dispensed` tinyint(1) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `prescription_id` (`prescription_id`),
  KEY `medication_id` (`medication_id`),
  CONSTRAINT `prescription_items_ibfk_1` FOREIGN KEY (`prescription_id`) REFERENCES `prescriptions` (`id`),
  CONSTRAINT `prescription_items_ibfk_2` FOREIGN KEY (`medication_id`) REFERENCES `medications` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;


-- Table: prescriptions
DROP TABLE IF EXISTS `prescriptions`;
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

INSERT INTO `prescriptions` (`id`, `visit_id`, `doctor_id`, `pharmacist_id`, `prescription_text`, `notes`, `status`, `created_at`, `dispensed_at`, `updated_at`) VALUES
(1, 2, 11, 12, 'Amoxicilline 1 g â€“ 1 comprimÃ© matin et soir pendant 7 jours
(ou Clindamycine 300 mg si allergie Ã  la pÃ©nicilline â€“ 1 comprimÃ© 3 fois/jour pendant 7 jours)

IbuprofÃ¨ne 400 mg â€“ 1 comprimÃ© 3 fois/jour pendant 5 jours

ParacÃ©tamol 500 mg â€“ en cas de douleurs persistantes

Chlorhexidine bain de bouche 0,12 % â€“ 2 fois/jour pendant 7 jours', 'Amoxicilline 1 g â€“ 2 comprimÃ© matin et soir pendant 7 jours (ou Clindamycine 300 mg si allergie Ã  la pÃ©nicilline â€“ 2 comprimÃ© 3 fois/jour pendant 7 jours) IbuprofÃ¨ne 400 mg â€“ 2 comprimÃ© 3 fois/jour pendant 5 jours ParacÃ©tamol 500 mg â€“ en cas de douleurs persistantes Chlorhexidine bain de bouche 0,12 % â€“ 2 fois/jour pendant 7 jours', 'dispensed', '2025-05-23 13:08:21', '2025-05-23 13:09:47', '2025-05-23 13:09:47'),
(2, 3, 11, NULL, 'ParacÃ©tamol 500 mg : 1 Ã  2 comprimÃ©s toutes les 6 heures en cas de douleur, sans dÃ©passer 4 g par jour.

IbuprofÃ¨ne 400 mg : 1 comprimÃ© toutes les 8 heures en cas de douleur persistante (Ã  prendre aprÃ¨s un repas et uniquement si pas de contre-indications gastriques ou rÃ©nales).

Bain de bouche antiseptique (Chlorhexidine 0,12%) : 1 bain de bouche matin et soir pendant 7 jours, aprÃ¨s le brossage. Ne pas rincer aprÃ¨s usage.', '', 'pending', '2025-05-23 15:33:36', NULL, '2025-05-23 15:33:36'),
(3, 1, 11, 12, 'ParacÃ©tamol 500 mg : 1 Ã  2 comprimÃ©s toutes les 6 heures en cas de douleur, sans dÃ©passer 4 g par jour.

IbuprofÃ¨ne 400 mg : 1 comprimÃ© toutes les 8 heures en cas de douleur persistante (Ã  prendre aprÃ¨s un repas et uniquement si pas de contre-indications gastriques ou rÃ©nales).

Bain de bouche antiseptique (Chlorhexidine 0,12%) : 1 bain de bouche matin et soir pendant 7 jours, aprÃ¨s le brossage. Ne pas rincer aprÃ¨s usage.', 'ParacÃ©tamol 500 mg : 1 Ã  2 comprimÃ©s toutes les 6 heures en cas de douleur, sans dÃ©passer 4 g par jour. IbuprofÃ¨ne 400 mg : 2 comprimÃ© toutes les 8 heures en cas de douleur persistante (Ã  prendre aprÃ¨s un repas et uniquement si pas de contre-indications gastriques ou rÃ©nales). Bain de bouche antiseptique (Chlorhexidine 0,12%) : 2 bain de bouche matin et soir pendant 7 jours, aprÃ¨s le brossage. Ne pas rincer aprÃ¨s usage.', 'dispensed', '2025-05-23 16:57:54', '2025-05-28 11:28:07', '2025-05-28 11:28:07'),
(4, 1, 11, 12, 'Aspirine 75 mg : 1 comprimÃ© par jour au matin, Ã  prendre avec un verre dâ€™eau.

Bisoprolol 2,5 mg : 1 comprimÃ© par jour, Ã  ajuster selon la tolÃ©rance et la frÃ©quence cardiaque.

Ramipril 5 mg : 1 comprimÃ© par jour, en cas dâ€™hypertension persistante.

Statines (Atorvastatine 10 mg) : 1 comprimÃ© par jour, pour la gestion du cholestÃ©rol.', 'Aspirine 75 mg : 1 comprimÃ© par jour au matin, Ã  prendre avec un verre dâ€™eau. Bisoprolol 2,5 mg : 2 comprimÃ© par jour, Ã  ajuster selon la tolÃ©rance et la frÃ©quence cardiaque. Ramipril 5 mg : 2 comprimÃ© par jour, en cas dâ€™hypertension persistante. Statines (Atorvastatine 10 mg) : 1 comprimÃ© par jour, pour la gestion du cholestÃ©rol.', 'dispensed', '2025-05-25 17:34:27', '2025-05-25 19:02:37', '2025-05-25 19:02:37'),
(5, 7, 11, NULL, 'Amoxicilline 1 g â€“ 1 comprimÃ© matin et soir pendant 7 jours
(ou Clindamycine 300 mg si allergie Ã  la pÃ©nicilline â€“ 1 comprimÃ© 3 fois/jour pendant 7 jours)

IbuprofÃ¨ne 400 mg â€“ 1 comprimÃ© 3 fois/jour pendant 5 jours

ParacÃ©tamol 500 mg â€“ en cas de douleurs persistantes

Chlorhexidine bain de bouche 0,12 % â€“ 2 fois/jour pendant 7 jours', '', 'pending', '2025-05-28 11:45:57', NULL, '2025-05-28 11:45:57'),
(6, 8, 11, 12, 'ParacÃ©tamol 500 mg â€“ 1 comprimÃ© toutes les 6 heures en cas de douleur, maximum 4 g/jour.

IbuprofÃ¨ne 400 mg â€“ 1 comprimÃ© 3 fois par jour aprÃ¨s les repas, pendant 3 Ã  5 jours (si pas de contre-indication digestive ou rÃ©nale).', '
ParacÃ©tamol 500 mg â€“ 2 comprimÃ© toutes les 6 heures en cas de douleur, maximum 4 g/jour. IbuprofÃ¨ne 400 mg â€“ 2 comprimÃ© 3 fois par jour aprÃ¨s les repas, pendant 3 Ã  5 jours (si pas de contre-indication digestive ou rÃ©nale).', 'dispensed', '2025-05-28 12:25:04', '2025-05-28 12:26:25', '2025-05-28 12:26:25'),
(7, 9, 11, 12, 'ParacÃ©tamol 500 mg : 1 Ã  2 comprimÃ©s toutes les 6 heures en cas de douleur, sans dÃ©passer 4 g par jour.

IbuprofÃ¨ne 400 mg : 1 comprimÃ© toutes les 8 heures en cas de douleur persistante (Ã  prendre aprÃ¨s un repas et uniquement si pas de contre-indications gastriques ou rÃ©nales).

Bain de bouche antiseptique (Chlorhexidine 0,12%) : 1 bain de bouche matin et soir pendant 7 jours, aprÃ¨s le brossage. Ne pas rincer aprÃ¨s usage.', 'ParacÃ©tamol 500 mg : 1 Ã  2 comprimÃ©s toutes les 6 heures en cas de douleur, sans dÃ©passer 4 g par jour. IbuprofÃ¨ne 400 mg : 3 comprimÃ© toutes les 8 heures en cas de douleur persistante (Ã  prendre aprÃ¨s un repas et uniquement si pas de contre-indications gastriques ou rÃ©nales). Bain de bouche antiseptique (Chlorhexidine 0,12%) : 1 bain de bouche matin et soir pendant 7 jours, aprÃ¨s le brossage. Ne pas rincer aprÃ¨s usage.', 'dispensed', '2025-05-28 13:15:48', '2025-05-28 13:18:23', '2025-05-28 13:18:23'),
(8, 10, 11, NULL, 'BasÃ© sur une anamnÃ¨se complÃ¨te (historique du patient),

CorrÃ©lÃ© Ã  des symptÃ´mes typiques et signes cliniques objectifs,

ConfirmÃ© par des examens complÃ©mentaires (imagerie, biologie),

Reproductible par un autre professionnel avec les mÃªmes donnÃ©es,

Tenant compte des facteurs diffÃ©rentiels (distinguer d\'autres maladies proches).', '', 'pending', '2025-06-21 13:23:15', NULL, '2025-06-21 13:23:15'),
(9, 27, 11, NULL, 'Patient non vaccinÃ© contre le COVID-19

Aucun antÃ©cÃ©dent de maladie chronique

Prise dâ€™antalgiques sans amÃ©lioration

En attente de rÃ©sultats du test PCR', 'Patient non vaccinÃ© contre le COVID-19  Aucun antÃ©cÃ©dent de maladie chronique  Prise dâ€™antalgiques sans amÃ©lioration  En attente de rÃ©sultats du test PCR', 'pending', '2025-06-23 12:56:40', NULL, '2025-06-23 12:56:40'),
(10, 39, 11, NULL, 'Biopsie buccale ciblÃ©e (si nÃ©cessaire selon lâ€™examen clinique) Indication : En prÃ©sence dâ€™une lÃ©sion buccale suspecte (plaie persistante, kÃ©ratose, zone indurÃ©e, pigmentation anormale), pour analyse histopathologique et Ã©limination dâ€™un processus tumoral ou prÃ©cancÃ©reux.', '', 'pending', '2025-06-26 06:42:12', NULL, '2025-06-26 06:42:12');


-- Table: rooms
DROP TABLE IF EXISTS `rooms`;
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

INSERT INTO `rooms` (`id`, `name`, `service`, `capacity`, `status`, `price_per_day`, `category`, `created_at`) VALUES
(1, 'Cardio-101', 'Cardiologie', 2, 'active', '25000.00', 'standard', '2025-05-23 12:58:23'),
(2, 'Cardio-102', 'Cardiologie', 1, 'active', '40000.00', 'vip', '2025-05-23 12:58:23'),
(3, 'Cardio-Suite', 'Cardiologie', 1, 'active', '75000.00', 'suite', '2025-05-23 12:58:23'),
(4, 'Ped-201', 'PÃ©diatrie', 4, 'active', '15000.00', 'standard', '2025-05-23 12:58:23'),
(5, 'Ped-202', 'PÃ©diatrie', 2, 'active', '30000.00', 'vip', '2025-05-23 12:58:23'),
(6, 'Chir-301', 'Chirurgie', 4, 'active', '30000.00', 'standard', '2025-05-23 12:58:23'),
(7, 'Chir-302', 'Chirurgie', 2, 'active', '50000.00', 'vip', '2025-05-23 12:58:23'),
(8, 'Chir-Suite', 'Chirurgie', 1, 'active', '100000.00', 'suite', '2025-05-23 12:58:23'),
(9, 'Mat-401', 'MaternitÃ©', 4, 'active', '20000.00', 'standard', '2025-05-23 12:58:23'),
(10, 'Mat-402', 'MaternitÃ©', 1, 'active', '45000.00', 'vip', '2025-05-23 12:58:23'),
(11, 'Rea-501', 'RÃ©animation', 4, 'active', '50000.00', 'standard', '2025-05-23 12:58:23'),
(12, 'Rea-502', 'RÃ©animation', 2, 'active', '75000.00', 'vip', '2025-05-23 12:58:23'),
(13, 'Cardio-101', 'Cardiologie', 2, 'active', '25000.00', 'standard', '2025-06-19 20:06:45'),
(14, 'Cardio-102', 'Cardiologie', 1, 'active', '40000.00', 'vip', '2025-06-19 20:06:45'),
(15, 'Ped-201', 'PÃ©diatrie', 4, 'active', '15000.00', 'standard', '2025-06-19 20:06:45'),
(16, 'Chir-301', 'Chirurgie', 4, 'active', '30000.00', 'standard', '2025-06-19 20:06:45'),
(17, 'Mat-401', 'MaternitÃ©', 4, 'active', '20000.00', 'standard', '2025-06-19 20:06:45');


-- Table: services
DROP TABLE IF EXISTS `services`;
CREATE TABLE `services` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `price` decimal(10,2) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

INSERT INTO `services` (`id`, `name`, `description`, `price`, `created_at`) VALUES
(1, 'Consultation GÃ©nÃ©rale', 'Consultation mÃ©dicale gÃ©nÃ©rale avec un mÃ©decin', '5000.00', '2025-05-23 12:58:23'),
(2, 'Consultation SpÃ©cialiste', 'Consultation avec un mÃ©decin spÃ©cialiste', '15000.00', '2025-05-23 12:58:23'),
(3, 'Urgences', 'Prise en charge aux urgences', '10000.00', '2025-05-23 12:58:23'),
(4, 'Radiographie', 'Examen radiologique standard', '20000.00', '2025-05-23 12:58:23'),
(5, 'Ã‰chographie', 'Examen Ã©chographique', '25000.00', '2025-05-23 12:58:23'),
(6, 'Analyse de sang complÃ¨te', 'Bilan sanguin complet avec NFS, glycÃ©mie, etc.', '15000.00', '2025-05-23 12:58:23'),
(7, 'ECG', 'Ã‰lectrocardiogramme', '12000.00', '2025-05-23 12:58:23'),
(8, 'Vaccination', 'Service de vaccination standard', '5000.00', '2025-05-23 12:58:23'),
(9, 'Consultation PÃ©diatrique', 'Consultation spÃ©cialisÃ©e pour enfants', '10000.00', '2025-05-23 12:58:23'),
(10, 'Consultation GynÃ©cologique', 'Consultation spÃ©cialisÃ©e en gynÃ©cologie', '15000.00', '2025-05-23 12:58:23'),
(11, 'Soins dentaires', 'Consultation et soins dentaires de base', '20000.00', '2025-05-23 12:58:23'),
(12, 'KinÃ©sithÃ©rapie', 'SÃ©ance de rÃ©Ã©ducation physique', '12000.00', '2025-05-23 12:58:23'),
(13, 'Consultation Cardiologique', 'Consultation spÃ©cialisÃ©e en cardiologie', '20000.00', '2025-05-23 12:58:23'),
(14, 'Test COVID-19', 'Test de dÃ©pistage COVID-19', '25000.00', '2025-05-23 12:58:23'),
(15, 'Consultation Dermatologique', 'Consultation spÃ©cialisÃ©e en dermatologie', '15000.00', '2025-05-23 12:58:23'),
(16, 'Consultation Ophtalmologique', 'Examen de la vue et consultation', '15000.00', '2025-05-23 12:58:23'),
(17, 'Hospitalisation JournaliÃ¨re', 'Hospitalisation de jour', '30000.00', '2025-05-23 12:58:23'),
(18, 'Petite Chirurgie', 'Interventions chirurgicales mineures', '50000.00', '2025-05-23 12:58:23'),
(19, 'Consultation Psychiatrique', 'Consultation en santÃ© mentale', '20000.00', '2025-05-23 12:58:23'),
(20, 'Soins Infirmiers', 'Prestations de soins infirmiers', '5000.00', '2025-05-23 12:58:23');


-- Table: system_alerts
DROP TABLE IF EXISTS `system_alerts`;
CREATE TABLE `system_alerts` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `type` enum('maintenance','security','update','emergency','info') NOT NULL,
  `severity` enum('low','medium','high','critical') NOT NULL,
  `title` varchar(255) NOT NULL,
  `message` text NOT NULL,
  `affected_roles` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`affected_roles`)),
  `is_active` tinyint(1) DEFAULT 1,
  `start_time` timestamp NOT NULL DEFAULT current_timestamp(),
  `end_time` timestamp NULL DEFAULT NULL,
  `created_by` bigint(20) unsigned NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `created_by` (`created_by`),
  KEY `idx_alerts_active` (`is_active`),
  KEY `idx_alerts_severity` (`severity`),
  KEY `idx_alerts_type` (`type`),
  CONSTRAINT `system_alerts_ibfk_1` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

INSERT INTO `system_alerts` (`id`, `type`, `severity`, `title`, `message`, `affected_roles`, `is_active`, `start_time`, `end_time`, `created_by`, `created_at`, `updated_at`) VALUES
(1, 'maintenance', 'medium', 'Maintenance programmÃ©e', 'Maintenance du systÃ¨me prÃ©vue dimanche de 2h Ã  6h du matin.', 'b'["admin", "doctor", "nurse", "secretary", "cashier", "labtech", "pharmacist"]'', 1, '2025-06-19 20:11:57', NULL, 1, '2025-06-19 20:11:57', '2025-06-19 20:11:57'),
(2, 'info', 'low', 'Nouvelle fonctionnalitÃ©', 'Le module de gestion des allergies est maintenant disponible.', 'b'["doctor", "nurse"]'', 1, '2025-06-19 20:11:57', NULL, 1, '2025-06-19 20:11:57', '2025-06-19 20:11:57'),
(3, 'security', 'high', 'Mise Ã  jour sÃ©curitÃ©', 'Mise Ã  jour de sÃ©curitÃ© importante. Veuillez vous reconnecter.', 'b'["admin"]'', 1, '2025-06-19 20:11:57', NULL, 1, '2025-06-19 20:11:57', '2025-06-19 20:11:57');


-- Table: system_logs
DROP TABLE IF EXISTS `system_logs`;
CREATE TABLE `system_logs` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `level` enum('info','warning','error','debug') DEFAULT 'info',
  `message` text DEFAULT NULL,
  `user_id` int(11) DEFAULT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_level` (`level`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB AUTO_INCREMENT=127 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `system_logs` (`id`, `level`, `message`, `user_id`, `ip_address`, `user_agent`, `created_at`) VALUES
(1, 'info', 'SystÃ¨me dÃ©marrÃ© avec succÃ¨s', NULL, NULL, NULL, '2025-06-26 01:16:48'),
(2, 'info', 'Connexion utilisateur: Dr. Nono', NULL, NULL, NULL, '2025-06-25 23:16:48'),
(3, 'warning', 'Tentative de connexion Ã©chouÃ©e', NULL, NULL, NULL, '2025-06-26 16:16:48'),
(4, 'info', 'Sauvegarde automatique effectuÃ©e', NULL, NULL, NULL, '2025-06-26 16:16:48'),
(5, 'warning', 'Espace disque faible', NULL, NULL, NULL, '2025-06-26 13:16:48'),
(6, 'info', 'Maintenance systÃ¨me programmÃ©e', NULL, NULL, NULL, '2025-06-26 20:16:48'),
(7, 'error', 'Erreur de connexion base de donnÃ©es (rÃ©solu)', NULL, NULL, NULL, '2025-06-26 14:16:48'),
(8, 'info', 'Mise Ã  jour systÃ¨me appliquÃ©e', NULL, NULL, NULL, '2025-06-26 16:16:48'),
(9, 'info', 'Nouveau patient enregistrÃ©', NULL, NULL, NULL, '2025-06-26 16:16:48'),
(10, 'warning', 'Session utilisateur expirÃ©e', NULL, NULL, NULL, '2025-06-26 10:16:48'),
(11, 'info', 'Services redÃ©marrÃ©s: Service Web, Service Base de DonnÃ©es, Service Cache, Service Logs', NULL, NULL, NULL, '2025-06-26 20:23:23'),
(12, 'info', 'ðŸŽ‰ Test emoji dans les logs systÃ¨me', NULL, NULL, NULL, '2025-06-26 20:34:30'),
(13, 'info', 'ðŸŒ SYSTÃˆME: SystÃ¨me - SystÃ¨me dÃ©marrÃ©', NULL, NULL, '', '2025-06-26 20:34:30'),
(14, 'info', 'ðŸŒ SYSTÃˆME: SystÃ¨me - Test de sauvegarde', NULL, NULL, '', '2025-06-26 20:34:30'),
(15, 'warning', 'ðŸŒ SYSTÃˆME: SystÃ¨me - Attention: Espace disque faible', NULL, NULL, '', '2025-06-26 20:34:30'),
(16, 'error', 'ðŸŒ SYSTÃˆME: SystÃ¨me - Test d\'erreur simulÃ©e', NULL, NULL, '', '2025-06-26 20:34:30'),
(17, 'info', 'ðŸŒ SYSTÃˆME: Administration - Test des fonctionnalitÃ©s admin', NULL, NULL, '', '2025-06-26 20:34:30'),
(18, 'info', 'ðŸŒ SYSTÃˆME: SystÃ¨me - Application dÃ©marrÃ©e - SystÃ¨me de logging activÃ©', NULL, NULL, '', '2025-06-26 20:34:55'),
(19, 'info', 'ðŸŒ SYSTÃˆME: SystÃ¨me - Application dÃ©marrÃ©e - SystÃ¨me de logging activÃ©', NULL, NULL, '', '2025-06-26 20:34:55'),
(20, 'info', 'ðŸŒ SYSTÃˆME: AccÃ¨s login - Endpoint: login', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:36:20'),
(21, 'info', 'ðŸŒ SYSTÃˆME: AccÃ¨s create_backup - Endpoint: create_backup', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:36:22'),
(22, 'info', 'ðŸ” ADMIN: Administration - DÃ©but de sauvegarde de la base de donnÃ©es [POST create_backup]', 33, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:36:22'),
(23, 'info', 'Sauvegarde Python crÃ©Ã©e: backups/hospital_db_backup_20250626_203622.sql', NULL, NULL, NULL, '2025-06-26 20:36:23'),
(24, 'info', 'ðŸ” ADMIN: SystÃ¨me - Sauvegarde crÃ©Ã©e - Fichier: backups/hospital_db_backup_20250626_203622.sql, Taille: 225368 bytes [POST create_backup]', 33, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:36:23'),
(25, 'info', 'ðŸ” ADMIN: Administration - Sauvegarde crÃ©Ã©e avec succÃ¨s: 0.21 MB [POST create_backup]', 33, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:36:23'),
(26, 'info', 'ðŸŒ SYSTÃˆME: AccÃ¨s cleanup_system - Endpoint: cleanup_system', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:36:27'),
(27, 'info', 'ðŸ” ADMIN: Administration - DÃ©but du nettoyage systÃ¨me [POST cleanup_system]', 33, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:36:27'),
(28, 'error', 'ðŸ” ADMIN: Erreur HTTP 500 - Endpoint: cleanup_system, DurÃ©e: 0.08s [POST cleanup_system]', 33, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:36:27'),
(29, 'info', 'ðŸŒ SYSTÃˆME: AccÃ¨s restart_services - Endpoint: restart_services', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:36:33'),
(30, 'info', 'Services redÃ©marrÃ©s: Service Web, Service Base de DonnÃ©es, Service Cache, Service Logs', NULL, NULL, NULL, '2025-06-26 20:36:33'),
(31, 'info', 'ðŸŒ SYSTÃˆME: AccÃ¨s login - Endpoint: login', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:36:35'),
(32, 'info', 'ðŸŒ SYSTÃˆME: AccÃ¨s login - Endpoint: login', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:36:40'),
(33, 'warning', 'ðŸŒ SYSTÃˆME: Erreur HTTP 405 - Endpoint: None, DurÃ©e: 0.00s', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:36:42'),
(34, 'info', 'ðŸŒ SYSTÃˆME: AccÃ¨s login - Endpoint: login', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:36:44'),
(35, 'info', 'ðŸŒ SYSTÃˆME: SystÃ¨me - Application dÃ©marrÃ©e - SystÃ¨me de logging activÃ©', NULL, NULL, '', '2025-06-26 20:37:05'),
(36, 'info', 'ðŸŒ SYSTÃˆME: SystÃ¨me - Application dÃ©marrÃ©e - SystÃ¨me de logging activÃ©', NULL, NULL, '', '2025-06-26 20:37:22'),
(37, 'info', 'ðŸŒ SYSTÃˆME: AccÃ¨s login - Endpoint: login', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:38:49'),
(38, 'info', 'ðŸŒ SYSTÃˆME: AccÃ¨s create_backup - Endpoint: create_backup', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:38:51'),
(39, 'info', 'ðŸ” ADMIN: Administration - DÃ©but de sauvegarde de la base de donnÃ©es [POST create_backup]', 33, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:38:51'),
(40, 'info', 'Sauvegarde Python crÃ©Ã©e: backups/hospital_db_backup_20250626_203851.sql', NULL, NULL, NULL, '2025-06-26 20:38:51'),
(41, 'info', 'ðŸ” ADMIN: SystÃ¨me - Sauvegarde crÃ©Ã©e - Fichier: backups/hospital_db_backup_20250626_203851.sql, Taille: 227975 bytes [POST create_backup]', 33, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:38:51'),
(42, 'info', 'ðŸ” ADMIN: Administration - Sauvegarde crÃ©Ã©e avec succÃ¨s: 0.22 MB [POST create_backup]', 33, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:38:51'),
(43, 'info', 'ðŸŒ SYSTÃˆME: AccÃ¨s cleanup_system - Endpoint: cleanup_system', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:38:57'),
(44, 'info', 'ðŸ” ADMIN: Administration - DÃ©but du nettoyage systÃ¨me [POST cleanup_system]', 33, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:38:57'),
(45, 'error', 'ðŸ” ADMIN: Erreur HTTP 500 - Endpoint: cleanup_system, DurÃ©e: 0.09s [POST cleanup_system]', 33, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:38:57'),
(46, 'info', 'ðŸŒ SYSTÃˆME: AccÃ¨s login - Endpoint: login', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:39:00'),
(47, 'info', 'ðŸŒ SYSTÃˆME: AccÃ¨s get_admin_stats - Endpoint: get_admin_stats', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36 Edg/137.0.0.0', '2025-06-26 20:39:25'),
(48, 'info', 'ðŸŒ SYSTÃˆME: AccÃ¨s get_admin_stats - Endpoint: get_admin_stats', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36 Edg/137.0.0.0', '2025-06-26 20:39:26'),
(49, 'info', 'ðŸŒ SYSTÃˆME: AccÃ¨s login - Endpoint: login', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:39:52'),
(50, 'info', 'ðŸŒ SYSTÃˆME: AccÃ¨s cleanup_system - Endpoint: cleanup_system', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:39:54'),
(51, 'info', 'ðŸ” ADMIN: Administration - DÃ©but du nettoyage systÃ¨me [POST cleanup_system]', 33, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:39:54'),
(52, 'error', 'ðŸ” ADMIN: Erreur HTTP 500 - Endpoint: cleanup_system, DurÃ©e: 0.06s [POST cleanup_system]', 33, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:39:54'),
(53, 'info', 'ðŸŒ SYSTÃˆME: SystÃ¨me - Application dÃ©marrÃ©e - SystÃ¨me de logging activÃ©', NULL, NULL, '', '2025-06-26 20:40:30'),
(54, 'info', 'ðŸŒ SYSTÃˆME: AccÃ¨s login - Endpoint: login', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:40:54'),
(55, 'info', 'ðŸŒ SYSTÃˆME: AccÃ¨s cleanup_system - Endpoint: cleanup_system', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:40:57'),
(56, 'info', 'ðŸ” ADMIN: Administration - DÃ©but du nettoyage systÃ¨me [POST cleanup_system]', 33, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:40:57'),
(57, 'info', 'ðŸ” ADMIN: SystÃ¨me - Nettoyage systÃ¨me - RÃ©sultats: Logs supprimÃ©s: 0/0, Sessions nettoyÃ©es: 0/0, Tables optimisÃ©es: 4/4 [POST cleanup_system]', 33, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:40:57'),
(58, 'info', 'ðŸ” ADMIN: Administration - Nettoyage systÃ¨me terminÃ©: 3 actions [POST cleanup_system]', 33, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:40:57'),
(59, 'info', 'ðŸŒ SYSTÃˆME: AccÃ¨s login - Endpoint: login', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:41:21'),
(60, 'info', 'ðŸŒ SYSTÃˆME: AccÃ¨s create_backup - Endpoint: create_backup', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:41:24'),
(61, 'info', 'ðŸ” ADMIN: Administration - DÃ©but de sauvegarde de la base de donnÃ©es [POST create_backup]', 33, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:41:24'),
(62, 'info', 'Sauvegarde Python crÃ©Ã©e: backups/hospital_db_backup_20250626_204124.sql', NULL, NULL, NULL, '2025-06-26 20:41:24'),
(63, 'info', 'ðŸ” ADMIN: SystÃ¨me - Sauvegarde crÃ©Ã©e - Fichier: backups/hospital_db_backup_20250626_204124.sql, Taille: 231714 bytes [POST create_backup]', 33, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:41:24'),
(64, 'info', 'ðŸ” ADMIN: Administration - Sauvegarde crÃ©Ã©e avec succÃ¨s: 0.22 MB [POST create_backup]', 33, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:41:24'),
(65, 'info', 'ðŸŒ SYSTÃˆME: AccÃ¨s cleanup_system - Endpoint: cleanup_system', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:41:30'),
(66, 'info', 'ðŸ” ADMIN: Administration - DÃ©but du nettoyage systÃ¨me [POST cleanup_system]', 33, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:41:30'),
(67, 'info', 'ðŸ” ADMIN: SystÃ¨me - Nettoyage systÃ¨me - RÃ©sultats: Logs supprimÃ©s: 0/0, Sessions nettoyÃ©es: 0/0, Tables optimisÃ©es: 4/4 [POST cleanup_system]', 33, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:41:30'),
(68, 'info', 'ðŸ” ADMIN: Administration - Nettoyage systÃ¨me terminÃ©: 3 actions [POST cleanup_system]', 33, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:41:30'),
(69, 'info', 'ðŸŒ SYSTÃˆME: AccÃ¨s login - Endpoint: login', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 20:41:33'),
(70, 'warning', 'ðŸŒ SYSTÃˆME: Erreur HTTP 401 - Endpoint: get_pending_patients, DurÃ©e: 0.00s', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36 Edg/137.0.0.0', '2025-06-26 20:47:57'),
(71, 'warning', 'ðŸŒ SYSTÃˆME: Erreur HTTP 401 - Endpoint: cashier_stats, DurÃ©e: 0.00s', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36 Edg/137.0.0.0', '2025-06-26 20:47:57'),
(72, 'info', 'ðŸŒ SYSTÃˆME: AccÃ¨s login - Endpoint: login', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36 Edg/137.0.0.0', '2025-06-26 20:49:18'),
(73, 'info', 'ðŸŒ SYSTÃˆME: SystÃ¨me - Application dÃ©marrÃ©e - SystÃ¨me de logging activÃ©', NULL, NULL, '', '2025-06-26 21:03:39'),
(74, 'info', 'ðŸŒ SYSTÃˆME: SystÃ¨me - Application dÃ©marrÃ©e - SystÃ¨me de logging activÃ©', NULL, NULL, '', '2025-06-26 21:04:10'),
(75, 'info', 'ðŸŒ SYSTÃˆME: SystÃ¨me - Application dÃ©marrÃ©e - SystÃ¨me de logging activÃ©', NULL, NULL, '', '2025-06-26 21:04:56'),
(76, 'info', 'ðŸŒ SYSTÃˆME: SystÃ¨me - Application dÃ©marrÃ©e - SystÃ¨me de logging activÃ©', NULL, NULL, '', '2025-06-26 21:05:16'),
(77, 'info', 'ðŸŒ SYSTÃˆME: SystÃ¨me - Application dÃ©marrÃ©e - SystÃ¨me de logging activÃ©', NULL, NULL, '', '2025-06-26 21:10:37'),
(78, 'info', 'ðŸŒ SYSTÃˆME: SystÃ¨me - Application dÃ©marrÃ©e - SystÃ¨me de logging activÃ©', NULL, NULL, '', '2025-06-26 21:10:38'),
(79, 'info', 'ðŸŒ SYSTÃˆME: AccÃ¨s page de connexion - [POST] CrÃ©ation/Action', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 21:11:07'),
(80, 'info', 'ðŸŒ SYSTÃˆME: Connexion rÃ©ussie - Utilisateur: Administrateur Principal (admin@afmed.cm)', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 21:11:07'),
(81, 'info', 'ðŸŒ SYSTÃˆME: Consultation statistiques admin - [GET]', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 21:11:09'),
(82, 'info', 'ðŸŒ SYSTÃˆME: AccÃ¨s page de connexion - [POST] CrÃ©ation/Action', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 21:11:16'),
(83, 'info', 'ðŸŒ SYSTÃˆME: Connexion rÃ©ussie - Utilisateur: nono (bcnono@udm.cm)', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 21:11:16'),
(84, 'info', 'ðŸŒ SYSTÃˆME: AccÃ¨s page de connexion - [POST] CrÃ©ation/Action', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 21:11:23'),
(85, 'info', 'ðŸŒ SYSTÃˆME: Connexion rÃ©ussie - Utilisateur: laura baba (laura@gmail.com)', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 21:11:23'),
(86, 'warning', 'ðŸŒ SYSTÃˆME: Erreur HTTP 405 - Endpoint: None, DurÃ©e: 0.00s', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 21:11:27'),
(87, 'info', 'ðŸŒ SYSTÃˆME: AccÃ¨s page de connexion - [POST] CrÃ©ation/Action', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 21:11:29'),
(88, 'info', 'ðŸŒ SYSTÃˆME: Connexion rÃ©ussie - Utilisateur: cela (cela@gmail.com)', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 21:11:30'),
(89, 'info', 'ðŸŒ SYSTÃˆME: AccÃ¨s page de connexion - [POST] CrÃ©ation/Action', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 21:11:34'),
(90, 'warning', 'ðŸŒ SYSTÃˆME: Tentative de connexion Ã©chouÃ©e - Email: ange@gmail.com', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 21:11:34'),
(91, 'warning', 'ðŸŒ SYSTÃˆME: Erreur HTTP 401 - Endpoint: login, DurÃ©e: 0.18s', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 21:11:34'),
(92, 'info', 'ðŸŒ SYSTÃˆME: AccÃ¨s page de connexion - [POST] CrÃ©ation/Action', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 21:11:39'),
(93, 'info', 'ðŸŒ SYSTÃˆME: Connexion rÃ©ussie - Utilisateur: Administrateur Principal (admin@afmed.cm)', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 21:11:39'),
(94, 'warning', 'ðŸŒ SYSTÃˆME: Erreur HTTP 401 - Endpoint: get_pending_patients, DurÃ©e: 0.00s', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36 Edg/137.0.0.0', '2025-06-26 21:21:02'),
(95, 'warning', 'ðŸŒ SYSTÃˆME: Erreur HTTP 401 - Endpoint: cashier_stats, DurÃ©e: 0.00s', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36 Edg/137.0.0.0', '2025-06-26 21:21:03'),
(96, 'warning', 'ðŸŒ SYSTÃˆME: Erreur HTTP 401 - Endpoint: get_pending_patients, DurÃ©e: 0.00s', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36 Edg/137.0.0.0', '2025-06-26 21:21:03'),
(97, 'warning', 'ðŸŒ SYSTÃˆME: Erreur HTTP 401 - Endpoint: payments_history, DurÃ©e: 0.00s', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36 Edg/137.0.0.0', '2025-06-26 21:21:03'),
(98, 'warning', 'ðŸŒ SYSTÃˆME: Erreur HTTP 401 - Endpoint: get_pending_lab_bills, DurÃ©e: 0.01s', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36 Edg/137.0.0.0', '2025-06-26 21:21:03'),
(99, 'info', 'ðŸŒ SYSTÃˆME: AccÃ¨s page de connexion - [POST] CrÃ©ation/Action', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36 Edg/137.0.0.0', '2025-06-26 21:21:28'),
(100, 'info', 'ðŸŒ SYSTÃˆME: Connexion rÃ©ussie - Utilisateur: Enock Briel (briel@gmail.com)', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36 Edg/137.0.0.0', '2025-06-26 21:21:28'),
(101, 'info', 'ðŸŒ SYSTÃˆME: Consultation statistiques admin - [GET]', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36 Edg/137.0.0.0', '2025-06-26 21:21:29'),
(102, 'info', 'ðŸŒ SYSTÃˆME: Consultation statistiques admin - [GET]', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36 Edg/137.0.0.0', '2025-06-26 21:21:30'),
(103, 'info', 'ðŸŒ SYSTÃˆME: AccÃ¨s page de connexion - [POST] CrÃ©ation/Action', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36 Edg/137.0.0.0', '2025-06-26 21:21:39'),
(104, 'info', 'ðŸŒ SYSTÃˆME: Connexion rÃ©ussie - Utilisateur: Ange Bakam (ange@gmail.com)', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36 Edg/137.0.0.0', '2025-06-26 21:21:39'),
(105, 'info', 'ðŸŒ SYSTÃˆME: Sauvegarde systÃ¨me - [POST] CrÃ©ation/Action', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36 Edg/137.0.0.0', '2025-06-26 21:21:56'),
(106, 'info', 'ðŸ” ADMIN: Administration - DÃ©but de sauvegarde de la base de donnÃ©es [POST create_backup]', 32, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36 Edg/137.0.0.0', '2025-06-26 21:21:56'),
(107, 'info', 'Sauvegarde Python crÃ©Ã©e: backups/hospital_db_backup_20250626_212156.sql', NULL, NULL, NULL, '2025-06-26 21:21:56'),
(108, 'info', 'ðŸ” ADMIN: SystÃ¨me - Sauvegarde crÃ©Ã©e - Fichier: backups/hospital_db_backup_20250626_212156.sql, Taille: 240557 bytes [POST create_backup]', 32, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36 Edg/137.0.0.0', '2025-06-26 21:21:56'),
(109, 'info', 'ðŸ” ADMIN: Administration - Sauvegarde crÃ©Ã©e avec succÃ¨s: 0.23 MB [POST create_backup]', 32, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36 Edg/137.0.0.0', '2025-06-26 21:21:56'),
(110, 'info', 'ðŸŒ SYSTÃˆME: AccÃ¨s page de connexion - [POST] CrÃ©ation/Action', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 21:36:20'),
(111, 'info', 'ðŸŒ SYSTÃˆME: Connexion rÃ©ussie - Utilisateur: Administrateur Principal (admin@afmed.cm)', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 21:36:21'),
(112, 'info', 'ðŸŒ SYSTÃˆME: Consultation statistiques admin - [GET]', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 21:36:23'),
(113, 'info', 'ðŸŒ SYSTÃˆME: Sauvegarde systÃ¨me - [POST] CrÃ©ation/Action', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 21:36:33'),
(114, 'info', 'ðŸ” ADMIN: Administration - DÃ©but de sauvegarde de la base de donnÃ©es [POST create_backup]', 33, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 21:36:33'),
(115, 'info', 'Sauvegarde Python crÃ©Ã©e: backups/hospital_db_backup_20250626_213633.sql', NULL, NULL, NULL, '2025-06-26 21:36:33'),
(116, 'info', 'ðŸ” ADMIN: SystÃ¨me - Sauvegarde crÃ©Ã©e - Fichier: backups/hospital_db_backup_20250626_213633.sql, Taille: 242101 bytes [POST create_backup]', 33, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 21:36:33'),
(117, 'info', 'ðŸ” ADMIN: Administration - Sauvegarde crÃ©Ã©e avec succÃ¨s: 0.23 MB [POST create_backup]', 33, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 21:36:33'),
(118, 'info', 'ðŸŒ SYSTÃˆME: Nettoyage systÃ¨me - [POST] CrÃ©ation/Action', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 21:36:35'),
(119, 'info', 'ðŸ” ADMIN: Administration - DÃ©but du nettoyage systÃ¨me [POST cleanup_system]', 33, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 21:36:35'),
(120, 'info', 'ðŸ” ADMIN: SystÃ¨me - Nettoyage systÃ¨me - RÃ©sultats: Logs supprimÃ©s: 0/0, Sessions nettoyÃ©es: 0/0, Tables optimisÃ©es: 4/4 [POST cleanup_system]', 33, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 21:36:35'),
(121, 'info', 'ðŸ” ADMIN: Administration - Nettoyage systÃ¨me terminÃ©: 3 actions [POST cleanup_system]', 33, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 21:36:35'),
(122, 'info', 'ðŸŒ SYSTÃˆME: AccÃ¨s page de connexion - [POST] CrÃ©ation/Action', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 21:41:43'),
(123, 'info', 'ðŸŒ SYSTÃˆME: Connexion rÃ©ussie - Utilisateur: Administrateur Principal (admin@afmed.cm)', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 21:41:43'),
(124, 'info', 'ðŸŒ SYSTÃˆME: Consultation statistiques admin - [GET]', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 21:41:45'),
(125, 'info', 'ðŸŒ SYSTÃˆME: Sauvegarde systÃ¨me - [POST] CrÃ©ation/Action', NULL, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 21:41:55'),
(126, 'info', 'ðŸ” ADMIN: Administration - DÃ©but de sauvegarde de la base de donnÃ©es [POST create_backup]', 33, '127.0.0.1', 'python-requests/2.32.4', '2025-06-26 21:41:55');


-- Table: user_sessions
DROP TABLE IF EXISTS `user_sessions`;
CREATE TABLE `user_sessions` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) unsigned NOT NULL,
  `session_token` varchar(255) NOT NULL,
  `device_info` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`device_info`)),
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` text DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `last_activity` timestamp NOT NULL DEFAULT current_timestamp(),
  `expires_at` timestamp NOT NULL DEFAULT '0000-00-00 00:00:00',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `session_token` (`session_token`),
  KEY `idx_sessions_user` (`user_id`),
  KEY `idx_sessions_token` (`session_token`),
  KEY `idx_sessions_active` (`is_active`),
  KEY `idx_sessions_expires` (`expires_at`),
  CONSTRAINT `user_sessions_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;


-- Table: user_settings
DROP TABLE IF EXISTS `user_settings`;
CREATE TABLE `user_settings` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) unsigned NOT NULL,
  `theme` varchar(20) DEFAULT 'light',
  `language` varchar(10) DEFAULT 'fr',
  `timezone` varchar(50) DEFAULT 'Africa/Kinshasa',
  `email_notifications` tinyint(1) DEFAULT 1,
  `push_notifications` tinyint(1) DEFAULT 1,
  `sound_notifications` tinyint(1) DEFAULT 0,
  `notification_preferences` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`notification_preferences`)),
  `phone_number` varchar(20) DEFAULT NULL,
  `department` varchar(100) DEFAULT NULL,
  `specialization` varchar(100) DEFAULT NULL,
  `license_number` varchar(50) DEFAULT NULL,
  `working_hours` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`working_hours`)),
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `signature` text DEFAULT NULL,
  `avatar_url` varchar(500) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_user_settings` (`user_id`),
  KEY `idx_user_settings_user_id` (`user_id`),
  CONSTRAINT `user_settings_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

INSERT INTO `user_settings` (`id`, `user_id`, `theme`, `language`, `timezone`, `email_notifications`, `push_notifications`, `sound_notifications`, `notification_preferences`, `phone_number`, `department`, `specialization`, `license_number`, `working_hours`, `created_at`, `updated_at`, `signature`, `avatar_url`) VALUES
(1, 1, 'light', 'fr', 'Africa/Kinshasa', 1, 1, 0, 'b'{"email": true, "push": true, "sound": false}'', NULL, NULL, NULL, NULL, 'b'{"start": "08:00", "end": "18:00", "days": [1,2,3,4,5]}'', '2025-06-19 16:42:34', '2025-06-19 16:42:34', NULL, NULL),
(2, 9, 'light', 'fr', 'Africa/Kinshasa', 1, 1, 0, 'b'{"email": true, "push": true, "sound": false}'', NULL, NULL, NULL, NULL, 'b'{"start": "08:00", "end": "18:00", "days": [1,2,3,4,5]}'', '2025-06-19 16:42:34', '2025-06-19 16:42:34', NULL, NULL),
(3, 11, 'light', 'fr', 'Africa/Kinshasa', 1, 1, 0, 'b'{"email": true, "push": true, "sound": false}'', NULL, NULL, NULL, NULL, 'b'{"start": "08:00", "end": "18:00", "days": [1,2,3,4,5]}'', '2025-06-19 16:42:34', '2025-06-19 16:42:34', NULL, NULL),
(4, 5, 'light', 'fr', 'Africa/Kinshasa', 1, 1, 0, 'b'{"email": true, "push": true, "sound": false}'', NULL, 'Accueil', 'SecrÃ©tariat MÃ©dical', 'SEC-2024-001', 'b'{"start": "08:00", "end": "18:00", "days": [1,2,3,4,5]}'', '2025-06-19 16:42:34', '2025-06-19 20:06:45', NULL, NULL),
(5, 10, 'light', 'fr', 'Africa/Kinshasa', 1, 1, 0, 'b'{"email": true, "push": true, "sound": false}'', NULL, NULL, NULL, NULL, 'b'{"start": "08:00", "end": "18:00", "days": [1,2,3,4,5]}'', '2025-06-19 16:42:34', '2025-06-19 16:42:34', NULL, NULL),
(6, 12, 'light', 'fr', 'Africa/Kinshasa', 1, 1, 0, 'b'{"email": true, "push": true, "sound": false}'', NULL, NULL, NULL, NULL, 'b'{"start": "08:00", "end": "18:00", "days": [1,2,3,4,5]}'', '2025-06-19 16:42:34', '2025-06-19 16:42:34', NULL, NULL),
(7, 2, 'light', 'fr', 'Africa/Kinshasa', 1, 1, 0, 'b'{"email": true, "push": true, "sound": false}'', NULL, 'Consultation', 'MÃ©decine GÃ©nÃ©rale', 'MD-2024-001', 'b'{"start": "08:00", "end": "18:00", "days": [1,2,3,4,5]}'', '2025-06-19 16:42:34', '2025-06-19 20:06:45', NULL, NULL),
(8, 3, 'light', 'fr', 'Africa/Kinshasa', 1, 1, 0, 'b'{"email": true, "push": true, "sound": false}'', NULL, 'Consultation', 'Cardiologie', 'MD-2024-002', 'b'{"start": "08:00", "end": "18:00", "days": [1,2,3,4,5]}'', '2025-06-19 16:42:34', '2025-06-19 20:06:45', NULL, NULL),
(9, 6, 'light', 'fr', 'Africa/Kinshasa', 1, 1, 0, 'b'{"email": true, "push": true, "sound": false}'', NULL, NULL, NULL, NULL, 'b'{"start": "08:00", "end": "18:00", "days": [1,2,3,4,5]}'', '2025-06-19 16:42:34', '2025-06-19 16:42:34', NULL, NULL),
(10, 13, 'light', 'fr', 'Africa/Kinshasa', 1, 1, 0, 'b'{"email": true, "push": true, "sound": false}'', NULL, NULL, NULL, NULL, 'b'{"start": "08:00", "end": "18:00", "days": [1,2,3,4,5]}'', '2025-06-19 16:42:34', '2025-06-19 16:42:34', NULL, NULL),
(11, 8, 'light', 'fr', 'Africa/Kinshasa', 1, 1, 0, 'b'{"email": true, "push": true, "sound": false}'', '+237 695 870 534', NULL, NULL, NULL, 'b'{"start": "08:00", "end": "18:00", "days": [1,2,3,4,5]}'', '2025-06-19 16:42:34', '2025-06-19 20:25:06', NULL, NULL),
(12, 7, 'light', 'fr', 'Africa/Kinshasa', 1, 1, 0, 'b'{"email": true, "push": true, "sound": false}'', NULL, NULL, NULL, NULL, 'b'{"start": "08:00", "end": "18:00", "days": [1,2,3,4,5]}'', '2025-06-19 16:42:34', '2025-06-19 16:42:34', NULL, NULL),
(13, 4, 'light', 'fr', 'Africa/Kinshasa', 1, 1, 0, 'b'{"email": true, "push": true, "sound": false}'', NULL, 'Hospitalisation', 'Soins Infirmiers', 'INF-2024-001', 'b'{"start": "08:00", "end": "18:00", "days": [1,2,3,4,5]}'', '2025-06-19 16:42:34', '2025-06-19 20:06:45', NULL, NULL),
(14, 16, 'light', 'fr', 'Africa/Kinshasa', 1, 1, 0, NULL, '', '', 'Ophtalmologie', '', 'b'{"days": [1, 2, 3, 4, 5], "end": "18:00", "start": "08:00"}'', '2025-06-25 13:00:36', '2025-06-25 13:00:36', NULL, NULL),
(15, 24, 'light', 'fr', 'Africa/Kinshasa', 1, 1, 0, NULL, '', '', 'Ophtalmologie', '', 'b'{"days": [1, 2, 3, 4, 5], "end": "18:00", "start": "08:00"}'', '2025-06-25 18:52:53', '2025-06-25 18:52:53', NULL, NULL);


-- Table: users
DROP TABLE IF EXISTS `users`;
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

INSERT INTO `users` (`id`, `name`, `email`, `password_hash`, `role`, `created_at`, `last_login`) VALUES
(1, 'Admin Principal', 'admin@hopital.com', 'pbkdf2:sha256:260000$zzdGonKVsY01mTpi$19ad4cf7ff816eedd87c3967e6a50cc23aabe2ce1a7cba733a72aab33df5ffb5', 'admin', '2025-05-23 12:58:23', NULL),
(2, 'Dr. Jean Michel', 'docteur@hopital.com', 'pbkdf2:sha256:260000$eWXie77qpXzmMWxL$2a6218fd60edd664cb076a5d1a1b0416a79b5287e0fd23ea0b2fef0b380873be', 'doctor', '2025-05-23 12:58:23', NULL),
(3, 'InfirmiÃ¨re Marie', 'infirmiere@hopital.com', 'pbkdf2:sha256:260000$Hwxs00Q9ORdYHiPM$d953867e79a48993623bbfc0552fc561d6ade5dcfd91f211dc42a83ae577789c', 'nurse', '2025-05-23 12:58:23', NULL),
(4, 'SecrÃ©taire Sophie', 'secretaire@hopital.com', 'pbkdf2:sha256:260000$XBk1kSQq7Xmp7fMn$0ad412630fc4cd70ead875b509e61c5dfba9b1084fe420c67f15bbb8453f6fc4', 'secretary', '2025-05-23 12:58:23', NULL),
(5, 'Caissier Pierre', 'caissier@hopital.com', 'pbkdf2:sha256:260000$gQ0rLuESHgeCIAm7$8f1533df3e7932ec671cbc44a4ae1919f5fe044391c8360e9bd38e1271c0f36d', 'cashier', '2025-05-23 12:58:23', NULL),
(6, 'Tech Labo Paul', 'labo@hopital.com', 'pbkdf2:sha256:260000$IHjmGrOPiTXMxFfG$397148d6cfac647ad274f26357bbbd800f498701e7221b94049d3ca6987b47e7', 'labtech', '2025-05-23 12:58:23', NULL),
(7, 'Pharmacien Marc', 'pharmacie@hopital.com', 'pbkdf2:sha256:260000$jsk02nCbgswb2F77$9c9b97cdba416a655b0599ef0a60611bbfa3ebee30b6cb423dccd528968b0da0', 'pharmacist', '2025-05-23 12:58:23', NULL),
(8, 'laura baba', 'laura@gmail.com', 'pbkdf2:sha256:260000$JNCyr9U3ZcgX8Nxo$7195fafbb3132f849ab8baf9b4d911290677f9440a07dfa669e23e720f6f0880', 'secretary', '2025-05-23 13:00:29', '2025-06-26 21:11:23'),
(9, 'Ange Bakam', 'ange@gmail.com', 'pbkdf2:sha256:260000$Dx7cgoyToFo79qKM$ccab4509c6cf7e781ae27e79caa398cdf4957181f3aeddad74e96d45d602d0bf', 'cashier', '2025-05-23 13:01:05', '2025-06-26 21:21:39'),
(10, 'cela', 'cela@gmail.com', 'pbkdf2:sha256:260000$nq3hyKAQI53a3EQK$8dec852c6a18f1a88dc0deaedb8034e6afeb9c084a5a64466df8f9371ee06c3c', 'nurse', '2025-05-23 13:01:43', '2025-06-26 21:11:30'),
(11, 'nono', 'bcnono@udm.cm', 'pbkdf2:sha256:260000$SGqHYqrRyGgdWOMF$1bbe8c0ed96291f7a06135d16384a457b5bdfc183a6033b8549ada3cade08466', 'doctor', '2025-05-23 13:02:15', '2025-06-26 21:11:16'),
(12, 'daniel', 'daniel@gmail.com', 'pbkdf2:sha256:260000$7LzkNkEBjSYBkwgX$0fe2d2d920a4caf147fd736c49cba2cb7da8b4ba4d9733b3428fc45862669c73', 'pharmacist', '2025-05-23 13:02:48', NULL),
(13, 'lala', 'lala@gmail.com', 'pbkdf2:sha256:260000$JhvRSQSaS1l4o2Gg$97af33b95c1fdfe11d3b51a5ac5072d76d44e1ee3e64603b95cc2adf7637227c', 'labtech', '2025-05-23 13:03:30', NULL),
(14, 'Pharmacien Test', 'pharmacist@hopital.com', '$2b$12$ITFwcSJUpI9SnSWAXHh4a.RajWiIHY0KjM2Bc8WLvH8JregNsqOhW', 'pharmacist', '2025-06-20 20:03:32', NULL),
(15, 'Pharmacien Test', 'test@pharmacie.com', 'pbkdf2:sha256:260000$r39WhmBJYWJyVxmg$8a48fd9e109ac372f25fc2b91c2e9685dafceffb27d2805386b4a54a4aeb9f2a', 'pharmacist', '2025-06-20 20:15:09', NULL),
(16, 'Dr. Test', 'doctor@test.com', 'pbkdf2:sha256:260000$9rJw7puMmL1Y3AaW$aef18da3ac4188b4a4c6fe930c3958cbf42417180b20237a34c36a730ed65ae1', 'doctor', '2025-06-20 21:31:21', NULL),
(17, 'Dr. Martin Dubois', 'dr.martin@hopital.com', 'pbkdf2:sha256:260000$lK6jKHV9gaT6ibxc$9255aa887445226cdcedb5728fd0cbd6dec7e4f73b4702964c7baebef5538c2a', 'doctor', '2025-06-20 23:56:22', NULL),
(18, 'Dr. Sarah Leroy', 'dr.sarah@hopital.com', 'pbkdf2:sha256:260000$6xKCg3nhk3orxVXI$c172810333ba08b0d582950e64a247419423ccf2451a8903207d55ba4ff79fb5', 'doctor', '2025-06-20 23:56:22', NULL),
(19, 'Marie SecrÃ©taire', 'marie.secretaire@hopital.com', 'pbkdf2:sha256:260000$n0ubecrg85Y8WJfi$30564cd002005890853595d9366ae34e9116765e1950378ffd3d8ac7a1beae49', 'secretary', '2025-06-20 23:56:22', NULL),
(20, 'Julie InfirmiÃ¨re', 'julie.infirmiere@hopital.com', 'pbkdf2:sha256:260000$CNww9bxhH0m9mVRk$01feb704d65c4be6b720c56b1c21addf8acc141f91432f1bd0ceb81869f26853', 'nurse', '2025-06-20 23:56:22', NULL),
(21, 'Test MÃ©decin', 'medecin@test.com', 'pbkdf2:sha256:260000$JqoxPPKItZdFq0HE$9eda930a36cc1a8a5429078b8181bd9173627f2a2611a2c971d04521798acdce', 'doctor', '2025-06-21 00:06:58', NULL),
(22, 'Test SecrÃ©taire', 'secretaire@test.com', 'pbkdf2:sha256:260000$6nD9Sspe3vmp0Bqj$fa68d287d3e2fea0bde3ffea5267414d5a7f1d32ed5ef57702426b118701d0af', 'secretary', '2025-06-21 00:06:58', NULL),
(23, 'Test InfirmiÃ¨re', 'infirmiere@test.com', 'pbkdf2:sha256:260000$nyMPJdx22P9fAk3E$61a6a038bae7d29902be37ac2c195ef87c0ab557aa0d46aa374ad26f03601175', 'nurse', '2025-06-21 00:06:58', NULL),
(24, 'Test Login', 'test@login.com', 'pbkdf2:sha256:260000$mVRMSpZyCGEA8c2y$903047380061a8441873789913f512ca77f853a4fa23a2a2266090ed4cde00ad', 'doctor', '2025-06-21 00:31:50', NULL),
(25, 'Test MÃ©decin', 'test@doctor.com', 'pbkdf2:sha256:260000$GCOGKIM7BTwop1vu$cfed9f9710e748a022290378dc06b7ae557f31a15e7b39c14d0bcea6b2835fc0', 'doctor', '2025-06-21 00:37:04', NULL),
(26, 'Test SecrÃ©taire', 'test@secretary.com', 'pbkdf2:sha256:260000$Ed6RkcxyBraG955e$7e424d31a38de8e8d889f13640aa4585210ffec42bb02926f36203d2fcc5ad6f', 'secretary', '2025-06-21 00:37:04', NULL),
(27, 'Test InfirmiÃ¨re', 'test@nurse.com', 'pbkdf2:sha256:260000$wiKPwcBRaNY7Q1Dy$aa23ed85d43143db275f833f28daba21e1d2abbb186a6173330ebe21718d4562', 'nurse', '2025-06-21 00:37:04', NULL),
(28, 'Simple Test', 'simple@test.com', 'pbkdf2:sha256:260000$kqtkIJc8XtMRoAB2$e0137c253d57144d50725283af9b1b0b6a896a2534e0252c7dd20d151d6c6492', 'doctor', '2025-06-21 00:37:04', NULL),
(29, 'Admin Test', 'admin@test.com', 'pbkdf2:sha256:260000$TvTPqFlI2yMvRKsS$7a3185676ea47f7be3d3e08464cda06d8240a4a2f34fe6fac28f5553ac79bed8', 'admin', '2025-06-21 01:56:46', NULL),
(30, 'Laura Test', 'laura@test.com', 'pbkdf2:sha256:260000$vwo5fHCOn0rPtFbN$70845c1f9bce84e4f092b0bbc1253cec3e7c8bb0498921af389749ff539699f0', 'secretary', '2025-06-21 07:31:01', NULL),
(31, 'Marie Test', 'marie@test.com', 'pbkdf2:sha256:260000$UA3wbqymYQJCwHbh$4cf41fbc14b319eae9822b866eca9add52715e2218cef20618f60447026919ce', 'secretary', '2025-06-21 07:31:01', NULL),
(32, 'Enock Briel', 'briel@gmail.com', 'pbkdf2:sha256:260000$ndf9e3t2v2WIpOnj$7ac5c4138fb61371a3bea5389567991b1764576578e873ddefcf88f76d99ef49', 'admin', '2025-06-25 18:50:44', '2025-06-26 21:21:28'),
(33, 'Administrateur Principal', 'admin@afmed.cm', 'pbkdf2:sha256:260000$QYqtCMQR0iMzR7NK$c4af5c93dc1c4d55e01870c2bca8a30c4b40c394273a72279e474538c3c1c057', 'admin', '2025-06-26 17:53:03', '2025-06-26 21:41:43');


-- Table: visits
DROP TABLE IF EXISTS `visits`;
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

INSERT INTO `visits` (`id`, `patient_id`, `service_id`, `status`, `created_at`, `completed_at`) VALUES
(1, 1, 1, 'completed', '2025-05-23 13:04:22', '2025-05-29 16:33:05'),
(2, 2, 4, 'completed', '2025-05-23 13:05:08', '2025-05-29 10:54:26'),
(3, 3, 17, 'completed', '2025-05-23 13:05:37', '2025-05-29 16:33:18'),
(4, 4, 4, 'consulted', '2025-05-25 17:31:45', '2025-05-25 17:33:42'),
(5, 5, 14, 'completed', '2025-05-25 17:32:32', '2025-06-17 12:00:17'),
(6, 6, 1, 'completed', '2025-05-26 17:14:02', '2025-05-28 13:08:57'),
(7, 7, 15, 'completed', '2025-05-28 11:17:53', '2025-05-28 13:09:28'),
(8, 8, 1, 'completed', '2025-05-28 12:18:30', '2025-05-28 12:40:52'),
(9, 9, 8, 'completed', '2025-05-28 13:11:07', '2025-05-29 16:33:34'),
(10, 10, 18, 'consulted', '2025-05-29 23:38:05', '2025-05-29 23:39:55'),
(11, 11, 1, 'consulted', '2025-06-04 15:10:47', NULL),
(12, 5, 1, 'with_doctor', '2025-06-18 22:07:54', NULL),
(13, 5, 1, 'with_doctor', '2025-06-18 22:08:32', NULL),
(14, 5, 1, 'with_doctor', '2025-06-18 22:08:34', NULL),
(15, 13, 15, 'paid', '2025-06-19 14:27:36', NULL),
(16, 14, 1, 'with_doctor', '2025-06-19 19:16:19', NULL),
(17, 15, 3, 'with_doctor', '2025-06-19 19:16:20', NULL),
(18, 16, 2, 'hospitalised', '2025-06-19 19:16:20', NULL),
(19, 17, 9, 'completed', '2025-06-19 19:16:20', NULL),
(20, 18, 9, 'paid', '2025-06-19 19:16:20', NULL),
(21, 19, 1, 'hospitalised', '2025-06-19 19:17:32', NULL),
(22, 20, 3, 'with_doctor', '2025-06-19 19:17:32', NULL),
(23, 23, 9, 'registered', '2025-06-19 19:17:32', NULL),
(24, 24, 4, 'paid', '2025-06-21 08:35:19', NULL),
(25, 25, 6, 'hospitalised', '2025-06-21 08:37:43', NULL),
(26, 26, 15, 'registered', '2025-06-23 12:26:27', NULL),
(27, 26, 1, 'consulted', '2025-06-23 12:56:40', NULL),
(28, 27, 12, 'registered', '2025-06-25 12:38:46', NULL),
(29, 28, 11, 'registered', '2025-06-25 15:44:03', NULL),
(30, 29, 6, 'registered', '2025-06-25 15:50:49', NULL),
(31, 29, 1, 'paid', '2025-06-25 21:41:42', NULL),
(32, 29, 1, 'paid', '2025-06-25 21:42:46', NULL),
(33, 29, 1, 'paid', '2025-06-25 21:44:08', NULL),
(34, 29, 1, 'paid', '2025-06-25 21:45:05', NULL),
(35, 29, 1, 'hospitalised', '2025-06-25 21:46:31', NULL),
(36, 29, 1, 'paid', '2025-06-25 21:47:27', NULL),
(37, 29, 1, 'hospitalised', '2025-06-25 21:50:59', NULL),
(38, 32, 1, 'paid', '2025-06-25 22:18:47', NULL),
(39, 29, 1, 'consulted', '2025-06-26 06:42:12', NULL),
(40, 33, 17, 'registered', '2025-06-26 20:04:53', NULL);


-- Table: vital_signs
DROP TABLE IF EXISTS `vital_signs`;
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

INSERT INTO `vital_signs` (`id`, `visit_id`, `nurse_id`, `temperature`, `blood_pressure`, `heart_rate`, `respiratory_rate`, `weight`, `height`, `created_at`) VALUES
(1, 2, 10, '12.0', '111', 12, 58, '86.00', 123, '2025-05-23 13:07:09'),
(2, 3, 10, '12.0', '111', 12, 58, '86.00', 123, '2025-05-23 15:32:19'),
(3, 1, 10, '12.0', '111', 12, 58, '86.00', 123, '2025-05-23 16:56:02'),
(4, 4, 10, '12.0', '111', 12, 58, '86.00', 123, '2025-05-25 17:33:41'),
(5, 6, 10, '45.0', '120', 56, 56, '112.00', 123, '2025-05-26 17:17:56'),
(6, 7, 10, '45.0', '111', 56, 12, '85.00', 111, '2025-05-28 11:19:17'),
(7, 8, 10, '45.0', '111', 56, 12, '85.00', 111, '2025-05-28 12:23:14'),
(8, 9, 10, '45.0', '111', 56, 12, '85.00', 111, '2025-05-28 13:13:01'),
(9, 10, 10, '12.0', '111', 56, 12, '23.00', 121, '2025-05-29 23:39:55'),
(10, 5, 10, '12.0', '111', 56, 12, '23.00', 121, '2025-05-29 23:40:16'),
(11, 11, 10, '36.5', '120', 72, 16, '70.00', 170, '2025-06-21 08:54:54'),
(12, 21, 10, '37.0', '100', 77, 17, '80.00', 180, '2025-06-23 12:51:22'),
(13, 25, 10, '39.0', '130', 77, 17, '90.00', 178, '2025-06-23 12:54:04'),
(14, 18, 10, '37.0', '100', 77, 18, '80.00', 160, '2025-06-24 16:49:10'),
(15, 16, 10, '37.0', '120', 80, 20, '120.00', 190, '2025-06-26 17:05:39');


-- Table: waiting_queue
DROP TABLE IF EXISTS `waiting_queue`;
CREATE TABLE `waiting_queue` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `appointment_id` int(11) NOT NULL,
  `patient_id` int(11) NOT NULL,
  `doctor_id` int(11) NOT NULL,
  `queue_number` int(11) NOT NULL,
  `status` enum('waiting','called','in_consultation','completed','left') DEFAULT 'waiting',
  `arrived_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `called_at` timestamp NULL DEFAULT NULL,
  `consultation_started_at` timestamp NULL DEFAULT NULL,
  `consultation_ended_at` timestamp NULL DEFAULT NULL,
  `estimated_wait_time` int(11) DEFAULT NULL,
  `notes` text DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_appointment_queue` (`appointment_id`),
  KEY `idx_patient_queue` (`patient_id`),
  KEY `idx_doctor_queue` (`doctor_id`),
  KEY `idx_doctor_status` (`doctor_id`,`status`),
  KEY `idx_queue_number` (`doctor_id`,`queue_number`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

INSERT INTO `waiting_queue` (`id`, `appointment_id`, `patient_id`, `doctor_id`, `queue_number`, `status`, `arrived_at`, `called_at`, `consultation_started_at`, `consultation_ended_at`, `estimated_wait_time`, `notes`) VALUES
(8, 14, 23, 2, 1, 'waiting', '2025-06-21 00:01:33', NULL, NULL, NULL, 20, NULL),
(9, 15, 19, 2, 2, 'waiting', '2025-06-21 00:01:33', NULL, NULL, NULL, 40, NULL),
(10, 16, 20, 17, 3, 'waiting', '2025-06-21 00:01:33', NULL, NULL, NULL, 60, NULL),
(11, 17, 17, 2, 4, 'waiting', '2025-06-21 00:01:33', NULL, NULL, NULL, 80, NULL);


