#!/usr/bin/env python3
"""
Vérifier les mots de passe des utilisateurs
"""

import mysql.connector
import bcrypt

def check_passwords():
    """Vérifier les mots de passe des utilisateurs"""
    
    print("🔐 VÉRIFICATION MOTS DE PASSE")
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
        
        # Récupérer tous les utilisateurs
        cursor.execute("SELECT id, name, email, password_hash, role FROM users LIMIT 10")
        users = cursor.fetchall()
        
        print(f"👥 Utilisateurs trouvés ({len(users)}):")
        for user in users:
            print(f"   - {user['name']} ({user['email']}) - {user['role']}")
            print(f"     Hash: {user['password_hash'][:20]}...")
            
            # Tester quelques mots de passe communs
            passwords_to_test = ['admin123', 'password123', '123456', 'admin', 'password']
            
            for pwd in passwords_to_test:
                try:
                    if bcrypt.checkpw(pwd.encode('utf-8'), user['password_hash'].encode('utf-8')):
                        print(f"     ✅ Mot de passe trouvé: {pwd}")
                        break
                except:
                    continue
            else:
                print(f"     ❌ Aucun mot de passe standard trouvé")
            
            print()
        
        cursor.close()
        conn.close()
        
    except Exception as e:
        print(f"❌ Erreur: {e}")

if __name__ == "__main__":
    check_passwords()
