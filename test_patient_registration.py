#!/usr/bin/env python3
"""
Script de test pour l'enregistrement des patients
"""

import requests
import json

# Configuration
BASE_URL = "http://localhost:5000"
LOGIN_URL = f"{BASE_URL}/auth/login"
REGISTER_PATIENT_ONLY_URL = f"{BASE_URL}/patients/register-only"

def test_patient_registration():
    """Test l'enregistrement d'un patient sans service"""
    
    # 1. Se connecter en tant que secrétaire
    login_data = {
        "email": "secretary@hospital.com",
        "password": "password123"
    }
    
    print("🔐 Connexion en tant que secrétaire...")
    login_response = requests.post(LOGIN_URL, json=login_data)
    
    if login_response.status_code != 200:
        print(f"❌ Erreur de connexion: {login_response.status_code}")
        print(login_response.text)
        return
    
    token = login_response.json().get('access_token')
    print(f"✅ Connexion réussie, token obtenu")
    
    # 2. Enregistrer un patient sans service
    headers = {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json"
    }
    
    patient_data = {
        "name": "Test Patient",
        "dateOfBirth": "1990-01-01",
        "gender": "male",
        "phone": "123456789",
        "email": "test@example.com",
        "address": "123 Test Street",
        "bloodGroup": "O+",
        "emergencyContactName": "Emergency Contact",
        "emergencyContactPhone": "987654321"
    }
    
    print("👤 Enregistrement du patient sans service...")
    register_response = requests.post(REGISTER_PATIENT_ONLY_URL, json=patient_data, headers=headers)
    
    print(f"📊 Status Code: {register_response.status_code}")
    print(f"📄 Response: {register_response.text}")
    
    if register_response.status_code == 201:
        print("✅ Patient enregistré avec succès !")
        response_data = register_response.json()
        print(f"📋 Numéro patient: {response_data.get('patientNumber')}")
    else:
        print(f"❌ Erreur lors de l'enregistrement: {register_response.status_code}")

if __name__ == "__main__":
    test_patient_registration()
