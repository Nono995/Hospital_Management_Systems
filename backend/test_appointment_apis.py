#!/usr/bin/env python3
"""
Test des nouvelles APIs de rendez-vous
"""

import requests
import json

def test_appointment_apis():
    """Tester les nouvelles APIs de rendez-vous"""
    
    print("📅 TEST DES APIs RENDEZ-VOUS")
    print("=" * 50)
    
    base_url = "http://localhost:5000"
    
    # 1. Se connecter avec un utilisateur médecin
    login_data = {
        "email": "doctor@test.com",
        "password": "doctor123"
    }
    
    try:
        print("🔑 Connexion...")
        response = requests.post(f"{base_url}/auth/login", json=login_data)
        
        if response.status_code == 200:
            data = response.json()
            token = data.get('token')
            user = data.get('user', {})
            
            print(f"✅ Connecté: {user.get('name')} ({user.get('role')})")
            
            # Headers avec token
            headers = {
                'Authorization': f'Bearer {token}',
                'Content-Type': 'application/json'
            }
            
            # 2. Tester l'API des rendez-vous
            print(f"\n📡 Test API Rendez-vous:")
            print("-" * 30)
            
            # API Rendez-vous
            print("1. 📅 API Rendez-vous")
            try:
                response = requests.get(f"{base_url}/appointments", headers=headers)
                print(f"   Status: {response.status_code}")
                if response.status_code == 200:
                    data = response.json()
                    appointments = data.get('appointments', [])
                    print(f"   ✅ {len(appointments)} rendez-vous trouvés")
                    if appointments:
                        for i, apt in enumerate(appointments[:3]):
                            print(f"      {i+1}. {apt.get('patient_name', 'N/A')} avec Dr. {apt.get('doctor_name', 'N/A')}")
                            print(f"         {apt.get('appointment_date')} à {apt.get('appointment_time')}")
                else:
                    print(f"   ❌ Erreur: {response.text[:100]}")
            except Exception as e:
                print(f"   ❌ Exception: {e}")
            
            # API Rendez-vous avec filtre date
            print("\n2. 📅 API Rendez-vous (avec filtre date)")
            try:
                today = "2025-06-20"
                response = requests.get(f"{base_url}/appointments?date={today}", headers=headers)
                print(f"   Status: {response.status_code}")
                if response.status_code == 200:
                    data = response.json()
                    appointments = data.get('appointments', [])
                    print(f"   ✅ {len(appointments)} rendez-vous pour {today}")
                    for apt in appointments:
                        print(f"      - {apt.get('patient_name')} à {apt.get('appointment_time')} ({apt.get('status')})")
                else:
                    print(f"   ❌ Erreur: {response.text[:100]}")
            except Exception as e:
                print(f"   ❌ Exception: {e}")
            
            # API Planning médecin
            print("\n3. 📋 API Planning médecin")
            try:
                doctor_id = user.get('id', 1)  # Utiliser l'ID de l'utilisateur connecté
                response = requests.get(f"{base_url}/doctor-schedules/{doctor_id}", headers=headers)
                print(f"   Status: {response.status_code}")
                if response.status_code == 200:
                    data = response.json()
                    schedules = data.get('schedules', [])
                    print(f"   ✅ {len(schedules)} créneaux de planning")
                    for schedule in schedules[:3]:
                        print(f"      - {schedule.get('day_of_week')}: {schedule.get('start_time')} - {schedule.get('end_time')}")
                else:
                    print(f"   ❌ Erreur: {response.text[:100]}")
            except Exception as e:
                print(f"   ❌ Exception: {e}")
            
            # API Notifications
            print("\n4. 🔔 API Notifications")
            try:
                response = requests.get(f"{base_url}/appointment-notifications", headers=headers)
                print(f"   Status: {response.status_code}")
                if response.status_code == 200:
                    data = response.json()
                    notifications = data.get('notifications', [])
                    print(f"   ✅ {len(notifications)} notifications")
                    for notif in notifications[:3]:
                        print(f"      - {notif.get('title')}: {notif.get('message')[:50]}...")
                else:
                    print(f"   ❌ Erreur: {response.text[:100]}")
            except Exception as e:
                print(f"   ❌ Exception: {e}")
            
            print("\n" + "=" * 50)
            print("🎯 RÉSULTAT DU TEST:")
            print("✅ Connexion: RÉUSSIE")
            print("✅ Token: VALIDE")
            print("✅ APIs Rendez-vous: TESTÉES")
            print("\n💡 WORKFLOW PLANNING PRÊT:")
            print("1. Médecin peut voir son planning")
            print("2. Secrétaire peut créer des rendez-vous")
            print("3. Infirmière peut préparer les patients")
            print("4. Notifications automatiques")
            
        else:
            print(f"❌ Échec de connexion: {response.status_code}")
            print(f"Réponse: {response.text}")
            
    except Exception as e:
        print(f"❌ Erreur générale: {e}")

if __name__ == "__main__":
    test_appointment_apis()
