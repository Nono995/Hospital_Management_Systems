#!/usr/bin/env python3
"""
Vérifier la structure de la table users
"""

import mysql.connector

def check_users_table():
    """Vérifier la structure de la table users"""
    
    print("👤 VÉRIFICATION TABLE USERS")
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
        
        # Vérifier la structure de la table users
        cursor.execute("DESCRIBE users")
        columns = cursor.fetchall()
        
        print("📋 Structure de la table users:")
        for col in columns:
            print(f"   - {col['Field']}: {col['Type']} ({col['Null']}, {col['Key']})")
        
        # Vérifier les données existantes
        cursor.execute("SELECT * FROM users LIMIT 5")
        users = cursor.fetchall()
        
        print(f"\n👥 Utilisateurs existants ({len(users)}):")
        for user in users:
            print(f"   - ID: {user['id']}, Nom: {user['name']}, Email: {user['email']}")
        
        cursor.close()
        conn.close()
        
    except Exception as e:
        print(f"❌ Erreur: {e}")

if __name__ == "__main__":
    check_users_table()
