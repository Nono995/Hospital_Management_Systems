#!/usr/bin/env python3
"""
Créer un médecin de test avec mot de passe connu
"""

import mysql.connector
from werkzeug.security import generate_password_hash

def create_test_doctor():
    """Créer un médecin de test"""
    
    print("👨‍⚕️ CRÉATION MÉDECIN DE TEST")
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
        cursor.execute("DELETE FROM users WHERE email = 'doctor@test.com'")
        
        # Créer un nouveau médecin avec mot de passe connu
        password = "doctor123"
        hashed_password = generate_password_hash(password)
        
        cursor.execute('''
            INSERT INTO users (name, email, password_hash, role)
            VALUES (%s, %s, %s, %s)
        ''', (
            'Dr. Test',
            'doctor@test.com',
            hashed_password,
            'doctor'
        ))
        
        conn.commit()
        
        print("✅ Médecin de test créé !")
        print("   Email: doctor@test.com")
        print("   Mot de passe: doctor123")
        print("   Rôle: doctor")
        
        # Vérifier la création
        cursor.execute("SELECT * FROM users WHERE email = 'doctor@test.com'")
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
    create_test_doctor()
