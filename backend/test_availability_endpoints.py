#!/usr/bin/env python3
"""
Tester les endpoints de disponibilités des médecins
"""

import requests
import json

BASE_URL = 'http://localhost:5000'

def test_availability_endpoints():
    """Tester les endpoints de disponibilités"""
    
    print("⏰ TEST ENDPOINTS DISPONIBILITÉS MÉDECINS")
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
    
    # 2. Utiliser un médecin connu
    print("\n2️⃣ Utilisation d'un médecin connu...")
    doctor_id = 2  # Dr. Jean Michel
    doctor_name = "Dr. Jean Michel"
    print(f"✅ Médecin utilisé: {doctor_name} (ID: {doctor_id})")
    
    # 3. Test GET disponibilités
    print(f"\n3️⃣ Test GET disponibilités pour médecin {doctor_id}...")
    try:
        response = requests.get(f'{BASE_URL}/doctor-availability/{doctor_id}?date=2025-06-26', 
                               headers=headers)
        
        print(f"📡 Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Disponibilités récupérées:")
            print(json.dumps(data, indent=2, ensure_ascii=False))
        else:
            print(f"❌ Erreur {response.status_code}:")
            try:
                error_data = response.json()
                print(json.dumps(error_data, indent=2, ensure_ascii=False))
            except:
                print(response.text)
                
    except Exception as e:
        print(f"❌ Erreur requête GET: {e}")
    
    # 4. Test POST création/modification disponibilités
    print(f"\n4️⃣ Test POST création disponibilités...")
    
    availability_data = {
        'date': '2025-06-27',
        'start_time': '09:00',
        'end_time': '16:00',
        'duration': 30,
        'break_start': '12:30',
        'break_end': '13:30',
        'max_patients': 14,
        'notes': 'Disponibilités modifiées via API de test'
    }
    
    print(f"📤 Données: {json.dumps(availability_data, indent=2)}")
    
    try:
        response = requests.post(f'{BASE_URL}/doctor-availability/{doctor_id}', 
                                json=availability_data, 
                                headers=headers)
        
        print(f"📡 Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Disponibilités sauvegardées:")
            print(json.dumps(data, indent=2, ensure_ascii=False))
        else:
            print(f"❌ Erreur {response.status_code}:")
            try:
                error_data = response.json()
                print(json.dumps(error_data, indent=2, ensure_ascii=False))
            except:
                print(response.text)
                
    except Exception as e:
        print(f"❌ Erreur requête POST: {e}")
    
    # 5. Vérifier la création
    print(f"\n5️⃣ Vérification de la création...")
    try:
        response = requests.get(f'{BASE_URL}/doctor-availability/{doctor_id}?date=2025-06-27', 
                               headers=headers)
        
        if response.status_code == 200:
            data = response.json()
            if data.get('availability'):
                availability = data['availability']
                print(f"✅ Disponibilités créées avec succès:")
                print(f"   Horaires: {availability['start_time']} - {availability['end_time']}")
                print(f"   Pause: {availability['break_start']} - {availability['break_end']}")
                print(f"   Créneaux: {availability['total_slots']} total, {availability['available_slots']} disponibles")
                print(f"   Notes: {availability['notes']}")
            else:
                print("❌ Aucune disponibilité trouvée après création")
        else:
            print(f"❌ Erreur vérification: {response.status_code}")
            
    except Exception as e:
        print(f"❌ Erreur vérification: {e}")
    
    # 6. Test avec un autre médecin (permissions)
    print(f"\n6️⃣ Test permissions avec un autre médecin...")
    other_doctor_id = 11  # nono
    try:
        response = requests.get(f'{BASE_URL}/doctor-availability/{other_doctor_id}?date=2025-06-26',
                               headers=headers)

        print(f"📡 Status Code: {response.status_code}")

        if response.status_code == 200:
            data = response.json()
            print(f"✅ Accès autorisé (admin peut voir toutes les disponibilités)")
        else:
            print(f"ℹ️  Accès restreint: {response.status_code}")

    except Exception as e:
        print(f"❌ Erreur test permissions: {e}")

if __name__ == "__main__":
    test_availability_endpoints()
