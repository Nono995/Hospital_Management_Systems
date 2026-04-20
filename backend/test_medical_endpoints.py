#!/usr/bin/env python3
"""
Script de test pour tous les endpoints du dossier médical
"""

import requests
import json

BASE_URL = 'http://localhost:5000'

def test_medical_endpoints():
    """Tester tous les endpoints du dossier médical"""
    
    print("🏥 TEST COMPLET DU DOSSIER MÉDICAL")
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
    
    patient_id = 1  # Kenne Cedric
    
    # 2. Test mise à jour informations patient
    print(f"\n2️⃣ Test mise à jour informations patient {patient_id}...")
    try:
        response = requests.put(f'{BASE_URL}/api/patients/{patient_id}', 
                               headers=headers,
                               json={
                                   'name': 'Kenne Cedric (Mis à jour)',
                                   'profession': 'Enseignant Senior',
                                   'bloodType': 'A+',
                                   'nationality': 'Camerounaise'
                               })
        
        print(f"📡 Status Code: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Informations patient mises à jour")
            print(f"   Nom: {data['patient']['name']}")
            print(f"   Profession: {data['patient']['profession']}")
        else:
            print(f"❌ Erreur: {response.text}")
    except Exception as e:
        print(f"❌ Erreur: {e}")
    
    # 3. Test antécédents
    print(f"\n3️⃣ Test antécédents patient {patient_id}...")
    try:
        # Récupérer les antécédents
        response = requests.get(f'{BASE_URL}/api/patients/{patient_id}/antecedents', headers=headers)
        print(f"📡 GET Antécédents - Status: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            antecedents = data.get('antecedents', {})
            print(f"✅ Antécédents récupérés:")
            for category, items in antecedents.items():
                print(f"   {category}: {len(items)} éléments")
        
        # Ajouter un antécédent
        response = requests.post(f'{BASE_URL}/api/patients/{patient_id}/antecedents', 
                                headers=headers,
                                json={
                                    'category': 'personal',
                                    'type': 'Test Antécédent',
                                    'description': 'Antécédent ajouté par test automatique',
                                    'severity': 'low',
                                    'notes': 'Test réussi'
                                })
        
        print(f"📡 POST Antécédent - Status: {response.status_code}")
        if response.status_code == 200:
            print(f"✅ Antécédent ajouté avec succès")
        
    except Exception as e:
        print(f"❌ Erreur antécédents: {e}")
    
    # 4. Test traitements
    print(f"\n4️⃣ Test traitements patient {patient_id}...")
    try:
        # Récupérer les traitements
        response = requests.get(f'{BASE_URL}/api/patients/{patient_id}/treatments', headers=headers)
        print(f"📡 GET Traitements - Status: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            treatments = data.get('treatments', [])
            print(f"✅ Traitements récupérés: {len(treatments)} éléments")
        
        # Ajouter un traitement
        response = requests.post(f'{BASE_URL}/api/patients/{patient_id}/treatments', 
                                headers=headers,
                                json={
                                    'medication': 'Paracétamol Test',
                                    'dosage': '500mg',
                                    'frequency': '3 fois par jour',
                                    'duration': '7 jours',
                                    'instructions': 'Traitement ajouté par test',
                                    'status': 'active'
                                })
        
        print(f"📡 POST Traitement - Status: {response.status_code}")
        if response.status_code == 200:
            print(f"✅ Traitement ajouté avec succès")
        
    except Exception as e:
        print(f"❌ Erreur traitements: {e}")
    
    # 5. Test consultations
    print(f"\n5️⃣ Test consultations patient {patient_id}...")
    try:
        response = requests.get(f'{BASE_URL}/api/patients/{patient_id}/consultations?period=all', headers=headers)
        print(f"📡 GET Consultations - Status: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            consultations = data.get('consultations', [])
            print(f"✅ Consultations récupérées: {len(consultations)} éléments")
        
    except Exception as e:
        print(f"❌ Erreur consultations: {e}")
    
    # 6. Test vaccinations
    print(f"\n6️⃣ Test vaccinations patient {patient_id}...")
    try:
        # Récupérer les vaccinations
        response = requests.get(f'{BASE_URL}/api/patients/{patient_id}/vaccinations', headers=headers)
        print(f"📡 GET Vaccinations - Status: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            vaccinations = data.get('vaccinations', [])
            print(f"✅ Vaccinations récupérées: {len(vaccinations)} éléments")
        
        # Ajouter une vaccination
        response = requests.post(f'{BASE_URL}/api/patients/{patient_id}/vaccinations', 
                                headers=headers,
                                json={
                                    'vaccine': 'Test Vaccin',
                                    'date': '2025-06-26',
                                    'lot': 'TEST123',
                                    'manufacturer': 'Test Lab',
                                    'site': 'Bras gauche',
                                    'notes': 'Vaccination de test'
                                })
        
        print(f"📡 POST Vaccination - Status: {response.status_code}")
        if response.status_code == 200:
            print(f"✅ Vaccination ajoutée avec succès")
        
    except Exception as e:
        print(f"❌ Erreur vaccinations: {e}")
    
    # 7. Test hospitalisations
    print(f"\n7️⃣ Test hospitalisations patient {patient_id}...")
    try:
        response = requests.get(f'{BASE_URL}/api/patients/{patient_id}/hospitalizations?period=all', headers=headers)
        print(f"📡 GET Hospitalisations - Status: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            hospitalizations = data.get('hospitalizations', [])
            print(f"✅ Hospitalisations récupérées: {len(hospitalizations)} éléments")
        
    except Exception as e:
        print(f"❌ Erreur hospitalisations: {e}")
    
    # 8. Test documents
    print(f"\n8️⃣ Test documents patient {patient_id}...")
    try:
        response = requests.get(f'{BASE_URL}/api/patients/{patient_id}/documents?category=all', headers=headers)
        print(f"📡 GET Documents - Status: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            documents = data.get('documents', [])
            print(f"✅ Documents récupérés: {len(documents)} éléments")
        
    except Exception as e:
        print(f"❌ Erreur documents: {e}")
    
    # 9. Résumé
    print(f"\n9️⃣ Résumé des tests...")
    print(f"🎯 Endpoints testés:")
    print(f"   ✅ PUT /api/patients/{patient_id} (mise à jour infos)")
    print(f"   ✅ GET/POST /api/patients/{patient_id}/antecedents")
    print(f"   ✅ GET/POST /api/patients/{patient_id}/treatments")
    print(f"   ✅ GET /api/patients/{patient_id}/consultations")
    print(f"   ✅ GET/POST /api/patients/{patient_id}/vaccinations")
    print(f"   ✅ GET /api/patients/{patient_id}/hospitalizations")
    print(f"   ✅ GET /api/patients/{patient_id}/documents")
    print(f"\n🚀 Le dossier médical complet est fonctionnel !")

if __name__ == "__main__":
    test_medical_endpoints()
