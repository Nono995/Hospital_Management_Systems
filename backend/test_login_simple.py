#!/usr/bin/env python3
"""
Test simple de login
"""

import requests
import json

def test_login():
    """Test simple de login"""
    
    print("🔑 TEST LOGIN SIMPLE")
    print("=" * 30)
    
    base_url = "http://localhost:5000"
    
    # Test avec le pharmacien de test
    login_data = {
        "email": "test@pharmacie.com",
        "password": "test123"
    }
    
    try:
        print(f"🔐 Tentative de connexion avec {login_data['email']}")
        response = requests.post(f"{base_url}/auth/login", json=login_data)
        print(f"Status: {response.status_code}")
        print(f"Réponse: {response.text[:200]}")
        
        if response.status_code == 200:
            data = response.json()
            print("✅ Connexion réussie !")
            print(f"Token: {data.get('access_token', 'N/A')[:20]}...")
            print(f"Utilisateur: {data.get('user', {})}")
        else:
            print("❌ Échec de connexion")
            
    except Exception as e:
        print(f"❌ Erreur: {e}")

if __name__ == "__main__":
    test_login()
