#!/usr/bin/env python3
"""
Déboguer la requête des patients en consultation
"""

import mysql.connector
from config import DB_CONFIG

def debug_consultation_query():
    """Déboguer la requête des patients en consultation"""
    
    print("🔍 DÉBOGAGE REQUÊTE PATIENTS EN CONSULTATION")
    print("=" * 50)
    
    try:
        conn = mysql.connector.connect(**DB_CONFIG)
        cursor = conn.cursor(dictionary=True)
        
        # 1. Vérifier la structure de la table visits
        print(f"\n1️⃣ Structure de la table visits...")
        cursor.execute("DESCRIBE visits")
        columns = cursor.fetchall()
        
        print(f"📊 Colonnes disponibles:")
        for column in columns:
            print(f"   {column['Field']:<20} {column['Type']:<25}")
        
        # 2. Vérifier les données existantes
        print(f"\n2️⃣ Données existantes dans visits...")
        cursor.execute("SELECT * FROM visits LIMIT 3")
        visits = cursor.fetchall()
        
        print(f"📋 Exemples de visites:")
        for visit in visits:
            print(f"   ID: {visit['id']}, Patient: {visit['patient_id']}, Status: {visit.get('status', 'N/A')}")
            print(f"      Colonnes: {list(visit.keys())}")
            print("   ---")
        
        # 3. Vérifier les statuts disponibles
        print(f"\n3️⃣ Statuts disponibles...")
        cursor.execute("SELECT DISTINCT status FROM visits WHERE status IS NOT NULL")
        statuses = cursor.fetchall()
        
        print(f"📊 Statuts trouvés:")
        for status in statuses:
            print(f"   - {status['status']}")
        
        # 4. Tester une requête simple
        print(f"\n4️⃣ Test requête simple...")
        try:
            cursor.execute('''
                SELECT v.id, v.status, p.name as patient_name
                FROM visits v
                JOIN patients p ON v.patient_id = p.id
                WHERE v.status IN ('with_doctor', 'waiting')
                LIMIT 5
            ''')
            
            simple_results = cursor.fetchall()
            print(f"✅ Requête simple réussie: {len(simple_results)} résultat(s)")
            
            for result in simple_results:
                print(f"   Visit {result['id']}: {result['patient_name']} - {result['status']}")
                
        except Exception as e:
            print(f"❌ Erreur requête simple: {e}")
        
        # 5. Tester la requête complète étape par étape
        print(f"\n5️⃣ Test requête complète...")
        try:
            # Vérifier si visit_date existe
            cursor.execute("SELECT COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_NAME = 'visits' AND COLUMN_NAME = 'visit_date'")
            visit_date_exists = cursor.fetchone()
            
            if visit_date_exists:
                date_column = 'visit_date'
                print(f"✅ Colonne visit_date trouvée")
            else:
                # Chercher d'autres colonnes de date
                cursor.execute("SELECT COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_NAME = 'visits' AND COLUMN_NAME LIKE '%date%'")
                date_columns = cursor.fetchall()
                
                if date_columns:
                    date_column = date_columns[0]['COLUMN_NAME']
                    print(f"✅ Colonne de date trouvée: {date_column}")
                else:
                    date_column = 'id'  # Fallback
                    print(f"⚠️  Aucune colonne de date, utilisation de l'ID")
            
            # Tester la requête avec la bonne colonne
            cursor.execute(f'''
                SELECT DISTINCT v.id as visit_id,
                       v.status as visit_status,
                       v.{date_column} as visit_date,
                       p.id as patient_id,
                       p.name as patient_name,
                       p.patient_number,
                       u.name as doctor_name,
                       u.id as doctor_id
                FROM visits v
                JOIN patients p ON v.patient_id = p.id
                LEFT JOIN users u ON v.doctor_id = u.id
                WHERE v.status IN ('with_doctor', 'waiting')
                ORDER BY v.{date_column} DESC
                LIMIT 5
            ''')
            
            results = cursor.fetchall()
            print(f"✅ Requête complète réussie: {len(results)} résultat(s)")
            
            for result in results:
                print(f"   {result['patient_name']} - {result['visit_status']} - Dr. {result.get('doctor_name', 'N/A')}")
                
        except Exception as e:
            print(f"❌ Erreur requête complète: {e}")
        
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
    debug_consultation_query()
