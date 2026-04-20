#!/usr/bin/env python3
"""
Debug simple de l'authentification - vérifier les utilisateurs existants
"""

import mysql.connector
from werkzeug.security import check_password_hash

def debug_auth_simple():
    """Debug simple de l'authentification"""
    
    print("🔍 DEBUG AUTHENTIFICATION SIMPLE")
    print("=" * 50)
    
    try:
        # Connexion à la base de données
        config = {
            'host': 'localhost',
            'user': 'root',
            'password': '',
            'database': 'hospital_db'
        }
        
        conn = mysql.connector.connect(**config)
        cursor = conn.cursor(dictionary=True)
        
        # 1. Vérifier tous les utilisateurs
        print("👥 UTILISATEURS DANS LA BASE DE DONNÉES:")
        print("-" * 40)
        
        cursor.execute("SELECT id, name, email, role FROM users ORDER BY role, name")
        users = cursor.fetchall()
        
        if not users:
            print("❌ AUCUN UTILISATEUR TROUVÉ !")
            print("   La table users est vide")
            return False
        
        print(f"Total utilisateurs: {len(users)}")
        for user in users:
            print(f"   {user['id']} - {user['name']} ({user['role']}) - {user['email']}")
        
        # 2. Tester des comptes spécifiques
        print(f"\n🔑 TEST DES MOTS DE PASSE:")
        print("-" * 40)
        
        # Comptes à tester
        test_accounts = [
            'docteur@hopital.com',
            'laura@gmail.com', 
            'infirmiere@hopital.com',
            'admin@hopital.com',
            'secretaire@hopital.com',
            'bcnono@udm.cm'
        ]
        
        working_accounts = []
        
        for email in test_accounts:
            cursor.execute("SELECT id, name, email, role, password_hash FROM users WHERE email = %s", (email,))
            user = cursor.fetchone()
            
            if user:
                print(f"\n📧 {email}:")
                print(f"   Nom: {user['name']}")
                print(f"   Rôle: {user['role']}")
                print(f"   Hash: {user['password_hash'][:50]}...")
                
                # Tester différents mots de passe
                passwords_to_test = ['admin123', 'doctor123', 'test123', 'nono123', 'laura123', 'marie123', 'sophie123']
                
                password_found = False
                for pwd in passwords_to_test:
                    if check_password_hash(user['password_hash'], pwd):
                        print(f"   ✅ MOT DE PASSE TROUVÉ: {pwd}")
                        working_accounts.append((email, pwd, user['name'], user['role']))
                        password_found = True
                        break
                
                if not password_found:
                    print(f"   ❌ AUCUN MOT DE PASSE NE FONCTIONNE")
            else:
                print(f"\n📧 {email}: ❌ UTILISATEUR NON TROUVÉ")
        
        cursor.close()
        conn.close()
        
        # 3. Résumé
        print(f"\n" + "=" * 50)
        print("📊 RÉSUMÉ:")
        print(f"   - {len(users)} utilisateurs dans la base")
        print(f"   - {len(working_accounts)} comptes avec mots de passe fonctionnels")
        
        if working_accounts:
            print(f"\n✅ COMPTES FONCTIONNELS:")
            for email, password, name, role in working_accounts:
                print(f"   {email} / {password} ({name} - {role})")
            
            print(f"\n🚀 POUR TESTER:")
            print(f"   1. Utilisez un de ces comptes sur http://localhost:3000/login")
            recommended = working_accounts[0]
            print(f"   2. Recommandé: {recommended[0]} / {recommended[1]}")
        else:
            print(f"\n❌ AUCUN COMPTE FONCTIONNEL TROUVÉ")
            print(f"   Tous les mots de passe sont incorrects")
        
        return len(working_accounts) > 0
        
    except mysql.connector.Error as e:
        print(f"❌ Erreur base de données: {e}")
        return False
    except Exception as e:
        print(f"❌ Erreur: {e}")
        return False

if __name__ == "__main__":
    success = debug_auth_simple()
    
    if success:
        print(f"\n🎉 COMPTES TROUVÉS - TESTEZ MAINTENANT !")
    else:
        print(f"\n⚠️ PROBLÈME AVEC LES COMPTES - VÉRIFIEZ LA BASE DE DONNÉES")
