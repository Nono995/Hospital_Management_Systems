#!/usr/bin/env python3
"""
Vérifier les contraintes de la table patients
"""

import mysql.connector
from mysql.connector import Error

def check_constraints():
    """Vérifier les contraintes de la table patients"""
    
    print("🔍 VÉRIFICATION CONTRAINTES TABLE PATIENTS")
    print("=" * 50)
    
    try:
        conn = mysql.connector.connect(
            host='localhost',
            database='hospital_db',
            user='root',
            password=''
        )
        
        cursor = conn.cursor()
        
        # Vérifier la structure détaillée
        print("\n📋 Structure détaillée de la table patients:")
        cursor.execute("SHOW CREATE TABLE patients")
        create_table = cursor.fetchone()[1]
        print(create_table)
        
        # Vérifier les valeurs existantes pour gender
        print(f"\n👥 Valeurs existantes pour gender:")
        cursor.execute("SELECT DISTINCT gender FROM patients WHERE gender IS NOT NULL")
        genders = cursor.fetchall()
        
        for gender in genders:
            print(f"   - '{gender[0]}'")
        
        # Vérifier les valeurs existantes pour blood_group
        print(f"\n🩸 Valeurs existantes pour blood_group:")
        cursor.execute("SELECT DISTINCT blood_group FROM patients WHERE blood_group IS NOT NULL")
        blood_groups = cursor.fetchall()
        
        for bg in blood_groups:
            print(f"   - '{bg[0]}'")
        
        return True
        
    except Error as e:
        print(f"❌ Erreur: {e}")
        return False
    finally:
        if 'cursor' in locals():
            cursor.close()
        if 'conn' in locals():
            conn.close()

if __name__ == "__main__":
    check_constraints()
