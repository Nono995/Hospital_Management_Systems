#!/usr/bin/env python3
"""
Test final complet du workflow planning
"""

import requests
import json
from datetime import date, timedelta

def test_complete_workflow():
    """Test complet du workflow planning"""
    
    print("🎯 TEST FINAL WORKFLOW PLANNING")
    print("=" * 60)
    
    base_url = "http://localhost:5000"
    
    # Test avec différents utilisateurs
    users = [
        {"email": "doctor@test.com", "password": "doctor123", "role": "doctor", "name": "Dr. Test"},
        {"email": "test@pharmacie.com", "password": "test123", "role": "pharmacist", "name": "Pharmacien Test"}
    ]
    
    for user_data in users:
        print(f"\n👤 TEST AVEC {user_data['name']} ({user_data['role']})")
        print("-" * 50)
        
        try:
            # 1. Connexion
            response = requests.post(f"{base_url}/auth/login", json={
                "email": user_data["email"],
                "password": user_data["password"]
            })
            
            if response.status_code == 200:
                data = response.json()
                token = data.get('token')
                user = data.get('user', {})
                
                print(f"✅ Connexion réussie: {user.get('name')} ({user.get('role')})")
                
                headers = {
                    'Authorization': f'Bearer {token}',
                    'Content-Type': 'application/json'
                }
                
                # 2. Test des APIs selon le rôle
                if user.get('role') == 'doctor':
                    test_doctor_apis(base_url, headers, user.get('id'))
                elif user.get('role') == 'pharmacist':
                    test_general_apis(base_url, headers)
                
            else:
                print(f"❌ Échec connexion: {response.status_code}")
                
        except Exception as e:
            print(f"❌ Erreur: {e}")
    
    # Test final des données
    print(f"\n📊 VÉRIFICATION FINALE DES DONNÉES")
    print("-" * 50)
    test_data_integrity()
    
    print(f"\n" + "=" * 60)
    print("🎉 TEST WORKFLOW TERMINÉ")
    print("📋 Vérifiez les résultats ci-dessus")
    print("🚀 Le système est prêt pour les tests utilisateur")
    print("=" * 60)

def test_doctor_apis(base_url, headers, doctor_id):
    """Test des APIs spécifiques au médecin"""
    
    print("   📅 Test APIs Médecin:")
    
    # API Rendez-vous
    try:
        response = requests.get(f"{base_url}/appointments", headers=headers)
        if response.status_code == 200:
            data = response.json()
            appointments = data.get('appointments', [])
            print(f"      ✅ Rendez-vous: {len(appointments)} trouvés")
        else:
            print(f"      ❌ Rendez-vous: Status {response.status_code}")
    except Exception as e:
        print(f"      ❌ Rendez-vous: Erreur {e}")
    
    # API Planning
    try:
        response = requests.get(f"{base_url}/doctor-schedules/{doctor_id}", headers=headers)
        if response.status_code == 200:
            data = response.json()
            schedules = data.get('schedules', [])
            print(f"      ✅ Planning: {len(schedules)} créneaux")
        else:
            print(f"      ❌ Planning: Status {response.status_code}")
    except Exception as e:
        print(f"      ❌ Planning: Erreur {e}")
    
    # API Notifications
    try:
        response = requests.get(f"{base_url}/appointment-notifications", headers=headers)
        if response.status_code == 200:
            data = response.json()
            notifications = data.get('notifications', [])
            print(f"      ✅ Notifications: {len(notifications)} messages")
        else:
            print(f"      ❌ Notifications: Status {response.status_code}")
    except Exception as e:
        print(f"      ❌ Notifications: Erreur {e}")

def test_general_apis(base_url, headers):
    """Test des APIs générales"""
    
    print("   📡 Test APIs Générales:")
    
    # API Patients
    try:
        response = requests.get(f"{base_url}/patients", headers=headers)
        if response.status_code == 200:
            data = response.json()
            patients = data.get('patients', [])
            print(f"      ✅ Patients: {len(patients)} trouvés")
        else:
            print(f"      ❌ Patients: Status {response.status_code}")
    except Exception as e:
        print(f"      ❌ Patients: Erreur {e}")
    
    # API Utilisateurs
    try:
        response = requests.get(f"{base_url}/users", headers=headers)
        if response.status_code == 200:
            data = response.json()
            users = data.get('users', [])
            print(f"      ✅ Utilisateurs: {len(users)} trouvés")
        else:
            print(f"      ❌ Utilisateurs: Status {response.status_code}")
    except Exception as e:
        print(f"      ❌ Utilisateurs: Erreur {e}")

