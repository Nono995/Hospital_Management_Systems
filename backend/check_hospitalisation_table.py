#!/usr/bin/env python3
"""
Vérifier la structure de la table hospitalisations
"""

import mysql.connector
from config import DB_CONFIG

def check_hospitalisation_table():
    """Vérifier la table hospitalisations"""
    
    print("🏥 VÉRIFICATION TABLE HOSPITALISATIONS")
    print("=" * 40)
    
    try:
        conn = mysql.connector.connect(**DB_CONFIG)
        cursor = conn.cursor(dictionary=True)
        
        # 1. Vérifier si la table existe
        cursor.execute("SHOW TABLES LIKE 'hospitalisation%'")
        tables = cursor.fetchall()
        
        print(f"📋 Tables d'hospitalisation trouvées:")
        for table in tables:
            table_name = list(table.values())[0]
            print(f"   - {table_name}")
        
        # 2. Vérifier la structure de la table hospitalisations
        try:
            cursor.execute("DESCRIBE hospitalisations")
            columns = cursor.fetchall()
            
            print(f"\n📊 Structure de la table 'hospitalisations':")
            print("-" * 60)
            for column in columns:
                print(f"   {column['Field']:<20} {column['Type']:<25} {column['Null']:<5}")
        except Exception as e:
            print(f"❌ Table 'hospitalisations' n'existe pas: {e}")
        
        # 3. Vérifier les données existantes
        try:
            cursor.execute("SELECT COUNT(*) as count FROM hospitalisations")
            count = cursor.fetchone()['count']
            print(f"\n📊 Nombre d'hospitalisations: {count}")
            
            if count > 0:
                cursor.execute('''
                    SELECT h.*, p.name as patient_name, u.name as doctor_name
                    FROM hospitalisations h
                    LEFT JOIN visits v ON h.visit_id = v.id
                    LEFT JOIN patients p ON v.patient_id = p.id
                    LEFT JOIN users u ON h.doctor_id = u.id
                    ORDER BY h.admission_date DESC
                    LIMIT 5
                ''')
                hospitalisations = cursor.fetchall()
                
                print(f"\n📄 Dernières hospitalisations:")
                print("-" * 80)
                for hosp in hospitalisations:
                    print(f"   ID: {hosp['id']:<3} | Patient: {hosp['patient_name']:<20} | "
                          f"Médecin: {hosp['doctor_name']:<15} | "
                          f"Service: {hosp['service']:<15} | "
                          f"Statut: {hosp['status']}")
            else:
                print("ℹ️  Aucune hospitalisation trouvée")
                
        except Exception as e:
            print(f"❌ Erreur lors de la vérification des données: {e}")
        
        # 4. Vérifier les relations
        print(f"\n🔗 Vérification des relations:")
        
        # Vérifier la relation avec visits
        try:
            cursor.execute('''
                SELECT COUNT(*) as count 
                FROM hospitalisations h
                LEFT JOIN visits v ON h.visit_id = v.id
                WHERE v.id IS NULL
            ''')
            orphan_visits = cursor.fetchone()['count']
            print(f"   - Hospitalisations sans visite: {orphan_visits}")
        except Exception as e:
            print(f"   - Erreur vérification visits: {e}")
        
        # Vérifier la relation avec users (médecins)
        try:
            cursor.execute('''
                SELECT COUNT(*) as count 
                FROM hospitalisations h
                LEFT JOIN users u ON h.doctor_id = u.id
                WHERE u.id IS NULL
            ''')
            orphan_doctors = cursor.fetchone()['count']
            print(f"   - Hospitalisations sans médecin: {orphan_doctors}")
        except Exception as e:
            print(f"   - Erreur vérification doctors: {e}")
        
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
    check_hospitalisation_table()
