#!/usr/bin/env python3
"""
Script pour ajouter des patients de test pour aujourd'hui
"""

import mysql.connector
from datetime import datetime, date
from config import DB_CONFIG

def add_test_patients():
    """Ajoute des patients de test pour aujourd'hui"""

    print("🏥 Démarrage de l'ajout de patients de test...")

    try:
        # Se connecter à la base de données
        conn = mysql.connector.connect(**DB_CONFIG)
        cursor = conn.cursor(dictionary=True)
        
        # Patients de test pour aujourd'hui
        test_patients = [
            {
                'name': 'Marie Ngozi',
                'date_of_birth': '1985-03-15',
                'gender': 'female',
                'phone': '+237 123 456 789',
                'service_id': 1,  # Consultation Générale
                'status': 'registered'
            },
            {
                'name': 'Jean Mukendi',
                'date_of_birth': '1978-07-22',
                'gender': 'male',
                'phone': '+237 987 654 321',
                'service_id': 3,  # Urgences
                'status': 'with_doctor'
            },
            {
                'name': 'Sophie Kalala',
                'date_of_birth': '1990-11-08',
                'gender': 'female',
                'phone': '+237 555 123 456',
                'service_id': 2,  # Consultation Spécialiste
                'status': 'paid'
            },
            {
                'name': 'Pierre Mbuyi',
                'date_of_birth': '1965-12-12',
                'gender': 'male',
                'phone': '+237 777 888 999',
                'service_id': 9,  # Consultation Pédiatrique
                'status': 'completed'
            },
            {
                'name': 'Grace Tshala',
                'date_of_birth': '2020-05-30',
                'gender': 'female',
                'phone': '+237 111 222 333',
                'service_id': 9,  # Consultation Pédiatrique
                'status': 'registered'
            }
        ]
        
        print(f"Ajout de {len(test_patients)} patients de test pour aujourd'hui...")
        
        for i, patient_data in enumerate(test_patients, 1):
            try:
                # Générer un numéro de patient unique
                cursor.execute("SELECT COUNT(*) as count FROM patients WHERE DATE(created_at) = CURDATE()")
                today_count = cursor.fetchone()['count']
                patient_number = f"P-{datetime.now().year}-{today_count + i:04d}"
                
                # Insérer le patient
                cursor.execute('''
                    INSERT INTO patients (
                        patient_number, name, date_of_birth, gender, phone, 
                        emergency_contact_name, emergency_contact_phone, created_at
                    ) VALUES (%s, %s, %s, %s, %s, %s, %s, NOW())
                ''', (
                    patient_number,
                    patient_data['name'],
                    patient_data['date_of_birth'],
                    patient_data['gender'],
                    patient_data['phone'],
                    f"Contact {patient_data['name']}",
                    patient_data['phone']
                ))
                
                patient_id = cursor.lastrowid
                
                # Créer une visite
                cursor.execute('''
                    INSERT INTO visits (patient_id, service_id, status, created_at)
                    VALUES (%s, %s, %s, NOW())
                ''', (patient_id, patient_data['service_id'], patient_data['status']))
                
                visit_id = cursor.lastrowid
                
                # Si le patient est payé ou terminé, créer un paiement
                if patient_data['status'] in ['paid', 'completed']:
                    cursor.execute('SELECT price FROM services WHERE id = %s', (patient_data['service_id'],))
                    service = cursor.fetchone()
                    
                    if service:
                        cursor.execute('''
                            INSERT INTO payments (
                                visit_id, amount, cashier_id, payer_name, 
                                status, created_at, completed_at
                            ) VALUES (%s, %s, %s, %s, %s, NOW(), NOW())
                        ''', (
                            visit_id,
                            service['price'],
                            5,  # ID du caissier
                            patient_data['name'],
                            'completed'
                        ))
                
                print(f"✓ Patient {i}: {patient_data['name']} ({patient_number}) ajouté")
                
            except Exception as e:
                print(f"❌ Erreur patient {i}: {e}")
                continue
        
        conn.commit()
        print(f"\n✅ {len(test_patients)} patients de test ajoutés avec succès pour aujourd'hui !")
        
        # Afficher un résumé
        cursor.execute('''
            SELECT 
                COUNT(*) as total,
                COUNT(CASE WHEN v.status = 'registered' THEN 1 END) as registered,
                COUNT(CASE WHEN v.status = 'paid' THEN 1 END) as paid,
                COUNT(CASE WHEN v.status = 'with_doctor' THEN 1 END) as with_doctor,
                COUNT(CASE WHEN v.status = 'completed' THEN 1 END) as completed
            FROM patients p
            LEFT JOIN visits v ON p.id = v.patient_id
            WHERE DATE(p.created_at) = CURDATE()
        ''')
        
        summary = cursor.fetchone()
        print(f"\n📊 Résumé des patients d'aujourd'hui:")
        print(f"   Total: {summary['total']}")
        print(f"   Enregistrés: {summary['registered']}")
        print(f"   Payés: {summary['paid']}")
        print(f"   En consultation: {summary['with_doctor']}")
        print(f"   Terminés: {summary['completed']}")
        
        cursor.close()
        conn.close()
        
    except mysql.connector.Error as e:
        print(f"❌ Erreur de base de données: {e}")
    except Exception as e:
        print(f"❌ Erreur inattendue: {e}")

if __name__ == "__main__":
    add_test_patients()
