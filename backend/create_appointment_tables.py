#!/usr/bin/env python3
"""
Créer les tables pour le système de planning et rendez-vous
"""

import mysql.connector
from datetime import datetime, date, timedelta

def create_appointment_tables():
    """Créer les tables pour le système de planning et rendez-vous"""
    
    print("📅 CRÉATION DES TABLES PLANNING ET RENDEZ-VOUS")
    print("=" * 60)
    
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
        
        # 1. Table doctor_schedules - Planning des médecins
        print("\n📋 Création de la table doctor_schedules...")
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS doctor_schedules (
                id INT AUTO_INCREMENT PRIMARY KEY,
                doctor_id INT NOT NULL,
                day_of_week ENUM('monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday') NOT NULL,
                start_time TIME NOT NULL,
                end_time TIME NOT NULL,
                consultation_duration INT DEFAULT 30, -- en minutes
                break_start TIME,
                break_end TIME,
                max_patients_per_day INT DEFAULT 20,
                is_active BOOLEAN DEFAULT TRUE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                INDEX idx_doctor (doctor_id),
                UNIQUE KEY unique_doctor_day (doctor_id, day_of_week)
            )
        ''')
        print("✅ Table doctor_schedules créée")
        
        # 2. Table medical_appointments - Rendez-vous médicaux
        print("\n📅 Création de la table medical_appointments...")
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS medical_appointments (
                id INT AUTO_INCREMENT PRIMARY KEY,
                patient_id INT NOT NULL,
                doctor_id INT NOT NULL,
                scheduled_by INT NOT NULL, -- ID de la secrétaire qui a pris le RDV
                appointment_date DATE NOT NULL,
                appointment_time TIME NOT NULL,
                duration INT DEFAULT 30, -- en minutes
                type ENUM('consultation', 'follow_up', 'emergency', 'surgery', 'examination') DEFAULT 'consultation',
                status ENUM('scheduled', 'confirmed', 'in_progress', 'completed', 'cancelled', 'no_show') DEFAULT 'scheduled',
                priority ENUM('low', 'normal', 'high', 'urgent') DEFAULT 'normal',
                reason TEXT,
                notes TEXT,
                preparation_notes TEXT, -- Notes pour l'infirmière
                preparation_status ENUM('pending', 'in_progress', 'completed') DEFAULT 'pending',
                prepared_by INT, -- ID de l'infirmière qui a préparé
                prepared_at TIMESTAMP NULL,
                cancelled_by INT,
                cancelled_at TIMESTAMP NULL,
                cancellation_reason TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                INDEX idx_patient (patient_id),
                INDEX idx_doctor (doctor_id),
                INDEX idx_scheduled_by (scheduled_by),
                INDEX idx_prepared_by (prepared_by),
                INDEX idx_cancelled_by (cancelled_by),
                INDEX idx_appointment_date (appointment_date),
                INDEX idx_doctor_date (doctor_id, appointment_date),
                INDEX idx_patient_date (patient_id, appointment_date)
            )
        ''')
        print("✅ Table appointments créée")
        
        # 3. Table doctor_availability - Disponibilités exceptionnelles
        print("\n🗓️ Création de la table doctor_availability...")
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS doctor_availability (
                id INT AUTO_INCREMENT PRIMARY KEY,
                doctor_id INT NOT NULL,
                date DATE NOT NULL,
                start_time TIME,
                end_time TIME,
                is_available BOOLEAN DEFAULT TRUE,
                reason VARCHAR(255), -- congé, formation, urgence, etc.
                type ENUM('available', 'unavailable', 'modified_hours') DEFAULT 'available',
                created_by INT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                INDEX idx_doctor (doctor_id),
                INDEX idx_created_by (created_by),
                UNIQUE KEY unique_doctor_date (doctor_id, date)
            )
        ''')
        print("✅ Table doctor_availability créée")
        
        # 4. Table appointment_notifications - Notifications
        print("\n🔔 Création de la table appointment_notifications...")
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS appointment_notifications (
                id INT AUTO_INCREMENT PRIMARY KEY,
                appointment_id INT NOT NULL,
                recipient_id INT NOT NULL, -- ID de l'utilisateur qui reçoit la notification
                type ENUM('appointment_created', 'appointment_modified', 'appointment_cancelled', 'appointment_reminder', 'preparation_needed', 'patient_arrived') NOT NULL,
                title VARCHAR(255) NOT NULL,
                message TEXT NOT NULL,
                is_read BOOLEAN DEFAULT FALSE,
                read_at TIMESTAMP NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                INDEX idx_appointment_notif (appointment_id),
                INDEX idx_recipient (recipient_id),
                INDEX idx_recipient_unread (recipient_id, is_read)
            )
        ''')
        print("✅ Table appointment_notifications créée")
        
        # 5. Table waiting_queue - File d'attente
        print("\n⏳ Création de la table waiting_queue...")
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS waiting_queue (
                id INT AUTO_INCREMENT PRIMARY KEY,
                appointment_id INT NOT NULL,
                patient_id INT NOT NULL,
                doctor_id INT NOT NULL,
                queue_number INT NOT NULL,
                status ENUM('waiting', 'called', 'in_consultation', 'completed', 'left') DEFAULT 'waiting',
                arrived_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                called_at TIMESTAMP NULL,
                consultation_started_at TIMESTAMP NULL,
                consultation_ended_at TIMESTAMP NULL,
                estimated_wait_time INT, -- en minutes
                notes TEXT,
                INDEX idx_appointment_queue (appointment_id),
                INDEX idx_patient_queue (patient_id),
                INDEX idx_doctor_queue (doctor_id),
                INDEX idx_doctor_status (doctor_id, status),
                INDEX idx_queue_number (doctor_id, queue_number)
            )
        ''')
        print("✅ Table waiting_queue créée")
        
        # Valider les changements
        conn.commit()
        
        # Insérer des données de test
        print("\n📊 Insertion de données de test...")
        
        # Planning par défaut pour les médecins existants
        cursor.execute("SELECT id FROM users WHERE role = 'doctor' LIMIT 3")
        doctors = cursor.fetchall()
        
        if doctors:
            # Planning standard : Lundi-Vendredi 8h-17h avec pause 12h-13h
            for doctor in doctors:
                doctor_id = doctor[0]
                
                # Planning pour chaque jour de la semaine
                days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday']
                for day in days:
                    cursor.execute('''
                        INSERT IGNORE INTO doctor_schedules 
                        (doctor_id, day_of_week, start_time, end_time, consultation_duration, break_start, break_end, max_patients_per_day)
                        VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
                    ''', (doctor_id, day, '08:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16))
            
            print(f"✅ Planning créé pour {len(doctors)} médecins")
            
            # Quelques rendez-vous de test
            cursor.execute("SELECT id FROM patients LIMIT 5")
            patients = cursor.fetchall()
            
            cursor.execute("SELECT id FROM users WHERE role = 'secretary' LIMIT 1")
            secretary = cursor.fetchone()
            
            if patients and secretary:
                secretary_id = secretary[0]
                
                # Rendez-vous pour aujourd'hui et demain
                today = date.today()
                tomorrow = today + timedelta(days=1)
                
                appointments_data = [
                    (patients[0][0], doctors[0][0], secretary_id, today, '09:00:00', 'consultation', 'scheduled', 'normal', 'Consultation de routine'),
                    (patients[1][0], doctors[0][0], secretary_id, today, '09:30:00', 'consultation', 'confirmed', 'normal', 'Suivi traitement'),
                    (patients[2][0], doctors[1][0], secretary_id, today, '10:00:00', 'follow_up', 'scheduled', 'high', 'Contrôle post-opératoire'),
                    (patients[3][0], doctors[0][0], secretary_id, tomorrow, '08:30:00', 'consultation', 'scheduled', 'normal', 'Première consultation'),
                    (patients[4][0], doctors[1][0], secretary_id, tomorrow, '14:00:00', 'examination', 'scheduled', 'urgent', 'Examen urgent')
                ]
                
                for apt_data in appointments_data:
                    cursor.execute('''
                        INSERT INTO appointments 
                        (patient_id, doctor_id, scheduled_by, appointment_date, appointment_time, type, status, priority, reason)
                        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
                    ''', apt_data)
                
                print(f"✅ {len(appointments_data)} rendez-vous de test créés")
        
        conn.commit()
        cursor.close()
        conn.close()
        
        print("\n" + "=" * 60)
        print("🎉 TABLES PLANNING ET RENDEZ-VOUS CRÉÉES AVEC SUCCÈS !")
        print("📅 5 tables créées : schedules, appointments, availability, notifications, waiting_queue")
        print("📊 Données de test insérées")
        print("🔄 Workflow médecin-secrétaire-infirmière prêt")
        print("=" * 60)
        
        return True
        
    except mysql.connector.Error as e:
        print(f"❌ Erreur MySQL: {e}")
        return False
    except Exception as e:
        print(f"❌ Erreur inattendue: {e}")
        return False

if __name__ == "__main__":
    create_appointment_tables()
