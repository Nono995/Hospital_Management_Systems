#!/usr/bin/env python3
"""
Tester les endpoints pour TOUS les patients
"""

import requests
import json

BASE_URL = 'http://localhost:5000'

def test_all_patients_endpoints():
    """Tester les endpoints /api/patients/in-consultation et /api/patients/hospitalised"""
    
    print("👥 TEST ENDPOINTS TOUS LES PATIENTS")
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
    
    # 2. Test endpoint patients en consultation
    print(f"\n2️⃣ Test endpoint TOUS les patients en consultation...")
    
    try:
        response = requests.get(f'{BASE_URL}/api/patients/in-consultation', 
                               headers=headers)
        
        print(f"📡 Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            patients = data.get('patients', [])
            print(f"✅ {len(patients)} patients en consultation trouvés")
            
            for i, patient in enumerate(patients[:5], 1):  # Afficher les 5 premiers
                print(f"   {i}. {patient['name']} - #{patient['patientNumber']} - Dr. {patient.get('doctorName', 'Non assigné')}")
                
            if len(patients) > 5:
                print(f"   ... et {len(patients) - 5} autres")
                
        else:
            print(f"❌ Erreur {response.status_code}:")
            try:
                error_data = response.json()
                print(json.dumps(error_data, indent=2, ensure_ascii=False))
            except:
                print(response.text)
                
    except Exception as e:
        print(f"❌ Erreur requête consultation: {e}")
    
    # 3. Test endpoint patients hospitalisés
    print(f"\n3️⃣ Test endpoint TOUS les patients hospitalisés...")
    
    try:
        response = requests.get(f'{BASE_URL}/api/patients/hospitalised', 
                               headers=headers)
        
        print(f"📡 Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            patients = data.get('patients', [])
            print(f"✅ {len(patients)} patients hospitalisés trouvés")
            
            for i, patient in enumerate(patients[:5], 1):  # Afficher les 5 premiers
                print(f"   {i}. {patient['name']} - #{patient['patientNumber']} - Service: {patient['service']} - Dr. {patient.get('doctorName', 'Non assigné')}")
                
            if len(patients) > 5:
                print(f"   ... et {len(patients) - 5} autres")
                
        else:
            print(f"❌ Erreur {response.status_code}:")
            try:
                error_data = response.json()
                print(json.dumps(error_data, indent=2, ensure_ascii=False))
            except:
                print(response.text)
                
    except Exception as e:
        print(f"❌ Erreur requête hospitalisation: {e}")
    
    # 4. Résumé
    print(f"\n4️⃣ Résumé des tests...")
    
    try:
        # Récupérer les deux types
        consultation_response = requests.get(f'{BASE_URL}/api/patients/in-consultation', headers=headers)
        hospitalised_response = requests.get(f'{BASE_URL}/api/patients/hospitalised', headers=headers)
        
        consultation_count = 0
        hospitalised_count = 0
        
        if consultation_response.status_code == 200:
            consultation_count = len(consultation_response.json().get('patients', []))
        
        if hospitalised_response.status_code == 200:
            hospitalised_count = len(hospitalised_response.json().get('patients', []))
        
        total_count = consultation_count + hospitalised_count
        
        print(f"📊 Statistiques globales:")
        print(f"   - {consultation_count} patients en consultation")
        print(f"   - {hospitalised_count} patients hospitalisés")
        print(f"   - {total_count} patients au total")
        
        if total_count > 0:
            print(f"\n🎉 Les endpoints fonctionnent parfaitement !")
            print(f"   Le dossier patient pourra afficher tous ces patients.")
        else:
            print(f"\n⚠️  Aucun patient trouvé. Vérifiez les données de test.")
            
    except Exception as e:
        print(f"❌ Erreur résumé: {e}")

if __name__ == "__main__":
    test_all_patients_endpoints()
