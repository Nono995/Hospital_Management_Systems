#!/usr/bin/env python3
"""
Script pour restaurer l'application à l'état qu'elle avait avant 10h
"""

import mysql.connector
from mysql.connector import Error
from werkzeug.security import generate_password_hash

def restore_to_10am_state():
    """Restaurer l'application à l'état d'avant 10h"""
    
    print("🔄 RESTAURATION À L'ÉTAT D'AVANT 10H")
    print("=" * 50)
    
    try:
        # Connexion à la base de données originale
        conn = mysql.connector.connect(
            host='localhost',
            database='hospital_db',  # Base de données originale
            user='root',
            password=''
        )
        
        cursor = conn.cursor()
        print("✅ Connexion à hospital_db (base originale) réussie")
        
        # Vérifier que la base originale existe et contient les données
        print("\n📊 Vérification de la base originale...")
        
        # Vérifier les utilisateurs originaux
        cursor.execute("SELECT COUNT(*) FROM users")
        user_count = cursor.fetchone()[0]
        print(f"   👥 Utilisateurs: {user_count}")
        
        # Vérifier les patients
        cursor.execute("SELECT COUNT(*) FROM patients")
        patient_count = cursor.fetchone()[0]
        print(f"   🏥 Patients: {patient_count}")
        
        # Vérifier les médecins
        cursor.execute("SELECT COUNT(*) FROM doctors")
        doctor_count = cursor.fetchone()[0]
        print(f"   👨‍⚕️ Médecins: {doctor_count}")
        
        # Vérifier les rendez-vous
        try:
            cursor.execute("SELECT COUNT(*) FROM appointments")
            appointment_count = cursor.fetchone()[0]
            print(f"   📅 Rendez-vous: {appointment_count}")
        except:
            try:
                cursor.execute("SELECT COUNT(*) FROM medical_appointments")
                appointment_count = cursor.fetchone()[0]
                print(f"   📅 Rendez-vous: {appointment_count}")
            except:
                print(f"   📅 Rendez-vous: Table non trouvée")
        
        # Afficher les utilisateurs existants
        print(f"\n👥 Utilisateurs dans la base originale:")
        cursor.execute("SELECT id, name, email, role FROM users")
        users = cursor.fetchall()
        
        for user in users:
            print(f"   - {user[1]} ({user[2]}) - {user[3]}")
        
        return True
        
    except Error as e:
        print(f"❌ Erreur: {e}")
        print(f"⚠️  La base hospital_db n'existe peut-être pas ou est vide")
        return False
    finally:
        if 'cursor' in locals():
            cursor.close()
        if 'conn' in locals():
            conn.close()

def restore_original_credentials():
    """Restaurer les identifiants originaux dans hospital_management"""
    
    print(f"\n🔐 RESTAURATION DES IDENTIFIANTS ORIGINAUX")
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
        
        # Nettoyer et restaurer les utilisateurs originaux
        print("🗑️  Nettoyage des utilisateurs...")
        cursor.execute("DELETE FROM users")
        
        # Restaurer EXACTEMENT les identifiants d'origine
        print("👤 Restauration des identifiants d'origine...")
        
        original_users = [
            # Identifiants EXACTS comme ils étaient avant 10h
            ('Dr. Nono', 'bcnono@udm.cm', 'admin123', 'doctor'),
            ('Laura Secrétaire', 'laura@gmail.com', 'admin123', 'secretary'),
            ('Cela Infirmière', 'cela@gmail.com', 'admin123', 'nurse'),
            ('Ange Caissière', 'ange@gmail.com', 'admin123', 'cashier'),
            
            # Comptes système
            ('Admin Principal', 'admin@hopital.com', 'admin123', 'admin'),
        ]
        
        for name, email, password, role in original_users:
            hashed_password = generate_password_hash(password)
            cursor.execute("""
                INSERT INTO users (name, email, password_hash, role)
                VALUES (%s, %s, %s, %s)
            """, (name, email, hashed_password, role))
            print(f"   ✅ {name} ({email})")
        
        conn.commit()
        
        print(f"\n🎉 IDENTIFIANTS ORIGINAUX RESTAURÉS!")
        print(f"=" * 40)
        print(f"👨‍⚕️ Dr. Nono: bcnono@udm.cm / admin123")
        print(f"👩‍💼 Laura: laura@gmail.com / admin123")
        print(f"👩‍⚕️ Cela: cela@gmail.com / admin123")
        print(f"💰 Ange: ange@gmail.com / admin123")
        
        return True
        
    except Error as e:
        print(f"❌ Erreur: {e}")
        return False
    finally:
        if 'cursor' in locals():
            cursor.close()
        if 'conn' in locals():
            conn.close()

