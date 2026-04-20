#!/usr/bin/env python3
"""
Test script pour vérifier l'intégration des données réelles dans le dashboard secrétaire
"""

import requests
import json
from datetime import datetime

BASE_URL = 'http://localhost:5000'

def test_secretary_dashboard_data():
    """Test complet des données du dashboard secrétaire"""
    
    print("🔍 TEST INTÉGRATION DONNÉES DASHBOARD SECRÉTAIRE")
    print("=" * 60)
    
    # 1. Connexion secrétaire
    print("\n1️⃣ Connexion secrétaire...")
    login_data = {
        'email': 'secretaire@hopital.com',
        'password': 'admin123'
    }
    
    try:
        response = requests.post(f'{BASE_URL}/auth/login', json=login_data)
        if response.status_code == 200:
            response_data = response.json()
            token = response_data['token']
            headers = {'Authorization': f'Bearer {token}'}
            print("✅ Connexion réussie")
            print(f"   Utilisateur: {response_data['user']['name']}")
            print(f"   Rôle: {response_data['user']['role']}")
        else:
            print(f"❌ Erreur connexion: {response.status_code}")
            print(f"   Réponse: {response.text}")
            return
    except Exception as e:
        print(f"❌ Erreur connexion: {e}")
        return
    
    # 2. Test statistiques
    print("\n2️⃣ Test statistiques secrétaire...")
    try:
        response = requests.get(f'{BASE_URL}/secretary/stats', headers=headers)
        if response.status_code == 200:
            stats = response.json()
            print("✅ Statistiques récupérées:")
            print(f"   📊 Total patients: {stats.get('totalPatients', 0)}")
            print(f"   📅 Patients aujourd'hui: {stats.get('todayRegistrations', 0)}")
            print(f"   ✅ Consultations terminées: {stats.get('completedToday', 0)}")
            print(f"   ⏳ Consultations en attente: {stats.get('pendingConsultations', 0)}")
            print(f"   📈 Croissance hebdomadaire: {stats.get('weeklyGrowth', 0)}")
        else:
            print(f"❌ Erreur statistiques: {response.status_code}")
            print(response.text)
    except Exception as e:
        print(f"❌ Erreur statistiques: {e}")
    
    # 3. Test patients du jour
    print("\n3️⃣ Test patients du jour...")
    try:
        response = requests.get(f'{BASE_URL}/secretary/patients/today', headers=headers)
        if response.status_code == 200:
            data = response.json()
            patients = data.get('patients', [])
            print(f"✅ Patients du jour récupérés: {len(patients)} patients")
            
            for i, patient in enumerate(patients[:3]):  # Afficher les 3 premiers
                print(f"   {i+1}. {patient.get('name', 'N/A')} - N° {patient.get('patientNumber', 'N/A')} - Statut: {patient.get('status', 'N/A')}")
        else:
            print(f"❌ Erreur patients du jour: {response.status_code}")
            print(response.text)
    except Exception as e:
        print(f"❌ Erreur patients du jour: {e}")
    
    # 4. Test patients en attente
    print("\n4️⃣ Test patients en attente...")
    try:
        response = requests.get(f'{BASE_URL}/patients/pending', headers=headers)
        if response.status_code == 200:
            data = response.json()
            patients = data.get('patients', [])
            print(f"✅ Patients en attente récupérés: {len(patients)} patients")
            
            for i, patient in enumerate(patients[:3]):  # Afficher les 3 premiers
                print(f"   {i+1}. {patient.get('name', 'N/A')} - N° {patient.get('patient_number', 'N/A')} - Statut: {patient.get('status', 'N/A')}")
        else:
            print(f"❌ Erreur patients en attente: {response.status_code}")
            print(response.text)
    except Exception as e:
        print(f"❌ Erreur patients en attente: {e}")
    
    # 5. Test tous les patients (pour activités récentes)
    print("\n5️⃣ Test tous les patients...")
    try:
        response = requests.get(f'{BASE_URL}/patients', headers=headers)
        if response.status_code == 200:
            data = response.json()
            patients = data.get('patients', [])
            print(f"✅ Tous les patients récupérés: {len(patients)} patients")
            
            # Analyser les patients récents (dernières 24h)
            recent_count = 0
            for patient in patients:
                created_at = patient.get('created_at')
                if created_at:
                    try:
                        patient_date = datetime.fromisoformat(created_at.replace('Z', '+00:00'))
                        now = datetime.now()
                        if (now - patient_date).days < 1:
                            recent_count += 1
                    except:
                        pass
            
            print(f"   📅 Patients récents (24h): {recent_count}")
            
            # Analyser les statuts
            status_counts = {}
            for patient in patients:
                status = patient.get('status', 'unknown')
                status_counts[status] = status_counts.get(status, 0) + 1
            
            print(f"   📊 Répartition par statut:")
            for status, count in status_counts.items():
                print(f"      - {status}: {count}")
                
        else:
            print(f"❌ Erreur tous les patients: {response.status_code}")
            print(response.text)
    except Exception as e:
        print(f"❌ Erreur tous les patients: {e}")
    
    print("\n" + "=" * 60)
    print("✅ TEST TERMINÉ - Vérifiez le dashboard dans le navigateur")
    print("🌐 URL: http://localhost:3000/dashboard/secretary")

if __name__ == "__main__":
    test_secretary_dashboard_data()
