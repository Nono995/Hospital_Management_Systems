#!/usr/bin/env python3
"""
Créer des données de test pour l'hospitalisation
"""

import requests
import json

BASE_URL = 'http://localhost:5000'

def create_test_data():
    """Créer des données de test pour l'hospitalisation"""
    
    print("🏗️  CRÉATION DE DONNÉES DE TEST")
    print("=" * 50)
    
    # 1. Connexion secrétaire pour créer des patients
    print("\n1️⃣ Connexion secrétaire...")

    # Essayer différents comptes secrétaire
    secretary_accounts = [
        {'email': 'secretaire@hopital.com', 'password': 'admin123'},
        {'email': 'secretary@hospital.com', 'password': 'password123'},
        {'email': 'nurse@hopital.com', 'password': 'admin123'}
    ]

    token = None
    for account in secretary_accounts:
        try:
            response = requests.post(f'{BASE_URL}/auth/login', json=account)
            if response.status_code == 200:
                user_data = response.json()
                if user_data.get('user', {}).get('role') in ['secretary', 'nurse']:
                    token = user_data['token']
                    headers = {'Authorization': f'Bearer {token}', 'Content-Type': 'application/json'}
                    print(f"✅ Connexion réussie: {account['email']}")
                    break
        except Exception as e:
            continue

    if not token:
        print("❌ Impossible de se connecter avec un compte secrétaire/infirmière")
        return
    
    # 2. Récupérer un patient existant
    print("\n2️⃣ Récupération d'un patient existant...")

    try:
        response = requests.get(f'{BASE_URL}/patients', headers=headers)
        if response.status_code == 200:
            patients = response.json().get('patients', [])
            if patients:
                patient = patients[0]  # Prendre le premier patient
                patient_id = patient['id']
                print(f"✅ Patient trouvé: ID={patient_id}, Nom={patient['name']}")
            else:
                print("❌ Aucun patient trouvé dans la base")
                return
        else:
            print(f"❌ Erreur récupération patients: {response.status_code}")
            return
    except Exception as e:
        print(f"❌ Erreur récupération patients: {e}")
        return
    
    # 3. Créer une visite pour ce patient
    print("\n3️⃣ Création d'une visite...")
    visit_data = {
        'patient_id': patient_id,
        'service_id': 1,  # Service de consultation
        'status': 'paid'  # Statut payé pour pouvoir hospitaliser
    }
    
    try:
        response = requests.post(f'{BASE_URL}/visits', json=visit_data, headers=headers)
        if response.status_code == 201:
            visit = response.json()
            visit_id = visit['visit_id']
            print(f"✅ Visite créée: ID={visit_id}, Statut=paid")
        else:
            print(f"❌ Erreur création visite: {response.status_code}")
            print(f"Réponse: {response.text}")
            return
    except Exception as e:
        print(f"❌ Erreur création visite: {e}")
        return
    
    # 4. Vérifier les chambres et lits
    print("\n4️⃣ Vérification des chambres et lits...")
    try:
        rooms_response = requests.get(f'{BASE_URL}/api/rooms', headers=headers)
        beds_response = requests.get(f'{BASE_URL}/api/beds/free', headers=headers)
        
        if rooms_response.status_code == 200 and beds_response.status_code == 200:
            rooms = rooms_response.json().get('rooms', [])
            beds = beds_response.json().get('beds', [])
            print(f"✅ {len(rooms)} chambres, {len(beds)} lits libres")
            
            if not rooms or not beds:
                print("❌ Pas assez de chambres/lits pour le test")
                return
                
            test_room = rooms[0]
            test_bed = beds[0]
            print(f"📋 Structure lit: {test_bed}")  # Debug
        else:
            print(f"❌ Erreur chambres/lits")
            return
    except Exception as e:
        print(f"❌ Erreur chambres/lits: {e}")
        return
    
    # 5. Connexion médecin pour l'hospitalisation
    print("\n5️⃣ Connexion médecin...")

    # Essayer différents comptes médecin
    doctor_accounts = [
        {'email': 'medecin@hopital.com', 'password': 'admin123'},
        {'email': 'doctor@hospital.com', 'password': 'password123'},
        {'email': 'dr.martin@hopital.com', 'password': 'admin123'}
    ]

    doctor_token = None
    for account in doctor_accounts:
        try:
            response = requests.post(f'{BASE_URL}/auth/login', json=account)
            if response.status_code == 200:
                user_data = response.json()
                user_role = user_data.get('user', {}).get('role')
                if user_role == 'doctor':
                    doctor_token = user_data['token']
                    doctor_headers = {'Authorization': f'Bearer {doctor_token}', 'Content-Type': 'application/json'}
                    print(f"✅ Connexion médecin réussie: {account['email']}")
                    break
                else:
                    print(f"⚠️  {account['email']} n'est pas médecin (rôle: {user_role})")
        except Exception as e:
            continue

    if not doctor_token:
        print("❌ Impossible de se connecter avec un compte médecin")
        print("💡 Connexion avec compte admin pour le test...")

        # Connexion admin
        try:
            response = requests.post(f'{BASE_URL}/auth/login', json={
                'email': 'admin@hopital.com',
                'password': 'admin123'
            })
            if response.status_code == 200:
                admin_data = response.json()
                doctor_token = admin_data['token']
                doctor_headers = {'Authorization': f'Bearer {doctor_token}', 'Content-Type': 'application/json'}
                print(f"✅ Connexion admin réussie: {admin_data.get('user', {}).get('role')}")
            else:
                print(f"❌ Erreur connexion admin: {response.status_code}")
                return
        except Exception as e:
            print(f"❌ Erreur connexion admin: {e}")
            return
    
    # 6. Test d'hospitalisation
    print("\n6️⃣ Test d'hospitalisation...")
    
    # Récupérer les services d'hospitalisation
    try:
        response = requests.get(f'{BASE_URL}/api/hospitalisation-services', headers=doctor_headers)
        if response.status_code == 200:
            services = response.json().get('services', [])
            print(f"✅ {len(services)} services d'hospitalisation disponibles")
        else:
            print(f"❌ Erreur services: {response.status_code}")
            services = []
    except Exception as e:
        print(f"❌ Erreur services: {e}")
        services = []
    
    # Données d'hospitalisation
    hospitalisation_data = {
        'visitId': visit_id,
        'service': 'Cardiologie',
        'roomId': test_room['id'],
        'bedId': test_bed['id'],
        'notes': 'Hospitalisation de test pour vérification du système',
        'medicalCondition': 'Insuffisance cardiaque légère nécessitant surveillance',
        'specialInstructions': 'Surveillance ECG toutes les 4h, régime sans sel',
        'expectedDuration': 3,
        'services': []
    }
    
    # Ajouter des services si disponibles
    if services:
        hospitalisation_data['services'] = [
            {'id': services[0]['id'], 'quantity': 1},
        ]
        if len(services) > 1:
            hospitalisation_data['services'].append({'id': services[1]['id'], 'quantity': 2})
    
    print(f"📤 Données d'hospitalisation:")
    print(f"   - Patient: {patient['name']}")
    print(f"   - Visit ID: {visit_id}")
    print(f"   - Service: {hospitalisation_data['service']}")
    print(f"   - Chambre: {test_room['name']}")
    print(f"   - Lit: {test_bed.get('bed_number', test_bed.get('number', test_bed.get('id', 'N/A')))}")
    print(f"   - Services additionnels: {len(hospitalisation_data['services'])}")
    
    try:
        response = requests.post(f'{BASE_URL}/api/hospitalisations', 
                               json=hospitalisation_data, 
                               headers=doctor_headers)
        
        print(f"\n📡 Réponse hospitalisation: {response.status_code}")
        
        try:
            response_data = response.json()
            print(f"📄 Contenu: {json.dumps(response_data, indent=2)}")
            
            if response.status_code == 200 and response_data.get('status') == 'success':
                print("🎉 HOSPITALISATION RÉUSSIE !")
                print(f"   Message: {response_data.get('message')}")
                print(f"   ID Hospitalisation: {response_data.get('hospitalisation_id')}")
                print(f"   Services ajoutés: {response_data.get('services_added')}")
                return True
            else:
                print(f"❌ Échec hospitalisation: {response_data.get('message', 'Erreur inconnue')}")
                return False
                
        except:
            print(f"📄 Contenu brut: {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Erreur hospitalisation: {e}")
        return False

if __name__ == "__main__":
    success = create_test_data()
    if success:
        print("\n✅ Test d'hospitalisation avec services réussi !")
    else:
        print("\n❌ Échec du test d'hospitalisation")
