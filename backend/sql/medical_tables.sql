-- Script SQL pour créer les tables médicales
-- À exécuter dans la base de données hospital_db

-- Table des allergies
CREATE TABLE IF NOT EXISTS allergies (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    allergen VARCHAR(255) NOT NULL,
    severity ENUM('mild', 'moderate', 'severe', 'critical') DEFAULT 'moderate',
    reaction TEXT,
    notes TEXT,
    added_by VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
    INDEX idx_patient_allergies (patient_id),
    INDEX idx_severity (severity)
);

-- Table de l'historique médical
CREATE TABLE IF NOT EXISTS medical_history (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    event_type ENUM('consultation', 'hospitalisation', 'examen', 'urgence') NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    diagnosis TEXT,
    notes TEXT,
    doctor_name VARCHAR(255),
    event_date DATETIME NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
    INDEX idx_patient_history (patient_id),
    INDEX idx_event_type (event_type),
    INDEX idx_event_date (event_date)
);

-- Table des résultats de laboratoire
CREATE TABLE IF NOT EXISTS lab_results (
    id INT AUTO_INCREMENT PRIMARY KEY,
    lab_test_id INT NOT NULL,
    parameter_name VARCHAR(255) NOT NULL,
    value VARCHAR(100),
    unit VARCHAR(50),
    normal_range VARCHAR(100),
    status ENUM('normal', 'high', 'low', 'critical') DEFAULT 'normal',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (lab_test_id) REFERENCES lab_tests(id) ON DELETE CASCADE,
    INDEX idx_lab_test_results (lab_test_id),
    INDEX idx_parameter (parameter_name),
    INDEX idx_status (status)
);

-- Table des certificats médicaux
CREATE TABLE IF NOT EXISTS medical_certificates (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    doctor_id INT NOT NULL,
    certificate_type ENUM('medical', 'workStop', 'fitness', 'contraindication', 'pregnancy') NOT NULL,
    reason TEXT,
    duration VARCHAR(100),
    start_date DATE,
    end_date DATE,
    restrictions TEXT,
    notes TEXT,
    return_to_work BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_patient_certificates (patient_id),
    INDEX idx_doctor_certificates (doctor_id),
    INDEX idx_certificate_type (certificate_type)
);

-- Insérer des données de test pour les allergies
INSERT INTO allergies (patient_id, allergen, severity, reaction, notes, added_by) VALUES
(1, 'Pénicilline', 'severe', 'Éruption cutanée sévère', 'Réaction documentée lors de la dernière hospitalisation', 'Dr. Martin'),
(1, 'Arachides', 'moderate', 'Gonflement des lèvres', 'Éviter tous les fruits à coque', 'Dr. Martin'),
(2, 'Latex', 'mild', 'Irritation cutanée', 'Utiliser des gants sans latex', 'Dr. Dubois'),
(3, 'Aspirine', 'critical', 'Choc anaphylactique', 'ATTENTION: Réaction très sévère documentée', 'Dr. Martin');

-- Insérer des données de test pour l'historique médical
INSERT INTO medical_history (patient_id, event_type, title, description, diagnosis, notes, doctor_name, event_date) VALUES
(1, 'consultation', 'Consultation de routine', 'Contrôle annuel', 'État général satisfaisant', 'Patient en bonne santé, continuer le traitement préventif', 'Dr. Martin', DATE_SUB(NOW(), INTERVAL 30 DAY)),
(1, 'examen', 'Bilan sanguin complet', 'Analyses de routine', 'Résultats dans les normes', 'Cholestérol légèrement élevé, surveiller', 'Dr. Martin', DATE_SUB(NOW(), INTERVAL 15 DAY)),
(1, 'hospitalisation', 'Chirurgie appendicite', 'Appendicectomie d\'urgence', 'Appendicite aiguë', 'Intervention réussie, suites opératoires simples', 'Dr. Dubois', DATE_SUB(NOW(), INTERVAL 90 DAY)),
(2, 'consultation', 'Consultation cardiologie', 'Suivi hypertension', 'Hypertension contrôlée', 'Tension stable sous traitement', 'Dr. Cardio', DATE_SUB(NOW(), INTERVAL 20 DAY)),
(2, 'urgence', 'Urgence douleur thoracique', 'Douleur thoracique aiguë', 'Faux angor - stress', 'ECG normal, enzymes cardiaques normales', 'Dr. Urgence', DATE_SUB(NOW(), INTERVAL 60 DAY)),
(3, 'consultation', 'Consultation diabétologie', 'Suivi diabète type 2', 'Diabète bien équilibré', 'HbA1c à 6.8%, continuer le traitement', 'Dr. Diabeto', DATE_SUB(NOW(), INTERVAL 10 DAY));

