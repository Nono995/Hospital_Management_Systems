-- Script SQL simple pour créer la table allergies
-- À exécuter dans la base de données hospital_db

-- Créer la table allergies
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
    INDEX idx_patient_allergies (patient_id)
);

-- Insérer quelques données de test
INSERT IGNORE INTO allergies (patient_id, allergen, severity, reaction, notes, added_by) VALUES
(1, 'Pénicilline', 'severe', 'Éruption cutanée sévère', 'Réaction documentée lors de la dernière hospitalisation', 'Dr. Martin'),
(1, 'Arachides', 'moderate', 'Gonflement des lèvres', 'Éviter tous les fruits à coque', 'Dr. Martin'),
(2, 'Latex', 'mild', 'Irritation cutanée', 'Utiliser des gants sans latex', 'Dr. Dubois'),
(3, 'Aspirine', 'critical', 'Choc anaphylactique', 'ATTENTION: Réaction très sévère documentée', 'Dr. Martin'),
(4, 'Iode', 'moderate', 'Réaction allergique', 'Éviter les produits de contraste iodés', 'Dr. Martin'),
(5, 'Morphine', 'severe', 'Difficultés respiratoires', 'Utiliser des alternatives pour la douleur', 'Dr. Dubois');

-- Vérifier les données insérées
SELECT 'Allergies créées' as message, COUNT(*) as count FROM allergies;

-- Afficher les allergies par patient
SELECT 
    patient_id,
    COUNT(*) as allergies_count,
    GROUP_CONCAT(CONCAT(allergen, ' (', severity, ')') SEPARATOR ', ') as allergies_list
FROM allergies 
GROUP BY patient_id 
ORDER BY patient_id;
