#!/usr/bin/env python3
"""
Vérifier la structure de la table medical_appointments
"""

import mysql.connector
from config import DB_CONFIG

def debug_appointments_structure():
    """Vérifier la structure de medical_appointments"""
    
    print("📅 STRUCTURE TABLE MEDICAL_APPOINTMENTS")
    print("=" * 40)
    
    try:
        conn = mysql.connector.connect(**DB_CONFIG)
        cursor = conn.cursor(dictionary=True)
        
        # 1. Vérifier si la table existe
        cursor.execute("SHOW TABLES LIKE 'medical_appointments'")
        if not cursor.fetchone():
            print("❌ Table 'medical_appointments' n'existe pas")
            return
        
        # 2. Structure de la table
        cursor.execute("DESCRIBE medical_appointments")
        columns = cursor.fetchall()
        
        print(f"\n📊 Colonnes de la table medical_appointments:")
        print("-" * 60)
        for column in columns:
            print(f"   {column['Field']:<25} {column['Type']:<30} {column['Null']:<5}")
        
        # 3. Vérifier les données
        cursor.execute("SELECT COUNT(*) as count FROM medical_appointments")
        count = cursor.fetchone()['count']
        print(f"\n📊 Nombre de rendez-vous: {count}")
        
        if count > 0:
            # Exemples de données
            cursor.execute("SELECT * FROM medical_appointments LIMIT 3")
            appointments = cursor.fetchall()
            
            print(f"\n📄 Exemples de données:")
            print("-" * 80)
            for apt in appointments:
                print(f"   ID: {apt['id']}, Patient: {apt['patient_id']}, Status: {apt.get('status', 'N/A')}")
                print(f"   Date: {apt.get('appointment_date', 'N/A')}, Heure: {apt.get('appointment_time', 'N/A')}")
                print(f"   Colonnes disponibles: {list(apt.keys())}")
                print("   ---")
        
        # 4. Tester la requête problématique
        print(f"\n🧪 Test de la requête UNION...")
        try:
            cursor.execute('''
                SELECT DISTINCT v.id as visit_id,
                       v.status as visit_status,
                       v.created_at as visit_date,
                       p.id as patient_id,
                       p.name as patient_name,
                       p.patient_number,
                       'visit' as source_type
                FROM visits v
                JOIN patients p ON v.patient_id = p.id
                WHERE v.status = 'with_doctor'
                LIMIT 2
            ''')
            
            visit_results = cursor.fetchall()
            print(f"✅ Partie visits: {len(visit_results)} résultat(s)")
            
        except Exception as e:
            print(f"❌ Erreur partie visits: {e}")
        
        try:
            cursor.execute('''
                SELECT DISTINCT ma.id as visit_id,
                       ma.status as visit_status,
                       ma.created_at as visit_date,
                       p.id as patient_id,
                       p.name as patient_name,
                       p.patient_number,
                       'appointment' as source_type
                FROM medical_appointments ma
                JOIN patients p ON ma.patient_id = p.id
                WHERE ma.status = 'scheduled'
                LIMIT 2
            ''')
            
            appointment_results = cursor.fetchall()
            print(f"✅ Partie appointments: {len(appointment_results)} résultat(s)")
            
        except Exception as e:
            print(f"❌ Erreur partie appointments: {e}")
        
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
    debug_appointments_structure()
