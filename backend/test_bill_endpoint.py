#!/usr/bin/env python3
"""
Tester l'endpoint de facture d'hospitalisation
"""

import requests
import json

BASE_URL = 'http://localhost:5000'

def test_bill_endpoint():
    """Tester l'endpoint /api/hospitalisations/{id}/bill"""
    
    print("🧾 TEST ENDPOINT FACTURE D'HOSPITALISATION")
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
    
    # 2. Tester l'endpoint problématique (ID 12)
    print("\n2️⃣ Test endpoint hospitalisation ID 12...")
    try:
        response = requests.get(f'{BASE_URL}/api/hospitalisations/12/bill', headers=headers)
        
        print(f"📡 Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Facture récupérée avec succès:")
            print(json.dumps(data, indent=2, ensure_ascii=False))
        elif response.status_code == 404:
            data = response.json()
            print(f"❌ Facture non trouvée:")
            print(json.dumps(data, indent=2, ensure_ascii=False))
        else:
            print(f"❌ Erreur {response.status_code}:")
            try:
                print(json.dumps(response.json(), indent=2, ensure_ascii=False))
            except:
                print(response.text)
                
    except Exception as e:
        print(f"❌ Erreur requête: {e}")
    
    # 3. Tester d'autres hospitalisations
    print("\n3️⃣ Test autres hospitalisations...")
    for hosp_id in [11, 14, 16]:  # IDs récents
        try:
            response = requests.get(f'{BASE_URL}/api/hospitalisations/{hosp_id}/bill', headers=headers)
            
            if response.status_code == 200:
                data = response.json()
                bill = data.get('bill', {})
                print(f"✅ Hospitalisation {hosp_id}: Facture ID={bill.get('id')}, "
                      f"Montant={bill.get('total_amount')} FCFA")
            else:
                print(f"❌ Hospitalisation {hosp_id}: Status {response.status_code}")
                
        except Exception as e:
            print(f"❌ Hospitalisation {hosp_id}: Erreur {e}")
    
    # 4. Tester l'endpoint des items de facture
    print("\n4️⃣ Test items de facture pour ID 12...")
    try:
        # D'abord récupérer la facture
        response = requests.get(f'{BASE_URL}/api/hospitalisations/12/bill', headers=headers)
        if response.status_code == 200:
            bill = response.json().get('bill', {})
            bill_id = bill.get('id')
            
            if bill_id:
                # Tester les items (si endpoint existe)
                try:
                    items_response = requests.get(f'{BASE_URL}/api/bills/{bill_id}/items', headers=headers)
                    if items_response.status_code == 200:
                        items = items_response.json()
                        print(f"✅ Items de facture récupérés:")
                        print(json.dumps(items, indent=2, ensure_ascii=False))
                    else:
                        print(f"ℹ️  Endpoint items non disponible (Status: {items_response.status_code})")
                except:
                    print("ℹ️  Endpoint items non testé")
            else:
                print("❌ Pas de bill_id trouvé")
        else:
            print("❌ Impossible de récupérer la facture pour tester les items")
            
    except Exception as e:
        print(f"❌ Erreur test items: {e}")

if __name__ == "__main__":
    test_bill_endpoint()
