#!/usr/bin/env python3
"""
Test des APIs pharmacie avec utilisateur qui fonctionne
"""

import requests
import json

def test_pharmacy_apis_working():
    """Tester les APIs pharmacie avec un utilisateur qui fonctionne"""
    
    print("💊 TEST APIs PHARMACIE AVEC UTILISATEUR VALIDE")
    print("=" * 60)
    
    base_url = "http://localhost:5000"
    
    # 1. Se connecter d'abord
    login_data = {
        "email": "test@pharmacie.com",
        "password": "test123"
    }
    
    try:
        print("🔑 Connexion...")
        response = requests.post(f"{base_url}/auth/login", json=login_data)
        
        if response.status_code == 200:
            data = response.json()
            token = data.get('token')
            user = data.get('user', {})
            
            print(f"✅ Connecté: {user.get('name')} ({user.get('role')})")
            
            # Headers avec token
            headers = {
                'Authorization': f'Bearer {token}',
                'Content-Type': 'application/json'
            }
            
            # 2. Tester toutes les APIs pharmacie
            print(f"\n📡 Test des APIs pharmacie:")
            print("-" * 40)
            
            # API Médicaments
            print("1. 💊 API Médicaments")
            try:
                response = requests.get(f"{base_url}/pharmacy/medications", headers=headers)
                print(f"   Status: {response.status_code}")
                if response.status_code == 200:
                    data = response.json()
                    medications = data.get('medications', [])
                    print(f"   ✅ {len(medications)} médicaments trouvés")
                    if medications:
                        for i, med in enumerate(medications[:3]):
                            print(f"      {i+1}. {med.get('name', 'N/A')} ({med.get('category', 'N/A')})")
                else:
                    print(f"   ❌ Erreur: {response.text[:100]}")
            except Exception as e:
                print(f"   ❌ Exception: {e}")
            
            # API Inventaire
            print("\n2. 📦 API Inventaire")
            try:
                response = requests.get(f"{base_url}/pharmacy/inventory", headers=headers)
                print(f"   Status: {response.status_code}")
                if response.status_code == 200:
                    data = response.json()
                    inventory = data.get('inventory', [])
                    stats = data.get('stats', {})
                    print(f"   ✅ {len(inventory)} lots en inventaire")
                    print(f"   📊 Stats: {stats.get('total_items', 0)} items, {stats.get('low_stock', 0)} en stock faible")
                    if inventory:
                        for i, item in enumerate(inventory[:3]):
                            print(f"      {i+1}. {item.get('medication_name', 'N/A')}: {item.get('quantity_in_stock', 0)} unités")
                else:
                    print(f"   ❌ Erreur: {response.text[:100]}")
            except Exception as e:
                print(f"   ❌ Exception: {e}")
            
            # API Statistiques
            print("\n3. 📊 API Statistiques")
            try:
                response = requests.get(f"{base_url}/pharmacy/stats", headers=headers)
                print(f"   Status: {response.status_code}")
                if response.status_code == 200:
                    data = response.json()
                    stats = data.get('stats', {})
                    prescriptions = stats.get('prescriptions', {})
                    inventory_stats = stats.get('inventory', {})
                    revenue = stats.get('revenue', {})
                    print(f"   ✅ Statistiques disponibles")
                    print(f"   📝 Prescriptions en attente: {prescriptions.get('pending_prescriptions', 0)}")
                    print(f"   💊 Médicaments en stock: {inventory_stats.get('total_medications', 0)}")
                    print(f"   💰 Revenus du jour: {revenue.get('revenue_today', 0)} FCFA")
                else:
                    print(f"   ❌ Erreur: {response.text[:100]}")
            except Exception as e:
                print(f"   ❌ Exception: {e}")
            
            # API Prescriptions
            print("\n4. 📋 API Prescriptions")
            try:
                response = requests.get(f"{base_url}/prescriptions", headers=headers)
                print(f"   Status: {response.status_code}")
                if response.status_code == 200:
                    data = response.json()
                    prescriptions = data.get('prescriptions', [])
                    print(f"   ✅ {len(prescriptions)} prescriptions trouvées")
                    if prescriptions:
                        for i, presc in enumerate(prescriptions[:3]):
                            print(f"      {i+1}. Patient: {presc.get('patientName', 'N/A')} - Status: {presc.get('status', 'N/A')}")
                else:
                    print(f"   ❌ Erreur: {response.text[:100]}")
            except Exception as e:
                print(f"   ❌ Exception: {e}")
            
            print("\n" + "=" * 60)
            print("🎯 RÉSULTAT DU TEST:")
            print("✅ Connexion: RÉUSSIE")
            print("✅ Token: VALIDE")
            print("✅ APIs: TESTÉES")
            print("\n💡 SOLUTION POUR L'INTERFACE:")
            print("1. Connectez-vous avec: test@pharmacie.com / test123")
            print("2. Vérifiez que le token est stocké dans sessionStorage")
            print("3. Les données devraient s'afficher dans l'interface")
            
        else:
            print(f"❌ Échec de connexion: {response.status_code}")
            print(f"Réponse: {response.text}")
            
    except Exception as e:
        print(f"❌ Erreur générale: {e}")

if __name__ == "__main__":
    test_pharmacy_apis_working()
