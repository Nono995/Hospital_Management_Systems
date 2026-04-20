#!/usr/bin/env python3
"""
Test script pour vérifier l'affichage des données dans le dashboard secrétaire
"""

import requests
import json
from datetime import datetime

BASE_URL = 'http://localhost:5000'

def test_dashboard_data_display():
    """Test complet de l'affichage des données"""
    
    print("🔍 TEST AFFICHAGE DONNÉES DASHBOARD SECRÉTAIRE")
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
        else:
            print(f"❌ Erreur connexion: {response.status_code}")
            return
    except Exception as e:
        print(f"❌ Erreur connexion: {e}")
        return
    
    # 2. Test endpoint /patients (pour patients récents)
    print("\n2️⃣ Test endpoint /patients...")
    try:
        response = requests.get(f'{BASE_URL}/patients', headers=headers)
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Endpoint /patients OK")
            print(f"   Structure de réponse: {list(data.keys())}")
            
            # Vérifier si c'est un objet avec 'patients' ou directement un array
            if 'patients' in data:
                patients = data['patients']
                print(f"   Format: Object avec clé 'patients'")
            elif isinstance(data, list):
                patients = data
                print(f"   Format: Array direct")
            else:
                patients = []
                print(f"   Format: Autre - {type(data)}")
            
            print(f"   Nombre de patients: {len(patients)}")
            
            if patients:
                patient = patients[0]
                print(f"   Exemple patient:")
                print(f"     - ID: {patient.get('id')}")
                print(f"     - Nom: {patient.get('name')}")
                print(f"     - Numéro: {patient.get('patient_number')}")
                print(f"     - Téléphone: {patient.get('phone')}")
                print(f"     - Créé le: {patient.get('created_at')}")
        else:
            print(f"❌ Erreur /patients: {response.status_code}")
            print(f"   Réponse: {response.text}")
    except Exception as e:
        print(f"❌ Erreur /patients: {e}")
    
    # 3. Test endpoint /patients/pending (pour patients en attente)
    print("\n3️⃣ Test endpoint /patients/pending...")
    try:
        response = requests.get(f'{BASE_URL}/patients/pending', headers=headers)
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Endpoint /patients/pending OK")
            print(f"   Structure de réponse: {list(data.keys())}")
            
            patients = data.get('patients', [])
            print(f"   Nombre de patients en attente: {len(patients)}")
            
            if patients:
                patient = patients[0]
                print(f"   Exemple patient en attente:")
                print(f"     - ID: {patient.get('id')}")
                print(f"     - Nom: {patient.get('name')}")
                print(f"     - Numéro: {patient.get('patientNumber')}")
                print(f"     - Service: {patient.get('serviceName')}")
                print(f"     - Prix: {patient.get('price')}")
                print(f"     - Statut: {patient.get('status')}")
        else:
            print(f"❌ Erreur /patients/pending: {response.status_code}")
            print(f"   Réponse: {response.text}")
    except Exception as e:
        print(f"❌ Erreur /patients/pending: {e}")
    
    # 4. Test endpoint /secretary/patients/today (pour patients du jour)
    print("\n4️⃣ Test endpoint /secretary/patients/today...")
    try:
        response = requests.get(f'{BASE_URL}/secretary/patients/today', headers=headers)
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Endpoint /secretary/patients/today OK")
            print(f"   Structure de réponse: {list(data.keys())}")
            
            patients = data.get('patients', [])
            print(f"   Nombre de patients aujourd'hui: {len(patients)}")
            
            if patients:
                patient = patients[0]
                print(f"   Exemple patient du jour:")
                print(f"     - ID: {patient.get('id')}")
                print(f"     - Nom: {patient.get('name')}")
                print(f"     - Numéro: {patient.get('patientNumber')}")
                print(f"     - Service: {patient.get('service_name')}")
                print(f"     - Statut: {patient.get('status')}")
        else:
            print(f"❌ Erreur /secretary/patients/today: {response.status_code}")
            print(f"   Réponse: {response.text}")
    except Exception as e:
        print(f"❌ Erreur /secretary/patients/today: {e}")
    
    # 5. Recommandations
    print("\n" + "=" * 60)
    print("📋 RECOMMANDATIONS POUR LE FRONTEND:")
    print("1. Vérifier la structure de réponse de /patients")
    print("2. Utiliser patient_number (pas patientNumber) pour les numéros")
    print("3. Gérer les cas où les champs sont null/undefined")
    print("4. Ajouter des fallbacks pour les données manquantes")
    print("5. Vérifier les logs de la console du navigateur")
    
    print("\n🌐 Ouvrez le dashboard et vérifiez la console du navigateur:")
    print("   URL: http://localhost:3000/dashboard/secretary")
    print("   F12 > Console pour voir les logs")

if __name__ == "__main__":
    test_dashboard_data_display()
