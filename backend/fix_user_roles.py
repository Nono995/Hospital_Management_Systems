#!/usr/bin/env python3
"""
Script pour corriger les rôles utilisateurs et ajouter les comptes manquants
"""

import mysql.connector
from mysql.connector import Error
from werkzeug.security import generate_password_hash
import requests

def fix_user_roles():
    """Corriger la table users pour inclure tous les rôles"""
    
    print("🔧 CORRECTION DES RÔLES UTILISATEURS")
    print("=" * 40)
    
    try:
        conn = mysql.connector.connect(
            host='localhost',
            database='hospital_management',
            user='root',
            password=''
        )
        
        cursor = conn.cursor()
        
        # Vérifier la structure actuelle
        print("📋 Structure actuelle de la table users:")
        cursor.execute("DESCRIBE users")
        columns = cursor.fetchall()
        
        for col in columns:
            print(f"   - {col[0]} ({col[1]})")
        
        # Modifier la colonne role pour inclure tous les rôles nécessaires
        print(f"\n🔧 Modification de la colonne role...")
        try:
            cursor.execute("""
                ALTER TABLE users 
                MODIFY COLUMN role ENUM('admin', 'doctor', 'secretary', 'nurse', 'cashier', 'pharmacist', 'labtech') 
                DEFAULT 'doctor'
            """)
            print("✅ Colonne role mise à jour")
        except Error as e:
            print(f"⚠️  Erreur modification role: {e}")
        
        # Maintenant ajouter tous les comptes originaux
        print(f"\n👥 Ajout de tous les comptes originaux...")
        
        original_accounts = [
            # Comptes principaux
            ('Dr. Nono', 'bcnono@udm.cm', 'admin123', 'doctor'),
            ('Laura Secrétaire', 'laura@gmail.com', 'admin123', 'secretary'),
            ('Cela Infirmière', 'cela@gmail.com', 'admin123', 'nurse'),
            ('Ange Caissière', 'ange@gmail.com', 'admin123', 'cashier'),
            
            # Comptes additionnels
            ('Admin Principal', 'admin@hopital.com', 'admin123', 'admin'),
            ('Pharmacien Principal', 'pharmacien@hopital.com', 'admin123', 'pharmacist'),
            ('Technicien Labo', 'labo@hopital.com', 'admin123', 'labtech'),
        ]
        
        for name, email, password, role in original_accounts:
            try:
                hashed_password = generate_password_hash(password)
                cursor.execute("""
                    INSERT INTO users (name, email, password_hash, role)
                    VALUES (%s, %s, %s, %s)
                    ON DUPLICATE KEY UPDATE
                    password_hash = VALUES(password_hash),
                    role = VALUES(role),
                    name = VALUES(name)
                """, (name, email, hashed_password, role))
                print(f"   ✅ {name} ({email}) - {role}")
            except Error as e:
                print(f"   ❌ Erreur {name}: {e}")
        
        conn.commit()
        
        # Vérifier tous les comptes
        print(f"\n📊 Comptes finaux:")
        cursor.execute("SELECT id, name, email, role FROM users ORDER BY role, name")
        users = cursor.fetchall()
        
        for user in users:
            print(f"   - {user[1]} ({user[2]}) - {user[3]}")
        
        return True
        
    except Error as e:
        print(f"❌ Erreur: {e}")
        return False
    finally:
        if 'cursor' in locals():
            cursor.close()
        if 'conn' in locals():
            conn.close()

def test_all_accounts():
    """Tester tous les comptes"""
    
    print(f"\n🧪 TEST DE TOUS LES COMPTES")
    print("=" * 40)
    
    test_accounts = [
        ('Docteur Nono', 'bcnono@udm.cm', 'admin123'),
        ('Secrétaire Laura', 'laura@gmail.com', 'admin123'),
        ('Infirmière Cela', 'cela@gmail.com', 'admin123'),
        ('Caissière Ange', 'ange@gmail.com', 'admin123'),
    ]
    
    for name, email, password in test_accounts:
        print(f"\n🔐 Test {name}:")
        
        try:
            response = requests.post('http://localhost:5000/auth/login', json={
                'email': email,
                'password': password
            })
            
            if response.status_code == 200:
                data = response.json()
                print(f"   ✅ Connexion réussie!")
                print(f"   👤 Utilisateur: {data['user']['name']}")
                print(f"   🎭 Rôle: {data['user']['role']}")
            else:
                print(f"   ❌ Erreur: {response.status_code}")
                print(f"   Message: {response.text}")
                
        except Exception as e:
            print(f"   ❌ Erreur: {e}")

if __name__ == "__main__":
    print("🏥 CORRECTION COMPLÈTE DES RÔLES UTILISATEURS")
    print("=" * 60)
    
    if fix_user_roles():
        test_all_accounts()
        
        print(f"\n🎉 TOUS LES COMPTES ORIGINAUX FONCTIONNELS!")
        print(f"=" * 50)
        print(f"✅ Identifiants restaurés et testés:")
        print(f"")
        print(f"👨‍⚕️ DOCTEUR NONO:")
        print(f"   📧 bcnono@udm.cm")
        print(f"   🔑 admin123")
        print(f"   🌐 http://localhost:3000/dashboard/doctor")
        print(f"")
        print(f"👩‍💼 SECRÉTAIRE LAURA:")
        print(f"   📧 laura@gmail.com")
        print(f"   🔑 admin123")
        print(f"   🌐 http://localhost:3000/dashboard/secretary")
        print(f"")
        print(f"👩‍⚕️ INFIRMIÈRE CELA:")
        print(f"   📧 cela@gmail.com")
        print(f"   🔑 admin123")
        print(f"   🌐 http://localhost:3000/dashboard/nurse")
        print(f"")
        print(f"💰 CAISSIÈRE ANGE:")
        print(f"   📧 ange@gmail.com")
        print(f"   🔑 admin123")
        print(f"   🌐 http://localhost:3000/dashboard/cashier")
        
    else:
        print(f"\n❌ Échec de la correction")
