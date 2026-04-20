#!/usr/bin/env python3
"""
Script pour ajouter les données de test manquantes aux tables existantes
"""

import mysql.connector
from mysql.connector import Error

def add_missing_test_data():
    """Ajouter les données de test manquantes"""
    
    print("📊 AJOUT DES DONNÉES DE TEST MANQUANTES")
    print("=" * 50)
    
    try:
        conn = mysql.connector.connect(
            host='localhost',
            database='hospital_management',
            user='root',
            password=''
        )
        
        cursor = conn.cursor()
        print("✅ Connexion à la base de données réussie")
        
        # Vérifier les tables existantes
        print("\n📋 Vérification des tables existantes...")
        cursor.execute("SHOW TABLES")
        tables = [table[0] for table in cursor.fetchall()]
        
        for table in tables:
            cursor.execute(f"SELECT COUNT(*) FROM {table}")
            count = cursor.fetchone()[0]
            print(f"   - {table}: {count} enregistrements")
        
        # Créer seulement les tables qui n'existent pas
        missing_tables = []
        
        if 'patient_antecedents' not in tables:
            print("\n📚 Création table patient_antecedents...")
            cursor.execute("""
                CREATE TABLE patient_antecedents (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    patient_id INT NOT NULL,
                    category ENUM('personal', 'family', 'surgical', 'allergies') NOT NULL,
                    type VARCHAR(255) NOT NULL,
                    description TEXT,
                    severity ENUM('faible', 'modere', 'eleve') DEFAULT 'modere',
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
                )
            """)
            missing_tables.append('patient_antecedents')
        
        if 'patient_treatments' not in tables:
            print("\n💊 Création table patient_treatments...")
            cursor.execute("""
                CREATE TABLE patient_treatments (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    patient_id INT NOT NULL,
                    medication VARCHAR(255) NOT NULL,
                    dosage VARCHAR(255),
                    start_date DATE,
                    end_date DATE,
                    indication TEXT,
                    prescribed_by VARCHAR(255),
                    status ENUM('actif', 'termine', 'suspendu', 'arrete') DEFAULT 'actif',
                    notes TEXT,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
                )
            """)
            missing_tables.append('patient_treatments')
        
        if 'patient_vaccinations' not in tables:
            print("\n💉 Création table patient_vaccinations...")
            cursor.execute("""
                CREATE TABLE patient_vaccinations (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    patient_id INT NOT NULL,
                    vaccine_name VARCHAR(255) NOT NULL,
                    date_administered DATE NOT NULL,
                    lot_number VARCHAR(100),
                    manufacturer VARCHAR(255),
                    injection_site VARCHAR(100),
                    administered_by VARCHAR(255),
                    next_dose_date DATE,
                    notes TEXT,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
                )
            """)
            missing_tables.append('patient_vaccinations')
        
        if missing_tables:
            print(f"✅ Tables créées: {', '.join(missing_tables)}")
        else:
            print("✅ Toutes les tables existent déjà")
        
        # Ajouter des données de test simples
        print("\n📚 Ajout d'antécédents de test...")
        if 'patient_antecedents' in missing_tables or True:  # Toujours ajouter
            cursor.execute("DELETE FROM patient_antecedents WHERE patient_id <= 5")
            
            antecedents = [
                (1, 'allergies', 'Allergie arachides', 'Reaction cutanee', 'modere'),
                (1, 'personal', 'Hypertension', 'Diagnostique 2018', 'modere'),
                (2, 'family', 'Diabete familial', 'Pere diabetique', 'modere'),
                (3, 'allergies', 'Allergie penicilline', 'Reaction medicament', 'eleve'),
            ]
            
            for ant in antecedents:
                cursor.execute("""
                    INSERT INTO patient_antecedents 
                    (patient_id, category, type, description, severity)
                    VALUES (%s, %s, %s, %s, %s)
                """, ant)
            
            print(f"   ✅ {len(antecedents)} antécédents ajoutés")
        
        print("\n💊 Ajout de traitements de test...")
        if 'patient_treatments' in missing_tables or True:
            cursor.execute("DELETE FROM patient_treatments WHERE patient_id <= 5")
            
            treatments = [
                (1, 'Lisinopril 10mg', '1 cp matin', '2023-01-01', '2024-01-01', 'Hypertension', 'Dr. Nono', 'actif'),
                (1, 'Aspirine 100mg', '1 cp soir', '2023-06-01', '2024-06-01', 'Prevention', 'Dr. Nono', 'actif'),
                (2, 'Ventoline', '2 bouffees', '2023-03-15', '2024-03-15', 'Asthme', 'Dr. Martin', 'actif'),
                (3, 'Paracetamol', '1 cp x3/j', '2023-11-01', '2023-11-10', 'Douleurs', 'Dr. Kouam', 'termine'),
            ]
            
            for treat in treatments:
                cursor.execute("""
                    INSERT INTO patient_treatments 
                    (patient_id, medication, dosage, start_date, end_date, indication, prescribed_by, status)
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
                """, treat)
            
            print(f"   ✅ {len(treatments)} traitements ajoutés")
        
        print("\n💉 Ajout de vaccinations de test...")
        if 'patient_vaccinations' in missing_tables or True:
            cursor.execute("DELETE FROM patient_vaccinations WHERE patient_id <= 5")
            
            vaccinations = [
                (1, 'COVID-19 Pfizer', '2023-01-15', 'LOT123', 'Pfizer', 'Bras gauche', 'Dr. Nono', '2024-01-15'),
                (1, 'Grippe', '2023-10-01', 'LOT789', 'Sanofi', 'Bras droit', 'Infirmiere', '2024-10-01'),
                (2, 'Hepatite B', '2023-05-20', 'LOT345', 'GSK', 'Bras gauche', 'Dr. Martin', '2028-05-20'),
                (3, 'Tetanos', '2022-08-10', 'LOT901', 'Sanofi', 'Bras droit', 'Dr. Kouam', '2032-08-10'),
            ]
            
            for vacc in vaccinations:
                cursor.execute("""
                    INSERT INTO patient_vaccinations 
                    (patient_id, vaccine_name, date_administered, lot_number, manufacturer, 
                     injection_site, administered_by, next_dose_date)
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
                """, vacc)
            
            print(f"   ✅ {len(vaccinations)} vaccinations ajoutées")
        
        conn.commit()
        
        # Vérification finale
        print(f"\n📊 VÉRIFICATION FINALE:")
        test_tables = ['patient_antecedents', 'patient_treatments', 'patient_vaccinations']
        
        for table in test_tables:
            try:
                cursor.execute(f"SELECT COUNT(*) FROM {table}")
                count = cursor.fetchone()[0]
                print(f"   📋 {table}: {count} enregistrements")
            except:
                print(f"   ❌ {table}: Table non trouvée")
        
        return True
        
    except Error as e:
        print(f"❌ Erreur: {e}")
        return False
    finally:
        if 'cursor' in locals():
            cursor.close()
        if 'conn' in locals():
            conn.close()

if __name__ == "__main__":
    print("🏥 AJOUT DONNÉES DE TEST MANQUANTES")
    print("=" * 60)
    
    if add_missing_test_data():
        print(f"\n🎉 DONNÉES DE TEST AJOUTÉES!")
        print(f"=" * 40)
        print(f"✅ Données disponibles pour le dossier médical:")
        print(f"")
        print(f"📚 Antécédents médicaux")
        print(f"💊 Traitements en cours")
        print(f"💉 Carnet de vaccination")
        print(f"")
        print(f"🔐 Connectez-vous pour voir les données:")
        print(f"   👨‍⚕️ Dr. Nono: bcnono@udm.cm / admin123")
        print(f"   🌐 http://localhost:3000/login")
        
    else:
        print(f"\n❌ Échec de l'ajout des données")
