-- Script SQL de correction des colonnes manquantes
-- Exécuter avec: mysql -u root -p hospital_db < fix_columns.sql

USE hospital_db;

-- Vérifier et créer la table hospitalisation_bills si elle n'existe pas
CREATE TABLE IF NOT EXISTS hospitalisation_bills (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    hospitalisation_id INT NOT NULL,
    bill_number VARCHAR(50) UNIQUE,
    total_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
    status ENUM('pending', 'partially_paid', 'paid') DEFAULT 'pending',
    generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (hospitalisation_id) REFERENCES hospitalisations(id)
);

-- Vérifier et créer la table hospitalisation_bill_items si elle n'existe pas
CREATE TABLE IF NOT EXISTS hospitalisation_bill_items (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    bill_id BIGINT UNSIGNED NOT NULL,
    service_type ENUM('room_day', 'lab_test', 'medication', 'medical_act', 'consultation', 'nursing_care', 'other') NOT NULL,
    service_id BIGINT UNSIGNED,
    description TEXT NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    unit_price DECIMAL(10,2) NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (bill_id) REFERENCES hospitalisation_bills(id)
);

-- Vérifier et créer la table activity_logs si elle n'existe pas
CREATE TABLE IF NOT EXISTS activity_logs (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50),
    entity_id BIGINT UNSIGNED,
    details TEXT,
    level ENUM('info', 'warning', 'error', 'success') DEFAULT 'info',
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Ajouter la colonne service_type si elle n'existe pas
SET @column_exists = (
    SELECT COUNT(*)
    FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = 'hospital_db'
    AND TABLE_NAME = 'hospitalisation_bill_items'
    AND COLUMN_NAME = 'service_type'
);

SET @sql = IF(@column_exists = 0,
    'ALTER TABLE hospitalisation_bill_items ADD COLUMN service_type ENUM(''room_day'', ''lab_test'', ''medication'', ''medical_act'', ''consultation'', ''nursing_care'', ''other'') NOT NULL AFTER bill_id',
    'SELECT "Colonne service_type existe déjà" as message'
);

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Ajouter la colonne level si elle n'existe pas
SET @column_exists = (
    SELECT COUNT(*)
    FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = 'hospital_db'
    AND TABLE_NAME = 'activity_logs'
    AND COLUMN_NAME = 'level'
);

SET @sql = IF(@column_exists = 0,
    'ALTER TABLE activity_logs ADD COLUMN level ENUM(''info'', ''warning'', ''error'', ''success'') DEFAULT ''info'' AFTER details',
    'SELECT "Colonne level existe déjà" as message'
);

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Vérifier les tables créées
SELECT 'Tables vérifiées:' as status;
SHOW TABLES LIKE '%hospitalisation%';
SHOW TABLES LIKE 'activity_logs';

-- Vérifier les colonnes
SELECT 'Colonnes hospitalisation_bill_items:' as info;
DESCRIBE hospitalisation_bill_items;

SELECT 'Colonnes activity_logs:' as info;
DESCRIBE activity_logs;

SELECT 'Correction terminée!' as status;