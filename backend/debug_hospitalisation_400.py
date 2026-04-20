#!/usr/bin/env python3
"""
Debug de l'erreur 400 lors de l'hospitalisation
"""

import requests
import json

BASE_URL = 'http://localhost:5000'

def debug_hospitalisation_400():
    """Déboguer l'erreur 400 de l'hospitalisation"""
    
    print("🔍 DEBUG ERREUR 400 HOSPITALISATION")
    print("=" * 50)
    
    # Test 1: Vérifier que le backend répond
    print("\n1️⃣ Test de connectivité backend...")
    try:
        response = requests.get(f'{BASE_URL}/health', timeout=5)
        print(f"✅ Backend répond: {response.status_code}")
    except Exception as e:
        print(f"❌ Backend inaccessible: {e}")
        return
    
    # Test 2: Connexion avec un token valide
    print("\n2️⃣ Test de connexion...")
    
    # Essayer différents comptes
    accounts = [
        {'email': 'medecin@hopital.com', 'password': 'admin123'},
        {'email': 'doctor@hospital.com', 'password': 'password123'},
        {'email': 'admin@hopital.com', 'password': 'admin123'}
    ]
    
    token = None
    for account in accounts:
        try:
            response = requests.post(f'{BASE_URL}/auth/login', json=account)
            if response.status_code == 200:
                data = response.json()
                token = data.get('token')
                user = data.get('user', {})
                print(f"✅ Connexion réussie: {user.get('name')} ({user.get('role')})")
                break
            else:
                print(f"❌ Échec connexion {account['email']}: {response.status_code}")
        except Exception as e:
            print(f"❌ Erreur connexion {account['email']}: {e}")
    
    if not token:
        print("❌ Impossible de se connecter avec aucun compte")
        return
    
    headers = {'Authorization': f'Bearer {token}', 'Content-Type': 'application/json'}
    
    # Test 3: Vérifier les données nécessaires
    print("\n3️⃣ Vérification des données nécessaires...")
    
    # Vérifier les patients admis (avec visites)
    try:
        response = requests.get(f'{BASE_URL}/patients/admitted', headers=headers)
        if response.status_code == 200:
            patients = response.json().get('patients', [])
            paid_patients = [p for p in patients if p.get('visit_status') == 'paid']
            print(f"✅ {len(patients)} patients admis trouvés, {len(paid_patients)} avec visite payée")

            if not paid_patients:
                print("⚠️  Aucun patient avec visite payée disponible pour test")
                # Essayer avec d'autres statuts
                other_patients = [p for p in patients if p.get('visit_id')]
                if other_patients:
                    test_patient = other_patients[0]
                    print(f"📋 Utilisation patient avec statut: {test_patient.get('visit_status')}")
                else:
                    print("❌ Aucun patient avec visite trouvé")
                    return
            else:
                test_patient = paid_patients[0]

            test_visit_id = test_patient['visit_id']
            print(f"📋 Patient de test: {test_patient.get('name')}, Visit ID={test_visit_id}, Statut={test_patient.get('visit_status')}")
        else:
            print(f"❌ Erreur récupération patients admis: {response.status_code}")
            return
    except Exception as e:
        print(f"❌ Erreur patients admis: {e}")
        return
    
    # Vérifier les chambres
    try:
        response = requests.get(f'{BASE_URL}/api/rooms', headers=headers)
        if response.status_code == 200:
            rooms = response.json().get('rooms', [])
            print(f"✅ {len(rooms)} chambres disponibles")
            if rooms:
                test_room = rooms[0]
                print(f"📋 Chambre de test: ID={test_room['id']}, Nom={test_room['name']}")
        else:
            print(f"❌ Erreur récupération chambres: {response.status_code}")
            return
    except Exception as e:
        print(f"❌ Erreur chambres: {e}")
        return
    
    # Vérifier les lits libres
    try:
        response = requests.get(f'{BASE_URL}/api/beds/free', headers=headers)
        if response.status_code == 200:
            beds = response.json().get('beds', [])
            print(f"✅ {len(beds)} lits libres")
            if beds:
                test_bed = beds[0]
                print(f"📋 Lit de test: ID={test_bed['id']}, Numéro={test_bed['bed_number']}")
        else:
            print(f"❌ Erreur récupération lits: {response.status_code}")
            return
    except Exception as e:
        print(f"❌ Erreur lits: {e}")
        return
    
    # Test 4: Test d'hospitalisation avec données minimales
    print("\n4️⃣ Test hospitalisation données minimales...")
    
    minimal_data = {
        'visitId': test_visit_id,
        'service': 'Cardiologie',
        'roomId': test_room['id'],
        'bedId': test_bed['id'],
        'notes': 'Test hospitalisation'
    }
    
    print(f"📤 Données minimales: {json.dumps(minimal_data, indent=2)}")
    
    try:
        response = requests.post(f'{BASE_URL}/api/hospitalisations', 
                               json=minimal_data, 
                               headers=headers)
        
        print(f"📡 Réponse: {response.status_code}")
        print(f"📄 Headers: {dict(response.headers)}")
        
        try:
            response_data = response.json()
            print(f"📄 Contenu JSON: {json.dumps(response_data, indent=2)}")
        except:
            print(f"📄 Contenu brut: {response.text}")
        
        if response.status_code == 200:
            print("✅ Hospitalisation minimale réussie !")
        else:
            print(f"❌ Échec hospitalisation minimale: {response.status_code}")
            
    except Exception as e:
        print(f"❌ Erreur hospitalisation: {e}")
    
    # Test 5: Test avec services additionnels
    print("\n5️⃣ Test hospitalisation avec services...")
    
    # Récupérer les services
    try:
        response = requests.get(f'{BASE_URL}/api/hospitalisation-services', headers=headers)
        if response.status_code == 200:
            services = response.json().get('services', [])
            if services:
                # Utiliser un ID de visite différent pour éviter les conflits
                # En réalité, il faudrait créer une nouvelle visite, mais pour le test on simule
                full_data = {
                    'visitId': test_visit_id,  # Utiliser la même visite pour le test
                    'service': 'Cardiologie',
                    'roomId': test_room['id'],
                    'bedId': test_bed['id'],
                    'notes': 'Test avec services',
                    'medicalCondition': 'Test condition',
                    'specialInstructions': 'Test instructions',
                    'expectedDuration': 5,
                    'services': [
                        {'id': services[0]['id'], 'quantity': 1}
                    ]
                }
                
                print(f"📤 Données complètes: {json.dumps(full_data, indent=2)}")
                
                response = requests.post(f'{BASE_URL}/api/hospitalisations', 
                                       json=full_data, 
                                       headers=headers)
                
                print(f"📡 Réponse: {response.status_code}")
                try:
                    response_data = response.json()
                    print(f"📄 Contenu: {json.dumps(response_data, indent=2)}")
                except:
                    print(f"📄 Contenu brut: {response.text}")
                    
        else:
            print(f"❌ Erreur récupération services: {response.status_code}")
            
    except Exception as e:
        print(f"❌ Erreur test complet: {e}")

if __name__ == "__main__":
    debug_hospitalisation_400()
