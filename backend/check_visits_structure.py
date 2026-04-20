#!/usr/bin/env python3
"""
Vérifier la structure de la table visits
"""

import mysql.connector
from config import DB_CONFIG

def check_visits_structure():
    """Vérifier la structure de la table visits"""
    
    print("📋 STRUCTURE TABLE VISITS")
    print("=" * 30)
    
    try:
        conn = mysql.connector.connect(**DB_CONFIG)
        cursor = conn.cursor(dictionary=True)
        
        # Structure de la table visits
        cursor.execute("DESCRIBE visits")
        columns = cursor.fetchall()
        
        print(f"\n📊 Colonnes de la table visits:")
        print("-" * 60)
        for column in columns:
            print(f"   {column['Field']:<20} {column['Type']:<25} {column['Null']:<5}")
        
        # Exemples de données
        cursor.execute("SELECT * FROM visits LIMIT 3")
        visits = cursor.fetchall()
        
        print(f"\n📄 Exemples de données:")
        print("-" * 80)
        for visit in visits:
            print(f"   ID: {visit['id']}, Patient: {visit['patient_id']}, Status: {visit.get('status', 'N/A')}")
            # Afficher les colonnes disponibles
            for key, value in visit.items():
                if key not in ['id', 'patient_id']:
                    print(f"      {key}: {value}")
            print("   ---")
        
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
    check_visits_structure()
