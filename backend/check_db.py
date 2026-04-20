#!/usr/bin/env python3
"""
Script pour vérifier la structure de la base de données
"""

import mysql.connector
from config import DB_CONFIG

def check_database():
    """Vérifie la structure de la base de données"""
    
    try:
        # Se connecter à la base de données
        conn = mysql.connector.connect(**DB_CONFIG)
        cursor = conn.cursor()
        
        # Vérifier la structure de la table users
        print("=== Structure de la table users ===")
        cursor.execute("DESCRIBE users")
        for row in cursor.fetchall():
            print(row)
        
        print("\n=== Tables existantes ===")
        cursor.execute("SHOW TABLES")
        for row in cursor.fetchall():
            print(row[0])
        
        print("\n=== Vérification des clés étrangères ===")
        cursor.execute("""
            SELECT 
                TABLE_NAME,
                COLUMN_NAME,
                CONSTRAINT_NAME,
                REFERENCED_TABLE_NAME,
                REFERENCED_COLUMN_NAME
            FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE
            WHERE REFERENCED_TABLE_SCHEMA = 'hospital_db'
            AND TABLE_NAME IN ('user_settings', 'notification_preferences')
        """)
        
        for row in cursor.fetchall():
            print(row)
        
        cursor.close()
        conn.close()
        
    except mysql.connector.Error as e:
        print(f"❌ Erreur de base de données: {e}")
    except Exception as e:
        print(f"❌ Erreur inattendue: {e}")

if __name__ == "__main__":
    check_database()
