#!/usr/bin/env python3
"""
Script simple de mise à jour de la base de données
"""

import mysql.connector
import os

def update_database():
    """Met à jour la base de données"""
    
    print("🏥 Mise à jour de la base de données...")
    
    try:
        # Configuration simple
        config = {
            'host': 'localhost',
            'user': 'root',
            'password': '',
            'database': 'hospital_db'
        }
        
        # Se connecter à la base de données
        conn = mysql.connector.connect(**config)
        cursor = conn.cursor()
        
        print("✅ Connexion réussie")
        
        # 1. Créer la table lab_test_types si elle n'existe pas
        print("\n🧪 Création table lab_test_types...")
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS lab_test_types (
                id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                description TEXT,
                price DECIMAL(10,2) NOT NULL,
                department VARCHAR(50) DEFAULT 'laboratory',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        conn.commit()
        print("✓ Table lab_test_types créée")
        
        # 2. Créer la table rooms si elle n'existe pas
        print("\n🏠 Création table rooms...")
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS rooms (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(50) NOT NULL,
                service VARCHAR(50) NOT NULL,
                capacity INT NOT NULL DEFAULT 1,
                status ENUM('active', 'maintenance', 'closed') DEFAULT 'active',
                price_per_day DECIMAL(10,2) NOT NULL DEFAULT 0,
                category ENUM('standard', 'vip', 'suite') DEFAULT 'standard',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        conn.commit()
        print("✓ Table rooms créée")
        
        # 3. Créer la table beds si elle n'existe pas
        print("\n🛏️ Création table beds...")
        cursor.execute("""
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
            )
        """)
        conn.commit()
        print("✓ Table beds créée")
        
        # 4. Créer la table hospitalisation_services si elle n'existe pas
        print("\n🏥 Création table hospitalisation_services...")
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS hospitalisation_services (
                id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                description TEXT,
                price DECIMAL(10,2) NOT NULL,
                category ENUM('medical_act', 'consultation', 'nursing_care', 'other') NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        conn.commit()
        print("✓ Table hospitalisation_services créée")
        
        # 5. Vérifier et ajouter les colonnes manquantes à user_settings
        print("\n⚙️ Mise à jour table user_settings...")
        
        # Vérifier les colonnes existantes
        cursor.execute("DESCRIBE user_settings")
        existing_columns = [row[0] for row in cursor.fetchall()]
        
        # Ajouter les colonnes manquantes
        new_columns = [
            ("specialization", "VARCHAR(100)"),
            ("department", "VARCHAR(100)"),
            ("license_number", "VARCHAR(50)"),
            ("signature", "TEXT"),
            ("avatar_url", "VARCHAR(500)")
        ]
        
        for column_name, column_type in new_columns:
            if column_name not in existing_columns:
                try:
                    cursor.execute(f"ALTER TABLE user_settings ADD COLUMN {column_name} {column_type}")
                    conn.commit()
                    print(f"✓ Colonne {column_name} ajoutée")
                except mysql.connector.Error as e:
                    print(f"⚠ Colonne {column_name}: {e}")
        
        # 6. Insérer les données de base
        print("\n📊 Insertion des données de base...")
        
        # Types d'examens de laboratoire
        lab_tests = [
            ('Numération Formule Sanguine', 'Analyse complète du sang', 15000),
            ('Glycémie', 'Mesure du taux de sucre dans le sang', 5000),
            ('Créatinine', 'Évaluation de la fonction rénale', 7000),
            ('Test de Paludisme', 'Recherche de parasites du paludisme', 5000),
            ('Groupe Sanguin Rhésus', 'Détermination du groupe sanguin', 8000)
        ]
        
        for name, description, price in lab_tests:
            try:
                cursor.execute("""
                    INSERT IGNORE INTO lab_test_types (name, description, price) 
                    VALUES (%s, %s, %s)
                """, (name, description, price))
                conn.commit()
            except mysql.connector.Error as e:
                print(f"⚠ Erreur lab_test: {e}")
        
        print("✓ Types d'examens insérés")
        
        # Chambres
        rooms = [
            ('Cardio-101', 'Cardiologie', 2, 25000, 'standard'),
            ('Cardio-102', 'Cardiologie', 1, 40000, 'vip'),
            ('Ped-201', 'Pédiatrie', 4, 15000, 'standard'),
            ('Chir-301', 'Chirurgie', 4, 30000, 'standard'),
            ('Mat-401', 'Maternité', 4, 20000, 'standard')
        ]
        
        for name, service, capacity, price_per_day, category in rooms:
            try:
                cursor.execute("""
                    INSERT IGNORE INTO rooms (name, service, capacity, price_per_day, category) 
                    VALUES (%s, %s, %s, %s, %s)
                """, (name, service, capacity, price_per_day, category))
                conn.commit()
            except mysql.connector.Error as e:
                print(f"⚠ Erreur room: {e}")
        
        print("✓ Chambres insérées")
        
        # Lits (seulement si les chambres existent)
        cursor.execute("SELECT id FROM rooms LIMIT 5")
        room_ids = [row[0] for row in cursor.fetchall()]
        
        if room_ids:
            beds = [
                (room_ids[0], 'A', 0, 'Lit médical standard'),
                (room_ids[0], 'B', 0, 'Lit médical standard'),
                (room_ids[1], 'A', 5000, 'Lit électrique confort'),
                (room_ids[2], 'A', 0, 'Lit enfant standard'),
                (room_ids[2], 'B', 0, 'Lit enfant standard')
            ]
            
            for room_id, bed_number, additional_price, features in beds:
                try:
                    cursor.execute("""
                        INSERT IGNORE INTO beds (room_id, bed_number, additional_price_per_day, features) 
                        VALUES (%s, %s, %s, %s)
                    """, (room_id, bed_number, additional_price, features))
                    conn.commit()
                except mysql.connector.Error as e:
                    print(f"⚠ Erreur bed: {e}")
            
            print("✓ Lits insérés")
        
        # Services d'hospitalisation
        hosp_services = [
            ('Pose de Perfusion', 'Installation d\'une perfusion intraveineuse', 3000, 'nursing_care'),
            ('Pansement Simple', 'Changement de pansement basique', 2000, 'nursing_care'),
            ('Consultation Spécialiste', 'Visite d\'un médecin spécialiste', 15000, 'consultation'),
            ('ECG au lit', 'Électrocardiogramme en chambre', 12000, 'medical_act'),
            ('Surveillance intensive', 'Surveillance rapprochée sur 24h', 20000, 'nursing_care')
        ]
        
        for name, description, price, category in hosp_services:
            try:
                cursor.execute("""
                    INSERT IGNORE INTO hospitalisation_services (name, description, price, category) 
                    VALUES (%s, %s, %s, %s)
                """, (name, description, price, category))
                conn.commit()
            except mysql.connector.Error as e:
                print(f"⚠ Erreur hosp_service: {e}")
        
        print("✓ Services d'hospitalisation insérés")
        
        # 7. Mettre à jour les paramètres utilisateur
        print("\n👥 Mise à jour des paramètres utilisateur...")
        
        user_updates = [
            (2, 'Médecine Générale', 'Consultation', 'MD-2024-001'),
            (3, 'Cardiologie', 'Consultation', 'MD-2024-002'),
            (4, 'Soins Infirmiers', 'Hospitalisation', 'INF-2024-001'),
            (5, 'Secrétariat Médical', 'Accueil', 'SEC-2024-001')
        ]
        
        for user_id, specialization, department, license_number in user_updates:
            try:
                cursor.execute("""
                    UPDATE user_settings 
                    SET specialization = %s, department = %s, license_number = %s
                    WHERE user_id = %s
                """, (specialization, department, license_number, user_id))
                conn.commit()
            except mysql.connector.Error as e:
                print(f"⚠ Erreur user {user_id}: {e}")
        
        print("✓ Paramètres utilisateur mis à jour")
        
        # 8. Résumé final
        print("\n📊 RÉSUMÉ FINAL:")
        
        # Compter les tables
        cursor.execute("SHOW TABLES")
        tables = cursor.fetchall()
        print(f"📋 Tables: {len(tables)}")
        
        # Compter les utilisateurs
        cursor.execute("SELECT COUNT(*) FROM users")
        users_count = cursor.fetchone()[0]
        print(f"👥 Utilisateurs: {users_count}")
        
        # Compter les patients
        cursor.execute("SELECT COUNT(*) FROM patients")
        patients_count = cursor.fetchone()[0]
        print(f"🏥 Patients: {patients_count}")
        
        # Compter les services
        cursor.execute("SELECT COUNT(*) FROM services")
        services_count = cursor.fetchone()[0]
        print(f"🔧 Services: {services_count}")
        
        # Compter les nouvelles tables
        try:
            cursor.execute("SELECT COUNT(*) FROM rooms")
            rooms_count = cursor.fetchone()[0]
            print(f"🏠 Chambres: {rooms_count}")
        except:
            print("🏠 Chambres: 0")
        
        try:
            cursor.execute("SELECT COUNT(*) FROM lab_test_types")
            lab_types_count = cursor.fetchone()[0]
            print(f"🧪 Types de tests: {lab_types_count}")
        except:
            print("🧪 Types de tests: 0")
        
        cursor.close()
        conn.close()
        
        print("\n✅ MISE À JOUR TERMINÉE AVEC SUCCÈS !")
        return True
        
    except mysql.connector.Error as e:
        print(f"❌ Erreur MySQL: {e}")
        return False
    except Exception as e:
        print(f"❌ Erreur inattendue: {e}")
        return False

if __name__ == "__main__":
    success = update_database()
    if success:
        print("\n🎉 Votre base de données est maintenant à jour !")
    else:
        print("\n💥 Échec de la mise à jour !")
