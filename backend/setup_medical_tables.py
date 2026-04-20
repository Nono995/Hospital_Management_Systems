#!/usr/bin/env python3
"""
Script pour créer les tables du dossier médical complet
"""

import mysql.connector
from mysql.connector import Error

def get_db_connection(create_db=False):
    """Connexion à la base de données"""
    try:
        if create_db:
            # Connexion sans spécifier de base de données pour la créer
            connection = mysql.connector.connect(
                host='localhost',
                user='root',
                password=''  # Ajustez selon votre configuration
            )
        else:
            connection = mysql.connector.connect(
                host='localhost',
                database='hospital_management',
                user='root',
                password=''  # Ajustez selon votre configuration
            )
        return connection
    except Error as e:
        print(f"❌ Erreur de connexion à MySQL: {e}")
        return None

def create_database():
    """Créer la base de données si elle n'existe pas"""
    connection = get_db_connection(create_db=True)
    if not connection:
        return False

    cursor = connection.cursor()

    try:
        print("🗄️  Création de la base de données hospital_management...")
        cursor.execute("CREATE DATABASE IF NOT EXISTS hospital_management")
        cursor.execute("USE hospital_management")

        # Créer la table patients de base si elle n'existe pas
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS patients (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                phone VARCHAR(20),
                email VARCHAR(255),
                address TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)

        # Créer la table doctors de base si elle n'existe pas
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS doctors (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                specialization VARCHAR(255),
                phone VARCHAR(20),
                email VARCHAR(255),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)

        # Créer la table users pour l'authentification
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                email VARCHAR(255) UNIQUE NOT NULL,
                password_hash VARCHAR(255) NOT NULL,
                role ENUM('admin', 'doctor', 'secretary') DEFAULT 'doctor',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)

        # Créer la table medical_appointments
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS medical_appointments (
                id INT AUTO_INCREMENT PRIMARY KEY,
                patient_id INT NOT NULL,
                doctor_id INT NOT NULL,
                appointment_date DATE NOT NULL,
                appointment_time TIME,
                status ENUM('scheduled', 'confirmed', 'in_progress', 'completed', 'cancelled') DEFAULT 'scheduled',
                reason TEXT,
                notes TEXT,
                type VARCHAR(100) DEFAULT 'consultation',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
                FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE
            )
        """)

        # Insérer quelques patients et médecins de test
        cursor.execute("""
            INSERT IGNORE INTO patients (id, name, phone, email, address) VALUES
            (1, 'Kenne Cedric', '+237123456789', 'kenne@email.com', 'Yaoundé, Cameroun'),
            (2, 'Mballa Sarah', '+237987654321', 'mballa@email.com', 'Douala, Cameroun')
        """)

        cursor.execute("""
            INSERT IGNORE INTO doctors (id, name, specialization, phone, email) VALUES
            (11, 'Dr. Martin', 'Cardiologie', '+237111111111', 'martin@hopital.com'),
            (12, 'Dr. Dubois', 'Pneumologie', '+237222222222', 'dubois@hopital.com')
        """)

        connection.commit()
        print("✅ Base de données créée avec succès!")
        return True

    except Error as e:
        print(f"❌ Erreur lors de la création de la base de données: {e}")
        return False
    finally:
        cursor.close()
        connection.close()

def create_medical_tables():
    """Créer toutes les tables du dossier médical"""
    
    connection = get_db_connection()
    if not connection:
        return False
    
    cursor = connection.cursor()
    
    try:
        print("🏥 Création des tables du dossier médical...")
        
        # Table pour les antécédents médicaux
        print("📚 Création de la table patient_antecedents...")
        cursor.execute("""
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
            )
        """)
        
        # Table pour les traitements actuels
        print("💊 Création de la table patient_treatments...")
        cursor.execute("""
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
            )
        """)
        
        # Table pour les vaccinations
        print("💉 Création de la table patient_vaccinations...")
        cursor.execute("""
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
            )
        """)
        
        # Table pour les hospitalisations
        print("🏥 Création de la table hospitalizations...")
        cursor.execute("""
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
            )
        """)
        
        # Table pour les documents médicaux
        print("📄 Création de la table patient_documents...")
        cursor.execute("""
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
            )
        """)
        
        print("👤 Ajout de colonnes à la table patients...")
        # Ajouter des colonnes à la table patients (ignorer les erreurs si elles existent déjà)
        additional_columns = [
            "ADD COLUMN date_of_birth DATE",
            "ADD COLUMN gender ENUM('M', 'F', 'Autre')",
            "ADD COLUMN blood_type VARCHAR(10)",
            "ADD COLUMN emergency_contact VARCHAR(255)",
            "ADD COLUMN emergency_phone VARCHAR(20)",
            "ADD COLUMN insurance_number VARCHAR(100)",
            "ADD COLUMN insurance_provider VARCHAR(255)",
            "ADD COLUMN profession VARCHAR(255)",
            "ADD COLUMN marital_status VARCHAR(50)",
            "ADD COLUMN nationality VARCHAR(100)"
        ]
        
        for column in additional_columns:
            try:
                cursor.execute(f"ALTER TABLE patients {column}")
            except Error as e:
                if "Duplicate column name" not in str(e):
                    print(f"⚠️  Avertissement pour {column}: {e}")
        
        connection.commit()
        print("✅ Tables créées avec succès!")
        
        return True
        
    except Error as e:
        print(f"❌ Erreur lors de la création des tables: {e}")
        connection.rollback()
        return False
    finally:
        cursor.close()
        connection.close()

def insert_sample_data():
    """Insérer des données de test"""
    
    connection = get_db_connection()
    if not connection:
        return False
    
    cursor = connection.cursor()
    
    try:
        print("📝 Insertion des données de test...")
        
        # Données de test pour les antécédents
        antecedents_data = [
            (1, 'personal', 'Diabète Type 2', 'Diabète diagnostiqué en 2020, bien contrôlé sous metformine', '2020-03-15', 'medium', 'Contrôle glycémique régulier nécessaire'),
            (1, 'family', 'Hypertension', 'Père hypertendu, mère diabétique', None, 'medium', 'Surveillance cardiovasculaire recommandée'),
            (1, 'surgical', 'Appendicectomie', 'Appendicectomie en urgence', '2018-07-22', 'low', 'Aucune complication post-opératoire'),
            (2, 'personal', 'Asthme', 'Asthme allergique depuis l\'enfance', '2010-01-01', 'medium', 'Traitement de fond par corticoïdes inhalés')
        ]
        
        cursor.executemany("""
            INSERT IGNORE INTO patient_antecedents 
            (patient_id, category, type, description, date, severity, notes) 
            VALUES (%s, %s, %s, %s, %s, %s, %s)
        """, antecedents_data)
        
        # Données de test pour les traitements
        treatments_data = [
            (1, 'Metformine', '500mg', '2 fois par jour', 'Traitement au long cours', '2020-03-15', None, 'Dr. Martin', 'active', 'À prendre pendant les repas'),
            (1, 'Lisinopril', '10mg', '1 fois par jour', 'Traitement au long cours', '2021-01-10', None, 'Dr. Martin', 'active', 'À prendre le matin'),
            (2, 'Ventoline', '100mcg', 'Au besoin', 'Traitement de crise', '2023-01-01', None, 'Dr. Dubois', 'active', 'Maximum 8 bouffées par jour')
        ]
        
        cursor.executemany("""
            INSERT IGNORE INTO patient_treatments 
            (patient_id, medication, dosage, frequency, duration, start_date, end_date, prescribed_by, status, instructions) 
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
        """, treatments_data)
        
        # Données de test pour les vaccinations
        vaccinations_data = [
            (1, 'COVID-19', '2023-01-15', 'CV123456', 'Pfizer', 'Bras gauche', 'Infirmière Marie', '2024-01-15', 'Aucune réaction adverse'),
            (1, 'Tétanos', '2022-06-10', 'TET789', 'Sanofi', 'Bras droit', 'Dr. Martin', '2032-06-10', 'Rappel dans 10 ans'),
            (2, 'Fièvre Jaune', '2023-03-20', 'FJ456789', 'Institut Pasteur', 'Bras gauche', 'Dr. Dubois', None, 'Vaccination obligatoire pour voyage')
        ]
        
        cursor.executemany("""
            INSERT IGNORE INTO patient_vaccinations 
            (patient_id, vaccine, date, lot, manufacturer, site, administered_by, next_due, notes) 
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
        """, vaccinations_data)
        
        # Données de test pour les hospitalisations
        hospitalizations_data = [
            (1, 11, 'Cardiologie', '2023-05-10', '2023-05-15', 'Douleurs thoraciques', 'Syndrome coronarien aigu', None, 'C201', 'discharged', 'urgent', None, 'Stable, amélioration', None, None, None, None, 'Suivi cardiologique nécessaire', None, None),
            (2, 12, 'Pneumologie', '2023-08-22', None, 'Crise d\'asthme sévère', 'Asthme aigu sévère', None, 'P105', 'active', 'emergency', None, None, None, None, None, None, 'Patient sous surveillance continue', None, None)
        ]
        
        cursor.executemany("""
            INSERT IGNORE INTO hospitalizations 
            (patient_id, doctor_id, service, admission_date, discharge_date, admission_reason, diagnosis, secondary_diagnosis, room, status, urgency, discharge_reason, discharge_condition, follow_up_instructions, treatments, procedures, complications, notes, attending_physician, consulting_physicians) 
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
        """, hospitalizations_data)
        
        # Mettre à jour les informations personnelles des patients
        cursor.execute("""
            UPDATE patients SET 
                date_of_birth = '1985-03-15',
                gender = 'M',
                blood_type = 'A+',
                emergency_contact = 'Marie Kenne',
                emergency_phone = '+237654321098',
                profession = 'Enseignant',
                marital_status = 'Marié',
                nationality = 'Camerounaise'
            WHERE id = 1
        """)
        
        cursor.execute("""
            UPDATE patients SET 
                date_of_birth = '1990-07-22',
                gender = 'F',
                blood_type = 'O+',
                emergency_contact = 'Paul Mballa',
                emergency_phone = '+237698765432',
                profession = 'Infirmière',
                marital_status = 'Célibataire',
                nationality = 'Camerounaise'
            WHERE id = 2
        """)
        
        connection.commit()
        print("✅ Données de test insérées avec succès!")
        
        return True
        
    except Error as e:
        print(f"❌ Erreur lors de l'insertion des données: {e}")
        connection.rollback()
        return False
    finally:
        cursor.close()
        connection.close()

def create_indexes():
    """Créer les index pour améliorer les performances"""
    
    connection = get_db_connection()
    if not connection:
        return False
    
    cursor = connection.cursor()
    
    try:
        print("🔍 Création des index...")
        
        indexes = [
            "CREATE INDEX IF NOT EXISTS idx_patient_antecedents_patient_id ON patient_antecedents(patient_id)",
            "CREATE INDEX IF NOT EXISTS idx_patient_antecedents_category ON patient_antecedents(category)",
            "CREATE INDEX IF NOT EXISTS idx_patient_treatments_patient_id ON patient_treatments(patient_id)",
            "CREATE INDEX IF NOT EXISTS idx_patient_treatments_status ON patient_treatments(status)",
            "CREATE INDEX IF NOT EXISTS idx_patient_vaccinations_patient_id ON patient_vaccinations(patient_id)",
            "CREATE INDEX IF NOT EXISTS idx_hospitalizations_patient_id ON hospitalizations(patient_id)",
            "CREATE INDEX IF NOT EXISTS idx_hospitalizations_status ON hospitalizations(status)",
            "CREATE INDEX IF NOT EXISTS idx_patient_documents_patient_id ON patient_documents(patient_id)",
            "CREATE INDEX IF NOT EXISTS idx_patient_documents_category ON patient_documents(category)"
        ]
        
        for index in indexes:
            cursor.execute(index)
        
        connection.commit()
        print("✅ Index créés avec succès!")
        
        return True
        
    except Error as e:
        print(f"❌ Erreur lors de la création des index: {e}")
        return False
    finally:
        cursor.close()
        connection.close()

if __name__ == "__main__":
    print("🏥 CONFIGURATION DU DOSSIER MÉDICAL COMPLET")
    print("=" * 50)

    # Créer la base de données d'abord
    if create_database():
        print()

        # Créer les tables
        if create_medical_tables():
            print()

            # Insérer les données de test
            if insert_sample_data():
                print()

                # Créer les index
                if create_indexes():
                    print()
                    print("🎉 Configuration terminée avec succès!")
                    print("📋 Le dossier médical complet est maintenant prêt à être utilisé.")
                    print()
                    print("📊 Tables créées:")
                    print("   - patient_antecedents (antécédents médicaux)")
                    print("   - patient_treatments (traitements actuels)")
                    print("   - patient_vaccinations (carnet de vaccination)")
                    print("   - hospitalizations (historique des hospitalisations)")
                    print("   - patient_documents (documents médicaux)")
                    print()
                    print("👤 Colonnes ajoutées à la table patients:")
                    print("   - Informations personnelles complètes")
                    print("   - Contact d'urgence")
                    print("   - Assurance maladie")
                    print()
                    print("🚀 Vous pouvez maintenant tester le dossier médical complet!")
                else:
                    print("❌ Erreur lors de la création des index")
            else:
                print("❌ Erreur lors de l'insertion des données de test")
        else:
            print("❌ Erreur lors de la création des tables")
    else:
        print("❌ Erreur lors de la création de la base de données")
