#!/usr/bin/env python3
"""
Test d'hospitalisation avec UN service additionnel
"""

import requests
import json

BASE_URL = 'http://localhost:5000'

def test_hospitalisation_with_one_service():
    """Test d'hospitalisation avec un service additionnel"""
    
    print("🏥 TEST HOSPITALISATION AVEC UN SERVICE")
    print("=" * 45)
    
    # 1. Connexion admin
    print("\n1️⃣ Connexion admin...")
    try:
        response = requests.post(f'{BASE_URL}/auth/login', json={
            'email': 'admin@hopital.com',
            'password': 'admin123'
        })
        if response.status_code == 200:
            token = response.json()['token']
            headers = {'Authorization': f'Bearer {token}', 'Content-Type': 'application/json'}
            print("✅ Connexion admin réussie")
        else:
            print(f"❌ Erreur connexion: {response.status_code}")
            return
    except Exception as e:
        print(f"❌ Erreur connexion: {e}")
        return
    
    # 2. Récupérer un patient
    print("\n2️⃣ Récupération patient...")
    try:
        response = requests.get(f'{BASE_URL}/patients', headers=headers)
        if response.status_code == 200:
            patients = response.json().get('patients', [])
            if patients:
                patient = patients[0]
                print(f"✅ Patient: {patient['name']} (ID: {patient['id']})")
            else:
                print("❌ Aucun patient trouvé")
                return
        else:
            print(f"❌ Erreur patients: {response.status_code}")
            return
    except Exception as e:
        print(f"❌ Erreur patients: {e}")
        return
    
    # 3. Créer une visite
    print("\n3️⃣ Création visite...")
    try:
        response = requests.post(f'{BASE_URL}/visits', json={
            'patient_id': patient['id'],
            'service_id': 1,
            'status': 'paid'
        }, headers=headers)
        if response.status_code == 201:
            visit_id = response.json()['visit_id']
            print(f"✅ Visite créée: ID={visit_id}")
        else:
            print(f"❌ Erreur visite: {response.status_code}")
            return
    except Exception as e:
        print(f"❌ Erreur visite: {e}")
        return
    
    # 4. Récupérer chambres et lits
    print("\n4️⃣ Récupération chambres/lits...")
    try:
        rooms_response = requests.get(f'{BASE_URL}/api/rooms', headers=headers)
        beds_response = requests.get(f'{BASE_URL}/api/beds/free', headers=headers)
        
        if rooms_response.status_code == 200 and beds_response.status_code == 200:
            rooms = rooms_response.json().get('rooms', [])
            beds = beds_response.json().get('beds', [])
            
            if rooms and beds:
                room = rooms[0]
                bed = beds[0]
                print(f"✅ Chambre: {room['name']}, Lit: {bed['id']}")
            else:
                print("❌ Pas de chambres/lits disponibles")
                return
        else:
            print(f"❌ Erreur chambres/lits")
            return
    except Exception as e:
        print(f"❌ Erreur chambres/lits: {e}")
        return
    
    # 5. Récupérer les services d'hospitalisation
    print("\n5️⃣ Récupération services...")
    try:
        response = requests.get(f'{BASE_URL}/api/hospitalisation-services', headers=headers)
        if response.status_code == 200:
            services = response.json().get('services', [])
            if services:
                service = services[0]  # Prendre le premier service
                print(f"✅ Service: {service['name']} (ID: {service['id']}, Prix: {service['price']} FCFA)")
            else:
                print("❌ Aucun service trouvé")
                return
        else:
            print(f"❌ Erreur services: {response.status_code}")
            return
    except Exception as e:
        print(f"❌ Erreur services: {e}")
        return
    
    # 6. Test hospitalisation AVEC UN service
    print("\n6️⃣ Test hospitalisation avec un service...")
    
    data_with_service = {
        'visitId': visit_id,
        'service': 'Cardiologie',
        'roomId': room['id'],
        'bedId': bed['id'],
        'notes': 'Test hospitalisation avec un service additionnel',
        'medicalCondition': 'Test condition médicale',
        'specialInstructions': 'Test instructions spéciales',
        'expectedDuration': 3,
        'services': [
            {
                'id': service['id'],
                'quantity': 1
            }
        ]
    }
    
    print(f"📤 Données: {json.dumps(data_with_service, indent=2)}")
    
    try:
        response = requests.post(f'{BASE_URL}/api/hospitalisations', 
                               json=data_with_service, 
                               headers=headers)
        
        print(f"📡 Réponse: {response.status_code}")
        
        try:
            response_data = response.json()
            print(f"📄 Contenu: {json.dumps(response_data, indent=2)}")
            
            if response.status_code == 200:
                print("✅ HOSPITALISATION AVEC SERVICE RÉUSSIE !")
                print(f"   ID Hospitalisation: {response_data.get('hospitalisation_id')}")
                print(f"   Services ajoutés: {response_data.get('services_added')}")
                return True
            else:
                print(f"❌ Échec: {response_data.get('message', 'Erreur inconnue')}")
                return False
                
        except:
            print(f"📄 Contenu brut: {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Erreur: {e}")
        return False

if __name__ == "__main__":
    success = test_hospitalisation_with_one_service()
    if success:
        print("\n🎉 Test avec service réussi ! Le problème est résolu.")
    else:
        print("\n💥 Échec du test avec service")
