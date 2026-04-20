#!/usr/bin/env python3
"""
Test complet des données pharmacie avec authentification
"""

import requests
import json

def test_pharmacy_data():
    """Tester les données pharmacie avec authentification"""
    
    print("💊 TEST COMPLET DONNÉES PHARMACIE")
    print("=" * 60)
    
    base_url = "http://localhost:5000"
    
    # Essayer avec différents utilisateurs
    users_to_try = [
        {"email": "pharmacist@hopital.com", "password": "password123"},
        {"email": "daniel@gmail.com", "password": "password123"},
        {"email": "admin@hopital.com", "password": "admin123"},
        {"email": "docteur@hopital.com", "password": "password123"}
    ]
    
    for user_data in users_to_try:
        print(f"\n🔑 Test avec {user_data['email']}")
        print("-" * 40)
        
        try:
            # Tentative de connexion
            response = requests.post(f"{base_url}/login", json=user_data)
            print(f"   Login: Status {response.status_code}")
            
            if response.status_code == 200:
                data = response.json()
                token = data.get('access_token')
                user_info = data.get('user', {})
                
                print(f"   ✅ Connecté: {user_info.get('name', 'N/A')} ({user_info.get('role', 'N/A')})")
                
                # Headers avec token
                headers = {
                    'Authorization': f'Bearer {token}',
                    'Content-Type': 'application/json'
                }
                
                # Tester les APIs pharmacie
                print(f"   📡 Test des APIs:")
                
                # 1. Médicaments
                try:
                    response = requests.get(f"{base_url}/pharmacy/medications", headers=headers)
                    if response.status_code == 200:
                        data = response.json()
                        medications = data.get('medications', [])
                        print(f"      ✅ Médicaments: {len(medications)} trouvés")
                        if medications:
                            print(f"         Exemple: {medications[0].get('name', 'N/A')}")
                    else:
                        print(f"      ❌ Médicaments: Status {response.status_code}")
                except Exception as e:
                    print(f"      ❌ Médicaments: Erreur {e}")
                
                # 2. Inventaire
                try:
                    response = requests.get(f"{base_url}/pharmacy/inventory", headers=headers)
                    if response.status_code == 200:
                        data = response.json()
                        inventory = data.get('inventory', [])
                        stats = data.get('stats', {})
                        print(f"      ✅ Inventaire: {len(inventory)} lots")
                        print(f"         Stats: {stats.get('total_items', 0)} items, {stats.get('low_stock', 0)} en stock faible")
                    else:
                        print(f"      ❌ Inventaire: Status {response.status_code}")
                except Exception as e:
                    print(f"      ❌ Inventaire: Erreur {e}")
                
                # 3. Statistiques
                try:
                    response = requests.get(f"{base_url}/pharmacy/stats", headers=headers)
                    if response.status_code == 200:
                        data = response.json()
                        stats = data.get('stats', {})
                        prescriptions = stats.get('prescriptions', {})
                        inventory_stats = stats.get('inventory', {})
                        print(f"      ✅ Statistiques disponibles")
                        print(f"         Prescriptions en attente: {prescriptions.get('pending_prescriptions', 0)}")
                        print(f"         Médicaments en stock: {inventory_stats.get('total_medications', 0)}")
                    else:
                        print(f"      ❌ Statistiques: Status {response.status_code}")
                except Exception as e:
                    print(f"      ❌ Statistiques: Erreur {e}")
                
                # 4. Prescriptions
                try:
                    response = requests.get(f"{base_url}/prescriptions", headers=headers)
                    if response.status_code == 200:
                        data = response.json()
                        prescriptions = data.get('prescriptions', [])
                        print(f"      ✅ Prescriptions: {len(prescriptions)} trouvées")
                    else:
                        print(f"      ❌ Prescriptions: Status {response.status_code}")
                except Exception as e:
                    print(f"      ❌ Prescriptions: Erreur {e}")
                
                # Si c'est un pharmacien, on a trouvé notre utilisateur de test
                if user_info.get('role') == 'pharmacist':
                    print(f"\n🎯 UTILISATEUR PHARMACIEN TROUVÉ !")
                    print(f"   Email: {user_data['email']}")
                    print(f"   Mot de passe: {user_data['password']}")
                    print(f"   Nom: {user_info.get('name')}")
                    break
                    
            else:
                print(f"   ❌ Échec connexion: {response.status_code}")
                if response.status_code == 401:
                    print(f"      Mot de passe incorrect")
                
        except Exception as e:
            print(f"   ❌ Erreur générale: {e}")
    
    print("\n" + "=" * 60)
    print("🔍 DIAGNOSTIC:")
    print("Si les APIs retournent des données, le problème est côté frontend")
    print("Si les APIs ne fonctionnent pas, le problème est côté backend")
    print("Vérifiez que vous êtes connecté avec un compte pharmacien dans l'interface")

if __name__ == "__main__":
    test_pharmacy_data()
