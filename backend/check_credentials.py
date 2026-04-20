#!/usr/bin/env python3
"""
Script pour vérifier et restaurer les identifiants bcnono@udm.cm
"""

import mysql.connector
from mysql.connector import Error
from werkzeug.security import generate_password_hash
import requests

def check_and_restore_credentials():
    """Vérifier et restaurer les identifiants originaux"""
    
    print("🔍 VÉRIFICATION DES IDENTIFIANTS")
    print("=" * 40)
    
    try:
        # Connexion à hospital_management
        conn = mysql.connector.connect(
            host='localhost',
            database='hospital_management',
            user='root',
            password=''
        )
        
        cursor = conn.cursor()
        print("✅ Connexion à la base de données réussie")
        
        # Vérifier si l'utilisateur bcnono@udm.cm existe
        cursor.execute("SELECT id, name, email, role FROM users WHERE email = 'bcnono@udm.cm'")
        user = cursor.fetchone()
        
        if user:
            print(f"✅ Utilisateur trouvé: {user[1]} ({user[2]}) - {user[3]}")
        else:
            print("❌ Utilisateur bcnono@udm.cm non trouvé")
            print("🔧 Création de l'utilisateur...")
            
            # Créer l'utilisateur avec les identifiants originaux
            hashed_password = generate_password_hash('admin123')
            cursor.execute("""
                INSERT INTO users (name, email, password_hash, role)
                VALUES (%s, %s, %s, %s)
            """, ('Dr. Médecin Principal', 'bcnono@udm.cm', hashed_password, 'doctor'))
            
            conn.commit()
            print("✅ Utilisateur créé avec succès")
        
        # Test de connexion
        print(f"\n🧪 Test de connexion...")
        try:
            response = requests.post('http://localhost:5000/auth/login', json={
                'email': 'bcnono@udm.cm',
                'password': 'admin123'
            })
            
            if response.status_code == 200:
                data = response.json()
                print(f"✅ Connexion réussie!")
                print(f"   Utilisateur: {data['user']['name']}")
                print(f"   Rôle: {data['user']['role']}")
            else:
                print(f"❌ Erreur de connexion: {response.status_code}")
                print(f"   Message: {response.text}")
                
        except Exception as e:
            print(f"❌ Erreur de test: {e}")
        
        return True
        
    except Error as e:
        print(f"❌ Erreur base de données: {e}")
        return False
    finally:
        if 'cursor' in locals():
            cursor.close()
        if 'conn' in locals():
            conn.close()

if __name__ == "__main__":
    print("🏥 VÉRIFICATION IDENTIFIANTS ORIGINAUX")
    print("=" * 50)
    
    if check_and_restore_credentials():
        print(f"\n🎉 IDENTIFIANTS VÉRIFIÉS!")
        print(f"📧 Email: bcnono@udm.cm")
        print(f"🔑 Mot de passe: admin123")
        print(f"🌐 URL: http://localhost:3000/login")
    else:
        print(f"\n❌ Problème avec les identifiants")
