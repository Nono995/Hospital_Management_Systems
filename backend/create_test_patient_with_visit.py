#!/usr/bin/env python3
"""
Créer un patient de test avec une visite payée pour l'hospitalisation
"""

import mysql.connector
from config import DB_CONFIG
import datetime

def create_test_patient_with_visit():
    """Créer un patient de test avec visite payée"""
    
    print("👤 CRÉATION PATIENT DE TEST AVEC VISITE")
    print("=" * 45)
    
    try:
        # Connexion à la base de données
        conn = mysql.connector.connect(**DB_CONFIG)
        cursor = conn.cursor(dictionary=True)
        
        # 1. Créer un patient de test
        print("\n1️⃣ Création du patient...")
        patient_data = {
            'name': 'Jean Dupont Test Hospitalisation',
            'date_of_birth': '1985-03-15',
            'gender': 'male',
            'phone': '0123456789',
            'email': 'jean.test.hospitalisation@email.com',
            'address': '123 Rue de Test Hospitalisation',
            'blood_group': 'A+',
            'emergency_contact_name': 'Marie Dupont',
            'emergency_contact_phone': '0987654321'
        }
        
        # Générer un numéro de patient unique simple
        cursor.execute("SELECT COUNT(*) as count FROM patients")
        count = cursor.fetchone()['count']
        patient_number = f"P{count + 1:03d}"

        patient_data['patient_number'] = patient_number

        cursor.execute('''
            INSERT INTO patients (patient_number, name, date_of_birth, gender, phone, email, address,
                                blood_group, emergency_contact_name, emergency_contact_phone)
            VALUES (%(patient_number)s, %(name)s, %(date_of_birth)s, %(gender)s, %(phone)s, %(email)s,
                   %(address)s, %(blood_group)s, %(emergency_contact_name)s, %(emergency_contact_phone)s)
        ''', patient_data)
        
        patient_id = cursor.lastrowid
        print(f"✅ Patient créé: ID={patient_id}, Nom={patient_data['name']}")
        
        # 2. Récupérer un service existant
        cursor.execute("SELECT id FROM services LIMIT 1")
        service = cursor.fetchone()
        if not service:
            # Créer un service de consultation
            cursor.execute('''
                INSERT INTO services (name, price, description)
                VALUES ('Consultation Générale', 15000, 'Consultation médicale générale')
            ''')
            service_id = cursor.lastrowid
            print(f"✅ Service créé: ID={service_id}")
        else:
            service_id = service['id']
            print(f"✅ Service trouvé: ID={service_id}")
        
        # 3. Créer une visite avec statut payé
        print("\n2️⃣ Création de la visite...")

        cursor.execute('''
            INSERT INTO visits (patient_id, service_id, status)
            VALUES (%s, %s, %s)
        ''', (patient_id, service_id, 'paid'))
        
        visit_id = cursor.lastrowid
        print(f"✅ Visite créée: ID={visit_id}, Statut=paid")
        
        # 4. Récupérer un médecin pour assigner le patient
        cursor.execute("SELECT id FROM users WHERE role = 'doctor' LIMIT 1")
        doctor = cursor.fetchone()
        if not doctor:
            # Utiliser admin comme médecin
            cursor.execute("SELECT id FROM users WHERE role = 'admin' LIMIT 1")
            doctor = cursor.fetchone()
        
        if doctor:
            doctor_id = doctor['id']
            print(f"✅ Médecin trouvé: ID={doctor_id}")
            
            # Assigner le patient au médecin (si table d'assignation existe)
            try:
                cursor.execute('''
                    INSERT INTO patient_assignments (patient_id, doctor_id, visit_id, assigned_date)
                    VALUES (%s, %s, %s, NOW())
                    ON DUPLICATE KEY UPDATE assigned_date = NOW()
                ''', (patient_id, doctor_id, visit_id))
                print("✅ Patient assigné au médecin")
            except:
                print("ℹ️  Table d'assignation non trouvée (normal)")
        
        # 5. Vérifier les chambres et lits disponibles
        print("\n3️⃣ Vérification des ressources...")
        cursor.execute("SELECT COUNT(*) as count FROM rooms")
        rooms_count = cursor.fetchone()['count']
        
        cursor.execute("SELECT COUNT(*) as count FROM beds WHERE status = 'free'")
        free_beds_count = cursor.fetchone()['count']
        
        print(f"✅ {rooms_count} chambres, {free_beds_count} lits libres")
        
        if rooms_count == 0 or free_beds_count == 0:
            print("⚠️  Pas assez de ressources pour l'hospitalisation")
        
        # 6. Valider les changements
        conn.commit()
        
        print(f"\n🎉 PATIENT DE TEST CRÉÉ AVEC SUCCÈS !")
        print(f"📋 Informations:")
        print(f"   - Patient ID: {patient_id}")
        print(f"   - Nom: {patient_data['name']}")
        print(f"   - Visit ID: {visit_id}")
        print(f"   - Statut visite: paid")
        print(f"   - Service ID: {service_id}")
        
        print(f"\n💡 Pour tester l'hospitalisation:")
        print(f"   1. Allez sur le dashboard médecin")
        print(f"   2. Cherchez le patient '{patient_data['name']}'")
        print(f"   3. Cliquez sur 'Hospitaliser'")
        print(f"   4. Vérifiez les logs dans la console du navigateur")
        
        return True
        
    except mysql.connector.Error as e:
        print(f"❌ Erreur MySQL: {e}")
        return False
    except Exception as e:
        print(f"❌ Erreur: {e}")
        return False
    finally:
        if 'cursor' in locals():
            cursor.close()
        if 'conn' in locals():
            conn.close()

if __name__ == "__main__":
    success = create_test_patient_with_visit()
    if success:
        print("\n✅ Prêt pour le test d'hospitalisation !")
    else:
        print("\n❌ Échec de la création du patient de test")
