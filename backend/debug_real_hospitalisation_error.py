#!/usr/bin/env python3
"""
Debug de l'erreur d'hospitalisation en temps réel
"""

import requests
import json
import time

BASE_URL = 'http://localhost:5000'

def debug_real_hospitalisation():
    """Déboguer l'erreur d'hospitalisation avec les vraies données du frontend"""
    
    print("🔍 DEBUG ERREUR HOSPITALISATION RÉELLE")
    print("=" * 50)
    
    # 1. Connexion médecin (comme le frontend)
    print("\n1️⃣ Connexion médecin...")
    
    # Essayer les comptes médecin possibles
    doctor_accounts = [
        {'email': 'medecin@hopital.com', 'password': 'admin123'},
        {'email': 'doctor@hospital.com', 'password': 'password123'},
        {'email': 'admin@hopital.com', 'password': 'admin123'}  # Fallback admin
    ]
    
    token = None
    for account in doctor_accounts:
        try:
            response = requests.post(f'{BASE_URL}/auth/login', json=account)
            if response.status_code == 200:
                user_data = response.json()
                token = user_data['token']
                user = user_data.get('user', {})
                headers = {'Authorization': f'Bearer {token}', 'Content-Type': 'application/json'}
                print(f"✅ Connexion réussie: {user.get('name')} ({user.get('role')})")
                break
        except Exception as e:
            continue
    
    if not token:
        print("❌ Impossible de se connecter")
        return
    
    # 2. Récupérer les patients admis (alternative)
    print("\n2️⃣ Récupération des patients admis...")
    try:
        response = requests.get(f'{BASE_URL}/patients/admitted', headers=headers)

        if response.status_code == 200:
            patients = response.json().get('patients', [])
            paid_patients = [p for p in patients if p.get('visit_status') == 'paid']
            print(f"✅ {len(patients)} patients admis, {len(paid_patients)} avec visite payée")

            if not paid_patients:
                print("⚠️  Aucun patient avec visite payée")
                # Utiliser n'importe quel patient avec visite
                patients_with_visit = [p for p in patients if p.get('visit_id')]
                if patients_with_visit:
                    test_patient = patients_with_visit[0]
                    print(f"📋 Utilisation patient: {test_patient.get('name')} (statut: {test_patient.get('visit_status')})")
                    # Adapter la structure pour correspondre au format attendu
                    test_patient = {
                        'name': test_patient.get('name'),
                        'visit_id': test_patient.get('visit_id'),
                        'status': test_patient.get('visit_status')
                    }
                else:
                    print("❌ Aucun patient avec visite")
                    return
            else:
                test_patient = paid_patients[0]
                # Adapter la structure
                test_patient = {
                    'name': test_patient.get('name'),
                    'visit_id': test_patient.get('visit_id'),
                    'status': test_patient.get('visit_status')
                }
                print(f"📋 Patient payé: {test_patient.get('name')}")

        else:
            print(f"❌ Erreur patients admis: {response.status_code}")
            return
    except Exception as e:
        print(f"❌ Erreur patients: {e}")
        return
    
    # 3. Récupérer les données nécessaires
    print("\n3️⃣ Récupération des données...")
    try:
        # Chambres
        rooms_response = requests.get(f'{BASE_URL}/api/rooms', headers=headers)
        # Lits libres
        beds_response = requests.get(f'{BASE_URL}/api/beds/free', headers=headers)
        # Services d'hospitalisation
        services_response = requests.get(f'{BASE_URL}/api/hospitalisation-services', headers=headers)
        
        if all(r.status_code == 200 for r in [rooms_response, beds_response, services_response]):
            rooms = rooms_response.json().get('rooms', [])
            beds = beds_response.json().get('beds', [])
            services = services_response.json().get('services', [])
            
            print(f"✅ {len(rooms)} chambres, {len(beds)} lits, {len(services)} services")
            
            if not rooms or not beds:
                print("❌ Pas assez de ressources")
                return
                
        else:
            print("❌ Erreur récupération données")
            return
    except Exception as e:
        print(f"❌ Erreur données: {e}")
        return
    
    # 4. Simuler exactement ce que fait le frontend
    print("\n4️⃣ Simulation exacte du frontend...")
    
    # Données comme le frontend les envoie
    frontend_data = {
        'visitId': test_patient.get('visit_id'),
        'service': 'Cardiologie',
        'roomId': rooms[0]['id'],
        'bedId': beds[0]['id'],
        'notes': 'Test hospitalisation depuis interface',
        'medicalCondition': 'Condition médicale de test',
        'specialInstructions': 'Instructions spéciales de test',
        'expectedDuration': 3,
        'services': []
    }
    
    # Ajouter des services si disponibles
    if services:
        frontend_data['services'] = [
            {'id': services[0]['id'], 'quantity': 1}
        ]
        if len(services) > 1:
            frontend_data['services'].append({'id': services[1]['id'], 'quantity': 2})
    
    print(f"📤 Données exactes du frontend:")
    print(json.dumps(frontend_data, indent=2))
    
    # 5. Appel API exact
    print(f"\n5️⃣ Appel API hospitalisation...")
    try:
        response = requests.post(f'{BASE_URL}/api/hospitalisations', 
                               json=frontend_data, 
                               headers=headers,
                               timeout=10)
        
        print(f"📡 Status Code: {response.status_code}")
        print(f"📡 Headers: {dict(response.headers)}")
        
        # Analyser la réponse
        try:
            response_data = response.json()
            print(f"📄 Réponse JSON:")
            print(json.dumps(response_data, indent=2, ensure_ascii=False))
            
            if response.status_code == 200:
                if response_data.get('status') == 'success':
                    print("✅ HOSPITALISATION RÉUSSIE !")
                    print(f"   Message: {response_data.get('message')}")
                    print(f"   ID: {response_data.get('hospitalisation_id')}")
                    print(f"   Services: {response_data.get('services_added')}")
                else:
                    print(f"❌ Échec côté serveur: {response_data.get('message')}")
            else:
                print(f"❌ Erreur HTTP {response.status_code}: {response_data.get('message')}")
                
        except json.JSONDecodeError:
            print(f"📄 Réponse non-JSON:")
            print(response.text[:500])
            
    except requests.exceptions.Timeout:
        print("❌ Timeout de la requête")
    except requests.exceptions.ConnectionError:
        print("❌ Erreur de connexion au serveur")
    except Exception as e:
        print(f"❌ Erreur requête: {e}")
    
    # 6. Vérifier les logs côté serveur
    print(f"\n6️⃣ Instructions pour vérifier les logs:")
    print("   1. Regardez la console du backend (terminal où vous avez lancé app.py)")
    print("   2. Cherchez les messages de debug que nous avons ajoutés:")
    print("      - '🏥 Hospitalisation - Données reçues:'")
    print("      - '🔧 Traitement de X service(s) additionnel(s)...'")
    print("      - '✅ Hospitalisation créée avec succès'")
    print("   3. Si vous voyez des erreurs Python, copiez-les pour diagnostic")

if __name__ == "__main__":
    debug_real_hospitalisation()
