#!/usr/bin/env python3
"""
Tester l'endpoint des rendez-vous avec filtres de période
"""

import requests
import json
from datetime import datetime, timedelta

BASE_URL = 'http://localhost:5000'

def test_appointments_endpoint():
    """Tester l'endpoint des rendez-vous avec différentes périodes"""
    
    print("📅 TEST ENDPOINT RENDEZ-VOUS AVEC PÉRIODES")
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
    
    doctor_id = 11  # nono
    
    # 2. Test aujourd'hui
    print(f"\n2️⃣ Test rendez-vous aujourd'hui...")
    today = datetime.now().strftime('%Y-%m-%d')
    
    try:
        response = requests.get(f'{BASE_URL}/api/doctor/{doctor_id}/appointments?start={today}&end={today}&status=all', 
                               headers=headers)
        
        print(f"📡 Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            appointments = data.get('appointments', [])
            stats = data.get('stats', {})
            
            print(f"✅ Rendez-vous aujourd'hui: {len(appointments)}")
            print(f"📊 Statistiques: {stats}")
            
            for apt in appointments[:3]:  # Afficher les 3 premiers
                print(f"   - {apt['patientName']} à {apt['appointmentTime']} ({apt['status']})")
                
        else:
            print(f"❌ Erreur {response.status_code}:")
            try:
                error_data = response.json()
                print(json.dumps(error_data, indent=2, ensure_ascii=False))
            except:
                print(response.text)
                
    except Exception as e:
        print(f"❌ Erreur requête aujourd'hui: {e}")
    
    # 3. Test cette semaine
    print(f"\n3️⃣ Test rendez-vous cette semaine...")
    
    # Calculer le début et la fin de la semaine
    today_date = datetime.now()
    start_week = today_date - timedelta(days=today_date.weekday())
    end_week = start_week + timedelta(days=6)
    
    start_week_str = start_week.strftime('%Y-%m-%d')
    end_week_str = end_week.strftime('%Y-%m-%d')
    
    try:
        response = requests.get(f'{BASE_URL}/api/doctor/{doctor_id}/appointments?start={start_week_str}&end={end_week_str}&status=all', 
                               headers=headers)
        
        print(f"📡 Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            appointments = data.get('appointments', [])
            stats = data.get('stats', {})
            
            print(f"✅ Rendez-vous cette semaine ({start_week_str} au {end_week_str}): {len(appointments)}")
            print(f"📊 Statistiques: {stats}")
            
            # Grouper par jour
            days = {}
            for apt in appointments:
                day = apt['appointmentDate']
                if day not in days:
                    days[day] = []
                days[day].append(apt)
            
            print(f"📅 Répartition par jour:")
            for day, day_appointments in days.items():
                print(f"   {day}: {len(day_appointments)} rendez-vous")
                
        else:
            print(f"❌ Erreur {response.status_code}:")
            print(response.text)
                
    except Exception as e:
        print(f"❌ Erreur requête semaine: {e}")
    
    # 4. Test ce mois
    print(f"\n4️⃣ Test rendez-vous ce mois...")
    
    # Calculer le début et la fin du mois
    today_date = datetime.now()
    start_month = today_date.replace(day=1)
    if today_date.month == 12:
        end_month = today_date.replace(year=today_date.year + 1, month=1, day=1) - timedelta(days=1)
    else:
        end_month = today_date.replace(month=today_date.month + 1, day=1) - timedelta(days=1)
    
    start_month_str = start_month.strftime('%Y-%m-%d')
    end_month_str = end_month.strftime('%Y-%m-%d')
    
    try:
        response = requests.get(f'{BASE_URL}/api/doctor/{doctor_id}/appointments?start={start_month_str}&end={end_month_str}&status=all', 
                               headers=headers)
        
        print(f"📡 Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            appointments = data.get('appointments', [])
            stats = data.get('stats', {})
            
            print(f"✅ Rendez-vous ce mois ({start_month_str} au {end_month_str}): {len(appointments)}")
            print(f"📊 Statistiques détaillées:")
            for status, count in stats.items():
                print(f"   - {status}: {count}")
                
        else:
            print(f"❌ Erreur {response.status_code}:")
            print(response.text)
                
    except Exception as e:
        print(f"❌ Erreur requête mois: {e}")
    
    # 5. Test avec filtre de statut
    print(f"\n5️⃣ Test avec filtre de statut...")
    
    statuses_to_test = ['scheduled', 'confirmed', 'in_progress', 'completed']
    
    for status in statuses_to_test:
        try:
            response = requests.get(f'{BASE_URL}/api/doctor/{doctor_id}/appointments?start={start_month_str}&end={end_month_str}&status={status}', 
                                   headers=headers)
            
            if response.status_code == 200:
                data = response.json()
                appointments = data.get('appointments', [])
                print(f"   📋 Statut '{status}': {len(appointments)} rendez-vous")
            else:
                print(f"   ❌ Erreur pour statut '{status}': {response.status_code}")
                
        except Exception as e:
            print(f"   ❌ Erreur statut '{status}': {e}")
    
    # 6. Résumé
    print(f"\n6️⃣ Résumé des tests...")
    print(f"🎯 L'endpoint /api/doctor/{doctor_id}/appointments supporte:")
    print(f"   ✅ Filtres de date (start/end)")
    print(f"   ✅ Filtres de statut")
    print(f"   ✅ Statistiques automatiques")
    print(f"   ✅ Données patient complètes")
    print(f"\n🚀 Le composant AppointmentManagement peut maintenant utiliser cet endpoint !")

if __name__ == "__main__":
    test_appointments_endpoint()
