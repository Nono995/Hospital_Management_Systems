-- Création et utilisation de la base de données
DROP DATABASE IF EXISTS hospital_db;
CREATE DATABASE hospital_db;
USE hospital_db;

-- Désactivation temporaire des vérifications de clés étrangères
SET FOREIGN_KEY_CHECKS = 0;

-- ========================
-- TABLES DE BASE
-- ========================

-- Table des utilisateurs
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('admin', 'secretary', 'cashier', 'nurse', 'doctor', 'labtech', 'pharmacist')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table des services
CREATE TABLE IF NOT EXISTS services (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table des patients
CREATE TABLE IF NOT EXISTS patients (
    id SERIAL PRIMARY KEY,
    patient_number VARCHAR(20) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    date_of_birth DATE NOT NULL,
    gender VARCHAR(10) CHECK (gender IN ('male', 'female', 'other')),
    blood_group VARCHAR(5),
    address TEXT,
    phone VARCHAR(20),
    email VARCHAR(100),
    emergency_contact_name VARCHAR(100),
    emergency_contact_phone VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table des services médicaux
CREATE TABLE IF NOT EXISTS lab_test_types (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    department VARCHAR(50) DEFAULT 'laboratory',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table des services pendant hospitalisation
CREATE TABLE IF NOT EXISTS hospitalisation_services (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    category ENUM('medical_act', 'consultation', 'nursing_care', 'other') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table pour les factures des services d'hospitalisation
CREATE TABLE IF NOT EXISTS hospitalisation_bills (
    id SERIAL PRIMARY KEY,
    hospitalisation_id INT NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
    status ENUM('pending', 'partially_paid', 'paid') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (hospitalisation_id) REFERENCES hospitalisations(id)
);

-- Table pour les détails des services facturés pendant l'hospitalisation
CREATE TABLE IF NOT EXISTS hospitalisation_bill_items (
    id SERIAL PRIMARY KEY,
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

-- Table pour les paiements des factures d'hospitalisation
CREATE TABLE IF NOT EXISTS hospitalisation_payments (
    id SERIAL PRIMARY KEY,
    bill_id BIGINT UNSIGNED NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    payment_method ENUM('cash', 'card', 'insurance', 'other') NOT NULL,
    cashier_id BIGINT UNSIGNED NOT NULL,
    reference_number VARCHAR(50),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (bill_id) REFERENCES hospitalisation_bills(id),
    FOREIGN KEY (cashier_id) REFERENCES users(id)
);

-- Table des chambres
CREATE TABLE IF NOT EXISTS rooms (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    service VARCHAR(50) NOT NULL,
    capacity INT NOT NULL DEFAULT 1,
    status ENUM('active', 'maintenance', 'closed') DEFAULT 'active',
    price_per_day DECIMAL(10,2) NOT NULL DEFAULT 0,
    category ENUM('standard', 'vip', 'suite') DEFAULT 'standard',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table des lits
CREATE TABLE IF NOT EXISTS beds (
    id INT AUTO_INCREMENT PRIMARY KEY,
    room_id INT NOT NULL,
    bed_number VARCHAR(10) NOT NULL,
    status ENUM('free', 'occupied', 'maintenance') DEFAULT 'free',
    additional_price_per_day DECIMAL(10,2) DEFAULT 0,
    features TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (room_id) REFERENCES rooms(id),
    UNIQUE KEY unique_bed_room (room_id, bed_number)
);

-- Table des rendez-vous
CREATE TABLE IF NOT EXISTS appointments (
    id SERIAL PRIMARY KEY,
    patient_id INTEGER REFERENCES patients(id),
    doctor_id INTEGER REFERENCES users(id),
    appointment_date TIMESTAMP NOT NULL,
    status VARCHAR(20) CHECK (status IN ('scheduled', 'completed', 'cancelled')),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table des visites
CREATE TABLE IF NOT EXISTS visits (
    id SERIAL PRIMARY KEY,
    patient_id BIGINT UNSIGNED NOT NULL,
    service_id BIGINT UNSIGNED NOT NULL,
    status VARCHAR(30) CHECK (status IN ('registered', 'paid', 'vitals_recorded', 'with_doctor', 'consulted', 'lab_test', 'pharmacy', 'completed', 'payment_cancelled', 'hospitalised')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP,
    INDEX idx_patient_id (patient_id),
    INDEX idx_service_id (service_id),
    FOREIGN KEY (patient_id) REFERENCES patients(id),
    FOREIGN KEY (service_id) REFERENCES services(id)
);

-- Table des paiements
CREATE TABLE IF NOT EXISTS payments (
    id SERIAL PRIMARY KEY,
    visit_id INTEGER REFERENCES visits(id),
    amount DECIMAL(10,2) NOT NULL,
    cashier_id INTEGER REFERENCES users(id),
    payer_name VARCHAR(100),
    status VARCHAR(20) CHECK (status IN ('pending', 'completed', 'cancelled')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP
);

-- Table pour les paiements des tests de laboratoire
CREATE TABLE IF NOT EXISTS lab_test_payments (
    id SERIAL PRIMARY KEY,
    lab_test_id BIGINT UNSIGNED NOT NULL,
    visit_id BIGINT UNSIGNED NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    payment_status ENUM('pending', 'paid', 'cancelled') DEFAULT 'pending',
    payment_date TIMESTAMP NULL,
    cashier_id BIGINT UNSIGNED NULL,
    payer_name VARCHAR(100),
    FOREIGN KEY (lab_test_id) REFERENCES lab_tests(id),
    FOREIGN KEY (visit_id) REFERENCES visits(id),
    FOREIGN KEY (cashier_id) REFERENCES users(id)
);

-- ========================
-- TABLES MÉDICALES
-- ========================

-- Table des paramètres vitaux
CREATE TABLE IF NOT EXISTS vital_signs (
    id SERIAL PRIMARY KEY,
    visit_id INTEGER REFERENCES visits(id),
    nurse_id INTEGER REFERENCES users(id),
    temperature DECIMAL(4,1),
    blood_pressure VARCHAR(20),
    heart_rate INTEGER,
    respiratory_rate INTEGER,
    weight DECIMAL(5,2),
    height INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table des consultations
CREATE TABLE IF NOT EXISTS consultations (
    id SERIAL PRIMARY KEY,
    visit_id BIGINT UNSIGNED NOT NULL,
    doctor_id BIGINT UNSIGNED NOT NULL,
    diagnosis TEXT NOT NULL,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (visit_id) REFERENCES visits(id),
    FOREIGN KEY (doctor_id) REFERENCES users(id)
);

-- Table des examens de laboratoire
CREATE TABLE IF NOT EXISTS lab_tests (
    id SERIAL PRIMARY KEY,
    visit_id INTEGER REFERENCES visits(id),
    hospitalisation_id INT,
    test_type_id BIGINT UNSIGNED NOT NULL,
    doctor_id INTEGER REFERENCES users(id),
    technician_id INTEGER REFERENCES users(id),
    findings TEXT,
    observations TEXT,
    conclusion TEXT,
    status VARCHAR(20) CHECK (status IN ('pending', 'in_progress', 'completed', 'cancelled')),
    price DECIMAL(10,2) DEFAULT 0,
    is_paid BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP,
    validated_at TIMESTAMP NULL,
    FOREIGN KEY (hospitalisation_id) REFERENCES hospitalisations(id),
    FOREIGN KEY (test_type_id) REFERENCES lab_test_types(id)
);

-- Table des prescriptions
CREATE TABLE IF NOT EXISTS prescriptions (
    id SERIAL PRIMARY KEY,
    visit_id INTEGER REFERENCES visits(id),
    doctor_id INTEGER REFERENCES users(id),
    pharmacist_id INTEGER REFERENCES users(id),
    prescription_text TEXT NOT NULL,
    notes TEXT,
    status VARCHAR(20) CHECK (status IN ('pending', 'dispensed', 'unavailable')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    dispensed_at TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_prescriptions_visit_id (visit_id)
);

-- Table des diagnostics préliminaires
CREATE TABLE IF NOT EXISTS preliminary_diagnoses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    visit_id BIGINT UNSIGNED NOT NULL,
    nurse_id BIGINT UNSIGNED NOT NULL,
    doctor_id BIGINT UNSIGNED NOT NULL,
    symptoms TEXT NOT NULL,
    preliminary_diagnosis TEXT NOT NULL,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_visit_id (visit_id),
    INDEX idx_nurse_id (nurse_id),
    INDEX idx_doctor_id (doctor_id),
    FOREIGN KEY (visit_id) REFERENCES visits(id),
    FOREIGN KEY (nurse_id) REFERENCES users(id),
    FOREIGN KEY (doctor_id) REFERENCES users(id)
);

-- Table des hospitalisations
CREATE TABLE IF NOT EXISTS hospitalisations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    visit_id BIGINT UNSIGNED NOT NULL,
    service VARCHAR(50) NOT NULL,
    room_id INT NOT NULL,
    bed_id INT NOT NULL,
    doctor_id BIGINT UNSIGNED NOT NULL,
    notes TEXT,
    admission_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    discharge_date TIMESTAMP NULL,
    discharge_notes TEXT,
    discharge_summary TEXT,
    discharged_by BIGINT UNSIGNED,
    status ENUM('active', 'discharged') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (visit_id) REFERENCES visits(id),
    FOREIGN KEY (room_id) REFERENCES rooms(id),
    FOREIGN KEY (bed_id) REFERENCES beds(id),
    FOREIGN KEY (doctor_id) REFERENCES users(id),
    FOREIGN KEY (discharged_by) REFERENCES users(id)
);

-- Table des notes de soins
CREATE TABLE IF NOT EXISTS care_notes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    hospitalisation_id INT NOT NULL,
    type ENUM('medication', 'observation', 'treatment', 'other') NOT NULL,
    note TEXT NOT NULL,
    created_by BIGINT UNSIGNED NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (hospitalisation_id) REFERENCES hospitalisations(id),
    FOREIGN KEY (created_by) REFERENCES users(id)
);

-- Table des affectations des infirmières
CREATE TABLE IF NOT EXISTS nurse_assignments (
    id SERIAL PRIMARY KEY,
    nurse_id BIGINT UNSIGNED NOT NULL,
    hospitalisation_id INT NOT NULL,
    shift ENUM('morning', 'evening', 'night') NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE,
    status ENUM('active', 'completed', 'transferred') DEFAULT 'active',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (nurse_id) REFERENCES users(id),
    FOREIGN KEY (hospitalisation_id) REFERENCES hospitalisations(id)
);

-- Table des suivis infirmiers
CREATE TABLE IF NOT EXISTS nursing_followups (
    id SERIAL PRIMARY KEY,
    hospitalisation_id INT NOT NULL,
    nurse_id BIGINT UNSIGNED NOT NULL,
    vital_signs_id BIGINT UNSIGNED,
    consciousness_level ENUM('alert', 'verbal', 'pain', 'unresponsive') NOT NULL,
    pain_level INT CHECK (pain_level BETWEEN 0 AND 10),
    mobility_status ENUM('autonomous', 'needs_assistance', 'bedridden') NOT NULL,
    nutrition_status ENUM('normal', 'reduced', 'null') NOT NULL,
    fluid_intake INT, -- en ml
    fluid_output INT, -- en ml
    notes TEXT,
    next_checkup_time TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (hospitalisation_id) REFERENCES hospitalisations(id),
    FOREIGN KEY (nurse_id) REFERENCES users(id),
    FOREIGN KEY (vital_signs_id) REFERENCES vital_signs(id)
);

-- Table des tâches infirmières planifiées
CREATE TABLE IF NOT EXISTS nursing_tasks (
    id SERIAL PRIMARY KEY,
    hospitalisation_id INT NOT NULL,
    assigned_nurse_id BIGINT UNSIGNED NOT NULL,
    created_by_id BIGINT UNSIGNED NOT NULL,
    task_type ENUM('medication', 'vital_signs', 'care', 'observation', 'other') NOT NULL,
    description TEXT NOT NULL,
    scheduled_time TIMESTAMP NOT NULL,
    completed_time TIMESTAMP,
    status ENUM('pending', 'completed', 'cancelled') DEFAULT 'pending',
    priority ENUM('low', 'normal', 'high', 'urgent') DEFAULT 'normal',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (hospitalisation_id) REFERENCES hospitalisations(id),
    FOREIGN KEY (assigned_nurse_id) REFERENCES users(id),
    FOREIGN KEY (created_by_id) REFERENCES users(id)
);

-- ========================
-- INSERTIONS DES DONNÉES
-- ========================

-- Insertion des utilisateurs
INSERT INTO users (name, email, password_hash, role) VALUES
('Admin Principal', 'admin@hopital.com', '$2b$10$YourHashHere', 'admin'),
('Dr. Nono', 'nono@hopital.com', '$2b$10$YourHashHere', 'doctor'),
('Dr. Jean Michel', 'docteur@hopital.com', '$2b$10$YourHashHere', 'doctor'),
('Infirmière Marie', 'infirmiere@hopital.com', '$2b$10$YourHashHere', 'nurse'),
('Secrétaire Sophie', 'secretaire@hopital.com', '$2b$10$YourHashHere', 'secretary'),
('Caissier Pierre', 'caissier@hopital.com', '$2b$10$YourHashHere', 'cashier'),
('Tech Labo Paul', 'labo@hopital.com', '$2b$10$YourHashHere', 'labtech'),
('Pharmacien Marc', 'pharmacie@hopital.com', '$2b$10$YourHashHere', 'pharmacist');

-- Insertion des services médicaux
INSERT INTO services (name, description, price) VALUES 
('Consultation Générale', 'Consultation médicale générale avec un médecin', 5000),
('Consultation Spécialiste', 'Consultation avec un médecin spécialiste', 15000),
('Urgences', 'Prise en charge aux urgences', 10000),
('Radiographie', 'Examen radiologique standard', 20000),
('Échographie', 'Examen échographique', 25000),
('Analyse de sang complète', 'Bilan sanguin complet avec NFS, glycémie, etc.', 15000),
('ECG', 'Électrocardiogramme', 12000),
('Vaccination', 'Service de vaccination standard', 5000),
('Consultation Pédiatrique', 'Consultation spécialisée pour enfants', 10000),
('Consultation Gynécologique', 'Consultation spécialisée en gynécologie', 15000),
('Soins dentaires', 'Consultation et soins dentaires de base', 20000),
('Kinésithérapie', 'Séance de rééducation physique', 12000),
('Consultation Cardiologique', 'Consultation spécialisée en cardiologie', 20000),
('Test COVID-19', 'Test de dépistage COVID-19', 25000),
('Consultation Dermatologique', 'Consultation spécialisée en dermatologie', 15000),
('Consultation Ophtalmologique', 'Examen de la vue et consultation', 15000),
('Hospitalisation Journalière', 'Hospitalisation de jour', 30000),
('Petite Chirurgie', 'Interventions chirurgicales mineures', 50000),
('Consultation Psychiatrique', 'Consultation en santé mentale', 20000),
('Soins Infirmiers', 'Prestations de soins infirmiers', 5000);

-- Insertion des chambres
INSERT INTO rooms (name, service, capacity, price_per_day, category) VALUES
-- Cardiologie
('Cardio-101', 'Cardiologie', 2, 25000, 'standard'),
('Cardio-102', 'Cardiologie', 1, 40000, 'vip'),
('Cardio-Suite', 'Cardiologie', 1, 75000, 'suite'),

-- Pédiatrie
('Ped-201', 'Pédiatrie', 4, 15000, 'standard'),
('Ped-202', 'Pédiatrie', 2, 30000, 'vip'),

-- Chirurgie
('Chir-301', 'Chirurgie', 4, 30000, 'standard'),
('Chir-302', 'Chirurgie', 2, 50000, 'vip'),
('Chir-Suite', 'Chirurgie', 1, 100000, 'suite'),

-- Maternité
('Mat-401', 'Maternité', 4, 20000, 'standard'),
('Mat-402', 'Maternité', 1, 45000, 'vip'),

-- Réanimation
('Rea-501', 'Réanimation', 4, 50000, 'standard'),
('Rea-502', 'Réanimation', 2, 75000, 'vip');

-- Insertion des lits
INSERT INTO beds (room_id, bed_number, additional_price_per_day, features) VALUES
-- Cardiologie
(1, 'A', 0, 'Lit médical standard'),
(1, 'B', 0, 'Lit médical standard'),
(2, 'A', 5000, 'Lit électrique confort, TV privée'),
(3, 'A', 10000, 'Lit premium électrique, TV, Minibar, Vue jardin'),

-- Pédiatrie
(4, 'A', 0, 'Lit enfant standard'),
(4, 'B', 0, 'Lit enfant standard'),
(4, 'C', 0, 'Lit enfant standard'),
(4, 'D', 0, 'Lit enfant standard'),
(5, 'A', 3000, 'Lit enfant électrique, TV'),
(5, 'B', 3000, 'Lit enfant électrique, TV'),

-- Chirurgie
(6, 'A', 0, 'Lit médical post-opératoire'),
(6, 'B', 0, 'Lit médical post-opératoire'),
(6, 'C', 0, 'Lit médical post-opératoire'),
(6, 'D', 0, 'Lit médical post-opératoire'),
(7, 'A', 5000, 'Lit électrique post-op confort'),
(7, 'B', 5000, 'Lit électrique post-op confort'),
(8, 'A', 15000, 'Lit premium post-op, équipement complet'),

-- Maternité
(9, 'A', 0, 'Lit maternité standard'),
(9, 'B', 0, 'Lit maternité standard'),
(9, 'C', 0, 'Lit maternité standard'),
(9, 'D', 0, 'Lit maternité standard'),
(10, 'A', 7000, 'Lit maternité premium, berceau luxe'),

-- Réanimation
(11, 'A', 0, 'Lit médicalisé soins intensifs'),
(11, 'B', 0, 'Lit médicalisé soins intensifs'),
(11, 'C', 0, 'Lit médicalisé soins intensifs'),
(11, 'D', 0, 'Lit médicalisé soins intensifs'),
(12, 'A', 10000, 'Lit réa premium, monitoring avancé'),
(12, 'B', 10000, 'Lit réa premium, monitoring avancé');

-- Insertion des types d'examens de laboratoire
INSERT INTO lab_test_types (name, description, price) VALUES 
('Numération Formule Sanguine', 'Analyse complète du sang', 15000),
('Glycémie', 'Mesure du taux de sucre dans le sang', 5000),
('Créatinine', 'Évaluation de la fonction rénale', 7000),
('Test de Paludisme', 'Recherche de parasites du paludisme', 5000),
('Groupe Sanguin Rhésus', 'Détermination du groupe sanguin', 8000),
('Temps de Saignement', 'Test de coagulation', 6000),
('VIH', 'Test de dépistage du VIH', 12000),
('Hépatite B', 'Recherche du virus de l''hépatite B', 15000),
('Électrolytes', 'Mesure des électrolytes sanguins', 20000),
('Urée Sanguine', 'Mesure de l''urée dans le sang', 8000);

-- Insertion des services pendant hospitalisation
INSERT INTO hospitalisation_services (name, description, price, category) VALUES
('Pose de Perfusion', 'Installation d''une perfusion intraveineuse', 3000, 'nursing_care'),
('Pansement Simple', 'Changement de pansement basique', 2000, 'nursing_care'),
('Pansement Complexe', 'Soin de plaie complexe', 5000, 'nursing_care'),
('Injection IM/IV', 'Administration de médicament par injection', 2000, 'nursing_care'),
('Consultation Spécialiste', 'Visite d''un médecin spécialiste', 15000, 'consultation'),
('ECG au lit', 'Électrocardiogramme en chambre', 12000, 'medical_act'),
('Oxygénothérapie', 'Administration d''oxygène', 8000, 'medical_act'),
('Kinésithérapie en chambre', 'Séance de kinésithérapie', 12000, 'medical_act'),
('Aspiration bronchique', 'Aspiration des sécrétions bronchiques', 5000, 'nursing_care'),
('Surveillance intensive', 'Surveillance rapprochée sur 24h', 20000, 'nursing_care');

-- Insertion des paramètres utilisateur par défaut
INSERT INTO user_settings (user_id, notification_preferences, theme, language, working_hours, specialization, department, phone_number, license_number, signature) VALUES
(1, '{"email": true, "push": true, "sound": false}', 'light', 'fr', '{"start": "07:00", "end": "19:00", "days": [1,2,3,4,5,6]}', 'Administration', 'Direction', '+243 123 000 001', 'ADM-2024-001', 'Admin Principal\nDirecteur Général\nHôpital Central'),
(2, '{"email": true, "push": true, "sound": true}', 'light', 'fr', '{"start": "08:00", "end": "18:00", "days": [1,2,3,4,5]}', 'Médecine Générale', 'Consultation', '+243 123 456 789', 'MD-2024-001', 'Dr. Nono\nMédecin Généraliste\nOrdre des Médecins N° MD-2024-001\nHôpital Central de Kinshasa'),
(3, '{"email": true, "push": true, "sound": true}', 'light', 'fr', '{"start": "08:00", "end": "18:00", "days": [1,2,3,4,5]}', 'Cardiologie', 'Consultation', '+243 123 456 790', 'MD-2024-002', 'Dr. Jean Michel\nMédecin Cardiologue\nOrdre des Médecins N° MD-2024-002\nHôpital Central de Kinshasa'),
(4, '{"email": true, "push": true, "sound": true}', 'light', 'fr', '{"start": "06:00", "end": "18:00", "days": [1,2,3,4,5,6,7]}', 'Soins Infirmiers', 'Hospitalisation', '+243 987 654 321', 'INF-2024-001', NULL),
(5, '{"email": true, "push": false, "sound": false}', 'light', 'fr', '{"start": "08:00", "end": "17:00", "days": [1,2,3,4,5]}', 'Secrétariat Médical', 'Accueil', '+243 111 222 333', 'SEC-2024-001', NULL),
(6, '{"email": true, "push": false, "sound": false}', 'light', 'fr', '{"start": "08:00", "end": "17:00", "days": [1,2,3,4,5]}', 'Gestion Financière', 'Caisse', '+243 444 555 666', 'CASH-2024-001', NULL),
(7, '{"email": true, "push": true, "sound": true}', 'light', 'fr', '{"start": "07:00", "end": "16:00", "days": [1,2,3,4,5]}', 'Analyses Médicales', 'Laboratoire', '+243 777 888 999', 'LAB-2024-001', NULL),
(8, '{"email": true, "push": true, "sound": false}', 'light', 'fr', '{"start": "08:00", "end": "18:00", "days": [1,2,3,4,5]}', 'Pharmacie Hospitalière', 'Pharmacie', '+243 101 202 303', 'PHARM-2024-001', NULL);

-- Insertion des préférences de notification par défaut
INSERT INTO notification_preferences (user_id, category, email_enabled, push_enabled, sound_enabled, priority_threshold) VALUES
-- Admin
(1, 'system', TRUE, TRUE, FALSE, 'normal'),
(1, 'alert', TRUE, TRUE, TRUE, 'high'),
-- Dr. Nono (Médecin principal)
(2, 'patient', TRUE, TRUE, TRUE, 'normal'),
(2, 'lab_result', TRUE, TRUE, TRUE, 'normal'),
(2, 'prescription', TRUE, TRUE, FALSE, 'normal'),
(2, 'appointment', TRUE, TRUE, FALSE, 'normal'),
(2, 'alert', TRUE, TRUE, TRUE, 'high'),
-- Dr. Jean Michel
(3, 'patient', TRUE, TRUE, TRUE, 'normal'),
(3, 'lab_result', TRUE, TRUE, TRUE, 'normal'),
(3, 'prescription', TRUE, TRUE, FALSE, 'normal'),
(3, 'appointment', TRUE, TRUE, FALSE, 'normal'),
(3, 'alert', TRUE, TRUE, TRUE, 'high'),
-- Infirmière
(4, 'patient', TRUE, TRUE, TRUE, 'normal'),
(4, 'alert', TRUE, TRUE, TRUE, 'high'),
(4, 'reminder', TRUE, TRUE, TRUE, 'normal'),
-- Secrétaire
(5, 'appointment', TRUE, FALSE, FALSE, 'normal'),
(5, 'patient', TRUE, FALSE, FALSE, 'normal'),
-- Caissier
(6, 'system', TRUE, FALSE, FALSE, 'normal'),
-- Technicien labo
(7, 'lab_result', TRUE, TRUE, TRUE, 'normal'),
(7, 'alert', TRUE, TRUE, TRUE, 'high'),
-- Pharmacien
(8, 'prescription', TRUE, TRUE, TRUE, 'normal'),
(8, 'alert', TRUE, TRUE, TRUE, 'high');

-- Insertion de notifications de test pour Dr. Nono
INSERT INTO notifications (user_id, type, category, title, message, priority, data) VALUES
(2, 'info', 'patient', 'Nouveau patient assigné', 'Le patient Marie Dupont vous a été assigné pour consultation.', 'normal', '{"patient_id": 1, "appointment_time": "2024-01-20 10:00:00"}'),
(2, 'warning', 'lab_result', 'Résultat critique', 'Résultat de glycémie critique pour le patient Jean Martin (2.5 g/L).', 'high', '{"patient_id": 2, "test_id": 1, "value": "2.5", "normal_range": "0.7-1.1"}'),
(2, 'success', 'prescription', 'Prescription dispensée', 'La prescription pour Paul Durand a été dispensée par la pharmacie.', 'normal', '{"patient_id": 3, "prescription_id": 1}'),
(2, 'urgent', 'alert', 'Patient en urgence', 'Patient en salle d''attente présente des signes de détresse.', 'critical', '{"patient_id": 5, "symptoms": "détresse respiratoire"}'),
(2, 'info', 'appointment', 'Rendez-vous confirmé', 'Rendez-vous de 15h30 avec Mme Kalala confirmé.', 'normal', '{"patient_id": 6, "appointment_time": "15:30"}'),
(3, 'urgent', 'alert', 'Patient en détresse', 'Patient en chambre 101-A présente des signes de détresse respiratoire.', 'critical', '{"room": "101-A", "patient_id": 4, "vital_signs": "critical"}'),
(4, 'info', 'reminder', 'Prise de constantes', 'Rappel: Prise de constantes pour les patients de 14h.', 'normal', '{"task": "vital_signs", "time": "14:00"}'),
(7, 'info', 'lab_result', 'Analyses terminées', '5 analyses de sang ont été terminées et sont prêtes pour validation.', 'normal', '{"completed_tests": 5}'),
(8, 'warning', 'prescription', 'Stock faible', 'Stock de Paracétamol 500mg faible (moins de 10 unités).', 'high', '{"medication": "Paracétamol 500mg", "stock": 8}'),
(1, 'error', 'system', 'Erreur système', 'Problème de connexion avec le serveur de sauvegarde.', 'high', '{"error_code": "BACKUP_001", "timestamp": "2024-01-20 15:30:00"});

-- Insertion d'alertes système
INSERT INTO system_alerts (type, severity, title, message, affected_roles, created_by) VALUES
('maintenance', 'medium', 'Maintenance programmée', 'Maintenance du système prévue dimanche de 2h à 6h du matin.', '["admin", "doctor", "nurse", "secretary", "cashier", "labtech", "pharmacist"]', 1),
('info', 'low', 'Nouvelle fonctionnalité', 'Le module de gestion des allergies est maintenant disponible.', '["doctor", "nurse"]', 1),
('security', 'high', 'Mise à jour sécurité', 'Mise à jour de sécurité importante. Veuillez vous reconnecter.', '["admin"]', 1);

-- Insertion de quelques patients pour les statistiques du Dr. Nono
INSERT INTO patients (patient_number, name, date_of_birth, gender, phone, address) VALUES
('P-2024-001', 'Marie Dupont', '1985-03-15', 'female', '+243 123 111 111', 'Kinshasa, Gombe'),
('P-2024-002', 'Jean Martin', '1978-07-22', 'male', '+243 123 222 222', 'Kinshasa, Kalamu'),
('P-2024-003', 'Paul Durand', '1990-11-08', 'male', '+243 123 333 333', 'Kinshasa, Lemba'),
('P-2024-004', 'Sophie Kalala', '1982-05-30', 'female', '+243 123 444 444', 'Kinshasa, Matete'),
('P-2024-005', 'Pierre Mukendi', '1975-12-12', 'male', '+243 123 555 555', 'Kinshasa, Ngaliema');

-- Insertion de quelques consultations pour Dr. Nono (user_id = 2)
INSERT INTO visits (patient_id, service_id, status) VALUES
(1, 1, 'completed'),
(2, 1, 'completed'),
(3, 1, 'completed'),
(4, 1, 'with_doctor'),
(5, 1, 'registered');

-- Insertion de consultations pour Dr. Nono
INSERT INTO consultations (visit_id, doctor_id, diagnosis, notes) VALUES
(1, 2, 'Hypertension artérielle', 'Patient présente une tension élevée. Prescription d''antihypertenseurs.'),
(2, 2, 'Diabète type 2', 'Glycémie élevée confirmée. Mise sous traitement et suivi diététique.'),
(3, 2, 'Infection respiratoire', 'Toux persistante avec fièvre. Prescription d''antibiotiques.');

-- Insertion de prescriptions pour Dr. Nono
INSERT INTO prescriptions (visit_id, doctor_id, prescription_text, status) VALUES
(1, 2, 'Amlodipine 5mg - 1 comprimé par jour\nHydrochlorothiazide 25mg - 1 comprimé par jour', 'dispensed'),
(2, 2, 'Metformine 500mg - 2 comprimés par jour\nGlibenclamide 5mg - 1 comprimé par jour', 'dispensed'),
(3, 2, 'Amoxicilline 500mg - 3 fois par jour pendant 7 jours\nParacétamol 500mg - si fièvre', 'pending');

-- Insertion de logs d'activité pour Dr. Nono
INSERT INTO activity_logs (user_id, action, entity_type, entity_id, description) VALUES
(2, 'consultation_created', 'consultation', 1, 'Consultation créée pour Marie Dupont'),
(2, 'prescription_created', 'prescription', 1, 'Prescription créée pour Marie Dupont'),
(2, 'consultation_created', 'consultation', 2, 'Consultation créée pour Jean Martin'),
(2, 'prescription_created', 'prescription', 2, 'Prescription créée pour Jean Martin'),
(2, 'consultation_created', 'consultation', 3, 'Consultation créée pour Paul Durand'),
(2, 'prescription_created', 'prescription', 3, 'Prescription créée pour Paul Durand'),
(2, 'patient_viewed', 'patient', 4, 'Dossier patient Sophie Kalala consulté'),
(2, 'patient_viewed', 'patient', 5, 'Dossier patient Pierre Mukendi consulté');

-- ========================
-- TABLES NOTIFICATIONS ET PROFIL
-- ========================

-- Table des notifications
CREATE TABLE IF NOT EXISTS notifications (
    id SERIAL PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    type ENUM('info', 'warning', 'error', 'success', 'urgent') NOT NULL DEFAULT 'info',
    category ENUM('patient', 'appointment', 'lab_result', 'prescription', 'system', 'alert', 'reminder') NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    data JSON,
    is_read BOOLEAN DEFAULT FALSE,
    is_archived BOOLEAN DEFAULT FALSE,
    priority ENUM('low', 'normal', 'high', 'critical') DEFAULT 'normal',
    expires_at TIMESTAMP NULL,
    action_url VARCHAR(500),
    action_label VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    read_at TIMESTAMP NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_notifications_user (user_id),
    INDEX idx_notifications_read (is_read),
    INDEX idx_notifications_type (type),
    INDEX idx_notifications_category (category),
    INDEX idx_notifications_priority (priority),
    INDEX idx_notifications_created (created_at)
);

-- Table des paramètres utilisateur
CREATE TABLE IF NOT EXISTS user_settings (
    id SERIAL PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL UNIQUE,
    notification_preferences JSON DEFAULT '{}',
    theme ENUM('light', 'dark', 'auto') DEFAULT 'light',
    language VARCHAR(10) DEFAULT 'fr',
    timezone VARCHAR(50) DEFAULT 'Africa/Kinshasa',
    dashboard_layout JSON DEFAULT '{}',
    email_notifications BOOLEAN DEFAULT TRUE,
    push_notifications BOOLEAN DEFAULT TRUE,
    sound_notifications BOOLEAN DEFAULT TRUE,
    working_hours JSON DEFAULT '{"start": "08:00", "end": "18:00", "days": [1,2,3,4,5]}',
    signature TEXT,
    avatar_url VARCHAR(500),
    phone_number VARCHAR(20),
    specialization VARCHAR(100),
    license_number VARCHAR(50),
    department VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Table des sessions utilisateur
CREATE TABLE IF NOT EXISTS user_sessions (
    id SERIAL PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    session_token VARCHAR(255) NOT NULL UNIQUE,
    device_info JSON,
    ip_address VARCHAR(45),
    user_agent TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    last_activity TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_sessions_user (user_id),
    INDEX idx_sessions_token (session_token),
    INDEX idx_sessions_active (is_active),
    INDEX idx_sessions_expires (expires_at)
);

-- Table des logs d'activité
CREATE TABLE IF NOT EXISTS activity_logs (
    id SERIAL PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50),
    entity_id BIGINT UNSIGNED,
    description TEXT,
    ip_address VARCHAR(45),
    user_agent TEXT,
    metadata JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_activity_user (user_id),
    INDEX idx_activity_action (action),
    INDEX idx_activity_entity (entity_type, entity_id),
    INDEX idx_activity_created (created_at)
);

-- Table des préférences de notification par type
CREATE TABLE IF NOT EXISTS notification_preferences (
    id SERIAL PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    category ENUM('patient', 'appointment', 'lab_result', 'prescription', 'system', 'alert', 'reminder') NOT NULL,
    email_enabled BOOLEAN DEFAULT TRUE,
    push_enabled BOOLEAN DEFAULT TRUE,
    sound_enabled BOOLEAN DEFAULT TRUE,
    priority_threshold ENUM('low', 'normal', 'high', 'critical') DEFAULT 'normal',
    quiet_hours_start TIME DEFAULT '22:00:00',
    quiet_hours_end TIME DEFAULT '07:00:00',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_category (user_id, category)
);

-- Table des alertes système
CREATE TABLE IF NOT EXISTS system_alerts (
    id SERIAL PRIMARY KEY,
    type ENUM('maintenance', 'security', 'update', 'emergency', 'info') NOT NULL,
    severity ENUM('low', 'medium', 'high', 'critical') NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    affected_roles JSON,
    is_active BOOLEAN DEFAULT TRUE,
    start_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    end_time TIMESTAMP NULL,
    created_by BIGINT UNSIGNED NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id),
    INDEX idx_alerts_active (is_active),
    INDEX idx_alerts_severity (severity),
    INDEX idx_alerts_type (type)
);

-- Réactivation des vérifications de clés étrangères
SET FOREIGN_KEY_CHECKS = 1;

-- Création des index pour optimiser les performances
CREATE INDEX idx_hospitalisations_visit ON hospitalisations(visit_id);
CREATE INDEX idx_hospitalisations_doctor ON hospitalisations(doctor_id);
CREATE INDEX idx_hospitalisations_status ON hospitalisations(status);
CREATE INDEX idx_care_notes_hosp ON care_notes(hospitalisation_id);
CREATE INDEX idx_beds_status ON beds(status);
CREATE INDEX idx_lab_tests_visit ON lab_tests(visit_id);
CREATE INDEX idx_lab_tests_hosp ON lab_tests(hospitalisation_id);
CREATE INDEX idx_lab_tests_type ON lab_tests(test_type_id);
CREATE INDEX idx_lab_tests_status ON lab_tests(status);
CREATE INDEX idx_hosp_bills_status ON hospitalisation_bills(status);
CREATE INDEX idx_bill_items_type ON hospitalisation_bill_items(service_type);
CREATE INDEX idx_hosp_payments_bill ON hospitalisation_payments(bill_id);
CREATE INDEX idx_nurse_assignments_nurse ON nurse_assignments(nurse_id);
CREATE INDEX idx_nurse_assignments_hosp ON nurse_assignments(hospitalisation_id);
CREATE INDEX idx_nurse_assignments_status ON nurse_assignments(status);
CREATE INDEX idx_nursing_followups_hosp ON nursing_followups(hospitalisation_id);
CREATE INDEX idx_nursing_followups_nurse ON nursing_followups(nurse_id);
CREATE INDEX idx_nursing_tasks_hosp ON nursing_tasks(hospitalisation_id);
CREATE INDEX idx_nursing_tasks_nurse ON nursing_tasks(assigned_nurse_id);
CREATE INDEX idx_nursing_tasks_status ON nursing_tasks(status);

