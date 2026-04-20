#!/usr/bin/env python3
"""
Test de l'endpoint de debug
"""

import requests
import json

BASE_URL = 'http://localhost:5000'

def test_debug_endpoint():
    """Test de l'endpoint de debug"""
    
    print("🧪 TEST ENDPOINT DEBUG")
    print("=" * 30)
    
    # 1. Connexion
    print("\n1️⃣ Connexion...")
    try:
        response = requests.post(f'{BASE_URL}/auth/login', json={
            'email': 'admin@hopital.com',
            'password': 'admin123'
        })
        if response.status_code == 200:
            token = response.json()['token']
            headers = {'Authorization': f'Bearer {token}', 'Content-Type': 'application/json'}
            print("✅ Connexion réussie")
        else:
            print(f"❌ Erreur connexion: {response.status_code}")
            return
    except Exception as e:
        print(f"❌ Erreur connexion: {e}")
        return
    
    # 2. Test endpoint debug
    print(f"\n2️⃣ Test endpoint debug...")
    
    try:
        response = requests.get(f'{BASE_URL}/api/test/consultation-debug', 
                               headers=headers)
        
        print(f"📡 Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Réponse debug:")
            print(json.dumps(data, indent=2, ensure_ascii=False))
        else:
            print(f"❌ Erreur {response.status_code}:")
            print(response.text)
                
    except Exception as e:
        print(f"❌ Erreur requête: {e}")
    
    # 3. Test endpoint original
    print(f"\n3️⃣ Test endpoint original...")
    
    try:
        response = requests.get(f'{BASE_URL}/api/patients/in-consultation', 
                               headers=headers)
        
        print(f"📡 Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Réponse originale:")
            print(json.dumps(data, indent=2, ensure_ascii=False))
        else:
            print(f"❌ Erreur {response.status_code}:")
            print(response.text)
                
    except Exception as e:
        print(f"❌ Erreur requête: {e}")

if __name__ == "__main__":
    test_debug_endpoint()
