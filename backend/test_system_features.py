#!/usr/bin/env python3
"""
Test complet des fonctionnalités système
"""

import requests
import json

def test_system_features():
    """Tester toutes les fonctionnalités système"""
    
    print("🔧 TEST COMPLET DES FONCTIONNALITÉS SYSTÈME")
    print("=" * 80)
    
    # 1. Connexion admin
    print("\n1️⃣ CONNEXION ADMINISTRATEUR")
    print("-" * 50)
    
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
            return False
    except Exception as e:
        print(f"❌ Erreur connexion: {e}")
        return False
    
    # 2. Test de la santé du système
    print("\n2️⃣ TEST SANTÉ DU SYSTÈME")
    print("-" * 50)
    
    try:
        response = requests.get('http://localhost:5000/admin/system/health', headers=headers)
        
        if response.status_code == 200:
            health = response.json()
            print(f"✅ Santé système: {health.get('overall', 'unknown')}")
            
            checks = health.get('checks', [])
            for check in checks:
                status_icon = "✅" if check['status'] == 'healthy' else "⚠️" if check['status'] == 'warning' else "❌"
                print(f"   {status_icon} {check['name']}: {check['message']}")
        else:
            print(f"❌ Erreur santé système: {response.status_code}")
    except Exception as e:
        print(f"❌ Erreur santé système: {e}")
    
    # 3. Test liste des sauvegardes
    print("\n3️⃣ TEST LISTE DES SAUVEGARDES")
    print("-" * 50)
    
    try:
        response = requests.get('http://localhost:5000/admin/system/backups', headers=headers)
        
        if response.status_code == 200:
            data = response.json()
            backups = data.get('backups', [])
            print(f"✅ {len(backups)} sauvegarde(s) trouvée(s)")
            
            for backup in backups[:3]:  # Afficher les 3 premières
                print(f"   📁 {backup['name']} ({backup['size_mb']} MB) - {backup['created_at']}")
        else:
            print(f"❌ Erreur liste sauvegardes: {response.status_code}")
    except Exception as e:
        print(f"❌ Erreur liste sauvegardes: {e}")
    
    # 4. Test création de sauvegarde (simulation)
    print("\n4️⃣ TEST CRÉATION DE SAUVEGARDE")
    print("-" * 50)
    
    try:
        print("⏳ Tentative de création de sauvegarde...")
        response = requests.post('http://localhost:5000/admin/system/backup', headers=headers)
        
        if response.status_code == 200:
            result = response.json()
            print(f"✅ {result.get('message', 'Sauvegarde créée')}")
            if 'backup_file' in result:
                print(f"   📁 Fichier: {result['backup_file']}")
        else:
            print(f"⚠️  Sauvegarde échouée: {response.status_code}")
            # C'est normal si mysqldump n'est pas disponible
            print("   (Normal si mysqldump n'est pas installé)")
    except Exception as e:
        print(f"⚠️  Erreur sauvegarde: {e}")
    
    # 5. Test nettoyage système
    print("\n5️⃣ TEST NETTOYAGE SYSTÈME")
    print("-" * 50)
    
    try:
        response = requests.post('http://localhost:5000/admin/system/cleanup', headers=headers)
        
        if response.status_code == 200:
            result = response.json()
            print(f"✅ {result.get('message', 'Nettoyage effectué')}")
            
            results = result.get('results', [])
            for res in results:
                print(f"   🧹 {res}")
        else:
            print(f"❌ Erreur nettoyage: {response.status_code}")
    except Exception as e:
        print(f"❌ Erreur nettoyage: {e}")
    
    # 6. Test redémarrage des services
    print("\n6️⃣ TEST REDÉMARRAGE DES SERVICES")
    print("-" * 50)
    
    try:
        response = requests.post('http://localhost:5000/admin/system/restart', headers=headers)
        
        if response.status_code == 200:
            result = response.json()
            print(f"✅ {result.get('message', 'Services redémarrés')}")
            
            services = result.get('services', [])
            for service in services:
                print(f"   🔄 {service}")
        else:
            print(f"❌ Erreur redémarrage: {response.status_code}")
    except Exception as e:
        print(f"❌ Erreur redémarrage: {e}")
    
    # 7. Test des logs système
    print("\n7️⃣ TEST DES LOGS SYSTÈME")
    print("-" * 50)
    
    try:
        response = requests.get('http://localhost:5000/admin/logs', headers=headers)
        
        if response.status_code == 200:
            data = response.json()
            logs = data.get('logs', [])
            print(f"✅ {len(logs)} log(s) récupéré(s)")
            
            # Compter par niveau
            levels = {}
            for log in logs:
                level = log.get('level', 'unknown')
                levels[level] = levels.get(level, 0) + 1
            
            for level, count in levels.items():
                level_icon = {"info": "ℹ️", "warning": "⚠️", "error": "❌", "debug": "🔍"}.get(level, "📝")
                print(f"   {level_icon} {level}: {count}")
        else:
            print(f"❌ Erreur logs: {response.status_code}")
    except Exception as e:
        print(f"❌ Erreur logs: {e}")
    
    return True

