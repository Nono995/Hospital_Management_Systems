#!/usr/bin/env python3
"""
Test simple de l'endpoint de mise à jour des patients
"""

import requests
import json

def test_patient_update():
    """Tester la mise à jour d'un patient via l'API"""
    
    print("🧪 TEST ENDPOINT MISE À JOUR PATIENT")
    print("=" * 40)
    
    BASE_URL = 'http://localhost:5000'
    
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
            print(f"❌ Erreur connexion: {response.status_code} - {response.text}")
            return
    except Exception as e:
        print(f"❌ Erreur connexion: {e}")
        return
    
    # 2. Test de mise à jour
    patient_id = 1
    print(f"\n2️⃣ Test mise à jour patient {patient_id}...")
    
    update_data = {
        'name': 'Kenne Cedric (API Test)',
        'profession': 'Enseignant Principal',
        'bloodType': 'A+',
        'nationality': 'Camerounaise',
        'maritalStatus': 'Marié'
    }
    
    try:
        response = requests.put(f'{BASE_URL}/api/patients/{patient_id}', 
                               headers=headers,
                               json=update_data)
        
        print(f"📡 Status Code: {response.status_code}")
        print(f"📡 Response: {response.text}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Mise à jour réussie!")
            print(f"   Nom: {data['patient']['name']}")
            print(f"   Profession: {data['patient']['profession']}")
            print(f"   Groupe sanguin: {data['patient']['bloodType']}")
            print(f"   Nationalité: {data['patient']['nationality']}")
        else:
            print(f"❌ Erreur: {response.status_code}")
            print(f"   Message: {response.text}")
            
    except Exception as e:
        print(f"❌ Erreur requête: {e}")

if __name__ == "__main__":
    test_patient_update()
