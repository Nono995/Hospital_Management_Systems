#!/usr/bin/env python3
"""
Script pour restaurer tous les comptes originaux avec leurs données de test
"""

import mysql.connector
from mysql.connector import Error
from werkzeug.security import generate_password_hash
import requests

def restore_all_original_accounts():
    """Restaurer tous les comptes originaux"""
    
    print("🔄 RESTAURATION DE TOUS LES COMPTES ORIGINAUX")
    print("=" * 50)
    
    try:
        # Connexion à hospital_management
        conn = mysql.connector.connect(
            host='localhost',
            database='hospital_management',
            user='root',
            password=''
        )
        
        cursor = conn.cursor()
        print("✅ Connexion à hospital_management réussie")
        
        # Supprimer tous les utilisateurs existants
        print("\n🗑️  Nettoyage des utilisateurs existants...")
        cursor.execute("DELETE FROM users")
        
        # Restaurer TOUS les comptes originaux avec leurs identifiants exacts
        print("\n👥 Restauration des comptes originaux...")
        
        original_accounts = [
            # Docteur Nono (compte principal)
            ('Dr. Nono', 'bcnono@udm.cm', 'admin123', 'doctor'),
            
            # Secrétaire Laura
            ('Laura Secrétaire', 'laura@gmail.com', 'admin123', 'secretary'),
            
            # Infirmière Cela
            ('Cela Infirmière', 'cela@gmail.com', 'admin123', 'nurse'),
            
            # Caissière Ange
            ('Ange Caissière', 'ange@gmail.com', 'admin123', 'cashier'),
            
            # Comptes additionnels pour les autres espaces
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
                """, (name, email, hashed_password, role))
                print(f"   ✅ {name} ({email}) - {role}")
            except Error as e:
                print(f"   ❌ Erreur {name}: {e}")
        
        conn.commit()
        
        # Vérifier les comptes créés
        print(f"\n📊 Comptes restaurés:")
        cursor.execute("SELECT id, name, email, role FROM users ORDER BY role, name")
        users = cursor.fetchall()
        
        for user in users:
            print(f"   - {user[1]} ({user[2]}) - {user[3]}")
        
        print(f"\n🔐 VOS IDENTIFIANTS ORIGINAUX:")
        print(f"=" * 50)
        
        print(f"👨‍⚕️ DOCTEUR NONO (Principal):")
        print(f"   📧 Email: bcnono@udm.cm")
        print(f"   🔑 Mot de passe: admin123")
        print(f"   🌐 Dashboard: http://localhost:3000/dashboard/doctor")
        
        print(f"\n👩‍💼 SECRÉTAIRE LAURA:")
        print(f"   📧 Email: laura@gmail.com")
        print(f"   🔑 Mot de passe: admin123")
        print(f"   🌐 Dashboard: http://localhost:3000/dashboard/secretary")
        
        print(f"\n👩‍⚕️ INFIRMIÈRE CELA:")
        print(f"   📧 Email: cela@gmail.com")
        print(f"   🔑 Mot de passe: admin123")
        print(f"   🌐 Dashboard: http://localhost:3000/dashboard/nurse")
        
        print(f"\n💰 CAISSIÈRE ANGE:")
        print(f"   📧 Email: ange@gmail.com")
        print(f"   🔑 Mot de passe: admin123")
        print(f"   🌐 Dashboard: http://localhost:3000/dashboard/cashier")
        
        return True
        
    except Error as e:
        print(f"❌ Erreur: {e}")
        return False
    finally:
        if 'cursor' in locals():
            cursor.close()
        if 'conn' in locals():
            conn.close()

def test_all_original_logins():
    """Tester tous les comptes originaux"""
    
    print(f"\n🧪 TEST DE TOUS LES COMPTES ORIGINAUX")
    print("=" * 50)
    
    test_accounts = [
        ('Docteur Nono', 'bcnono@udm.cm', 'admin123'),
        ('Secrétaire Laura', 'laura@gmail.com', 'admin123'),
        ('Infirmière Cela', 'cela@gmail.com', 'admin123'),
        ('Caissière Ange', 'ange@gmail.com', 'admin123'),
    ]
    
    for name, email, password in test_accounts:
        print(f"\n🔐 Test {name}:")
        print(f"   Email: {email}")
        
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
                
        except Exception as e:
            print(f"   ❌ Erreur: {e}")

def restore_test_data():
    """Restaurer quelques données de test pour chaque espace"""
    
    print(f"\n📊 RESTAURATION DES DONNÉES DE TEST")
    print("=" * 40)
    
    try:
        conn = mysql.connector.connect(
            host='localhost',
            database='hospital_management',
            user='root',
            password=''
        )
        
        cursor = conn.cursor()
        
        # Ajouter quelques patients de test
        print("👥 Ajout de patients de test...")
        test_patients = [
            ('Jean Dupont', '+237123456789', 'jean@email.com', 'Yaoundé, Cameroun'),
            ('Marie Kouam', '+237987654321', 'marie@email.com', 'Douala, Cameroun'),
            ('Paul Mballa', '+237555666777', 'paul@email.com', 'Bafoussam, Cameroun'),
        ]
        
        for name, phone, email, address in test_patients:
            cursor.execute("""
                INSERT IGNORE INTO patients (name, phone, email, address)
                VALUES (%s, %s, %s, %s)
            """, (name, phone, email, address))
        
        # Ajouter quelques médecins de test
        print("👨‍⚕️ Ajout de médecins de test...")
        test_doctors = [
            ('Dr. Nono', 'Médecine Générale', '+237111222333', 'bcnono@udm.cm'),
            ('Dr. Sarah Martin', 'Cardiologie', '+237444555666', 'sarah@hopital.com'),
            ('Dr. Jean Kouam', 'Pédiatrie', '+237777888999', 'jean@hopital.com'),
        ]
        
        for name, specialization, phone, email in test_doctors:
            cursor.execute("""
                INSERT IGNORE INTO doctors (name, specialization, phone, email)
                VALUES (%s, %s, %s, %s)
            """, (name, specialization, phone, email))
        
        conn.commit()
        print("✅ Données de test ajoutées")
        
        return True
        
    except Error as e:
        print(f"❌ Erreur données de test: {e}")
        return False
    finally:
        if 'cursor' in locals():
            cursor.close()
        if 'conn' in locals():
            conn.close()

if __name__ == "__main__":
    print("🏥 RESTAURATION COMPLÈTE DES COMPTES ORIGINAUX")
    print("=" * 60)
    
    if restore_all_original_accounts():
        test_all_original_logins()
        restore_test_data()
        
        print(f"\n🎉 TOUS LES COMPTES ORIGINAUX RESTAURÉS!")
        print(f"=" * 50)
        print(f"✅ Vos identifiants originaux sont maintenant actifs:")
        print(f"")
        print(f"👨‍⚕️ DOCTEUR NONO: bcnono@udm.cm / admin123")
        print(f"👩‍💼 SECRÉTAIRE LAURA: laura@gmail.com / admin123")
        print(f"👩‍⚕️ INFIRMIÈRE CELA: cela@gmail.com / admin123")
        print(f"💰 CAISSIÈRE ANGE: ange@gmail.com / admin123")
        print(f"")
        print(f"🌐 Page de connexion: http://localhost:3000/login")
        print(f"📊 Données de test incluses dans chaque espace")
        
    else:
        print(f"\n❌ Échec de la restauration")
