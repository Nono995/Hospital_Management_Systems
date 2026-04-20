#!/usr/bin/env python3
"""
Tester l'endpoint de mise à jour des rendez-vous
"""

import requests
import json

BASE_URL = 'http://localhost:5000'

def test_appointment_update():
    """Tester l'endpoint PUT /appointments/{id}"""
    
    print("📅 TEST ENDPOINT MISE À JOUR RENDEZ-VOUS")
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
    
    # 2. Récupérer les rendez-vous existants
    print("\n2️⃣ Récupération des rendez-vous...")
    try:
        response = requests.get(f'{BASE_URL}/appointments', headers=headers)
        
        if response.status_code == 200:
            appointments = response.json().get('appointments', [])
            print(f"✅ {len(appointments)} rendez-vous trouvés")
            
            if appointments:
                test_appointment = appointments[0]
                appointment_id = test_appointment['id']
                current_status = test_appointment['status']
                print(f"📋 Rendez-vous de test: ID={appointment_id}, Statut actuel={current_status}")
            else:
                print("❌ Aucun rendez-vous trouvé")
                return
        else:
            print(f"❌ Erreur récupération rendez-vous: {response.status_code}")
            return
    except Exception as e:
        print(f"❌ Erreur récupération: {e}")
        return
    
    # 3. Test de mise à jour du statut
    print(f"\n3️⃣ Test mise à jour statut...")
    
    # Choisir un nouveau statut
    new_status = 'confirmed' if current_status != 'confirmed' else 'in_progress'
    
    update_data = {
        'status': new_status
    }
    
    print(f"📤 Mise à jour: {current_status} → {new_status}")
    print(f"📤 Données: {json.dumps(update_data, indent=2)}")
    
    try:
        response = requests.put(f'{BASE_URL}/appointments/{appointment_id}', 
                               json=update_data, 
                               headers=headers)
        
        print(f"📡 Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Mise à jour réussie:")
            print(json.dumps(data, indent=2, ensure_ascii=False))
        else:
            print(f"❌ Erreur {response.status_code}:")
            try:
                error_data = response.json()
                print(json.dumps(error_data, indent=2, ensure_ascii=False))
            except:
                print(response.text)
                
    except Exception as e:
        print(f"❌ Erreur requête: {e}")
    
    # 4. Vérifier la mise à jour
    print(f"\n4️⃣ Vérification de la mise à jour...")
    try:
        response = requests.get(f'{BASE_URL}/appointments', headers=headers)
        
        if response.status_code == 200:
            appointments = response.json().get('appointments', [])
            updated_appointment = next((apt for apt in appointments if apt['id'] == appointment_id), None)
            
            if updated_appointment:
                final_status = updated_appointment['status']
                print(f"📋 Statut final: {final_status}")
                
                if final_status == new_status:
                    print("✅ Mise à jour confirmée dans la base de données")
                else:
                    print(f"❌ Statut non mis à jour: attendu {new_status}, trouvé {final_status}")
            else:
                print("❌ Rendez-vous non trouvé après mise à jour")
        else:
            print(f"❌ Erreur vérification: {response.status_code}")
            
    except Exception as e:
        print(f"❌ Erreur vérification: {e}")
    
    # 5. Test avec d'autres champs
    print(f"\n5️⃣ Test mise à jour autres champs...")
    
    complex_update = {
        'status': 'in_progress',
        'notes': 'Test de mise à jour des notes',
        'preparation_status': 'completed'
    }
    
    print(f"📤 Données complexes: {json.dumps(complex_update, indent=2)}")
    
    try:
        response = requests.put(f'{BASE_URL}/appointments/{appointment_id}', 
                               json=complex_update, 
                               headers=headers)
        
        print(f"📡 Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Mise à jour complexe réussie:")
            print(json.dumps(data, indent=2, ensure_ascii=False))
        else:
            print(f"❌ Erreur mise à jour complexe: {response.status_code}")
            try:
                error_data = response.json()
                print(json.dumps(error_data, indent=2, ensure_ascii=False))
            except:
                print(response.text)
                
    except Exception as e:
        print(f"❌ Erreur mise à jour complexe: {e}")

if __name__ == "__main__":
    test_appointment_update()
