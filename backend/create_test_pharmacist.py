#!/usr/bin/env python3
"""
Créer un pharmacien de test avec mot de passe connu
"""

import mysql.connector
from werkzeug.security import generate_password_hash

def create_test_pharmacist():
    """Créer un pharmacien de test"""
    
    print("💊 CRÉATION PHARMACIEN DE TEST")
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
        
        # Supprimer l'utilisateur s'il existe
        cursor.execute("DELETE FROM users WHERE email = 'test@pharmacie.com'")
        
        # Créer un nouveau pharmacien avec mot de passe connu
        password = "test123"
        hashed_password = generate_password_hash(password)
        
        cursor.execute('''
            INSERT INTO users (name, email, password_hash, role)
            VALUES (%s, %s, %s, %s)
        ''', (
            'Pharmacien Test',
            'test@pharmacie.com',
            hashed_password,
            'pharmacist'
        ))
        
        conn.commit()
        
        print("✅ Pharmacien de test créé !")
        print("   Email: test@pharmacie.com")
        print("   Mot de passe: test123")
        print("   Rôle: pharmacist")
        
        # Vérifier la création
        cursor.execute("SELECT * FROM users WHERE email = 'test@pharmacie.com'")
        user = cursor.fetchone()
        
        if user:
            print(f"✅ Vérification: Utilisateur créé avec ID {user['id']}")
        else:
            print("❌ Erreur: Utilisateur non trouvé après création")
        
        cursor.close()
        conn.close()
        
        return True
        
    except Exception as e:
        print(f"❌ Erreur: {e}")
        return False

if __name__ == "__main__":
    create_test_pharmacist()
