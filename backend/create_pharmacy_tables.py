#!/usr/bin/env python3
"""
Script pour créer les tables manquantes pour l'espace pharmacie
"""

import mysql.connector
from datetime import datetime

def create_pharmacy_tables():
    """Créer les tables nécessaires pour l'espace pharmacie"""
    
    print("💊 CRÉATION DES TABLES PHARMACIE")
    print("=" * 50)
    
    try:
        # Configuration
        config = {
            'host': 'localhost',
            'user': 'root',
            'password': '',
            'database': 'hospital_db'
        }
        
        # Se connecter à la base de données
        conn = mysql.connector.connect(**config)
        cursor = conn.cursor()
        
        print("✅ Connexion à la base de données réussie")
        
        # 1. Table medications
        print("\n📋 Création de la table medications...")
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS medications (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                generic_name VARCHAR(255),
                brand_name VARCHAR(255),
                dosage VARCHAR(100),
                form VARCHAR(50), -- comprimé, sirop, injection, etc.
                category VARCHAR(100), -- antibiotique, antalgique, etc.
                description TEXT,
                contraindications TEXT,
                side_effects TEXT,
                price DECIMAL(10,2),
                requires_prescription BOOLEAN DEFAULT TRUE,
                active BOOLEAN DEFAULT TRUE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        ''')
        print("✅ Table medications créée")
        
        # 2. Table inventory
        print("\n📦 Création de la table inventory...")
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS inventory (
                id INT AUTO_INCREMENT PRIMARY KEY,
                medication_id INT NOT NULL,
                batch_number VARCHAR(100),
                quantity_in_stock INT NOT NULL DEFAULT 0,
                minimum_stock INT DEFAULT 10,
                expiry_date DATE,
                supplier VARCHAR(255),
                purchase_price DECIMAL(10,2),
                sale_price DECIMAL(10,2),
                location VARCHAR(100), -- étagère, frigo, etc.
                status ENUM('available', 'expired', 'recalled') DEFAULT 'available',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (medication_id) REFERENCES medications(id)
            )
        ''')
        print("✅ Table inventory créée")
        
        # 3. Table drug_interactions
        print("\n⚠️ Création de la table drug_interactions...")
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS drug_interactions (
                id INT AUTO_INCREMENT PRIMARY KEY,
                medication1_id INT NOT NULL,
                medication2_id INT NOT NULL,
                interaction_type ENUM('major', 'moderate', 'minor') DEFAULT 'moderate',
                description TEXT,
                recommendation TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (medication1_id) REFERENCES medications(id),
                FOREIGN KEY (medication2_id) REFERENCES medications(id),
                UNIQUE KEY unique_interaction (medication1_id, medication2_id)
            )
        ''')
        print("✅ Table drug_interactions créée")
        
        # 4. Table prescription_items (détail des prescriptions)
        print("\n📋 Création de la table prescription_items...")
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS prescription_items (
                id INT AUTO_INCREMENT PRIMARY KEY,
                prescription_id BIGINT UNSIGNED NOT NULL,
                medication_id INT,
                medication_name VARCHAR(255) NOT NULL, -- pour les médicaments non référencés
                dosage VARCHAR(100),
                frequency VARCHAR(100),
                duration VARCHAR(100),
                quantity_prescribed INT,
                quantity_dispensed INT DEFAULT 0,
                instructions TEXT,
                substitution_allowed BOOLEAN DEFAULT TRUE,
                dispensed BOOLEAN DEFAULT FALSE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (prescription_id) REFERENCES prescriptions(id),
                FOREIGN KEY (medication_id) REFERENCES medications(id)
            )
        ''')
        print("✅ Table prescription_items créée")
        
        # 5. Table dispensing_log (journal des dispensations)
        print("\n📝 Création de la table dispensing_log...")
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS dispensing_log (
                id INT AUTO_INCREMENT PRIMARY KEY,
                prescription_id BIGINT UNSIGNED NOT NULL,
                prescription_item_id INT,
                pharmacist_id INT NOT NULL,
                patient_id INT NOT NULL,
                medication_id INT,
                quantity_dispensed INT NOT NULL,
                batch_number VARCHAR(100),
                dispensed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                notes TEXT,
                price DECIMAL(10,2),
                INDEX idx_prescription (prescription_id),
                INDEX idx_pharmacist (pharmacist_id),
                INDEX idx_patient (patient_id),
                INDEX idx_medication (medication_id)
            )
        ''')
        print("✅ Table dispensing_log créée")
        
        # Valider les changements
        conn.commit()
        
        # Insérer des données de test
        print("\n📊 Insertion de données de test...")
        
        # Médicaments de base
        medications_data = [
            ('Paracétamol', 'Paracétamol', 'Doliprane', '500mg', 'Comprimé', 'Antalgique', 'Antalgique et antipyrétique', 'Allergie au paracétamol', 'Rares: éruptions cutanées', 2.50, True),
            ('Amoxicilline', 'Amoxicilline', 'Clamoxyl', '1g', 'Comprimé', 'Antibiotique', 'Antibiotique à large spectre', 'Allergie aux pénicillines', 'Troubles digestifs, allergies', 8.90, True),
            ('Aspirine', 'Acide acétylsalicylique', 'Aspégic', '75mg', 'Comprimé', 'Antiagrégant', 'Antiagrégant plaquettaire', 'Ulcère gastrique, allergie', 'Troubles digestifs, saignements', 3.20, True),
            ('Ibuprofène', 'Ibuprofène', 'Advil', '400mg', 'Comprimé', 'Anti-inflammatoire', 'Anti-inflammatoire non stéroïdien', 'Ulcère, insuffisance rénale', 'Troubles digestifs, vertiges', 4.10, True),
            ('Oméprazole', 'Oméprazole', 'Mopral', '20mg', 'Gélule', 'Inhibiteur pompe à protons', 'Traitement de l\'acidité gastrique', 'Hypersensibilité', 'Maux de tête, diarrhée', 6.80, True),
            ('Vitamine C', 'Acide ascorbique', 'Laroscorbine', '500mg', 'Comprimé effervescent', 'Vitamine', 'Supplément vitaminique', 'Calculs rénaux', 'Troubles digestifs à forte dose', 3.50, False),
            ('Doliprane Sirop', 'Paracétamol', 'Doliprane', '2.4%', 'Sirop', 'Antalgique pédiatrique', 'Antalgique pour enfants', 'Allergie au paracétamol', 'Rares: éruptions cutanées', 4.20, False),
            ('Sérum physiologique', 'Chlorure de sodium', 'Gilbert', '0.9%', 'Solution', 'Soin', 'Nettoyage et hydratation', 'Aucune', 'Aucun', 1.80, False)
        ]
        
        for med in medications_data:
            cursor.execute('''
                INSERT INTO medications (name, generic_name, brand_name, dosage, form, category, description, contraindications, side_effects, price, requires_prescription)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            ''', med)
        
        # Stock initial
        inventory_data = [
            (1, 'LOT001', 500, 50, '2025-12-31', 'Pharma Distrib', 1.20, 2.50, 'Étagère A1'),
            (2, 'LOT002', 200, 20, '2025-06-30', 'Pharma Distrib', 4.50, 8.90, 'Étagère A2'),
            (3, 'LOT003', 300, 30, '2026-03-15', 'Pharma Distrib', 1.60, 3.20, 'Étagère A3'),
            (4, 'LOT004', 150, 25, '2025-09-20', 'Pharma Distrib', 2.05, 4.10, 'Étagère A4'),
            (5, 'LOT005', 100, 15, '2025-11-10', 'Pharma Distrib', 3.40, 6.80, 'Étagère B1'),
            (6, 'LOT006', 80, 10, '2025-08-25', 'Pharma Distrib', 1.75, 3.50, 'Étagère C1'),
            (7, 'LOT007', 50, 10, '2025-07-15', 'Pharma Distrib', 2.10, 4.20, 'Frigo'),
            (8, 'LOT008', 200, 20, '2027-01-30', 'Pharma Distrib', 0.90, 1.80, 'Étagère C2')
        ]
        
        for inv in inventory_data:
            cursor.execute('''
                INSERT INTO inventory (medication_id, batch_number, quantity_in_stock, minimum_stock, expiry_date, supplier, purchase_price, sale_price, location)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
            ''', inv)
        
        # Interactions médicamenteuses importantes
        interactions_data = [
            (2, 3, 'moderate', 'Risque d\'augmentation des effets anticoagulants', 'Surveiller les signes de saignement'),
            (3, 4, 'major', 'Risque d\'ulcération gastrique majeur', 'Éviter l\'association, prescrire un protecteur gastrique'),
            (1, 5, 'minor', 'Interaction mineure', 'Pas de précaution particulière')
        ]
        
        for interaction in interactions_data:
            cursor.execute('''
                INSERT INTO drug_interactions (medication1_id, medication2_id, interaction_type, description, recommendation)
                VALUES (%s, %s, %s, %s, %s)
            ''', interaction)
        
        conn.commit()
        cursor.close()
        conn.close()
        
        print("✅ Données de test insérées")
        print("\n" + "=" * 50)
        print("🎉 TABLES PHARMACIE CRÉÉES AVEC SUCCÈS !")
        print("💊 8 médicaments ajoutés")
        print("📦 8 lots en stock")
        print("⚠️ 3 interactions configurées")
        print("=" * 50)
        
        return True
        
    except mysql.connector.Error as e:
        print(f"❌ Erreur MySQL: {e}")
        return False
    except Exception as e:
        print(f"❌ Erreur inattendue: {e}")
        return False

if __name__ == "__main__":
    create_pharmacy_tables()
