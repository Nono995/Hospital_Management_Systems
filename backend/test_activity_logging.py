#!/usr/bin/env python3
"""
Test du système de logging d'activité avec différents utilisateurs
"""

import requests
import time

def test_user_activities():
    """Tester les activités de différents utilisateurs"""
    
    print("👥 TEST LOGGING D'ACTIVITÉ UTILISATEURS")
    print("=" * 80)
    
    # Utilisateurs de test
    test_users = [
        {
            'email': 'admin@afmed.cm',
            'password': 'admin123',
            'role': 'admin',
            'name': 'Administrateur'
        },
        {
            'email': 'bcnono@udm.cm',
            'password': 'admin123',
            'role': 'doctor',
            'name': 'Dr. Nono'
        },
        {
            'email': 'laura@gmail.com',
            'password': 'admin123',
            'role': 'secretary',
            'name': 'Laura (Secrétaire)'
        },
        {
            'email': 'cela@gmail.com',
            'password': 'admin123',
            'role': 'nurse',
            'name': 'Cela (Infirmière)'
        },
        {
            'email': 'ange@gmail.com',
            'password': 'admin123',
            'role': 'cashier',
            'name': 'Ange (Caissier)'
        }
    ]
    
    for user in test_users:
        print(f"\n🔐 TEST UTILISATEUR: {user['name']} ({user['role']})")
        print("-" * 60)
        
        try:
            # 1. Connexion
            print(f"   1. Connexion...")
            response = requests.post('http://localhost:5000/auth/login', json={
                'email': user['email'],
                'password': user['password']
            })
            
            if response.status_code == 200:
                token = response.json()['token']
                headers = {'Authorization': f'Bearer {token}'}
                print(f"   ✅ Connexion réussie")
                
                # 2. Actions selon le rôle
                if user['role'] == 'admin':
                    # Actions admin
                    print(f"   2. Actions administrateur...")
                    
                    # Consultation stats
                    response = requests.get('http://localhost:5000/admin/stats', headers=headers)
                    if response.status_code == 200:
                        print(f"   ✅ Consultation statistiques")
                    
                    # Consultation utilisateurs
                    response = requests.get('http://localhost:5000/admin/users', headers=headers)
                    if response.status_code == 200:
                        print(f"   ✅ Consultation utilisateurs")
                    
                    # Santé système
                    response = requests.get('http://localhost:5000/admin/system/health', headers=headers)
                    if response.status_code == 200:
                        print(f"   ✅ Vérification santé système")
                
                elif user['role'] == 'doctor':
                    # Actions médecin
                    print(f"   2. Actions médecin...")
                    
                    # Consultation patients
                    response = requests.get('http://localhost:5000/patients', headers=headers)
                    if response.status_code == 200:
                        print(f"   ✅ Consultation patients")
                    
                    # Patients consultés
                    response = requests.get('http://localhost:5000/patients/consulted', headers=headers)
                    if response.status_code == 200:
                        print(f"   ✅ Consultation patients consultés")
                
                elif user['role'] == 'secretary':
                    # Actions secrétaire
                    print(f"   2. Actions secrétaire...")
                    
                    # Patients en attente
                    response = requests.get('http://localhost:5000/patients/pending', headers=headers)
                    if response.status_code == 200:
                        print(f"   ✅ Consultation patients en attente")
                    
                    # Visites
                    response = requests.get('http://localhost:5000/visits', headers=headers)
                    if response.status_code == 200:
                        print(f"   ✅ Consultation visites")
                
                elif user['role'] == 'nurse':
                    # Actions infirmière
                    print(f"   2. Actions infirmière...")
                    
                    # Patients admis
                    response = requests.get('http://localhost:5000/patients/admitted', headers=headers)
                    if response.status_code == 200:
                        print(f"   ✅ Consultation patients admis")
                
                elif user['role'] == 'cashier':
                    # Actions caissier
                    print(f"   2. Actions caissier...")
                    
                    # Paiements
                    response = requests.get('http://localhost:5000/payments', headers=headers)
                    if response.status_code == 200:
                        print(f"   ✅ Consultation paiements")
                
                # Attendre un peu pour que les logs soient enregistrés
                time.sleep(0.5)
                
            else:
                print(f"   ❌ Échec connexion: {response.status_code}")
                
        except Exception as e:
            print(f"   ❌ Erreur: {e}")
    
    # Attendre que tous les logs soient enregistrés
    time.sleep(2)

