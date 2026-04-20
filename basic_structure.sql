SET FOREIGN_KEY_CHECKS=0;
SET sql_mode='NO_ENGINE_SUBSTITUTION';
USE hospital_db;

-- Tables principales sans les contraintes problématiques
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
  `metadata` longtext DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_activity_user` (`user_id`),
  KEY `idx_activity_action` (`action`),
  KEY `idx_activity_entity` (`entity_type`,`entity_id`),
  KEY `idx_activity_created` (`created_at`),
  CONSTRAINT `activity_logs_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

-- Insertion des données de base
INSERT INTO `activity_logs` (`id`, `user_id`, `action`, `entity_type`, `entity_id`, `description`, `ip_address`, `user_agent`, `metadata`, `created_at`) VALUES
(1, 2, 'consultation_created', 'consultation', 1, 'Consultation créée pour Marie Dupont', NULL, NULL, NULL, '2025-06-19 20:11:57'),
(2, 2, 'prescription_created', 'prescription', 1, 'Prescription créée pour Marie Dupont', NULL, NULL, NULL, '2025-06-19 20:11:57'),
(3, 2, 'patient_viewed', 'patient', 4, 'Dossier patient Sophie Kalala consulté', NULL, NULL, NULL, '2025-06-19 20:11:57'),
(4, 2, 'patient_viewed', 'patient', 5, 'Dossier patient Pierre Mukendi consulté', NULL, NULL, NULL, '2025-06-19 20:11:57'),
(5, 5, 'patient_registered', 'patient', 1, 'Nouveau patient enregistré', NULL, NULL, NULL, '2025-06-19 20:11:57'),
(6, 6, 'payment_processed', 'payment', 1, 'Paiement traité pour consultation', NULL, NULL, NULL, '2025-06-19 20:11:57');
