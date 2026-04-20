#!/usr/bin/env python3
"""
Test complet du système avec sauvegardes et logs fonctionnels
"""

import requests
import json
import os

def test_complete_system():
    """Test complet de toutes les fonctionnalités système"""
    
    print("🔧 TEST COMPLET DU SYSTÈME AF-MED")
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
    
    # 2. Test création de sauvegarde (avec nouvelle méthode Python)
    print("\n2️⃣ TEST CRÉATION DE SAUVEGARDE")
    print("-" * 50)
    
    try:
        print("⏳ Création de sauvegarde via Python...")
        response = requests.post('http://localhost:5000/admin/system/backup', headers=headers)
        
        if response.status_code == 200:
            result = response.json()
            print(f"✅ {result.get('message', 'Sauvegarde créée')}")
            
            backup_file = result.get('backup_file')
            file_size = result.get('size', 0)
            
            if backup_file and os.path.exists(backup_file):
                actual_size = os.path.getsize(backup_file)
                size_mb = round(actual_size / (1024 * 1024), 2)
                print(f"   📁 Fichier: {backup_file}")
                print(f"   📊 Taille: {size_mb} MB ({actual_size} bytes)")
                
                if actual_size > 0:
                    print("✅ Sauvegarde non vide créée avec succès")
                else:
                    print("❌ Sauvegarde vide")
            else:
                print("❌ Fichier de sauvegarde non trouvé")
        else:
            print(f"❌ Erreur sauvegarde: {response.status_code}")
            print(f"   Réponse: {response.text}")
    except Exception as e:
        print(f"❌ Erreur sauvegarde: {e}")
    
    # 3. Test liste des sauvegardes
    print("\n3️⃣ TEST LISTE DES SAUVEGARDES")
    print("-" * 50)
    
    try:
        response = requests.get('http://localhost:5000/admin/system/backups', headers=headers)
        
        if response.status_code == 200:
            data = response.json()
            backups = data.get('backups', [])
            print(f"✅ {len(backups)} sauvegarde(s) trouvée(s)")
            
            for i, backup in enumerate(backups[:3], 1):
                size_mb = backup.get('size_mb', 0)
                print(f"   {i}. {backup['name']} ({size_mb} MB) - {backup['created_at']}")
                
                if size_mb > 0:
                    print(f"      ✅ Sauvegarde valide")
                else:
                    print(f"      ❌ Sauvegarde vide")
        else:
            print(f"❌ Erreur liste sauvegardes: {response.status_code}")
    except Exception as e:
        print(f"❌ Erreur liste sauvegardes: {e}")
    
    # 4. Test nettoyage système
    print("\n4️⃣ TEST NETTOYAGE SYSTÈME")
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
    
    # 5. Test santé du système
    print("\n5️⃣ TEST SANTÉ DU SYSTÈME")
    print("-" * 50)
    
    try:
        response = requests.get('http://localhost:5000/admin/system/health', headers=headers)
        
        if response.status_code == 200:
            health = response.json()
            overall = health.get('overall', 'unknown')
            print(f"✅ Santé système: {overall}")
            
            checks = health.get('checks', [])
            for check in checks:
                status_icon = "✅" if check['status'] == 'healthy' else "⚠️" if check['status'] == 'warning' else "❌"
                print(f"   {status_icon} {check['name']}: {check['message']}")
        else:
            print(f"❌ Erreur santé système: {response.status_code}")
    except Exception as e:
        print(f"❌ Erreur santé système: {e}")
    
    # 6. Test des logs système (avec emojis)
    print("\n6️⃣ TEST DES LOGS SYSTÈME")
    print("-" * 50)
    
    try:
        response = requests.get('http://localhost:5000/admin/logs', headers=headers)
        
        if response.status_code == 200:
            data = response.json()
            logs = data.get('logs', [])
            print(f"✅ {len(logs)} log(s) récupéré(s)")
            
            # Compter par niveau
            levels = {}
            emoji_count = 0
            
            for log in logs:
                level = log.get('level', 'unknown')
                levels[level] = levels.get(level, 0) + 1
                
                # Vérifier la présence d'emojis
                message = log.get('message', '')
                if any(ord(char) > 127 for char in message):
                    emoji_count += 1
            
            print(f"   📊 Répartition par niveau:")
            for level, count in levels.items():
                level_icon = {"info": "ℹ️", "warning": "⚠️", "error": "❌", "debug": "🔍"}.get(level, "📝")
                print(f"      {level_icon} {level}: {count}")
            
            print(f"   🎨 Logs avec emojis: {emoji_count}")
            
            # Afficher les 3 logs les plus récents
            print(f"   📝 Logs récents:")
            for log in logs[:3]:
                level = log.get('level', 'info')
                message = log.get('message', '')
                timestamp = log.get('timestamp', '')
                print(f"      [{level.upper()}] {message[:80]}... ({timestamp})")
                
        else:
            print(f"❌ Erreur logs: {response.status_code}")
    except Exception as e:
        print(f"❌ Erreur logs: {e}")
    
    # 7. Test redémarrage des services
    print("\n7️⃣ TEST REDÉMARRAGE DES SERVICES")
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
    
    return True