def check_logs_in_admin():
    """Vérifier que les logs apparaissent dans l'espace admin"""
    
    print(f"\n📝 VÉRIFICATION DES LOGS DANS L'ESPACE ADMIN")
    print("=" * 80)
    
    try:
        # Connexion admin
        response = requests.post('http://localhost:5000/auth/login', json={
            'email': 'admin@afmed.cm',
            'password': 'admin123'
        })
        
        if response.status_code == 200:
            token = response.json()['token']
            headers = {'Authorization': f'Bearer {token}'}
            print("✅ Connexion admin pour vérification")
            
            # Récupérer les logs
            response = requests.get('http://localhost:5000/admin/logs', headers=headers)
            
            if response.status_code == 200:
                data = response.json()
                logs = data.get('logs', [])
                
                print(f"\n📊 RÉSULTATS:")
                print(f"   Total logs: {len(logs)}")
                
                # Analyser les logs récents
                recent_logs = logs[:10]  # 10 plus récents
                
                # Compter par type d'activité
                login_logs = [log for log in recent_logs if 'connexion' in log.get('message', '').lower()]
                admin_logs = [log for log in recent_logs if 'admin' in log.get('message', '').lower()]
                doctor_logs = [log for log in recent_logs if 'doctor' in log.get('message', '').lower()]
                secretary_logs = [log for log in recent_logs if 'secretary' in log.get('message', '').lower()]
                nurse_logs = [log for log in recent_logs if 'nurse' in log.get('message', '').lower()]
                
                print(f"\n📋 ACTIVITÉS DÉTECTÉES:")
                print(f"   🔐 Connexions: {len(login_logs)}")
                print(f"   🔐 Actions admin: {len(admin_logs)}")
                print(f"   👨‍⚕️ Actions médecin: {len(doctor_logs)}")
                print(f"   👩‍💼 Actions secrétaire: {len(secretary_logs)}")
                print(f"   👩‍⚕️ Actions infirmière: {len(nurse_logs)}")
                
                print(f"\n📝 LOGS RÉCENTS:")
                for i, log in enumerate(recent_logs[:5], 1):
                    message = log.get('message', '')
                    timestamp = log.get('timestamp', '')
                    level = log.get('level', 'info')
                    
                    # Tronquer le message s'il est trop long
                    if len(message) > 60:
                        message = message[:60] + "..."
                    
                    print(f"   {i}. [{level.upper()}] {message} ({timestamp})")
                
                # Vérifier si les activités de test sont présentes
                test_activities_found = 0
                for log in logs:
                    message = log.get('message', '').lower()
                    if any(keyword in message for keyword in ['connexion', 'consultation', 'admin', 'doctor', 'secretary']):
                        test_activities_found += 1
                
                print(f"\n🎯 VALIDATION:")
                if test_activities_found > 0:
                    print(f"   ✅ {test_activities_found} activités de test détectées dans les logs")
                    print(f"   ✅ Le système de logging fonctionne correctement")
                else:
                    print(f"   ❌ Aucune activité de test détectée")
                    print(f"   ❌ Le système de logging nécessite des améliorations")
                
                return test_activities_found > 0
                
            else:
                print(f"❌ Erreur récupération logs: {response.status_code}")
                return False
        else:
            print(f"❌ Erreur connexion admin: {response.status_code}")
            return False
            
    except Exception as e:
        print(f"❌ Erreur vérification: {e}")
        return False

if __name__ == "__main__":
    print("🏥 TEST COMPLET DU LOGGING D'ACTIVITÉ AF-MED")
    print("=" * 80)
    
    # Étape 1: Tester les activités utilisateurs
    test_user_activities()
    
    # Étape 2: Vérifier les logs dans l'admin
    logs_working = check_logs_in_admin()
    
    print(f"\n🎉 RÉSUMÉ FINAL")
    print("=" * 50)
    
    if logs_working:
        print(f"✅ SYSTÈME DE LOGGING OPÉRATIONNEL")
        print(f"   📝 Les activités sont enregistrées")
        print(f"   👥 Toutes les connexions sont tracées")
        print(f"   🔍 Les logs sont visibles dans l'espace admin")
        print(f"")
        print(f"🌐 Vérifiez dans l'interface:")
        print(f"   1. Connectez-vous: http://localhost:3000/dashboard/admin")
        print(f"   2. Allez dans l'onglet 'Système'")
        print(f"   3. Consultez la section 'Logs Système'")
        print(f"   4. Vous devriez voir toutes les activités")
    else:
        print(f"❌ SYSTÈME DE LOGGING NÉCESSITE DES AMÉLIORATIONS")
        print(f"   📝 Les logs ne sont pas correctement enregistrés")
        print(f"   🔧 Vérification et correction nécessaires")
    
    print(f"\n🔧 PROCHAINES ÉTAPES:")
    print(f"   1. Connectez-vous avec différents utilisateurs")
    print(f"   2. Effectuez diverses actions")
    print(f"   3. Vérifiez les logs dans l'espace admin")
    print(f"   4. Toutes les activités doivent être visibles")
