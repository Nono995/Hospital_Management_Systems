#!/usr/bin/env python3
"""
Test des API d'administration
"""

import requests

def test_admin_apis():
    """Tester les API d'administration"""
    
    print("🧪 TEST DES API D'ADMINISTRATION")
    print("=" * 50)
    
    # 1. Connexion en tant qu'admin
    print("\n1️⃣ Connexion administrateur...")
    try:
        response = requests.post('http://localhost:5000/auth/login', json={
            'email': 'admin@afmed.cm',
            'password': 'admin123'
        })
        
        if response.status_code == 200:
            token = response.json()['token']
            headers = {'Authorization': f'Bearer {token}', 'Content-Type': 'application/json'}
            print("✅ Connexion admin réussie")
        else:
            print(f"❌ Erreur connexion: {response.status_code}")
            print(f"   Réponse: {response.text}")
            return
    except Exception as e:
        print(f"❌ Erreur connexion: {e}")
        return
    
    # 2. Test des statistiques
    print("\n2️⃣ Test des statistiques...")
    try:
        response = requests.get('http://localhost:5000/admin/stats', headers=headers)
        
        print(f"📡 Status Code: {response.status_code}")
        
        if response.status_code == 200:
            stats = response.json()
            print("✅ Statistiques récupérées:")
            print(f"   👥 Total utilisateurs: {stats.get('totalUsers', 0)}")
            print(f"   🏥 Total patients: {stats.get('totalPatients', 0)}")
            print(f"   👨‍⚕️ Total médecins: {stats.get('totalDoctors', 0)}")
            print(f"   💰 Revenus: {stats.get('totalRevenue', 0)} FCFA")
            print(f"   📊 Visites aujourd'hui: {stats.get('todayVisits', 0)}")
        else:
            print(f"❌ Erreur stats: {response.text}")
    except Exception as e:
        print(f"❌ Erreur stats: {e}")
    
    # 3. Test de la liste des utilisateurs
    print("\n3️⃣ Test de la liste des utilisateurs...")
    try:
        response = requests.get('http://localhost:5000/admin/users', headers=headers)
        
        print(f"📡 Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            users = data.get('users', [])
            print(f"✅ {len(users)} utilisateur(s) récupéré(s):")
            
            for user in users[:5]:  # Afficher les 5 premiers
                print(f"   - {user.get('name')} ({user.get('email')}) - {user.get('role')}")
        else:
            print(f"❌ Erreur utilisateurs: {response.text}")
    except Exception as e:
        print(f"❌ Erreur utilisateurs: {e}")
    
    # 4. Test de création d'utilisateur
    print("\n4️⃣ Test de création d'utilisateur...")
    try:
        new_user = {
            'name': 'Test Utilisateur Admin',
            'email': 'test.admin@afmed.cm',
            'role': 'secretary',
            'password': 'test123'
        }
        
        response = requests.post('http://localhost:5000/admin/users', 
                               headers=headers, json=new_user)
        
        print(f"📡 Status Code: {response.status_code}")
        
        if response.status_code == 200:
            print("✅ Utilisateur créé avec succès")
            
            # Supprimer l'utilisateur de test
            print("🗑️  Suppression de l'utilisateur de test...")
            # On récupère d'abord l'ID
            response = requests.get('http://localhost:5000/admin/users', headers=headers)
            if response.status_code == 200:
                users = response.json().get('users', [])
                test_user = next((u for u in users if u['email'] == new_user['email']), None)
                if test_user:
                    delete_response = requests.delete(
                        f'http://localhost:5000/admin/users/{test_user["id"]}', 
                        headers=headers
                    )
                    if delete_response.status_code == 200:
                        print("✅ Utilisateur de test supprimé")
        else:
            print(f"❌ Erreur création: {response.text}")
    except Exception as e:
        print(f"❌ Erreur création: {e}")
    
    # 5. Test des logs système
    print("\n5️⃣ Test des logs système...")
    try:
        response = requests.get('http://localhost:5000/admin/logs', headers=headers)
        
        print(f"📡 Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            logs = data.get('logs', [])
            print(f"✅ {len(logs)} log(s) récupéré(s)")
            
            for log in logs[:3]:  # Afficher les 3 premiers
                print(f"   - {log.get('timestamp')} [{log.get('level')}]: {log.get('message')}")
        else:
            print(f"❌ Erreur logs: {response.text}")
    except Exception as e:
        print(f"❌ Erreur logs: {e}")
    
    # 6. Test des informations système
    print("\n6️⃣ Test des informations système...")
    try:
        response = requests.get('http://localhost:5000/admin/system-info', headers=headers)
        
        print(f"📡 Status Code: {response.status_code}")
        
        if response.status_code == 200:
            info = response.json()
            print("✅ Informations système récupérées:")
            print(f"   📦 Version: {info.get('version')}")
            print(f"   ⏱️  Uptime: {info.get('uptime')}")
            print(f"   🗄️  Base de données: {info.get('dbStatus')}")
            print(f"   💾 Dernière sauvegarde: {info.get('lastBackup')}")
        else:
            print(f"❌ Erreur info système: {response.text}")
    except Exception as e:
        print(f"❌ Erreur info système: {e}")

def test_non_admin_access():
    """Tester l'accès avec un utilisateur non-admin"""
    
    print(f"\n🔒 TEST ACCÈS NON-ADMIN")
    print("=" * 40)
    
    # Connexion avec un médecin
    try:
        response = requests.post('http://localhost:5000/auth/login', json={
            'email': 'bcnono@udm.cm',
            'password': 'admin123'
        })
        
        if response.status_code == 200:
            token = response.json()['token']
            headers = {'Authorization': f'Bearer {token}'}
            print("✅ Connexion médecin réussie")
            
            # Tenter d'accéder aux stats admin
            response = requests.get('http://localhost:5000/admin/stats', headers=headers)
            
            if response.status_code == 403:
                print("✅ Accès refusé pour non-admin (correct)")
            else:
                print(f"❌ Accès autorisé pour non-admin (problème!): {response.status_code}")
        else:
            print("❌ Impossible de se connecter en tant que médecin")
    except Exception as e:
        print(f"❌ Erreur test non-admin: {e}")

if __name__ == "__main__":
    print("🏥 TEST COMPLET DU SYSTÈME D'ADMINISTRATION")
    print("=" * 70)
    
    test_admin_apis()
    test_non_admin_access()
    
    print(f"\n🎉 RÉSUMÉ DES TESTS")
    print("=" * 40)
    print(f"✅ Tests terminés")
    print(f"📋 Vérifiez que:")
    print(f"   - Les statistiques s'affichent correctement")
    print(f"   - La gestion des utilisateurs fonctionne")
    print(f"   - Les logs système sont accessibles")
    print(f"   - Les non-admins sont refusés")
    print(f"")
    print(f"🌐 Testez maintenant l'interface:")
    print(f"   1. Allez sur: http://localhost:3000/login")
    print(f"   2. Connectez-vous: admin@afmed.cm / admin123")
    print(f"   3. Accédez au dashboard admin")
    print(f"   4. Testez toutes les fonctionnalités")
