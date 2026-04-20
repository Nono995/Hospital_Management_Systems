#!/usr/bin/env python3
"""
Créer des données de rendez-vous simples
"""

import mysql.connector
from datetime import date, timedelta

def create_simple_appointment_data():
    """Créer des données de rendez-vous simples"""
    
    print("📅 CRÉATION DONNÉES RENDEZ-VOUS SIMPLES")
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
        
        # 1. Vérifier la structure de medical_appointments
        cursor.execute("DESCRIBE medical_appointments")
        columns = cursor.fetchall()
        
        print("📋 Colonnes disponibles:")
        for col in columns:
            print(f"   - {col['Field']}")
        
        # 2. Récupérer les données nécessaires
        cursor.execute("SELECT id, name FROM users WHERE role = 'doctor' LIMIT 2")
        doctors = cursor.fetchall()
        
        cursor.execute("SELECT id, name FROM patients LIMIT 5")
        patients = cursor.fetchall()
        
        cursor.execute("SELECT id FROM users WHERE role = 'secretary' LIMIT 1")
        secretary = cursor.fetchone()
        
        if not doctors or not patients:
            print("❌ Pas assez de données pour créer les rendez-vous")
            return False
        
        print(f"👨‍⚕️ {len(doctors)} médecins trouvés")
        print(f"👤 {len(patients)} patients trouvés")
        
        # 3. Créer des rendez-vous simples
        today = date.today()
        tomorrow = today + timedelta(days=1)
        
        # Utiliser une secrétaire par défaut ou le premier médecin
        scheduled_by_id = secretary['id'] if secretary else doctors[0]['id']

        # Utiliser seulement les colonnes qui existent
        appointments_data = [
            (patients[0]['id'], doctors[0]['id'], scheduled_by_id, today, '09:00:00', 'consultation', 'scheduled', 'normal', 'Consultation de routine'),
            (patients[1]['id'], doctors[0]['id'], scheduled_by_id, today, '09:30:00', 'follow_up', 'confirmed', 'normal', 'Suivi traitement'),
            (patients[2]['id'], doctors[1]['id'], scheduled_by_id, today, '10:00:00', 'consultation', 'scheduled', 'high', 'Douleurs abdominales'),
            (patients[3]['id'], doctors[0]['id'], scheduled_by_id, tomorrow, '08:30:00', 'consultation', 'scheduled', 'normal', 'Première consultation'),
            (patients[4]['id'], doctors[1]['id'], scheduled_by_id, tomorrow, '14:00:00', 'examination', 'scheduled', 'urgent', 'Examen urgent')
        ]
        
        for apt_data in appointments_data:
            try:
                cursor.execute('''
                    INSERT INTO medical_appointments
                    (patient_id, doctor_id, scheduled_by, appointment_date, appointment_time, type, status, priority, reason)
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
                ''', apt_data)
            except Exception as e:
                print(f"❌ Erreur insertion: {e}")
                # Essayer avec moins de colonnes
                cursor.execute('''
                    INSERT INTO medical_appointments
                    (patient_id, doctor_id, scheduled_by, appointment_date, appointment_time, reason)
                    VALUES (%s, %s, %s, %s, %s, %s)
                ''', (apt_data[0], apt_data[1], apt_data[2], apt_data[3], apt_data[4], apt_data[8]))
        
        # 4. Créer des plannings médecins
        for doctor in doctors:
            days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday']
            for day in days:
                cursor.execute('''
                    INSERT IGNORE INTO doctor_schedules 
                    (doctor_id, day_of_week, start_time, end_time)
                    VALUES (%s, %s, %s, %s)
                ''', (doctor['id'], day, '08:00:00', '17:00:00'))
        
        conn.commit()
        
        # 5. Vérifier les données créées
        cursor.execute("SELECT COUNT(*) as count FROM medical_appointments")
        apt_count = cursor.fetchone()['count']
        
        cursor.execute("SELECT COUNT(*) as count FROM doctor_schedules")
        schedule_count = cursor.fetchone()['count']
        
        print(f"✅ {apt_count} rendez-vous créés")
        print(f"✅ {schedule_count} plannings créés")
        
        # Afficher quelques exemples
        cursor.execute('''
            SELECT 
                ma.id,
                p.name as patient_name,
                u.name as doctor_name,
                ma.appointment_date,
                ma.appointment_time,
                ma.reason
            FROM medical_appointments ma
            JOIN patients p ON ma.patient_id = p.id
            JOIN users u ON ma.doctor_id = u.id
            ORDER BY ma.appointment_date, ma.appointment_time
            LIMIT 5
        ''')
        
        examples = cursor.fetchall()
        
        if examples:
            print(f"\n📋 Exemples de rendez-vous:")
            for ex in examples:
                print(f"   - {ex['patient_name']} avec Dr. {ex['doctor_name']}")
                print(f"     {ex['appointment_date']} à {ex['appointment_time']}")
                print(f"     Motif: {ex['reason']}")
        
        cursor.close()
        conn.close()
        
        print("\n" + "=" * 50)
        print("🎉 DONNÉES RENDEZ-VOUS CRÉÉES AVEC SUCCÈS !")
        print("=" * 50)
        
        return True
        
    except Exception as e:
        print(f"❌ Erreur: {e}")
        return False

if __name__ == "__main__":
    create_simple_appointment_data()
