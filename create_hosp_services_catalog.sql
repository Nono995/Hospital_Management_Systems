USE hospital_db;

-- Créer une table catalogue pour les services d'hospitalisation
CREATE TABLE IF NOT EXISTS hospitalisation_services_catalog (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    category VARCHAR(50) DEFAULT 'medical_act',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Ajouter des services typiques d'hospitalisation
INSERT INTO hospitalisation_services_catalog (name, description, price, category) VALUES
('Perfusion intraveineuse', 'Pose et surveillance de perfusion IV', 5000, 'nursing_care'),
('Pansement simple', 'Réfection de pansement simple', 2000, 'nursing_care'),
('Pansement complexe', 'Réfection de pansement complexe ou plaie', 5000, 'nursing_care'),
('Injection intramusculaire', 'Administration de médicament par voie IM', 1500, 'nursing_care'),
('Injection sous-cutanée', 'Administration de médicament par voie SC', 1000, 'nursing_care'),
('Sondage urinaire', 'Pose de sonde urinaire', 8000, 'nursing_care'),
('Oxygénothérapie (par jour)', 'Administration d\'oxygène', 10000, 'respiratory'),
('Monitoring cardiaque (par jour)', 'Surveillance cardiaque continue', 15000, 'monitoring'),
('Radiographie thorax', 'Radio pulmonaire au lit', 20000, 'imaging'),
('Échographie abdominale', 'Échographie au lit du patient', 25000, 'imaging'),
('ECG', 'Électrocardiogramme', 10000, 'diagnostic'),
('Transfusion sanguine', 'Transfusion de produits sanguins', 30000, 'blood_products'),
('Dialyse (séance)', 'Séance d\'hémodialyse', 50000, 'dialysis'),
('Kinésithérapie (séance)', 'Séance de rééducation', 15000, 'rehabilitation'),
('Consultation spécialiste au lit', 'Avis spécialisé au chevet', 20000, 'consultation');

SELECT 'Services d\'hospitalisation créés avec succès!' as Status;
SELECT COUNT(*) as 'Nombre de services' FROM hospitalisation_services_catalog;
