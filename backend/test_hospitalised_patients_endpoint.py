#!/usr/bin/env python3
"""
Tester l'endpoint des patients hospitalisés
"""

import requests
import json

BASE_URL = 'http://localhost:5000'

def test_hospitalised_patients_endpoint():
    """Tester l'endpoint GET /api/doctor/{id}/hospitalised-patients"""
    
    print("🏥 TEST ENDPOINT PATIENTS HOSPITALISÉS")
    print("=" * 50)
    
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
    
    # 2. Test de l'endpoint
    doctor_id = 2  # Dr. Jean Michel
    print(f"\n2️⃣ Test endpoint pour médecin {doctor_id}...")
    
    try:
        response = requests.get(f'{BASE_URL}/api/doctor/{doctor_id}/hospitalised-patients', 
                               headers=headers)
        
        print(f"📡 Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Patients hospitalisés récupérés:")
            print(json.dumps(data, indent=2, ensure_ascii=False))
            
            patients = data.get('patients', [])
            print(f"\n📊 Résumé:")
            print(f"   - {len(patients)} patient(s) hospitalisé(s)")
            
            for i, patient in enumerate(patients, 1):
                print(f"   {i}. {patient['name']} - Service: {patient['service']} - Chambre: {patient.get('roomName', 'N/A')}")
                
        else:
            print(f"❌ Erreur {response.status_code}:")
            try:
                error_data = response.json()
                print(json.dumps(error_data, indent=2, ensure_ascii=False))
            except:
                print(response.text)
                
    except Exception as e:
        print(f"❌ Erreur requête: {e}")
    
    # 3. Test avec un autre médecin
    print(f"\n3️⃣ Test avec un autre médecin...")
    other_doctor_id = 11  # nono
    
    try:
        response = requests.get(f'{BASE_URL}/api/doctor/{other_doctor_id}/hospitalised-patients', 
                               headers=headers)
        
        print(f"📡 Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            patients = data.get('patients', [])
            print(f"✅ Médecin {other_doctor_id}: {len(patients)} patient(s) hospitalisé(s)")
        else:
            print(f"ℹ️  Médecin {other_doctor_id}: Status {response.status_code}")
            
    except Exception as e:
        print(f"❌ Erreur test autre médecin: {e}")

if __name__ == "__main__":
    test_hospitalised_patients_endpoint()
