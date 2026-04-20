#!/usr/bin/env python3
"""
Debug du système de nettoyage
"""

import requests

def test_cleanup_debug():
    """Tester le nettoyage avec debug"""
    
    print("🔍 DEBUG NETTOYAGE SYSTÈME")
    print("=" * 50)
    
    # Connexion admin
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
            return
    except Exception as e:
        print(f"❌ Erreur connexion: {e}")
        return
    
    # Test nettoyage avec détails d'erreur
    try:
        print("\n🧹 Test nettoyage système...")
        response = requests.post('http://localhost:5000/admin/system/cleanup', headers=headers)
        
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.text}")
        
        if response.status_code == 200:
            result = response.json()
            print(f"✅ Nettoyage réussi: {result}")
        else:
            print(f"❌ Erreur nettoyage: {response.status_code}")
            
    except Exception as e:
        print(f"❌ Exception nettoyage: {e}")

if __name__ == "__main__":
    test_cleanup_debug()
