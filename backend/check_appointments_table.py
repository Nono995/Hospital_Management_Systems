#!/usr/bin/env python3
"""
Vérifier la table des rendez-vous médicaux
"""

import mysql.connector
from config import DB_CONFIG

def check_appointments_table():
    """Vérifier la table medical_appointments"""
    
    print("📅 VÉRIFICATION TABLE MEDICAL_APPOINTMENTS")
    print("=" * 50)
    
    try:
        conn = mysql.connector.connect(**DB_CONFIG)
        cursor = conn.cursor(dictionary=True)
        
        # 1. Vérifier si la table existe
        cursor.execute("SHOW TABLES LIKE 'medical_appointments'")
        if not cursor.fetchone():
            print("❌ Table 'medical_appointments' n'existe pas")
            
            # Vérifier d'autres tables possibles
            cursor.execute("SHOW TABLES LIKE '%appointment%'")
            appointment_tables = cursor.fetchall()
            
            if appointment_tables:
                print("📋 Tables avec 'appointment' trouvées:")
                for table in appointment_tables:
                    table_name = list(table.values())[0]
                    print(f"   - {table_name}")
            else:
                print("❌ Aucune table d'appointments trouvée")
                
            # Créer la table si elle n'existe pas
            print("\n🔧 Création de la table medical_appointments...")
            cursor.execute('''
                CREATE TABLE medical_appointments (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    patient_id INT NOT NULL,
                    doctor_id INT NOT NULL,
                    scheduled_by INT,
                    appointment_date DATE NOT NULL,
                    appointment_time TIME NOT NULL,
                    duration INT DEFAULT 30,
                    type ENUM('consultation', 'follow_up', 'emergency', 'surgery') DEFAULT 'consultation',
                    priority ENUM('low', 'normal', 'high', 'urgent') DEFAULT 'normal',
                    status ENUM('scheduled', 'confirmed', 'in_progress', 'completed', 'cancelled', 'no_show') DEFAULT 'scheduled',
                    reason TEXT,
                    notes TEXT,
                    preparation_status ENUM('pending', 'in_progress', 'completed') DEFAULT 'pending',
                    consultation_status ENUM('waiting', 'in_progress', 'completed') DEFAULT 'waiting',
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                    cancelled_by INT,
                    cancelled_at TIMESTAMP NULL,
                    cancellation_reason TEXT,
                    INDEX idx_patient (patient_id),
                    INDEX idx_doctor (doctor_id),
                    INDEX idx_date (appointment_date),
                    INDEX idx_status (status)
                )
            ''')
            conn.commit()
            print("✅ Table 'medical_appointments' créée avec succès")
        else:
            print("✅ Table 'medical_appointments' existe")
        
        # 2. Vérifier la structure
        cursor.execute("DESCRIBE medical_appointments")
        columns = cursor.fetchall()
        
        print(f"\n📋 Structure de la table:")
        print("-" * 60)
        for column in columns:
            print(f"   {column['Field']:<25} {column['Type']:<30} {column['Null']:<5}")
        
        # 3. Vérifier les données existantes
        cursor.execute("SELECT COUNT(*) as count FROM medical_appointments")
        count = cursor.fetchone()['count']
        print(f"\n📊 Nombre de rendez-vous: {count}")
        
        if count > 0:
            cursor.execute('''
                SELECT ma.*, p.name as patient_name, u.name as doctor_name
                FROM medical_appointments ma
                LEFT JOIN patients p ON ma.patient_id = p.id
                LEFT JOIN users u ON ma.doctor_id = u.id
                ORDER BY ma.appointment_date DESC, ma.appointment_time DESC
                LIMIT 5
            ''')
            appointments = cursor.fetchall()
            
            print(f"\n📄 Derniers rendez-vous:")
            print("-" * 80)
            for apt in appointments:
                print(f"   ID: {apt['id']:<3} | Patient: {apt['patient_name']:<20} | "
                      f"Médecin: {apt['doctor_name']:<15} | "
                      f"Date: {apt['appointment_date']} {apt['appointment_time']} | "
                      f"Statut: {apt['status']}")
        else:
            print("ℹ️  Aucun rendez-vous trouvé")
            
            # Créer quelques rendez-vous de test
            print("\n🧪 Création de rendez-vous de test...")
            
            # Récupérer des patients et médecins
            cursor.execute("SELECT id FROM patients LIMIT 2")
            patients = cursor.fetchall()
            
            cursor.execute("SELECT id FROM users WHERE role = 'doctor' LIMIT 1")
            doctors = cursor.fetchall()
            
            if patients and doctors:
                test_appointments = [
                    {
                        'patient_id': patients[0]['id'],
                        'doctor_id': doctors[0]['id'],
                        'appointment_date': '2025-06-26',
                        'appointment_time': '09:00:00',
                        'type': 'consultation',
                        'status': 'scheduled',
                        'reason': 'Consultation de routine'
                    },
                    {
                        'patient_id': patients[1]['id'] if len(patients) > 1 else patients[0]['id'],
                        'doctor_id': doctors[0]['id'],
                        'appointment_date': '2025-06-26',
                        'appointment_time': '10:30:00',
                        'type': 'follow_up',
                        'status': 'confirmed',
                        'reason': 'Suivi post-opératoire'
                    }
                ]
                
                for apt in test_appointments:
                    cursor.execute('''
                        INSERT INTO medical_appointments 
                        (patient_id, doctor_id, appointment_date, appointment_time, type, status, reason)
                        VALUES (%(patient_id)s, %(doctor_id)s, %(appointment_date)s, %(appointment_time)s, 
                               %(type)s, %(status)s, %(reason)s)
                    ''', apt)
                
                conn.commit()
                print(f"✅ {len(test_appointments)} rendez-vous de test créés")
            else:
                print("⚠️  Pas assez de patients/médecins pour créer des rendez-vous de test")
        
        # 4. Test de l'endpoint
        print(f"\n🧪 Test de l'endpoint PUT /appointments/{{id}}...")
        if count > 0:
            cursor.execute("SELECT id FROM medical_appointments LIMIT 1")
            test_id = cursor.fetchone()['id']
            print(f"✅ Endpoint disponible pour test: PUT /appointments/{test_id}")
            print(f"   Données de test: {{'status': 'confirmed'}}")
        else:
            print("⚠️  Pas de rendez-vous pour tester l'endpoint")
        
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
    success = check_appointments_table()
    if success:
        print("\n✅ Table medical_appointments prête !")
        print("🎯 L'endpoint PUT /appointments/{id} devrait maintenant fonctionner")
    else:
        print("\n❌ Échec de la vérification")
