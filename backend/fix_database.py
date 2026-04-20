#!/usr/bin/env python3
"""
Script pour corriger et compléter la base de données hospital_management
"""

import mysql.connector
from mysql.connector import Error
from werkzeug.security import generate_password_hash

def get_connection():
    """Connexion à la base de données"""
    try:
        return mysql.connector.connect(
            host='localhost',
            database='hospital_management',
            user='root',
            password=''
        )
    except Error as e:
        print(f"❌ Erreur de connexion: {e}")
        return None

def fix_database():
    """Corriger et compléter la base de données"""
    
    print("🔧 CORRECTION DE LA BASE DE DONNÉES")
    print("=" * 40)
    
    conn = get_connection()
    if not conn:
        return False
    
    cursor = conn.cursor()
    
    try:
        # 1. Créer la table users
        print("\n1️⃣ Création de la table users...")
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
        print("✅ Table users créée")
        
        # 2. Créer la table medical_appointments
        print("\n2️⃣ Création de la table medical_appointments...")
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
        print("✅ Table medical_appointments créée")
        
        # 3. Insérer un utilisateur admin
        print("\n3️⃣ Création de l'utilisateur admin...")
        admin_password = generate_password_hash('admin123')
        cursor.execute("""
            INSERT IGNORE INTO users (id, name, email, password_hash, role)
            VALUES (1, 'Admin Principal', 'admin@hopital.com', %s, 'admin')
        """, (admin_password,))
        print("✅ Utilisateur admin créé")
        
        # 4. Insérer quelques rendez-vous de test
        print("\n4️⃣ Création de rendez-vous de test...")
        appointments_data = [
            (1, 11, '2025-06-27', '09:00:00', 'scheduled', 'Consultation de routine', 'Patient régulier', 'consultation'),
            (1, 11, '2025-06-28', '14:30:00', 'confirmed', 'Suivi diabète', 'Contrôle glycémique', 'suivi'),
            (2, 12, '2025-06-29', '10:15:00', 'scheduled', 'Contrôle asthme', 'Évaluation traitement', 'controle')
        ]
        
        for apt_data in appointments_data:
            cursor.execute("""
                INSERT IGNORE INTO medical_appointments 
                (patient_id, doctor_id, appointment_date, appointment_time, status, reason, notes, type)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
            """, apt_data)
        
        print("✅ Rendez-vous de test créés")
        
        conn.commit()
        print(f"\n✅ Base de données corrigée avec succès!")
        return True
        
    except Error as e:
        print(f"❌ Erreur: {e}")
        conn.rollback()
        return False
    finally:
        cursor.close()
        conn.close()

def verify_database():
    """Vérifier l'état de la base de données"""
    
    print("\n🔍 VÉRIFICATION DE LA BASE DE DONNÉES")
    print("=" * 40)
    
    conn = get_connection()
    if not conn:
        return False
    
    cursor = conn.cursor()
    
    try:
        # Vérifier les tables principales
        tables = [
            'users', 'patients', 'doctors', 'medical_appointments',
            'patient_antecedents', 'patient_treatments', 'patient_vaccinations',
            'hospitalizations', 'patient_documents'
        ]
        
        for table in tables:
            try:
                cursor.execute(f"SELECT COUNT(*) FROM {table}")
                count = cursor.fetchone()[0]
                print(f"📊 {table}: {count} enregistrements")
            except Error as e:
                print(f"❌ {table}: Table non trouvée - {e}")
        
        # Vérifier les colonnes de la table patients
        print(f"\n📋 Structure de la table patients:")
        cursor.execute("DESCRIBE patients")
        columns = cursor.fetchall()
        for col in columns:
            print(f"   - {col[0]} ({col[1]})")
        
        return True
        
    except Error as e:
        print(f"❌ Erreur vérification: {e}")
        return False
    finally:
        cursor.close()
        conn.close()

if __name__ == "__main__":
    print("🏥 CORRECTION BASE DE DONNÉES HOSPITAL_MANAGEMENT")
    print("=" * 50)
    
    if fix_database():
        verify_database()
        print(f"\n🎉 Base de données prête!")
        print(f"📋 Vous pouvez maintenant tester le dossier médical.")
        print(f"🔐 Connexion: admin@hopital.com / admin123")
    else:
        print(f"\n❌ Échec de la correction")