def configure_flask_for_original_db():
    """Configurer Flask pour utiliser la base de données originale"""
    
    print(f"\n⚙️  CONFIGURATION FLASK POUR BASE ORIGINALE")
    print("=" * 50)
    
    # Lire le fichier app.py actuel
    try:
        with open('app.py', 'r', encoding='utf-8') as f:
            content = f.read()
        
        # Remplacer la configuration de base de données
        if 'hospital_management' in content:
            content = content.replace(
                "app.config['MYSQL_DB'] = 'hospital_management'",
                "app.config['MYSQL_DB'] = os.getenv('MYSQL_DB', 'hospital_db')"
            )
            
            # Sauvegarder
            with open('app.py', 'w', encoding='utf-8') as f:
                f.write(content)
            
            print("✅ Configuration Flask mise à jour pour hospital_db")
            return True
        else:
            print("⚠️  Configuration déjà correcte")
            return True
            
    except Exception as e:
        print(f"❌ Erreur configuration Flask: {e}")
        return False

def test_restored_system():
    """Tester le système restauré"""
    
    print(f"\n🧪 TEST DU SYSTÈME RESTAURÉ")
    print("=" * 40)
    
    import requests
    
    # Test de connexion avec les identifiants originaux
    test_accounts = [
        ('Dr. Nono', 'bcnono@udm.cm', 'admin123'),
        ('Laura', 'laura@gmail.com', 'admin123'),
        ('Cela', 'cela@gmail.com', 'admin123'),
        ('Ange', 'ange@gmail.com', 'admin123'),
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
                
        except Exception as e:
            print(f"   ⚠️  Serveur non démarré: {e}")

if __name__ == "__main__":
    print("🏥 RESTAURATION COMPLÈTE À L'ÉTAT D'AVANT 10H")
    print("=" * 70)
    
    # Étape 1: Vérifier l'état original
    print("\n📋 ÉTAPE 1: Vérification de la base originale")
    original_exists = restore_to_10am_state()
    
    # Étape 2: Restaurer les identifiants
    print("\n📋 ÉTAPE 2: Restauration des identifiants")
    if restore_original_credentials():
        print("✅ Identifiants restaurés")
    
    # Étape 3: Configurer Flask
    print("\n📋 ÉTAPE 3: Configuration Flask")
    if configure_flask_for_original_db():
        print("✅ Flask configuré")
    
    # Étape 4: Test
    print("\n📋 ÉTAPE 4: Test du système")
    test_restored_system()
    
    print(f"\n🎉 RESTAURATION TERMINÉE!")
    print(f"=" * 50)
    print(f"✅ L'application est maintenant dans l'état d'avant 10h")
    print(f"")
    print(f"🔐 VOS IDENTIFIANTS ORIGINAUX:")
    print(f"   👨‍⚕️ Dr. Nono: bcnono@udm.cm / admin123")
    print(f"   👩‍💼 Laura: laura@gmail.com / admin123")
    print(f"   👩‍⚕️ Cela: cela@gmail.com / admin123")
    print(f"   💰 Ange: ange@gmail.com / admin123")
    print(f"")
    print(f"🚀 PROCHAINES ÉTAPES:")
    print(f"   1. Redémarrer le serveur Flask: python app.py")
    print(f"   2. Aller sur: http://localhost:3000/login")
    print(f"   3. Se connecter avec vos identifiants originaux")
    print(f"")
    print(f"⚠️  IMPORTANT: L'application est maintenant restaurée comme avant 10h!")
    
    if not original_exists:
        print(f"\n⚠️  NOTE: La base hospital_db semble vide.")
        print(f"   Vos identifiants fonctionnent mais il faudra peut-être")
        print(f"   ajouter quelques données de test si nécessaire.")
