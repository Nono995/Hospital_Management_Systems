-- Script SQL pour créer les tables du dossier médical complet
-- À exécuter dans la base de données hospital_management

-- Table pour les antécédents médicaux
CREATE TABLE IF NOT EXISTS patient_antecedents (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    category ENUM('personal', 'family', 'surgical', 'allergies') DEFAULT 'personal',
    type VARCHAR(255) NOT NULL,
    description TEXT,
    date DATE,
    severity ENUM('low', 'medium', 'high') DEFAULT 'low',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
);

-- Table pour les traitements actuels
CREATE TABLE IF NOT EXISTS patient_treatments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    medication VARCHAR(255) NOT NULL,
    dosage VARCHAR(100),
    frequency VARCHAR(100),
    duration VARCHAR(100),
    start_date DATE,
    end_date DATE,
    instructions TEXT,
    prescribed_by VARCHAR(255),
    status ENUM('active', 'completed', 'stopped', 'paused') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
);

-- Table pour les vaccinations
CREATE TABLE IF NOT EXISTS patient_vaccinations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    vaccine VARCHAR(255) NOT NULL,
    date DATE NOT NULL,
    lot VARCHAR(100),
    manufacturer VARCHAR(255),
    site VARCHAR(100),
    administered_by VARCHAR(255),
    next_due DATE,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
);

-- Table pour les hospitalisations
CREATE TABLE IF NOT EXISTS hospitalizations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    doctor_id INT,
    service VARCHAR(255),
    admission_date DATE NOT NULL,
    discharge_date DATE,
    admission_reason TEXT,
    diagnosis TEXT,
    secondary_diagnosis TEXT,
    room VARCHAR(50),
    status ENUM('active', 'discharged', 'transferred', 'deceased') DEFAULT 'active',
    urgency ENUM('emergency', 'urgent', 'scheduled', 'elective') DEFAULT 'scheduled',
    discharge_reason TEXT,
    discharge_condition TEXT,
    follow_up_instructions TEXT,
    treatments TEXT,
    procedures TEXT,
    complications TEXT,
    notes TEXT,
    attending_physician VARCHAR(255),
    consulting_physicians TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE SET NULL
);

-- Table pour les documents médicaux
CREATE TABLE IF NOT EXISTS patient_documents (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    category ENUM('certificate', 'prescription', 'lab_result', 'imaging', 'report', 'consent', 'insurance', 'other') DEFAULT 'other',
    description TEXT,
    filename VARCHAR(255),
    file_path VARCHAR(500),
    file_size INT,
    mime_type VARCHAR(100),
    uploaded_by VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
);

-- Ajouter des colonnes manquantes à la table patients pour les informations personnelles complètes
ALTER TABLE patients 
ADD COLUMN IF NOT EXISTS date_of_birth DATE,
ADD COLUMN IF NOT EXISTS gender ENUM('M', 'F', 'Autre'),
ADD COLUMN IF NOT EXISTS blood_type VARCHAR(10),
ADD COLUMN IF NOT EXISTS emergency_contact VARCHAR(255),
ADD COLUMN IF NOT EXISTS emergency_phone VARCHAR(20),
ADD COLUMN IF NOT EXISTS insurance_number VARCHAR(100),
ADD COLUMN IF NOT EXISTS insurance_provider VARCHAR(255),
ADD COLUMN IF NOT EXISTS profession VARCHAR(255),
ADD COLUMN IF NOT EXISTS marital_status VARCHAR(50),
ADD COLUMN IF NOT EXISTS nationality VARCHAR(100);

-- Insérer quelques données de test pour les antécédents
INSERT IGNORE INTO patient_antecedents (patient_id, category, type, description, date, severity, notes) VALUES
(1, 'personal', 'Diabète Type 2', 'Diabète diagnostiqué en 2020, bien contrôlé sous metformine', '2020-03-15', 'medium', 'Contrôle glycémique régulier nécessaire'),
(1, 'family', 'Hypertension', 'Père hypertendu, mère diabétique', NULL, 'medium', 'Surveillance cardiovasculaire recommandée'),
(1, 'surgical', 'Appendicectomie', 'Appendicectomie en urgence', '2018-07-22', 'low', 'Aucune complication post-opératoire'),
(2, 'personal', 'Asthme', 'Asthme allergique depuis l\'enfance', '2010-01-01', 'medium', 'Traitement de fond par corticoïdes inhalés');

