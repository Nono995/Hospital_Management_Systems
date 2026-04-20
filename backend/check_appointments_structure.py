#!/usr/bin/env python3
"""
Vérifier la structure de la table appointments
"""

import mysql.connector

def check_appointments_structure():
    """Vérifier la structure de la table appointments"""
    
    print("📅 STRUCTURE TABLE APPOINTMENTS")
    print("=" * 40)
    
    try:
        # Configuration
        config = {
            'host': 'localhost',
            'user': 'root',
            'password': '',
            'database': 'hospital_db'
        }
        
        # Se connecter à la base de données
        conn = mysql.connector.connect(**config)
        cursor = conn.cursor(dictionary=True)
        
        # Vérifier la structure
        cursor.execute("DESCRIBE appointments")
        columns = cursor.fetchall()
        
        print("📋 Colonnes de la table appointments:")
        for col in columns:
            print(f"   - {col['Field']}: {col['Type']} ({col['Null']}, {col['Key']})")
        
        cursor.close()
        conn.close()
        
    except Exception as e:
        print(f"❌ Erreur: {e}")

if __name__ == "__main__":
    check_appointments_structure()
