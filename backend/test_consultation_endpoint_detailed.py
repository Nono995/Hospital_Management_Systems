#!/usr/bin/env python3
"""
Test détaillé de l'endpoint des patients en consultation
"""

import requests
import json

BASE_URL = 'http://localhost:5000'

def test_consultation_endpoint_detailed():
    """Test détaillé de l'endpoint consultation"""
    
    print("🔍 TEST DÉTAILLÉ ENDPOINT CONSULTATION")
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
    
    # 2. Test endpoint avec détails
    print(f"\n2️⃣ Test endpoint patients en consultation...")
    
    try:
        response = requests.get(f'{BASE_URL}/api/patients/in-consultation', 
                               headers=headers)
        
        print(f"📡 Status Code: {response.status_code}")
        print(f"📡 Headers: {dict(response.headers)}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Réponse JSON reçue:")
            print(json.dumps(data, indent=2, ensure_ascii=False))
            
            patients = data.get('patients', [])
            print(f"\n📊 Analyse des patients:")
            print(f"   - Nombre total: {len(patients)}")
            
            if patients:
                print(f"   - Premier patient: {patients[0]}")
                
                # Analyser les types de sources
                sources = {}
                for patient in patients:
                    source = patient.get('sourceType', 'unknown')
                    sources[source] = sources.get(source, 0) + 1
                
                print(f"   - Sources: {sources}")
            else:
                print(f"   - Aucun patient trouvé")
                
        else:
            print(f"❌ Erreur {response.status_code}:")
            print(f"Response text: {response.text}")
            try:
                error_data = response.json()
                print(json.dumps(error_data, indent=2, ensure_ascii=False))
            except:
                pass
                
    except Exception as e:
        print(f"❌ Erreur requête: {e}")
    
    # 3. Test direct de la base de données pour comparaison
    print(f"\n3️⃣ Comparaison avec les données de la base...")
    
    import mysql.connector
    from config import DB_CONFIG
    
    try:
        conn = mysql.connector.connect(**DB_CONFIG)
        cursor = conn.cursor(dictionary=True)
        
        # Compter les patients avec statut with_doctor
        cursor.execute('''
            SELECT COUNT(DISTINCT p.id) as count
            FROM visits v
            JOIN patients p ON v.patient_id = p.id
            WHERE v.status = 'with_doctor'
        ''')
        
        db_count = cursor.fetchone()['count']
        print(f"📊 Patients 'with_doctor' dans la DB: {db_count}")
        
        # Lister les patients
        cursor.execute('''
            SELECT DISTINCT p.id, p.name, p.patient_number, v.status
            FROM visits v
            JOIN patients p ON v.patient_id = p.id
            WHERE v.status = 'with_doctor'
        ''')
        
        db_patients = cursor.fetchall()
        print(f"📋 Patients trouvés dans la DB:")
        for patient in db_patients:
            print(f"   - {patient['name']} (#{patient['patient_number']}) - {patient['status']}")
        
        cursor.close()
        conn.close()
        
    except Exception as e:
        print(f"❌ Erreur DB: {e}")

if __name__ == "__main__":
    test_consultation_endpoint_detailed()