-- Insérer quelques données de test pour les traitements
INSERT IGNORE INTO patient_treatments (patient_id, medication, dosage, frequency, duration, start_date, prescribed_by, status, instructions) VALUES
(1, 'Metformine', '500mg', '2 fois par jour', 'Traitement au long cours', '2020-03-15', 'Dr. Martin', 'active', 'À prendre pendant les repas'),
(1, 'Lisinopril', '10mg', '1 fois par jour', 'Traitement au long cours', '2021-01-10', 'Dr. Martin', 'active', 'À prendre le matin'),
(2, 'Ventoline', '100mcg', 'Au besoin', 'Traitement de crise', '2023-01-01', 'Dr. Dubois', 'active', 'Maximum 8 bouffées par jour');

-- Insérer quelques données de test pour les vaccinations
INSERT IGNORE INTO patient_vaccinations (patient_id, vaccine, date, lot, manufacturer, site, administered_by, next_due, notes) VALUES
(1, 'COVID-19', '2023-01-15', 'CV123456', 'Pfizer', 'Bras gauche', 'Infirmière Marie', '2024-01-15', 'Aucune réaction adverse'),
(1, 'Tétanos', '2022-06-10', 'TET789', 'Sanofi', 'Bras droit', 'Dr. Martin', '2032-06-10', 'Rappel dans 10 ans'),
(2, 'Fièvre Jaune', '2023-03-20', 'FJ456789', 'Institut Pasteur', 'Bras gauche', 'Dr. Dubois', NULL, 'Vaccination obligatoire pour voyage');

-- Insérer quelques données de test pour les hospitalisations
INSERT IGNORE INTO hospitalizations (patient_id, doctor_id, service, admission_date, discharge_date, admission_reason, diagnosis, room, status, urgency, discharge_condition, notes) VALUES
(1, 11, 'Cardiologie', '2023-05-10', '2023-05-15', 'Douleurs thoraciques', 'Syndrome coronarien aigu', 'C201', 'discharged', 'urgent', 'Stable, amélioration', 'Suivi cardiologique nécessaire'),
(2, 12, 'Pneumologie', '2023-08-22', NULL, 'Crise d\'asthme sévère', 'Asthme aigu sévère', 'P105', 'active', 'emergency', NULL, 'Patient sous surveillance continue');

-- Mettre à jour quelques informations personnelles des patients existants
UPDATE patients SET 
    date_of_birth = '1985-03-15',
    gender = 'M',
    blood_type = 'A+',
    emergency_contact = 'Marie Kenne',
    emergency_phone = '+237654321098',
    profession = 'Enseignant',
    marital_status = 'Marié',
    nationality = 'Camerounaise'
WHERE id = 1;

UPDATE patients SET 
    date_of_birth = '1990-07-22',
    gender = 'F',
    blood_type = 'O+',
    emergency_contact = 'Paul Mballa',
    emergency_phone = '+237698765432',
    profession = 'Infirmière',
    marital_status = 'Célibataire',
    nationality = 'Camerounaise'
WHERE id = 2;

-- Créer des index pour améliorer les performances
CREATE INDEX IF NOT EXISTS idx_patient_antecedents_patient_id ON patient_antecedents(patient_id);
CREATE INDEX IF NOT EXISTS idx_patient_antecedents_category ON patient_antecedents(category);
CREATE INDEX IF NOT EXISTS idx_patient_treatments_patient_id ON patient_treatments(patient_id);
CREATE INDEX IF NOT EXISTS idx_patient_treatments_status ON patient_treatments(status);
CREATE INDEX IF NOT EXISTS idx_patient_vaccinations_patient_id ON patient_vaccinations(patient_id);
CREATE INDEX IF NOT EXISTS idx_hospitalizations_patient_id ON hospitalizations(patient_id);
CREATE INDEX IF NOT EXISTS idx_hospitalizations_status ON hospitalizations(status);
CREATE INDEX IF NOT EXISTS idx_patient_documents_patient_id ON patient_documents(patient_id);
CREATE INDEX IF NOT EXISTS idx_patient_documents_category ON patient_documents(category);

-- Afficher un message de confirmation
SELECT 'Tables du dossier médical créées avec succès!' as message;
