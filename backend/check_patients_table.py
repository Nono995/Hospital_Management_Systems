#!/usr/bin/env python3
"""
Vérifier la structure de la table patients
"""

import mysql.connector

def check_patients_table():
    """Vérifier la table patients"""
    
    print("🔍 VÉRIFICATION TABLE PATIENTS")
    print("=" * 50)
    
    try:
        conn = mysql.connector.connect(
            host='localhost',
            database='hospital_db',
            user='root',
            password=''
        )
        cursor = conn.cursor(dictionary=True)
        
        # Structure table patients
        print("👥 STRUCTURE TABLE PATIENTS:")
        cursor.execute("DESCRIBE patients")
        patients_columns = cursor.fetchall()
        
        for col in patients_columns:
            print(f"   {col['Field']} - {col['Type']}")
        
        # Exemples de données
        print(f"\n📋 EXEMPLES PATIENTS:")
        cursor.execute("SELECT * FROM patients LIMIT 3")
        patients = cursor.fetchall()
        
        for patient in patients:
            print(f"   {patient}")
        
        cursor.close()
        conn.close()
        
        return True
        
    except Exception as e:
        print(f"❌ Erreur: {e}")
        return False

if __name__ == "__main__":
    check_patients_table()
