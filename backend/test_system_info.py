#!/usr/bin/env python3
"""
Test rapide de l'endpoint system-info
"""

import requests

def test_system_info():
    """Tester l'endpoint system-info corrigé"""
    
    print("🧪 TEST ENDPOINT SYSTEM-INFO CORRIGÉ")
    print("=" * 50)
    
    # Connexion admin
    try:
        response = requests.post('http://localhost:5000/auth/login', json={
            'email': 'admin@afmed.cm',
            'password': 'admin123'
        })
        
        if response.status_code == 200:
            token = response.json()['token']
            headers = {'Authorization': f'Bearer {token}'}
            print("✅ Connexion admin réussie")
        else:
            print(f"❌ Erreur connexion: {response.status_code}")
            return
    except Exception as e:
        print(f"❌ Erreur connexion: {e}")
        return
    
    # Test system-info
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
            print(f"❌ Erreur: {response.text}")
    except Exception as e:
        print(f"❌ Erreur: {e}")

if __name__ == "__main__":
    test_system_info()
