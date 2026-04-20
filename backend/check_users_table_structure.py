#!/usr/bin/env python3
"""
Vérifier la structure de la table users
"""

import mysql.connector
from config import DB_CONFIG

def check_users_table():
    """Vérifier la structure de la table users"""
    
    print("👥 VÉRIFICATION TABLE USERS")
    print("=" * 30)
    
    try:
        conn = mysql.connector.connect(**DB_CONFIG)
        cursor = conn.cursor(dictionary=True)
        
        # Structure de la table users
        cursor.execute("DESCRIBE users")
        columns = cursor.fetchall()
        
        print(f"\n📋 Structure de la table users:")
        print("-" * 60)
        for column in columns:
            print(f"   {column['Field']:<20} {column['Type']:<25} {column['Key']:<5}")
        
        # Vérifier les médecins
        cursor.execute("SELECT id, name, role FROM users WHERE role = 'doctor'")
        doctors = cursor.fetchall()
        
        print(f"\n👨‍⚕️ Médecins trouvés: {len(doctors)}")
        for doctor in doctors:
            print(f"   ID: {doctor['id']}, Nom: {doctor['name']}")
        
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
    check_users_table()
