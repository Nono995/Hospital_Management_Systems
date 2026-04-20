#!/usr/bin/env python3
"""
Peupler les tables de rendez-vous avec des données de test
"""

import mysql.connector
from datetime import datetime, date, timedelta

def populate_appointment_data():
    """Peupler les tables avec des données de test"""
    
    print("📅 PEUPLEMENT DES DONNÉES DE RENDEZ-VOUS")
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
        cursor = conn.cursor(dictionary=True)
        
        # 1. Récupérer les médecins existants
        cursor.execute("SELECT id, name FROM users WHERE role = 'doctor' LIMIT 3")
        doctors = cursor.fetchall()
        print(f"👨‍⚕️ Médecins trouvés: {len(doctors)}")
        
        # 2. Récupérer les patients existants
        cursor.execute("SELECT id, name FROM patients LIMIT 10")
        patients = cursor.fetchall()
        print(f"👤 Patients trouvés: {len(patients)}")
        
        # 3. Récupérer une secrétaire
        cursor.execute("SELECT id, name FROM users WHERE role = 'secretary' LIMIT 1")
        secretary = cursor.fetchone()
        print(f"👩‍💼 Secrétaire: {secretary['name'] if secretary else 'Aucune'}")
        
        if not doctors or not patients or not secretary:
            print("❌ Données insuffisantes pour créer les rendez-vous")
            return False
        
        # 4. Créer les plannings des médecins
        print("\n📋 Création des plannings médecins...")
        for doctor in doctors:
            doctor_id = doctor['id']
            
            # Planning standard : Lundi-Vendredi 8h-17h
            days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday']
            for day in days:
                cursor.execute('''
                    INSERT IGNORE INTO doctor_schedules 
                    (doctor_id, day_of_week, start_time, end_time, consultation_duration, break_start, break_end, max_patients_per_day)
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
                ''', (doctor_id, day, '08:00:00', '17:00:00', 30, '12:00:00', '13:00:00', 16))
            
            print(f"   ✅ Planning créé pour Dr. {doctor['name']}")
        
        # 5. Créer des rendez-vous de test
        print("\n📅 Création des rendez-vous...")
        
        today = date.today()
        tomorrow = today + timedelta(days=1)
        day_after = today + timedelta(days=2)
        
        # Utiliser seulement les médecins disponibles
        doctor1_id = doctors[0]['id']
        doctor2_id = doctors[1]['id'] if len(doctors) > 1 else doctors[0]['id']

        appointments_data = [
            # Aujourd'hui
            (patients[0]['id'], doctor1_id, secretary['id'], today, '09:00:00', 30, 'consultation', 'confirmed', 'normal', 'Consultation de routine'),
            (patients[1]['id'], doctor1_id, secretary['id'], today, '09:30:00', 30, 'follow_up', 'scheduled', 'normal', 'Suivi traitement hypertension'),
            (patients[2]['id'], doctor2_id, secretary['id'], today, '10:00:00', 30, 'consultation', 'in_progress', 'high', 'Douleurs abdominales'),
            (patients[3]['id'], doctor1_id, secretary['id'], today, '14:00:00', 30, 'examination', 'scheduled', 'urgent', 'Contrôle post-opératoire'),

            # Demain
            (patients[4]['id'], doctor1_id, secretary['id'], tomorrow, '08:30:00', 30, 'consultation', 'scheduled', 'normal', 'Première consultation'),
            (patients[5]['id'], doctor2_id, secretary['id'], tomorrow, '09:00:00', 30, 'follow_up', 'scheduled', 'normal', 'Suivi diabète'),
            (patients[6]['id'], doctor2_id, secretary['id'], tomorrow, '10:30:00', 45, 'surgery', 'confirmed', 'high', 'Intervention chirurgicale mineure'),
            (patients[7]['id'], doctor1_id, secretary['id'], tomorrow, '15:00:00', 30, 'consultation', 'scheduled', 'normal', 'Consultation pédiatrique'),

            # Après-demain
            (patients[8]['id'], doctor2_id, secretary['id'], day_after, '09:00:00', 30, 'consultation', 'scheduled', 'normal', 'Bilan de santé'),
            (patients[9]['id'], doctor1_id, secretary['id'], day_after, '11:00:00', 30, 'examination', 'scheduled', 'normal', 'Examen de routine')
        ]
        
        for apt_data in appointments_data:
            cursor.execute('''
                INSERT INTO medical_appointments
                (patient_id, doctor_id, scheduled_by, appointment_date, appointment_time, duration, type, status, priority, reason)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            ''', apt_data)
        
        print(f"✅ {len(appointments_data)} rendez-vous créés")
        
        # 6. Créer quelques notifications
        print("\n🔔 Création des notifications...")
        
        # Récupérer les IDs des rendez-vous créés
        cursor.execute("SELECT id, patient_id, doctor_id FROM medical_appointments ORDER BY id DESC LIMIT 5")
        recent_appointments = cursor.fetchall()
        
        notifications_data = []
        for apt in recent_appointments:
            # Notification pour le médecin
            notifications_data.append((
                apt['id'], 
                apt['doctor_id'], 
                'appointment_created',
                'Nouveau rendez-vous',
                f'Un nouveau rendez-vous a été programmé pour le patient ID {apt["patient_id"]}'
            ))
            
            # Notification pour la secrétaire
            notifications_data.append((
                apt['id'], 
                secretary['id'], 
                'appointment_created',
                'Rendez-vous confirmé',
                f'Rendez-vous confirmé pour le patient ID {apt["patient_id"]}'
            ))
        
        for notif_data in notifications_data:
            cursor.execute('''
                INSERT INTO appointment_notifications 
                (appointment_id, recipient_id, type, title, message)
                VALUES (%s, %s, %s, %s, %s)
            ''', notif_data)
        
        print(f"✅ {len(notifications_data)} notifications créées")
        
        # 7. Créer la file d'attente pour aujourd'hui
        print("\n⏳ Création de la file d'attente...")
        
        cursor.execute('''
            SELECT id, patient_id, doctor_id
            FROM medical_appointments
            WHERE appointment_date = %s AND status IN ('confirmed', 'scheduled')
            ORDER BY appointment_time
        ''', (today,))
        
        today_appointments = cursor.fetchall()
        
        queue_number = 1
        for apt in today_appointments:
            cursor.execute('''
                INSERT INTO waiting_queue 
                (appointment_id, patient_id, doctor_id, queue_number, status, estimated_wait_time)
                VALUES (%s, %s, %s, %s, %s, %s)
            ''', (apt['id'], apt['patient_id'], apt['doctor_id'], queue_number, 'waiting', queue_number * 15))
            queue_number += 1
        
        print(f"✅ File d'attente créée pour {len(today_appointments)} patients")
        
        conn.commit()
        cursor.close()
        conn.close()
        
        print("\n" + "=" * 50)
        print("🎉 DONNÉES DE RENDEZ-VOUS CRÉÉES AVEC SUCCÈS !")
        print(f"📋 {len(doctors)} plannings médecins")
        print(f"📅 {len(appointments_data)} rendez-vous")
        print(f"🔔 {len(notifications_data)} notifications")
        print(f"⏳ {len(today_appointments)} patients en file d'attente")
        print("=" * 50)
        
        return True
        
    except Exception as e:
        print(f"❌ Erreur: {e}")
        return False

if __name__ == "__main__":
    populate_appointment_data()