-- Insérer des données de test pour les résultats de laboratoire
-- D'abord, s'assurer qu'il y a des tests de labo
INSERT IGNORE INTO lab_tests (visit_id, test_type, status, created_at) VALUES
(1, 'Hémogramme complet', 'completed', DATE_SUB(NOW(), INTERVAL 7 DAY)),
(1, 'Bilan lipidique', 'completed', DATE_SUB(NOW(), INTERVAL 7 DAY)),
(2, 'Glycémie', 'completed', DATE_SUB(NOW(), INTERVAL 5 DAY)),
(3, 'Fonction rénale', 'pending', DATE_SUB(NOW(), INTERVAL 2 DAY));

-- Insérer les résultats pour ces tests
INSERT INTO lab_results (lab_test_id, parameter_name, value, unit, normal_range, status) VALUES
-- Hémogramme complet (lab_test_id = 1)
(1, 'Hémoglobine', '13.2', 'g/dL', '12.0-16.0', 'normal'),
(1, 'Globules blancs', '8500', '/mm³', '4000-10000', 'normal'),
(1, 'Plaquettes', '180000', '/mm³', '150000-400000', 'normal'),
(1, 'Hématocrite', '39', '%', '36-46', 'normal'),

-- Bilan lipidique (lab_test_id = 2)
(2, 'Cholestérol total', '2.8', 'g/L', '<2.0', 'high'),
(2, 'HDL', '0.45', 'g/L', '>0.4', 'normal'),
(2, 'LDL', '1.8', 'g/L', '<1.6', 'high'),
(2, 'Triglycérides', '1.2', 'g/L', '<1.5', 'normal'),

-- Glycémie (lab_test_id = 3)
(3, 'Glucose', '1.8', 'g/L', '0.7-1.1', 'critical'),
(3, 'HbA1c', '8.5', '%', '<7.0', 'high');

-- Insérer des données de test pour les certificats médicaux
INSERT INTO medical_certificates (patient_id, doctor_id, certificate_type, reason, duration, start_date, end_date, restrictions, notes, return_to_work) VALUES
(1, 1, 'workStop', 'Récupération post-opératoire appendicectomie', '15 jours', DATE_SUB(NOW(), INTERVAL 10 DAY), DATE_ADD(NOW(), INTERVAL 5 DAY), 'Pas de port de charges lourdes', 'Contrôle dans 1 semaine', TRUE),
(2, 1, 'medical', 'Certificat médical pour activité sportive', NULL, NOW(), NULL, 'Aucune restriction', 'Apte à la pratique sportive', FALSE),
(3, 1, 'contraindication', 'Contre-indication temporaire effort intense', '1 mois', NOW(), DATE_ADD(NOW(), INTERVAL 30 DAY), 'Éviter les efforts intenses', 'Réévaluation dans 1 mois', FALSE);

-- Vérification des données insérées
SELECT 'Allergies' as table_name, COUNT(*) as count FROM allergies
UNION ALL
SELECT 'Historique médical', COUNT(*) FROM medical_history
UNION ALL
SELECT 'Résultats labo', COUNT(*) FROM lab_results
UNION ALL
SELECT 'Certificats médicaux', COUNT(*) FROM medical_certificates;

-- Afficher un résumé des données par patient
SELECT 
    p.id,
    p.name,
    COUNT(DISTINCT a.id) as allergies_count,
    COUNT(DISTINCT mh.id) as history_count,
    COUNT(DISTINCT mc.id) as certificates_count
FROM patients p
LEFT JOIN allergies a ON p.id = a.patient_id
LEFT JOIN medical_history mh ON p.id = mh.patient_id
LEFT JOIN medical_certificates mc ON p.id = mc.patient_id
GROUP BY p.id, p.name
ORDER BY p.id;
