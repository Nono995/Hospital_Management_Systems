#!/usr/bin/env python3
"""
Script pour vérifier les utilisateurs dans la base de données
"""

import mysql.connector
import bcrypt

def check_users():
    """Vérifie les utilisateurs existants"""
    
    print("👥 Vérification des utilisateurs...")
    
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
        
        print("✅ Connexion réussie")
        
        # Vérifier tous les utilisateurs
        cursor.execute('SELECT id, name, email, role FROM users')
        users = cursor.fetchall()
        
        print(f"\n📋 Utilisateurs trouvés: {len(users)}")
        for user in users:
            print(f"  {user['id']}. {user['name']} ({user['email']}) - {user['role']}")
        
        # Vérifier spécifiquement le secrétaire
        cursor.execute("SELECT * FROM users WHERE email = 'secretaire@hopital.com'")
        secretary = cursor.fetchone()
        
        if secretary:
            print(f"\n✅ Secrétaire trouvé: {secretary['name']}")
            print(f"   Email: {secretary['email']}")
            print(f"   Rôle: {secretary['role']}")
            print(f"   ID: {secretary['id']}")
        else:
            print("\n❌ Aucun secrétaire trouvé avec l'email 'secretaire@hopital.com'")
            
            # Créer un utilisateur secrétaire
            print("🔧 Création d'un utilisateur secrétaire...")
            
            # Hasher le mot de passe
            password = 'password123'
            hashed_password = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt())
            
            cursor.execute('''
                INSERT INTO users (name, email, password, role, created_at)
                VALUES (%s, %s, %s, %s, NOW())
            ''', ('Secrétaire Principal', 'secretaire@hopital.com', hashed_password.decode('utf-8'), 'secretary'))
            
            conn.commit()
            secretary_id = cursor.lastrowid
            
            print(f"✅ Secrétaire créé avec l'ID: {secretary_id}")
            
            # Créer les paramètres utilisateur pour le secrétaire
            cursor.execute('''
                INSERT INTO user_settings (
                    user_id, theme, language, timezone, email_notifications, 
                    push_notifications, sound_notifications, department, specialization
                ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
            ''', (
                secretary_id, 'light', 'fr', 'Africa/Kinshasa', True, True, False,
                'Secrétariat Médical', 'Accueil et Enregistrement'
            ))
            
            conn.commit()
            print("✅ Paramètres utilisateur créés pour le secrétaire")
        
        # Vérifier les paramètres utilisateur
        cursor.execute('SELECT COUNT(*) as count FROM user_settings')
        settings_count = cursor.fetchone()['count']
        print(f"\n⚙️ Paramètres utilisateur: {settings_count}")
        
        # Vérifier les patients du jour
        cursor.execute('SELECT COUNT(*) as count FROM patients WHERE DATE(created_at) = CURDATE()')
        today_patients = cursor.fetchone()['count']
        print(f"👥 Patients du jour: {today_patients}")
        
        cursor.close()
        conn.close()
        
        print("\n✅ VÉRIFICATION TERMINÉE")
        return True
        
    except mysql.connector.Error as e:
        print(f"❌ Erreur MySQL: {e}")
        return False
    except Exception as e:
        print(f"❌ Erreur inattendue: {e}")
        return False

if __name__ == "__main__":
    check_users()
