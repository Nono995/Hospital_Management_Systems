#!/usr/bin/env python3
"""
Déboguer la requête de disponibilités
"""

import mysql.connector
from config import DB_CONFIG

def debug_availability_query():
    """Déboguer la requête de disponibilités"""
    
    print("🔍 DÉBOGAGE REQUÊTE DISPONIBILITÉS")
    print("=" * 40)
    
    try:
        conn = mysql.connector.connect(**DB_CONFIG)
        cursor = conn.cursor(dictionary=True)
        
        doctor_id = 2
        date_param = '2025-06-26'
        
        print(f"👨‍⚕️ Médecin ID: {doctor_id}")
        print(f"📅 Date: {date_param}")
        
        # 1. Vérifier si le médecin existe
        print(f"\n1️⃣ Vérification du médecin...")
        cursor.execute("SELECT id, name, role FROM users WHERE id = %s", (doctor_id,))
        doctor = cursor.fetchone()
        
        if doctor:
            print(f"✅ Médecin trouvé: {doctor['name']} ({doctor['role']})")
        else:
            print(f"❌ Médecin {doctor_id} non trouvé")
            return
        
        # 2. Vérifier les disponibilités
        print(f"\n2️⃣ Vérification des disponibilités...")
        cursor.execute('''
            SELECT * FROM doctor_availability 
            WHERE doctor_id = %s AND date = %s
        ''', (doctor_id, date_param))
        
        availabilities = cursor.fetchall()
        print(f"📋 {len(availabilities)} disponibilité(s) trouvée(s)")
        
        for avail in availabilities:
            print(f"   ID: {avail['id']}, {avail['start_time']} - {avail['end_time']}")
        
        # 3. Vérifier les créneaux
        if availabilities:
            availability_id = availabilities[0]['id']
            print(f"\n3️⃣ Vérification des créneaux pour disponibilité {availability_id}...")
            
            cursor.execute('''
                SELECT COUNT(*) as total_slots,
                       COUNT(CASE WHEN is_booked = 1 THEN 1 END) as booked_slots,
                       COUNT(CASE WHEN is_booked = 0 THEN 1 END) as available_slots
                FROM doctor_availability_slots 
                WHERE availability_id = %s
            ''', (availability_id,))
            
            stats = cursor.fetchone()
            print(f"📊 Créneaux: {stats['total_slots']} total, {stats['booked_slots']} réservés, {stats['available_slots']} disponibles")
        
        # 4. Tester la requête complète
        print(f"\n4️⃣ Test de la requête complète...")
        try:
            cursor.execute('''
                SELECT da.*, 
                       COUNT(das.id) as total_slots,
                       COUNT(CASE WHEN das.is_booked = 1 THEN 1 END) as booked_slots,
                       COUNT(CASE WHEN das.is_booked = 0 THEN 1 END) as available_slots
                FROM doctor_availability da
                LEFT JOIN doctor_availability_slots das ON da.id = das.availability_id
                WHERE da.doctor_id = %s AND da.date = %s
                GROUP BY da.id
            ''', (doctor_id, date_param))
            
            result = cursor.fetchone()
            
            if result:
                print(f"✅ Requête réussie:")
                print(f"   ID: {result['id']}")
                print(f"   Horaires: {result['start_time']} - {result['end_time']}")
                print(f"   Créneaux: {result['total_slots']} total")
                print(f"   Disponibles: {result['available_slots']}")
                print(f"   Réservés: {result['booked_slots']}")
            else:
                print("ℹ️  Aucun résultat de la requête complète")
                
        except Exception as e:
            print(f"❌ Erreur dans la requête complète: {e}")
        
        # 5. Tester la requête des créneaux détaillés
        if availabilities:
            print(f"\n5️⃣ Test requête créneaux détaillés...")
            try:
                cursor.execute('''
                    SELECT das.*, ma.patient_id, p.name as patient_name
                    FROM doctor_availability_slots das
                    LEFT JOIN medical_appointments ma ON das.appointment_id = ma.id
                    LEFT JOIN patients p ON ma.patient_id = p.id
                    WHERE das.availability_id = %s
                    ORDER BY das.slot_time
                    LIMIT 5
                ''', (availability_id,))
                
                slots = cursor.fetchall()
                print(f"✅ {len(slots)} créneaux récupérés (5 premiers):")
                
                for slot in slots:
                    status = "Réservé" if slot['is_booked'] else "Libre"
                    patient = f" - {slot['patient_name']}" if slot['patient_name'] else ""
                    print(f"   {slot['slot_time']} : {status}{patient}")
                    
            except Exception as e:
                print(f"❌ Erreur dans la requête créneaux: {e}")
        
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
    debug_availability_query()