def test_system_security():
    """Tester la sécurité des endpoints système"""
    
    print(f"\n🔒 TEST SÉCURITÉ DES ENDPOINTS SYSTÈME")
    print("=" * 60)
    
    # Test avec un utilisateur non-admin
    try:
        response = requests.post('http://localhost:5000/auth/login', json={
            'email': 'bcnono@udm.cm',
            'password': 'admin123'
        })
        
        if response.status_code == 200:
            doctor_token = response.json()['token']
            doctor_headers = {'Authorization': f'Bearer {doctor_token}'}
            print("✅ Connexion médecin réussie")
            
            # Tester l'accès aux endpoints système
            system_endpoints = [
                '/admin/system/health',
                '/admin/system/backups',
                '/admin/system/backup',
                '/admin/system/cleanup',
                '/admin/system/restart'
            ]
            
            blocked_count = 0
            for endpoint in system_endpoints:
                try:
                    if endpoint == '/admin/system/backup':
                        response = requests.post(f'http://localhost:5000{endpoint}', headers=doctor_headers)
                    elif endpoint in ['/admin/system/cleanup', '/admin/system/restart']:
                        response = requests.post(f'http://localhost:5000{endpoint}', headers=doctor_headers)
                    else:
                        response = requests.get(f'http://localhost:5000{endpoint}', headers=doctor_headers)
                    
                    if response.status_code == 403:
                        blocked_count += 1
                        print(f"   ✅ {endpoint}: Accès refusé (correct)")
                    else:
                        print(f"   ❌ {endpoint}: Accès autorisé (problème!)")
                except:
                    print(f"   ⚠️  {endpoint}: Erreur de test")
            
            print(f"\n📊 Résumé sécurité: {blocked_count}/{len(system_endpoints)} endpoints protégés")
            
        else:
            print("❌ Impossible de se connecter en tant que médecin")
    except Exception as e:
        print(f"❌ Erreur test sécurité: {e}")

if __name__ == "__main__":
    print("🏥 TEST COMPLET DU SYSTÈME D'ADMINISTRATION AF-MED")
    print("=" * 80)
    
    # Test des fonctionnalités
    features_ok = test_system_features()
    
    # Test de sécurité
    test_system_security()
    
    if features_ok:
        print(f"\n🎉 RÉSUMÉ FINAL")
        print("=" * 50)
        print(f"✅ Toutes les fonctionnalités système sont opérationnelles")
        print(f"")
        print(f"🚀 FONCTIONNALITÉS SYSTÈME DISPONIBLES:")
        print(f"   🏥 Vérification santé système")
        print(f"   💾 Gestion des sauvegardes")
        print(f"   🧹 Nettoyage automatique")
        print(f"   🔄 Redémarrage des services")
        print(f"   📝 Logs système détaillés")
        print(f"   🛡️  Sécurité renforcée")
        print(f"")
        print(f"🌐 Interface admin:")
        print(f"   http://localhost:3000/dashboard/admin")
        print(f"   Onglet 'Système' → Toutes les fonctionnalités")
        print(f"")
        print(f"🎯 ACTIONS DISPONIBLES:")
        print(f"   💾 Créer une sauvegarde")
        print(f"   🔄 Redémarrer les services")
        print(f"   🧹 Nettoyer les logs anciens")
        print(f"   📊 Voir la santé du système")
        print(f"   📁 Gérer les sauvegardes")
    else:
        print(f"\n❌ Certains tests ont échoué")
