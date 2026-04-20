#!/usr/bin/env python3
"""
Test des APIs pharmacie avec authentification
"""

import requests
import json

def test_with_auth():
    """Tester les APIs avec authentification"""
    
    print("🔐 TEST AVEC AUTHENTIFICATION")
    print("=" * 50)
    
    base_url = "http://localhost:5000"
    
    # 1. Se connecter d'abord pour obtenir un token
    login_data = {
        "email": "pharmacist@hospital.com",
        "password": "password123"
    }
    
    try:
        # Essayer de se connecter
        response = requests.post(f"{base_url}/login", json=login_data)
        print(f"🔑 Login: Status {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            token = data.get('access_token')
            print(f"✅ Token obtenu: {token[:20]}...")
            
            # Headers avec token
            headers = {
                'Authorization': f'Bearer {token}',
                'Content-Type': 'application/json'
            }
            
            # 2. Tester les APIs pharmacie
            apis_to_test = [
                "/pharmacy/medications",
                "/pharmacy/inventory", 
                "/pharmacy/stats",
                "/prescriptions"
            ]
            
            for api in apis_to_test:
                try:
                    response = requests.get(f"{base_url}{api}", headers=headers)
                    print(f"\n📡 {api}: Status {response.status_code}")
                    
                    if response.status_code == 200:
                        data = response.json()
                        print(f"   ✅ Données reçues")
                        
                        # Afficher un aperçu des données
                        if 'medications' in data:
                            print(f"   📋 Médicaments: {len(data['medications'])}")
                        elif 'inventory' in data:
                            print(f"   📦 Inventaire: {len(data['inventory'])}")
                        elif 'stats' in data:
                            print(f"   📊 Statistiques disponibles")
                        elif 'prescriptions' in data:
                            print(f"   📝 Prescriptions: {len(data['prescriptions'])}")
                        else:
                            print(f"   📄 Données: {list(data.keys())}")
                    else:
                        print(f"   ❌ Erreur: {response.text[:100]}")
                        
                except Exception as e:
                    print(f"   ❌ Erreur de connexion: {e}")
        
        else:
            print(f"❌ Échec de connexion: {response.text}")
            print("💡 Essayons avec un utilisateur par défaut...")
            
            # Essayer avec admin
            admin_data = {
                "email": "admin@hospital.com", 
                "password": "admin123"
            }
            
            response = requests.post(f"{base_url}/login", json=admin_data)
            print(f"🔑 Login admin: Status {response.status_code}")
            
            if response.status_code == 200:
                data = response.json()
                token = data.get('access_token')
                print(f"✅ Token admin obtenu")
                
                headers = {
                    'Authorization': f'Bearer {token}',
                    'Content-Type': 'application/json'
                }
                
                # Test rapide d'une API
                response = requests.get(f"{base_url}/pharmacy/medications", headers=headers)
                print(f"📡 Test API: Status {response.status_code}")
                
                if response.status_code == 200:
                    data = response.json()
                    print(f"✅ API fonctionne! Données: {list(data.keys())}")
                
    except Exception as e:
        print(f"❌ Erreur générale: {e}")
    
    print("\n" + "=" * 50)
    print("🔍 DIAGNOSTIC COMPLET TERMINÉ")

if __name__ == "__main__":
    test_with_auth()