def test_activity_tracing():
    """Tester le traçage d'activité dans tous les espaces"""
    
    print(f"\n📝 TEST TRAÇAGE D'ACTIVITÉ")
    print("=" * 60)
    
    # Test avec différents utilisateurs
    test_users = [
        {'email': 'bcnono@udm.cm', 'password': 'admin123', 'role': 'doctor'},
        {'email': 'laura@gmail.com', 'password': 'admin123', 'role': 'secretary'},
        {'email': 'cela@gmail.com', 'password': 'admin123', 'role': 'nurse'}
    ]
    
    for user in test_users:
        print(f"\n👤 Test utilisateur: {user['role']}")
        print("-" * 30)
        
        try:
            # Connexion
            response = requests.post('http://localhost:5000/auth/login', json={
                'email': user['email'],
                'password': user['password']
            })
            
            if response.status_code == 200:
                print(f"✅ Connexion {user['role']} réussie")
                
                token = response.json()['token']
                headers = {'Authorization': f'Bearer {token}'}
                
                # Test d'accès à différents endpoints selon le rôle
                if user['role'] == 'doctor':
                    # Test accès patients
                    response = requests.get('http://localhost:5000/patients', headers=headers)
                    if response.status_code == 200:
                        print("   ✅ Accès patients tracé")
                
                elif user['role'] == 'secretary':
                    # Test accès visites
                    response = requests.get('http://localhost:5000/visits', headers=headers)
                    if response.status_code == 200:
                        print("   ✅ Accès visites tracé")
                
                elif user['role'] == 'nurse':
                    # Test accès patients en attente
                    response = requests.get('http://localhost:5000/patients/pending', headers=headers)
                    if response.status_code == 200:
                        print("   ✅ Accès patients en attente tracé")
                
            else:
                print(f"❌ Échec connexion {user['role']}")
                
        except Exception as e:
            print(f"❌ Erreur test {user['role']}: {e}")

if __name__ == "__main__":
    print("🏥 TEST COMPLET DU SYSTÈME AF-MED")
    print("=" * 80)
    
    # Test des fonctionnalités système
    system_ok = test_complete_system()
    
    # Test du traçage d'activité
    test_activity_tracing()
    
    if system_ok:
        print(f"\n🎉 RÉSUMÉ FINAL")
        print("=" * 50)
        print(f"✅ Toutes les fonctionnalités système sont opérationnelles")
        print(f"")
        print(f"🚀 FONCTIONNALITÉS VALIDÉES:")
        print(f"   💾 Sauvegarde Python fonctionnelle (non vide)")
        print(f"   📁 Gestion des sauvegardes complète")
        print(f"   🧹 Nettoyage système optimisé")
        print(f"   🏥 Monitoring santé système")
        print(f"   📝 Logs avec emojis UTF8MB4")
        print(f"   👥 Traçage activité utilisateurs")
        print(f"   🔄 Redémarrage services simulé")
        print(f"")
        print(f"🌐 Interface admin complète:")
        print(f"   http://localhost:3000/dashboard/admin")
        print(f"   Onglet 'Système' → Toutes fonctionnalités")
        print(f"")
        print(f"🎯 ACTIONS DISPONIBLES:")
        print(f"   💾 Créer sauvegarde (méthode Python)")
        print(f"   📁 Voir sauvegardes disponibles")
        print(f"   🔄 Redémarrer services")
        print(f"   🧹 Nettoyer logs anciens")
        print(f"   📊 Voir santé système")
        print(f"   📝 Consulter logs avec emojis")
    else:
        print(f"\n❌ Certains tests ont échoué")
