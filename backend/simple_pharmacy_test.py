#!/usr/bin/env python3
"""
Test simple de l'espace pharmacie
"""

import mysql.connector

def simple_test():
    try:
        config = {
            'host': 'localhost',
            'user': 'root',
            'password': '',
            'database': 'hospital_db'
        }
        
        conn = mysql.connector.connect(**config)
        cursor = conn.cursor(dictionary=True)
        
        print("💊 TEST SIMPLE ESPACE PHARMACIE")
        print("=" * 40)
        
        # Test des tables
        tables = ['medications', 'inventory', 'prescriptions']
        for table in tables:
            try:
                cursor.execute(f"SELECT COUNT(*) as count FROM {table}")
                count = cursor.fetchone()['count']
                print(f"✅ {table}: {count} enregistrements")
            except Exception as e:
                print(f"❌ {table}: Erreur - {e}")
        
        # Test médicaments
        cursor.execute("SELECT name, category FROM medications LIMIT 3")
        meds = cursor.fetchall()
        print(f"\n📋 Exemples de médicaments:")
        for med in meds:
            print(f"   - {med['name']} ({med['category']})")
        
        cursor.close()
        conn.close()
        
        print("\n🎉 ESPACE PHARMACIE OPÉRATIONNEL !")
        
    except Exception as e:
        print(f"❌ Erreur: {e}")

if __name__ == "__main__":
    simple_test()
