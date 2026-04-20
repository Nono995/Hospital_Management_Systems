#!/usr/bin/env python3
"""
Test de l'hospitalisation avec services additionnels
"""

import requests
import json

BASE_URL = 'http://localhost:5000'

def test_hospitalisation_with_services():
    """Test complet de l'hospitalisation avec services"""
    
    print("🏥 TEST HOSPITALISATION AVEC SERVICES")
    print("=" * 50)
    
    # 1. Connexion médecin
    print("\n1️⃣ Connexion médecin...")
    login_data = {
        'email': 'medecin@hopital.com',
        'password': 'admin123'
    }
    
    try:
        response = requests.post(f'{BASE_URL}/auth/login', json=login_data)
        if response.status_code == 200:
            response_data = response.json()
            token = response_data['token']
            headers = {'Authorization': f'Bearer {token}'}
            print("✅ Connexion médecin réussie")
        else:
            print(f"❌ Erreur connexion: {response.status_code}")
            return
    except Exception as e:
        print(f"❌ Erreur connexion: {e}")
        return
    
    # 2. Récupérer les services d'hospitalisation
    print("\n2️⃣ Récupération des services d'hospitalisation...")
    try:
        response = requests.get(f'{BASE_URL}/api/hospitalisation-services', headers=headers)
        if response.status_code == 200:
            services_data = response.json()
            services = services_data.get('services', [])
            print(f"✅ {len(services)} services disponibles")
            if services:
                print(f"   Exemple: {services[0]['name']} - {services[0]['price']} FCFA")
        else:
            print(f"❌ Erreur services: {response.status_code}")
            return
    except Exception as e:
        print(f"❌ Erreur services: {e}")
        return
    
    # 3. Récupérer les chambres et lits
    print("\n3️⃣ Récupération des chambres et lits...")
    try:
        rooms_response = requests.get(f'{BASE_URL}/api/rooms', headers=headers)
        beds_response = requests.get(f'{BASE_URL}/api/beds/free', headers=headers)
        
        if rooms_response.status_code == 200 and beds_response.status_code == 200:
            rooms = rooms_response.json().get('rooms', [])
            beds = beds_response.json().get('beds', [])
            print(f"✅ {len(rooms)} chambres, {len(beds)} lits libres")
        else:
            print(f"❌ Erreur chambres/lits")
            return
    except Exception as e:
        print(f"❌ Erreur chambres/lits: {e}")
        return
    
    # 4. Test d'hospitalisation avec services
    print("\n4️⃣ Test d'hospitalisation avec services...")
    
    if not rooms or not beds or not services:
        print("❌ Données insuffisantes pour le test")
        return
    
    # Données de test
    hospitalisation_data = {
        'visitId': 1,  # Utiliser une visite existante
        'service': 'Cardiologie',
        'roomId': rooms[0]['id'],
        'bedId': beds[0]['id'],
        'expectedDuration': 5,
        'medicalCondition': 'Insuffisance cardiaque aiguë nécessitant surveillance continue',
        'specialInstructions': 'Surveillance ECG continue, régime sans sel strict',
        'notes': 'Patient admis pour surveillance cardiologique',
        'services': [
            {
                'id': services[0]['id'],
                'quantity': 2
            }
        ]
    }
    
    # Si on a plus de services, en ajouter un deuxième
    if len(services) > 1:
        hospitalisation_data['services'].append({
            'id': services[1]['id'],
            'quantity': 1
        })
    
    print(f"📋 Données d'hospitalisation:")
    print(f"   - Service: {hospitalisation_data['service']}")
    print(f"   - Chambre: {rooms[0]['name']}")
    print(f"   - Lit: {beds[0]['bed_number']}")
    print(f"   - Durée: {hospitalisation_data['expectedDuration']} jours")
    print(f"   - Services additionnels: {len(hospitalisation_data['services'])}")
    
    try:
        response = requests.post(f'{BASE_URL}/api/hospitalisations', 
                               json=hospitalisation_data, 
                               headers=headers)
        
        print(f"\n📡 Réponse API: {response.status_code}")
        response_data = response.json()
        print(f"📄 Contenu: {json.dumps(response_data, indent=2)}")
        
        if response.status_code == 200 and response_data.get('status') == 'success':
            print("✅ Hospitalisation créée avec succès !")
            print(f"   Message: {response_data.get('message')}")
            print(f"   ID Hospitalisation: {response_data.get('hospitalisation_id')}")
            print(f"   Services ajoutés: {response_data.get('services_added')}")
            
            # 5. Vérifier les services ajoutés
            hospitalisation_id = response_data.get('hospitalisation_id')
            if hospitalisation_id:
                print(f"\n5️⃣ Vérification des services ajoutés...")
                services_response = requests.get(
                    f'{BASE_URL}/api/hospitalisations/{hospitalisation_id}/services',
                    headers=headers
                )
                
                if services_response.status_code == 200:
                    services_data = services_response.json()
                    bill_items = services_data.get('bill_items', [])
                    print(f"✅ {len(bill_items)} services facturés trouvés")
                    
                    total = 0
                    for item in bill_items:
                        print(f"   - {item.get('service_name', 'Service')} x{item.get('quantity', 1)} = {item.get('total_price', 0)} FCFA")
                        total += item.get('total_price', 0)
                    
                    print(f"💰 Total: {total} FCFA")
                else:
                    print(f"❌ Erreur vérification services: {services_response.status_code}")
            
        else:
            print(f"❌ Échec hospitalisation: {response_data.get('message', 'Erreur inconnue')}")
            
    except Exception as e:
        print(f"❌ Erreur hospitalisation: {e}")

if __name__ == "__main__":
    test_hospitalisation_with_services()
