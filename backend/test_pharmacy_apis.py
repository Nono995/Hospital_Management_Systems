#!/usr/bin/env python3
"""
Test des APIs pharmacie pour vérifier pourquoi les données ne s'affichent pas
"""

import requests
import json

def test_pharmacy_apis():
    """Tester toutes les APIs pharmacie"""
    
    print("🔍 TEST DES APIs PHARMACIE")
    print("=" * 50)
    
    base_url = "http://localhost:5000"
    
    # Token de test (vous devrez vous connecter d'abord)
    # Pour ce test, on va d'abord tester sans token
    
    # 1. Test de base - vérifier si le serveur répond
    try:
        response = requests.get(f"{base_url}/")
        print(f"✅ Serveur backend: {response.status_code}")
    except Exception as e:
        print(f"❌ Serveur backend inaccessible: {e}")
        return
    
    # 2. Test des APIs pharmacie (sans authentification d'abord)
    apis_to_test = [
        "/pharmacy/medications",
        "/pharmacy/inventory", 
        "/pharmacy/stats",
        "/prescriptions"
    ]
    
    for api in apis_to_test:
        try:
            response = requests.get(f"{base_url}{api}")
            print(f"📡 {api}: Status {response.status_code}")
            
            if response.status_code == 401:
                print(f"   🔐 Authentification requise")
            elif response.status_code == 200:
                data = response.json()
                print(f"   ✅ Données reçues: {len(str(data))} caractères")
            else:
                print(f"   ❌ Erreur: {response.text[:100]}")
                
        except Exception as e:
            print(f"   ❌ Erreur de connexion: {e}")
    
    print("\n" + "=" * 50)
    print("🔍 DIAGNOSTIC:")
    print("Si Status 401: Problème d'authentification")
    print("Si Status 404: API non trouvée") 
    print("Si Status 500: Erreur serveur")
    print("Si Status 200: API fonctionne")

if __name__ == "__main__":
    test_pharmacy_apis()
