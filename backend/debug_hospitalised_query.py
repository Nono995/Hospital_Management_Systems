#!/usr/bin/env python3
"""
Déboguer la requête des patients hospitalisés
"""

import mysql.connector
from config import DB_CONFIG

def debug_hospitalised_query():
    """Déboguer la requête des patients hospitalisés"""
    
    print("🔍 DÉBOGAGE REQUÊTE PATIENTS HOSPITALISÉS")
    print("=" * 50)
    
    try:
        conn = mysql.connector.connect(**DB_CONFIG)
        cursor = conn.cursor(dictionary=True)
        
        doctor_id = 11  # nono qui a des patients hospitalisés
        
        print(f"👨‍⚕️ Médecin ID: {doctor_id}")
        
        # 1. Vérifier si le médecin existe
        print(f"\n1️⃣ Vérification du médecin...")
        cursor.execute("SELECT id, name, role FROM users WHERE id = %s", (doctor_id,))
        doctor = cursor.fetchone()
        
        if doctor:
            print(f"✅ Médecin trouvé: {doctor['name']} ({doctor['role']})")
        else:
            print(f"❌ Médecin {doctor_id} non trouvé")
            return
        
        # 2. Vérifier les hospitalisations de ce médecin
        print(f"\n2️⃣ Vérification des hospitalisations...")
        cursor.execute('''
            SELECT * FROM hospitalisations 
            WHERE doctor_id = %s AND status = 'active'
        ''', (doctor_id,))
        
        hospitalisations = cursor.fetchall()
        print(f"📋 {len(hospitalisations)} hospitalisation(s) active(s) trouvée(s)")
        
        for hosp in hospitalisations:
            print(f"   ID: {hosp['id']}, Service: {hosp['service']}, Visit ID: {hosp['visit_id']}")
        
        # 3. Tester la requête complète étape par étape
        if hospitalisations:
            print(f"\n3️⃣ Test de la requête complète...")
            
            try:
                cursor.execute('''
                    SELECT h.id as hospitalisation_id,
                           h.service,
                           h.admission_date,
                           h.status as hospitalisation_status,
                           h.notes,
                           h.reason,
                           p.id as patient_id,
                           p.name as patient_name,
                           p.patient_number,
                           p.date_of_birth,
                           p.gender,
                           p.phone,
                           p.address,
                           v.id as visit_id,
                           v.reason as visit_reason
                    FROM hospitalisations h
                    JOIN visits v ON h.visit_id = v.id
                    JOIN patients p ON v.patient_id = p.id
                    WHERE h.doctor_id = %s 
                    AND h.status = 'active'
                    ORDER BY h.admission_date DESC
                ''', (doctor_id,))
                
                results = cursor.fetchall()
                
                print(f"✅ Requête réussie: {len(results)} résultat(s)")
                
                for result in results:
                    print(f"   Patient: {result['patient_name']} - Service: {result['service']}")
                    print(f"   Admission: {result['admission_date']}")
                    print(f"   Statut: {result['hospitalisation_status']}")
                    print(f"   ---")
                    
            except Exception as e:
                print(f"❌ Erreur dans la requête complète: {e}")
        
        # 4. Vérifier les relations
        print(f"\n4️⃣ Vérification des relations...")
        
        for hosp in hospitalisations:
            visit_id = hosp['visit_id']
            
            # Vérifier la visite
            cursor.execute("SELECT * FROM visits WHERE id = %s", (visit_id,))
            visit = cursor.fetchone()
            
            if visit:
                print(f"   ✅ Visit {visit_id} trouvée: Patient ID {visit['patient_id']}")
                
                # Vérifier le patient
                cursor.execute("SELECT * FROM patients WHERE id = %s", (visit['patient_id'],))
                patient = cursor.fetchone()
                
                if patient:
                    print(f"      ✅ Patient {patient['id']} trouvé: {patient['name']}")
                else:
                    print(f"      ❌ Patient {visit['patient_id']} non trouvé")
            else:
                print(f"   ❌ Visit {visit_id} non trouvée")
        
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
    debug_hospitalised_query()