def test_data_integrity():
    """Vérifier l'intégrité des données"""
    
    import mysql.connector
    
    try:
        config = {
            'host': 'localhost',
            'user': 'root',
            'password': '',
            'database': 'hospital_db'
        }
        
        conn = mysql.connector.connect(**config)
        cursor = conn.cursor(dictionary=True)
        
        # Vérifier les tables principales
        tables_to_check = [
            'medical_appointments',
            'doctor_schedules', 
            'appointment_notifications',
            'users',
            'patients'
        ]
        
        for table in tables_to_check:
            cursor.execute(f"SELECT COUNT(*) as count FROM {table}")
            count = cursor.fetchone()['count']
            print(f"   📋 {table}: {count} enregistrements")
        
        # Vérifier les rendez-vous avec détails
        cursor.execute('''
            SELECT 
                ma.id,
                p.name as patient_name,
                u.name as doctor_name,
                ma.appointment_date,
                ma.appointment_time,
                ma.status
            FROM medical_appointments ma
            JOIN patients p ON ma.patient_id = p.id
            JOIN users u ON ma.doctor_id = u.id
            ORDER BY ma.appointment_date, ma.appointment_time
            LIMIT 3
        ''')
        
        appointments = cursor.fetchall()
        
        if appointments:
            print(f"   📅 Exemples de rendez-vous:")
            for apt in appointments:
                print(f"      - {apt['patient_name']} avec Dr. {apt['doctor_name']}")
                print(f"        {apt['appointment_date']} à {apt['appointment_time']} ({apt['status']})")
        
        # Vérifier les utilisateurs de test
        test_users = ['doctor@test.com', 'test@pharmacie.com']
        for email in test_users:
            cursor.execute("SELECT name, role FROM users WHERE email = %s", (email,))
            user = cursor.fetchone()
            if user:
                print(f"   👤 {email}: {user['name']} ({user['role']}) ✅")
            else:
                print(f"   👤 {email}: Non trouvé ❌")
        
        cursor.close()
        conn.close()
        
    except Exception as e:
        print(f"   ❌ Erreur base de données: {e}")

def create_test_appointment():
    """Créer un rendez-vous de test via API"""
    
    print(f"\n🆕 CRÉATION RENDEZ-VOUS DE TEST")
    print("-" * 40)
    
    base_url = "http://localhost:5000"
    
    # Se connecter en tant que secrétaire (ou admin)
    login_data = {
        "email": "test@pharmacie.com",  # Utiliser un compte existant
        "password": "test123"
    }
    
    try:
        response = requests.post(f"{base_url}/auth/login", json=login_data)
        
        if response.status_code == 200:
            data = response.json()
            token = data.get('token')
            
            headers = {
                'Authorization': f'Bearer {token}',
                'Content-Type': 'application/json'
            }
            
            # Données du nouveau rendez-vous
            tomorrow = (date.today() + timedelta(days=1)).isoformat()
            
            appointment_data = {
                "patient_id": 1,  # Premier patient
                "doctor_id": 16,  # Dr. Test
                "appointment_date": tomorrow,
                "appointment_time": "15:30",
                "duration": 30,
                "type": "consultation",
                "priority": "normal",
                "reason": "Test du nouveau système de planning"
            }
            
            response = requests.post(f"{base_url}/appointments", 
                                   json=appointment_data, 
                                   headers=headers)
            
            if response.status_code == 200:
                data = response.json()
                print(f"✅ Rendez-vous créé: ID {data.get('appointment_id')}")
            else:
                print(f"❌ Échec création: {response.status_code}")
                print(f"   Réponse: {response.text}")
                
        else:
            print(f"❌ Échec connexion pour création")
            
    except Exception as e:
        print(f"❌ Erreur création: {e}")

if __name__ == "__main__":
    test_complete_workflow()
    create_test_appointment()
