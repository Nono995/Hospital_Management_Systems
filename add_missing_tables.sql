-- Tables manquantes à ajouter après l'import principal
USE hospital_db;

-- Table: notifications
CREATE TABLE IF NOT EXISTS `notifications` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) unsigned NOT NULL,
  `type` varchar(50) NOT NULL,
  `category` varchar(50) NOT NULL,
  `title` varchar(255) NOT NULL,
  `message` text NOT NULL,
  `data` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL,
  `is_read` tinyint(1) DEFAULT 0,
  `is_archived` tinyint(1) DEFAULT 0,
  `priority` enum('low','normal','high','critical') DEFAULT 'normal',
  `expires_at` timestamp NULL DEFAULT NULL,
  `action_url` varchar(500) DEFAULT NULL,
  `action_label` varchar(100) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `read_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `notifications_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Table: nurse_assignments
CREATE TABLE IF NOT EXISTS `nurse_assignments` (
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
  KEY `nurse_id` (`nurse_id`),
  KEY `hospitalisation_id` (`hospitalisation_id`),
  CONSTRAINT `nurse_assignments_ibfk_1` FOREIGN KEY (`nurse_id`) REFERENCES `users` (`id`),
  CONSTRAINT `nurse_assignments_ibfk_2` FOREIGN KEY (`hospitalisation_id`) REFERENCES `hospitalisations` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Table: nursing_followups
CREATE TABLE IF NOT EXISTS `nursing_followups` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `hospitalisation_id` int(11) NOT NULL,
  `nurse_id` bigint(20) unsigned NOT NULL,
  `vital_signs_id` bigint(20) unsigned DEFAULT NULL,
  `consciousness_level` enum('alert','verbal','pain','unresponsive') NOT NULL,
  `pain_level` int(11) DEFAULT NULL,
  `mobility_status` enum('autonomous','needs_assistance','bedridden') NOT NULL,
  `nutrition_status` enum('normal','reduced','null') NOT NULL,
  `fluid_intake` int(11) DEFAULT NULL,
  `fluid_output` int(11) DEFAULT NULL,
  `notes` text DEFAULT NULL,
  `next_checkup_time` timestamp NOT NULL DEFAULT current_timestamp(),
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `hospitalisation_id` (`hospitalisation_id`),
  KEY `nurse_id` (`nurse_id`),
  KEY `vital_signs_id` (`vital_signs_id`),
  CONSTRAINT `nursing_followups_ibfk_1` FOREIGN KEY (`hospitalisation_id`) REFERENCES `hospitalisations` (`id`),
  CONSTRAINT `nursing_followups_ibfk_2` FOREIGN KEY (`nurse_id`) REFERENCES `users` (`id`),
  CONSTRAINT `nursing_followups_ibfk_3` FOREIGN KEY (`vital_signs_id`) REFERENCES `vital_signs` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Table: nursing_tasks
CREATE TABLE IF NOT EXISTS `nursing_tasks` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `hospitalisation_id` int(11) NOT NULL,
  `assigned_nurse_id` bigint(20) unsigned NOT NULL,
  `created_by_id` bigint(20) unsigned NOT NULL,
  `task_type` enum('medication','vital_signs','care','observation','other') NOT NULL,
  `description` text NOT NULL,
  `scheduled_time` timestamp NOT NULL DEFAULT current_timestamp(),
  `completed_time` timestamp NULL DEFAULT NULL,
  `status` enum('pending','completed','cancelled') DEFAULT 'pending',
  `priority` enum('low','normal','high','urgent') DEFAULT 'normal',
  `notes` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `hospitalisation_id` (`hospitalisation_id`),
  KEY `assigned_nurse_id` (`assigned_nurse_id`),
  KEY `created_by_id` (`created_by_id`),
  CONSTRAINT `nursing_tasks_ibfk_1` FOREIGN KEY (`hospitalisation_id`) REFERENCES `hospitalisations` (`id`),
  CONSTRAINT `nursing_tasks_ibfk_2` FOREIGN KEY (`assigned_nurse_id`) REFERENCES `users` (`id`),
  CONSTRAINT `nursing_tasks_ibfk_3` FOREIGN KEY (`created_by_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

SELECT 'Tables manquantes ajoutées avec succès!' as Status;
