#!/usr/bin/env python3
"""
Script pour tester les nouvelles APIs
"""

import requests
import json

BASE_URL = 'http://localhost:5000'

def test_login():
    """Test de connexion"""
    print("=== Test de connexion ===")
    
    login_data = {
        'email': 'secretaire@hopital.com',
        'password': 'password123'
    }
    
    response = requests.post(f'{BASE_URL}/auth/login', json=login_data)
    
    if response.status_code == 200:
        data = response.json()
        print("✓ Connexion réussie")
        return data.get('token')
    else:
        print(f"❌ Échec de connexion: {response.status_code}")
        print(response.text)
        return None

def test_user_settings(token):
    """Test des paramètres utilisateur"""
    print("\n=== Test des paramètres utilisateur ===")
    
    headers = {'Authorization': f'Bearer {token}'}
    
    # Test GET settings
    print("Test GET /user/settings")
    response = requests.get(f'{BASE_URL}/user/settings', headers=headers)
    
    if response.status_code == 200:
        print("✓ Récupération des paramètres réussie")
        settings = response.json()
        print(f"Paramètres: {json.dumps(settings, indent=2)}")
        
        # Test PUT settings
        print("\nTest PUT /user/settings")
        update_data = {
            'profile': {
                'name': 'Secrétaire Test',
                'phone': '+237 123 456 789'
            },
            'notifications': {
                'emailNotifications': True,
                'pushNotifications': False
            }
        }
        
        response = requests.put(f'{BASE_URL}/user/settings', json=update_data, headers=headers)
        
        if response.status_code == 200:
            print("✓ Mise à jour des paramètres réussie")
        else:
            print(f"❌ Échec mise à jour: {response.status_code}")
            print(response.text)
    else:
        print(f"❌ Échec récupération: {response.status_code}")
        print(response.text)

def test_reports(token):
    """Test des rapports"""
    print("\n=== Test des rapports ===")
    
    headers = {'Authorization': f'Bearer {token}'}
    
    report_config = {
        'reportType': 'daily',
        'startDate': '2024-01-01',
        'endDate': '2024-01-31'
    }
    
    response = requests.post(f'{BASE_URL}/secretary/reports/generate', json=report_config, headers=headers)
    
    if response.status_code == 200:
        print("✓ Génération de rapport réussie")
        report = response.json()
        print(f"Rapport: {json.dumps(report, indent=2)}")
    else:
        print(f"❌ Échec génération rapport: {response.status_code}")
        print(response.text)

def main():
    """Fonction principale"""
    print("🧪 Test des nouvelles APIs")
    
    # Test de connexion
    token = test_login()
    
    if token:
        # Test des paramètres utilisateur
        test_user_settings(token)
        
        # Test des rapports
        test_reports(token)
    else:
        print("❌ Impossible de continuer sans token")

if __name__ == "__main__":
    main()
