#!/usr/bin/env python3
"""
Script de test pour vérifier que le backend Flask fonctionne correctement
"""

import requests
import json

BASE_URL = "http://localhost:5000"

def test_cors():
    """Test des headers CORS"""
    try:
        response = requests.options(f"{BASE_URL}/auth/login")
        print(f"✅ CORS OPTIONS test: {response.status_code}")
        print(f"   Headers: {dict(response.headers)}")
        return response.status_code == 200
    except Exception as e:
        print(f"❌ CORS test failed: {e}")
        return False

def test_login():
    """Test de connexion"""
    try:
        data = {
            "email": "admin@afmed.cm",
            "password": "admin123"
        }
        response = requests.post(f"{BASE_URL}/auth/login", json=data)
        print(f"✅ Login test: {response.status_code}")
        if response.status_code == 200:
            result = response.json()
            print(f"   Token reçu: {result.get('token', 'N/A')[:50]}...")
            return True
        else:
            print(f"   Error: {response.text}")
            return False
    except Exception as e:
        print(f"❌ Login test failed: {e}")
        return False

def test_register():
    """Test d'enregistrement"""
    try:
        data = {
            "name": "Test User",
            "email": "test@example.com",
            "password": "test123",
            "role": "secretary"
        }
        response = requests.post(f"{BASE_URL}/api/register", json=data)
        print(f"✅ Register test: {response.status_code}")
        if response.status_code in [201, 409]:  # 409 = user already exists
            return True
        else:
            print(f"   Error: {response.text}")
            return False
    except Exception as e:
        print(f"❌ Register test failed: {e}")
        return False

def main():
    print("🔍 Test du backend Flask...")
    print("=" * 50)
    
    tests = [
        ("CORS", test_cors),
        ("Login", test_login),
        ("Register", test_register)
    ]
    
    results = []
    for name, test_func in tests:
        print(f"\n🧪 Test {name}:")
        result = test_func()
        results.append((name, result))
    
    print("\n" + "=" * 50)
    print("📊 Résultats des tests:")
    for name, result in results:
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"   {name}: {status}")
    
    all_passed = all(result for _, result in results)
    if all_passed:
        print("\n🎉 Tous les tests sont passés!")
    else:
        print("\n⚠️  Certains tests ont échoué. Vérifiez que le backend est démarré.")

if __name__ == "__main__":
    main()