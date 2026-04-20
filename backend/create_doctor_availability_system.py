#!/usr/bin/env python3
"""
Créer le système de disponibilités des médecins
"""

import mysql.connector
from config import DB_CONFIG

def create_doctor_availability_system():
    """Créer la table et les données pour les disponibilités des médecins"""
    
    print("⏰ CRÉATION SYSTÈME DISPONIBILITÉS MÉDECINS")
    print("=" * 50)
    
    try:
        conn = mysql.connector.connect(**DB_CONFIG)
        cursor = conn.cursor(dictionary=True)
        
        # 1. Créer la table doctor_availability
        print("\n1️⃣ Création de la table doctor_availability...")
        cursor.execute("DROP TABLE IF EXISTS doctor_availability")
        
        cursor.execute('''
            CREATE TABLE doctor_availability (
                id INT AUTO_INCREMENT PRIMARY KEY,
                doctor_id BIGINT UNSIGNED NOT NULL,
                date DATE NOT NULL,
                start_time TIME NOT NULL,
                end_time TIME NOT NULL,
                duration INT DEFAULT 30 COMMENT 'Durée en minutes par consultation',
                break_start TIME NULL COMMENT 'Début de la pause déjeuner',
                break_end TIME NULL COMMENT 'Fin de la pause déjeuner',
                max_patients INT DEFAULT 8 COMMENT 'Nombre maximum de patients',
                is_available BOOLEAN DEFAULT TRUE,
                notes TEXT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                
                UNIQUE KEY unique_doctor_date (doctor_id, date),
                INDEX idx_doctor (doctor_id),
                INDEX idx_date (date),
                INDEX idx_available (is_available),
                
                FOREIGN KEY (doctor_id) REFERENCES users(id) ON DELETE CASCADE
            )
        ''')
        
        print("✅ Table doctor_availability créée")
        
        # 2. Créer la table doctor_availability_slots pour les créneaux détaillés
        print("\n2️⃣ Création de la table doctor_availability_slots...")
        cursor.execute("DROP TABLE IF EXISTS doctor_availability_slots")
        
        cursor.execute('''
            CREATE TABLE doctor_availability_slots (
                id INT AUTO_INCREMENT PRIMARY KEY,
                availability_id INT NOT NULL,
                slot_time TIME NOT NULL,
                is_booked BOOLEAN DEFAULT FALSE,
                appointment_id INT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                
                INDEX idx_availability (availability_id),
                INDEX idx_time (slot_time),
                INDEX idx_booked (is_booked),
                
                FOREIGN KEY (availability_id) REFERENCES doctor_availability(id) ON DELETE CASCADE,
                FOREIGN KEY (appointment_id) REFERENCES medical_appointments(id) ON DELETE SET NULL
            )
        ''')
        
        print("✅ Table doctor_availability_slots créée")
        
        # 3. Créer des disponibilités de test
        print("\n3️⃣ Création de disponibilités de test...")
        
        # Récupérer les médecins
        cursor.execute("SELECT id, name FROM users WHERE role = 'doctor'")
        doctors = cursor.fetchall()
        
        if not doctors:
            print("⚠️  Aucun médecin trouvé, création d'un médecin de test...")
            cursor.execute('''
                INSERT INTO users (name, email, password, role, phone)
                VALUES ('Dr. Martin Dupont', 'dr.martin@hopital.com', 'hashed_password', 'doctor', '0123456789')
            ''')
            doctor_id = cursor.lastrowid
            doctors = [{'id': doctor_id, 'name': 'Dr. Martin Dupont'}]
        
        # Créer des disponibilités pour les 7 prochains jours
        import datetime
        today = datetime.date.today()
        
        for doctor in doctors:
            doctor_id = doctor['id']
            print(f"   Médecin: {doctor['name']} (ID: {doctor_id})")
            
            for i in range(7):  # 7 jours
                availability_date = today + datetime.timedelta(days=i)
                
                # Éviter les weekends pour cet exemple
                if availability_date.weekday() < 5:  # Lundi à Vendredi
                    
                    # Disponibilité matin
                    cursor.execute('''
                        INSERT INTO doctor_availability 
                        (doctor_id, date, start_time, end_time, duration, break_start, break_end, max_patients, notes)
                        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
                        ON DUPLICATE KEY UPDATE
                        start_time = VALUES(start_time),
                        end_time = VALUES(end_time),
                        updated_at = NOW()
                    ''', (
                        doctor_id,
                        availability_date,
                        '08:00:00',
                        '17:00:00',
                        30,
                        '12:00:00',
                        '13:00:00',
                        16,
                        f'Disponibilité standard pour {availability_date.strftime("%A %d/%m/%Y")}'
                    ))
                    
                    availability_id = cursor.lastrowid
                    
                    # Générer les créneaux de 30 minutes
                    current_time = datetime.datetime.combine(availability_date, datetime.time(8, 0))
                    end_time = datetime.datetime.combine(availability_date, datetime.time(17, 0))
                    break_start = datetime.datetime.combine(availability_date, datetime.time(12, 0))
                    break_end = datetime.datetime.combine(availability_date, datetime.time(13, 0))
                    
                    while current_time < end_time:
                        # Éviter la pause déjeuner
                        if not (break_start <= current_time < break_end):
                            cursor.execute('''
                                INSERT INTO doctor_availability_slots 
                                (availability_id, slot_time)
                                VALUES (%s, %s)
                            ''', (availability_id, current_time.time()))
                        
                        current_time += datetime.timedelta(minutes=30)
                    
                    print(f"     ✅ {availability_date} : 08:00-17:00 (pause 12:00-13:00)")
        
        # 4. Statistiques
        cursor.execute("SELECT COUNT(*) as count FROM doctor_availability")
        availability_count = cursor.fetchone()['count']
        
        cursor.execute("SELECT COUNT(*) as count FROM doctor_availability_slots")
        slots_count = cursor.fetchone()['count']
        
        print(f"\n📊 Statistiques:")
        print(f"   - {len(doctors)} médecin(s)")
        print(f"   - {availability_count} disponibilité(s) créée(s)")
        print(f"   - {slots_count} créneau(x) généré(s)")
        
        conn.commit()
        return True
        
    except mysql.connector.Error as e:
        print(f"❌ Erreur MySQL: {e}")
        return False
    except Exception as e:
        print(f"❌ Erreur: {e}")
        return False
    finally:
        if 'cursor' in locals():
            cursor.close()
        if 'conn' in locals():
            conn.close()

if __name__ == "__main__":
    success = create_doctor_availability_system()
    if success:
        print("\n🎉 Système de disponibilités créé avec succès !")
        print("📋 Prochaines étapes:")
        print("   1. Ajouter les endpoints API dans app.py")
        print("   2. Mettre à jour le frontend pour utiliser les vraies APIs")
        print("   3. Tester la modification des créneaux")
    else:
        print("\n❌ Échec de la création du système")
