#!/usr/bin/env python3
"""
Script pour tester les endpoints API
"""

import requests
import json

BASE_URL = 'http://localhost:5000'

def test_login_and_apis():
    """Teste la connexion et les APIs"""
    
    print("🧪 Test des endpoints API...")
    
    # 1. Test de connexion
    print("\n🔐 Test de connexion...")
    login_data = {
        'email': 'secretaire@hopital.com',
        'password': 'password123'
    }
    
    try:
        response = requests.post(f'{BASE_URL}/auth/login', json=login_data)
        
        if response.status_code == 200:
            data = response.json()
            token = data.get('token')
            print("✅ Connexion réussie")
            
            if not token:
                print("❌ Aucun token reçu")
                return
            
            headers = {'Authorization': f'Bearer {token}'}
            
            # 2. Test de l'API patients du jour
            print("\n👥 Test API patients du jour...")
            try:
                response = requests.get(f'{BASE_URL}/secretary/patients/today', headers=headers)
                
                if response.status_code == 200:
                    data = response.json()
                    print("✅ API patients du jour fonctionne")
                    print(f"📊 Patients trouvés: {len(data.get('patients', []))}")
                    
                    # Afficher quelques patients
                    patients = data.get('patients', [])
                    for i, patient in enumerate(patients[:3]):
                        print(f"  {i+1}. {patient.get('name')} - {patient.get('age')} ans")
                else:
                    print(f"❌ Erreur API patients du jour: {response.status_code}")
                    print(response.text)
            except Exception as e:
                print(f"❌ Erreur requête patients du jour: {e}")
            
            # 3. Test de l'API rapports
            print("\n📊 Test API rapports...")
            try:
                report_config = {
                    'reportType': 'daily',
                    'startDate': '2024-01-01',
                    'endDate': '2024-12-31'
                }
                
                response = requests.post(f'{BASE_URL}/secretary/reports/generate', 
                                       json=report_config, headers=headers)
                
                if response.status_code == 200:
                    data = response.json()
                    print("✅ API rapports fonctionne")
                    
                    if data.get('status') == 'success':
                        report_data = data.get('reportData', {})
                        summary = report_data.get('summary', {})
                        print(f"📈 Total patients: {summary.get('totalPatients', 0)}")
                        print(f"💰 Revenus totaux: {summary.get('totalRevenue', 0)} XAF")
                    else:
                        print(f"⚠ Rapport généré mais avec statut: {data.get('status')}")
                else:
                    print(f"❌ Erreur API rapports: {response.status_code}")
                    print(response.text)
            except Exception as e:
                print(f"❌ Erreur requête rapports: {e}")
            
            # 4. Test de l'API paramètres utilisateur
            print("\n⚙️ Test API paramètres utilisateur...")
            try:
                response = requests.get(f'{BASE_URL}/user/settings', headers=headers)
                
                if response.status_code == 200:
                    data = response.json()
                    print("✅ API paramètres utilisateur fonctionne")
                    
                    if data.get('status') == 'success':
                        settings = data.get('settings', {})
                        profile = settings.get('profile', {})
                        print(f"👤 Utilisateur: {profile.get('name', 'N/A')}")
                        print(f"📧 Email: {profile.get('email', 'N/A')}")
                    else:
                        print(f"⚠ Paramètres récupérés mais avec statut: {data.get('status')}")
                else:
                    print(f"❌ Erreur API paramètres: {response.status_code}")
                    print(response.text)
            except Exception as e:
                print(f"❌ Erreur requête paramètres: {e}")
            
            # 5. Test de l'API statistiques secrétaire
            print("\n📈 Test API statistiques secrétaire...")
            try:
                response = requests.get(f'{BASE_URL}/secretary/stats', headers=headers)
                
                if response.status_code == 200:
                    data = response.json()
                    print("✅ API statistiques secrétaire fonctionne")
                    
                    stats = data.get('stats', {})
                    print(f"📊 Total patients: {stats.get('totalPatients', 0)}")
                    print(f"💰 Paiements en attente: {stats.get('pendingPayments', 0)}")
                    print(f"📅 Enregistrements aujourd'hui: {stats.get('todayRegistrations', 0)}")
                else:
                    print(f"❌ Erreur API statistiques: {response.status_code}")
                    print(response.text)
            except Exception as e:
                print(f"❌ Erreur requête statistiques: {e}")
            
            print("\n✅ TOUS LES TESTS API TERMINÉS")
            
        else:
            print(f"❌ Échec de connexion: {response.status_code}")
            print(response.text)
            
    except Exception as e:
        print(f"❌ Erreur de connexion: {e}")

if __name__ == "__main__":
    test_login_and_apis()
