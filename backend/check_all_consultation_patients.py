#!/usr/bin/env python3
"""
Vérifier TOUS les patients en consultation
"""

import mysql.connector
from config import DB_CONFIG

def check_all_consultation_patients():
    """Vérifier tous les patients en consultation"""
    
    print("👥 VÉRIFICATION DE TOUS LES PATIENTS EN CONSULTATION")
    print("=" * 60)
    
    try:
        conn = mysql.connector.connect(**DB_CONFIG)
        cursor = conn.cursor(dictionary=True)
        
        # 1. Vérifier tous les statuts disponibles dans visits
        print(f"\n1️⃣ Statuts disponibles dans la table visits...")
        cursor.execute("SELECT DISTINCT status, COUNT(*) as count FROM visits GROUP BY status ORDER BY count DESC")
        statuses = cursor.fetchall()
        
        print(f"📊 Statuts trouvés:")
        for status in statuses:
            print(f"   - {status['status']}: {status['count']} patient(s)")
        
        # 2. Récupérer TOUS les patients avec différents statuts de consultation
        consultation_statuses = ['with_doctor', 'waiting', 'in_consultation', 'assigned', 'pending']
        
        print(f"\n2️⃣ Recherche de patients avec statuts de consultation...")
        
        all_consultation_patients = []
        
        for status in consultation_statuses:
            cursor.execute('''
                SELECT v.id as visit_id,
                       v.status as visit_status,
                       v.created_at as visit_date,
                       p.id as patient_id,
                       p.name as patient_name,
                       p.patient_number
                FROM visits v
                JOIN patients p ON v.patient_id = p.id
                WHERE v.status = %s
                ORDER BY v.created_at DESC
            ''', (status,))
            
            patients = cursor.fetchall()
            
            if patients:
                print(f"   ✅ Statut '{status}': {len(patients)} patient(s)")
                for patient in patients:
                    print(f"      - {patient['patient_name']} (#{patient['patient_number']}) - Visit ID: {patient['visit_id']}")
                all_consultation_patients.extend(patients)
            else:
                print(f"   ❌ Statut '{status}': 0 patient")
        
        # 3. Supprimer les doublons
        unique_patients = {}
        for patient in all_consultation_patients:
            patient_id = patient['patient_id']
            if patient_id not in unique_patients:
                unique_patients[patient_id] = patient
        
        print(f"\n3️⃣ Résumé des patients en consultation...")
        print(f"📊 Total trouvé: {len(all_consultation_patients)} visites")
        print(f"📊 Patients uniques: {len(unique_patients)} patients")
        
        print(f"\n📋 Liste complète des patients uniques en consultation:")
        print("-" * 80)
        for i, (patient_id, patient) in enumerate(unique_patients.items(), 1):
            print(f"   {i:2d}. {patient['patient_name']:<25} #{patient['patient_number']:<15} Statut: {patient['visit_status']}")
        
        # 4. Vérifier aussi les patients assignés à des médecins
        print(f"\n4️⃣ Vérification des patients assignés à des médecins...")
        
        # Chercher dans la table doctor_patients ou assignments
        try:
            cursor.execute("SHOW TABLES LIKE '%assign%'")
            assignment_tables = cursor.fetchall()
            
            if assignment_tables:
                print(f"📋 Tables d'assignation trouvées:")
                for table in assignment_tables:
                    table_name = list(table.values())[0]
                    print(f"   - {table_name}")
            else:
                print(f"ℹ️  Aucune table d'assignation trouvée")
        except Exception as e:
            print(f"⚠️  Erreur vérification assignations: {e}")
        
        # 5. Vérifier les patients avec des rendez-vous actifs
        print(f"\n5️⃣ Vérification des rendez-vous actifs...")
        
        try:
            cursor.execute('''
                SELECT COUNT(*) as count 
                FROM medical_appointments 
                WHERE status IN ('scheduled', 'confirmed', 'in_progress')
                AND appointment_date = CURDATE()
            ''')
            
            active_appointments = cursor.fetchone()['count']
            print(f"📅 Rendez-vous actifs aujourd'hui: {active_appointments}")
            
            if active_appointments > 0:
                cursor.execute('''
                    SELECT ma.*, p.name as patient_name, p.patient_number
                    FROM medical_appointments ma
                    JOIN patients p ON ma.patient_id = p.id
                    WHERE ma.status IN ('scheduled', 'confirmed', 'in_progress')
                    AND ma.appointment_date = CURDATE()
                    ORDER BY ma.appointment_time
                ''')
                
                appointments = cursor.fetchall()
                print(f"📋 Rendez-vous d'aujourd'hui:")
                for apt in appointments:
                    print(f"   - {apt['patient_name']} (#{apt['patient_number']}) à {apt['appointment_time']} - {apt['status']}")
                    
        except Exception as e:
            print(f"⚠️  Erreur vérification rendez-vous: {e}")
        
        return len(unique_patients)
        
    except mysql.connector.Error as e:
        print(f"❌ Erreur MySQL: {e}")
        return 0
    except Exception as e:
        print(f"❌ Erreur: {e}")
        return 0
    finally:
        if 'cursor' in locals():
            cursor.close()
        if 'conn' in locals():
            conn.close()

if __name__ == "__main__":
    total_patients = check_all_consultation_patients()
    print(f"\n🎯 RÉSULTAT: {total_patients} patients en consultation trouvés")
    print(f"💡 Ces patients devraient tous apparaître dans le dossier patient")
