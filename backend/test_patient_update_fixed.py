#!/usr/bin/env python3
"""
Test de l'endpoint patient corrigé
"""

import requests

def test_patient_update():
    """Tester la mise à jour d'un patient"""
    
    print("🧪 TEST ENDPOINT PATIENT CORRIGÉ")
    print("=" * 40)
    
    # 1. Connexion
    print("\n1️⃣ Connexion...")
    try:
        response = requests.post('http://localhost:5000/auth/login', json={
            'email': 'bcnono@udm.cm',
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
    
    # 2. Test de mise à jour
    patient_id = 1  # Premier patient de la base
    print(f"\n2️⃣ Test mise à jour patient {patient_id}...")
    
    update_data = {
        'name': 'Kandem Larry (Test Corrigé)',
        'phone': '035678965',
        'email': 'larry.test@email.com',
        'address': 'Yaoundé, Cameroun (Test)',
        'gender': 'M',
        'bloodType': 'A+',
        'emergencyContact': 'Marie Kandem',
        'emergencyPhone': '+237123456789'
    }
    
    try:
        response = requests.put(f'http://localhost:5000/api/patients/{patient_id}', 
                               headers=headers,
                               json=update_data)
        
        print(f"📡 Status Code: {response.status_code}")
        print(f"📡 Response: {response.text}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Mise à jour réussie!")
            print(f"   Nom: {data['patient']['name']}")
            print(f"   Téléphone: {data['patient']['phone']}")
            print(f"   Email: {data['patient']['email']}")
            print(f"   Genre: {data['patient']['gender']}")
            print(f"   Groupe sanguin: {data['patient']['bloodType']}")
            print(f"   Contact urgence: {data['patient']['emergencyContact']}")
        else:
            print(f"❌ Erreur: {response.status_code}")
            print(f"   Message: {response.text}")
            
    except Exception as e:
        print(f"❌ Erreur requête: {e}")

if __name__ == "__main__":
    test_patient_update()
