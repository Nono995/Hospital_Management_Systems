#!/usr/bin/env python3
"""
Script pour créer une base de données complète avec toutes les tables
"""

import mysql.connector
from mysql.connector import Error

def create_complete_database():
    """Créer toutes les tables nécessaires"""
    
    print("🏗️  CRÉATION BASE DE DONNÉES COMPLÈTE")
    print("=" * 50)
    
    try:
        conn = mysql.connector.connect(
            host='localhost',
            database='hospital_management',
            user='root',
            password=''
        )
        
        cursor = conn.cursor()
        print("✅ Connexion à hospital_management réussie")
        
        # 1. Table patients (déjà créée, mais on s'assure qu'elle est complète)
        print("\n👥 Vérification table patients...")
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS patients (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                phone VARCHAR(20),
                email VARCHAR(255),
                address TEXT,
                date_of_birth DATE,
                gender ENUM('M', 'F', 'Autre'),
                blood_type VARCHAR(10),
                emergency_contact VARCHAR(255),
                emergency_phone VARCHAR(20),
                insurance_number VARCHAR(100),
                insurance_provider VARCHAR(255),
                profession VARCHAR(255),
                marital_status VARCHAR(50),
                nationality VARCHAR(100),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        print("✅ Table patients OK")
        
        # 2. Table doctors
        print("\n👨‍⚕️ Vérification table doctors...")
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
        print("✅ Table doctors OK")
        
        # 3. Table medical_appointments
        print("\n📅 Vérification table medical_appointments...")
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
        print("✅ Table medical_appointments OK")
        
        # 4. Table patient_antecedents
        print("\n📚 Création table patient_antecedents...")
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS patient_antecedents (
                id INT AUTO_INCREMENT PRIMARY KEY,
                patient_id INT NOT NULL,
                category ENUM('personal', 'family', 'surgical', 'allergies') NOT NULL,
                type VARCHAR(255) NOT NULL,
                description TEXT,
                severity ENUM('faible', 'modéré', 'élevé') DEFAULT 'modéré',
                date_recorded DATE DEFAULT (CURRENT_DATE),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
            )
        """)
        print("✅ Table patient_antecedents créée")
        
        # 5. Table patient_treatments
        print("\n💊 Création table patient_treatments...")
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS patient_treatments (
                id INT AUTO_INCREMENT PRIMARY KEY,
                patient_id INT NOT NULL,
                medication VARCHAR(255) NOT NULL,
                dosage VARCHAR(255),
                start_date DATE,
                end_date DATE,
                indication TEXT,
                prescribed_by VARCHAR(255),
                status ENUM('actif', 'terminé', 'suspendu', 'arrêté') DEFAULT 'actif',
                notes TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
            )
        """)
        print("✅ Table patient_treatments créée")
        
        # 6. Table patient_vaccinations
        print("\n💉 Création table patient_vaccinations...")
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS patient_vaccinations (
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
        print("✅ Table patient_vaccinations créée")
        
        # 7. Table hospitalizations
        print("\n🏥 Création table hospitalizations...")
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
                room VARCHAR(50),
                status ENUM('active', 'terminée', 'transférée') DEFAULT 'active',
                notes TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
                FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE SET NULL
            )
        """)
        print("✅ Table hospitalizations créée")
        
        # 8. Table patient_documents
        print("\n📄 Création table patient_documents...")
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS patient_documents (
                id INT AUTO_INCREMENT PRIMARY KEY,
                patient_id INT NOT NULL,
                document_name VARCHAR(255) NOT NULL,
                document_type VARCHAR(100),
                file_path VARCHAR(500),
                upload_date DATE DEFAULT (CURRENT_DATE),
                uploaded_by VARCHAR(255),
                notes TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
            )
        """)
        print("✅ Table patient_documents créée")
        
        conn.commit()
        
        # Vérification finale
        print(f"\n📊 VÉRIFICATION DES TABLES:")
        cursor.execute("SHOW TABLES")
        tables = cursor.fetchall()
        
        for table in tables:
            cursor.execute(f"SELECT COUNT(*) FROM {table[0]}")
            count = cursor.fetchone()[0]
            print(f"   📋 {table[0]}: {count} enregistrements")
        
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
    print("🏥 CRÉATION BASE DE DONNÉES COMPLÈTE")
    print("=" * 60)
    
    if create_complete_database():
        print(f"\n🎉 BASE DE DONNÉES COMPLÈTE CRÉÉE!")
        print(f"✅ Toutes les tables sont prêtes pour les données de test")
        print(f"🚀 Vous pouvez maintenant exécuter restore_all_test_data.py")
    else:
        print(f"\n❌ Échec de la création de la base de données")
