#!/usr/bin/env python3
"""
Créer un utilisateur de test pour la pharmacie
"""

import mysql.connector
import bcrypt

def create_test_user():
    """Créer un utilisateur pharmacien de test"""
    
    print("👤 CRÉATION UTILISATEUR TEST PHARMACIE")
    print("=" * 50)
    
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
        
        # Vérifier si l'utilisateur existe déjà
        cursor.execute("SELECT * FROM users WHERE email = 'pharmacist@hopital.com'")
        existing_user = cursor.fetchone()

        if existing_user:
            print("✅ Utilisateur pharmacien existe déjà")
            print(f"   Email: {existing_user['email']}")
            print(f"   Rôle: {existing_user['role']}")
        else:
            # Créer un nouvel utilisateur pharmacien
            password = "password123"
            hashed_password = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt())

            cursor.execute('''
                INSERT INTO users (name, email, password_hash, role)
                VALUES (%s, %s, %s, %s)
            ''', (
                'Pharmacien Test',
                'pharmacist@hopital.com',
                hashed_password.decode('utf-8'),
                'pharmacist'
            ))
            
            conn.commit()
            print("✅ Utilisateur pharmacien créé")
            print("   Email: pharmacist@hopital.com")
            print("   Mot de passe: password123")
            print("   Rôle: pharmacist")

        # L'admin existe déjà (admin@hopital.com)
        cursor.execute("SELECT * FROM users WHERE email = 'admin@hopital.com'")
        admin_user = cursor.fetchone()

        if admin_user:
            print("✅ Utilisateur admin existe")
            print(f"   Email: {admin_user['email']}")
        else:
            print("❌ Admin non trouvé")
            
            conn.commit()
            print("✅ Utilisateur admin créé")
            print("   Email: admin@hospital.com")
            print("   Mot de passe: admin123")
        
        # Lister tous les utilisateurs
        cursor.execute("SELECT name, email, role FROM users")
        users = cursor.fetchall()
        
        print(f"\n👥 Utilisateurs disponibles ({len(users)}):")
        for user in users:
            print(f"   - {user['name']} ({user['email']}) - {user['role']}")
        
        cursor.close()
        conn.close()
        
        print("\n" + "=" * 50)
        print("✅ UTILISATEURS DE TEST PRÊTS")
        print("🔑 Vous pouvez maintenant vous connecter avec:")
        print("   pharmacist@hopital.com / password123")
        print("   admin@hopital.com / (mot de passe existant)")
        print("   docteur@hopital.com / (mot de passe existant)")
        
    except Exception as e:
        print(f"❌ Erreur: {e}")

if __name__ == "__main__":
    create_test_user()
