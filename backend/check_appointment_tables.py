#!/usr/bin/env python3
"""
Vérifier les tables de rendez-vous créées
"""

import mysql.connector

def check_appointment_tables():
    """Vérifier les tables de rendez-vous"""
    
    print("📅 VÉRIFICATION DES TABLES RENDEZ-VOUS")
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
        
        # Tables à vérifier
        tables = [
            'doctor_schedules',
            'appointments', 
            'doctor_availability',
            'appointment_notifications',
            'waiting_queue'
        ]
        
        for table in tables:
            try:
                cursor.execute(f"SELECT COUNT(*) as count FROM {table}")
                count = cursor.fetchone()['count']
                print(f"✅ {table}: {count} enregistrements")
            except Exception as e:
                print(f"❌ {table}: Erreur - {e}")
        
        # Vérifier les rendez-vous créés
        cursor.execute('''
            SELECT 
                a.id,
                p.name as patient_name,
                u.name as doctor_name,
                a.appointment_date,
                a.appointment_time,
                a.status,
                a.type
            FROM appointments a
            JOIN patients p ON a.patient_id = p.id
            JOIN users u ON a.doctor_id = u.id
            ORDER BY a.appointment_date, a.appointment_time
        ''')
        
        appointments = cursor.fetchall()
        
        if appointments:
            print(f"\n📋 Rendez-vous créés ({len(appointments)}):")
            for apt in appointments:
                print(f"   - {apt['patient_name']} avec Dr. {apt['doctor_name']}")
                print(f"     {apt['appointment_date']} à {apt['appointment_time']} ({apt['status']})")
        else:
            print("\n❌ Aucun rendez-vous trouvé")
        
        cursor.close()
        conn.close()
        
        print("\n✅ VÉRIFICATION TERMINÉE")
        
    except Exception as e:
        print(f"❌ Erreur: {e}")

if __name__ == "__main__":
    check_appointment_tables()
