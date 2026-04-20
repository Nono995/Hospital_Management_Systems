#!/usr/bin/env python3
"""
Script pour restaurer TOUTES les données de test dans tous les espaces
"""

import mysql.connector
from mysql.connector import Error
from datetime import datetime, date, timedelta
import random

def restore_all_test_data():
    """Restaurer toutes les données de test pour tous les espaces"""
    
    print("📊 RESTAURATION COMPLÈTE DES DONNÉES DE TEST")
    print("=" * 60)
    
    try:
        conn = mysql.connector.connect(
            host='localhost',
            database='hospital_management',
            user='root',
            password=''
        )
        
        cursor = conn.cursor()
        print("✅ Connexion à la base de données réussie")
        
        # 1. PATIENTS DE TEST
        print("\n👥 Restauration des patients de test...")
        patients_data = [
            ('Kenne Cedric', '+237123456789', 'kenne@email.com', 'Yaoundé, Cameroun', '1985-03-15', 'M', 'A+', 'Marie Kenne', '+237654321098', 'Enseignant', 'Marié', 'Camerounaise'),
            ('Mballa Sarah', '+237987654321', 'sarah@email.com', 'Douala, Cameroun', '1990-07-22', 'F', 'O+', 'Paul Mballa', '+237698765432', 'Infirmière', 'Célibataire', 'Camerounaise'),
            ('Kouam Jean', '+237555666777', 'jean@email.com', 'Bafoussam, Cameroun', '1978-12-10', 'M', 'B+', 'Anne Kouam', '+237777888999', 'Commerçant', 'Marié', 'Camerounaise'),
            ('Nkomo Marie', '+237444333222', 'marie@email.com', 'Garoua, Cameroun', '1995-05-18', 'F', 'AB+', 'Pierre Nkomo', '+237111222333', 'Étudiante', 'Célibataire', 'Camerounaise'),
            ('Biya Paul', '+237666777888', 'paul@email.com', 'Kribi, Cameroun', '1982-09-25', 'M', 'O-', 'Chantal Biya', '+237999888777', 'Fonctionnaire', 'Marié', 'Camerounaise'),
        ]
        
        # Vider et restaurer les patients
        cursor.execute("DELETE FROM patients")
        cursor.execute("ALTER TABLE patients AUTO_INCREMENT = 1")

        for patient in patients_data:
            cursor.execute("""
                INSERT INTO patients
                (name, phone, email, address, date_of_birth, gender, blood_type,
                 emergency_contact, emergency_phone, profession, marital_status, nationality)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            """, patient)
        
        print(f"   ✅ {len(patients_data)} patients restaurés")
        
        # 2. MÉDECINS DE TEST
        print("\n👨‍⚕️ Restauration des médecins de test...")
        doctors_data = [
            ('Dr. Nono', 'Médecine Générale', '+237111222333', 'bcnono@udm.cm'),
            ('Dr. Sarah Martin', 'Cardiologie', '+237444555666', 'sarah.martin@hopital.com'),
            ('Dr. Jean Kouam', 'Pédiatrie', '+237777888999', 'jean.kouam@hopital.com'),
            ('Dr. Marie Dubois', 'Gynécologie', '+237333444555', 'marie.dubois@hopital.com'),
            ('Dr. Paul Mballa', 'Chirurgie', '+237666777888', 'paul.mballa@hopital.com'),
        ]
        
        cursor.execute("DELETE FROM doctors")
        cursor.execute("ALTER TABLE doctors AUTO_INCREMENT = 1")

        for doctor in doctors_data:
            cursor.execute("""
                INSERT INTO doctors (name, specialization, phone, email)
                VALUES (%s, %s, %s, %s)
            """, doctor)
        
        print(f"   ✅ {len(doctors_data)} médecins restaurés")
        
        # 3. RENDEZ-VOUS DE TEST
        print("\n📅 Restauration des rendez-vous de test...")
        today = date.today()
        appointments_data = []
        
        # Rendez-vous passés, présents et futurs
        for i in range(15):
            appointment_date = today + timedelta(days=random.randint(-30, 30))
            appointment_time = f"{random.randint(8, 17):02d}:{random.choice(['00', '15', '30', '45'])}"
            patient_id = random.randint(1, 5)
            doctor_id = random.randint(1, 5)
            status = random.choice(['scheduled', 'confirmed', 'completed', 'cancelled'])
            reason = random.choice([
                'Consultation de routine', 'Contrôle médical', 'Suivi traitement',
                'Douleurs abdominales', 'Fièvre persistante', 'Contrôle tension',
                'Vaccination', 'Bilan de santé', 'Consultation spécialisée'
            ])
            
            appointments_data.append((patient_id, doctor_id, appointment_date, appointment_time, status, reason))
        
        cursor.execute("DELETE FROM medical_appointments")
        
        for appointment in appointments_data:
            cursor.execute("""
                INSERT INTO medical_appointments 
                (patient_id, doctor_id, appointment_date, appointment_time, status, reason)
                VALUES (%s, %s, %s, %s, %s, %s)
            """, appointment)
        
        print(f"   ✅ {len(appointments_data)} rendez-vous restaurés")
        
        # 4. ANTÉCÉDENTS MÉDICAUX
        print("\n📚 Restauration des antécédents médicaux...")
        antecedents_data = [
            (1, 'allergies', 'Allergie aux arachides', 'Réaction cutanée sévère', 'élevé'),
            (1, 'personal', 'Hypertension', 'Diagnostiquée en 2018', 'modéré'),
            (2, 'family', 'Diabète familial', 'Père diabétique type 2', 'modéré'),
            (2, 'surgical', 'Appendicectomie', 'Opération en 2015', 'faible'),
            (3, 'allergies', 'Allergie pénicilline', 'Réaction médicamenteuse', 'élevé'),
            (3, 'personal', 'Asthme léger', 'Depuis l\'enfance', 'modéré'),
        ]

        cursor.execute("DELETE FROM patient_antecedents")

        for antecedent in antecedents_data:
            cursor.execute("""
                INSERT INTO patient_antecedents
                (patient_id, category, type, description, severity)
                VALUES (%s, %s, %s, %s, %s)
            """, antecedent)
        
        print(f"   ✅ {len(antecedents_data)} antécédents restaurés")
        
        # 5. TRAITEMENTS ACTUELS
        print("\n💊 Restauration des traitements...")
        treatments_data = [
            (1, 'Lisinopril 10mg', '1 comprimé matin', '2023-01-01', '2024-01-01', 'Hypertension', 'Dr. Nono', 'actif'),
            (1, 'Aspirine 100mg', '1 comprimé soir', '2023-06-01', '2024-06-01', 'Prévention cardiovasculaire', 'Dr. Nono', 'actif'),
            (2, 'Ventoline', '2 bouffées si besoin', '2023-03-15', '2024-03-15', 'Asthme', 'Dr. Sarah Martin', 'actif'),
            (3, 'Paracétamol 500mg', '1 comprimé x3/jour', '2023-11-01', '2023-11-10', 'Douleurs', 'Dr. Jean Kouam', 'terminé'),
            (4, 'Amoxicilline 500mg', '1 gélule x3/jour', '2023-10-20', '2023-10-27', 'Infection', 'Dr. Marie Dubois', 'terminé'),
        ]
        
        cursor.execute("DELETE FROM patient_treatments")
        
        for treatment in treatments_data:
            cursor.execute("""
                INSERT INTO patient_treatments 
                (patient_id, medication, dosage, start_date, end_date, indication, prescribed_by, status)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
            """, treatment)
        
        print(f"   ✅ {len(treatments_data)} traitements restaurés")
        
        # 6. VACCINATIONS
        print("\n💉 Restauration des vaccinations...")
        vaccinations_data = [
            (1, 'COVID-19 (Pfizer)', '2023-01-15', 'LOT123456', 'Pfizer', 'Bras gauche', 'Dr. Nono', '2024-01-15'),
            (1, 'Grippe saisonnière', '2023-10-01', 'LOT789012', 'Sanofi', 'Bras droit', 'Infirmière', '2024-10-01'),
            (2, 'Hépatite B', '2023-05-20', 'LOT345678', 'GSK', 'Bras gauche', 'Dr. Sarah Martin', '2028-05-20'),
            (3, 'Tétanos', '2022-08-10', 'LOT901234', 'Sanofi', 'Bras droit', 'Dr. Jean Kouam', '2032-08-10'),
            (4, 'COVID-19 (Moderna)', '2023-02-28', 'LOT567890', 'Moderna', 'Bras gauche', 'Dr. Marie Dubois', '2024-02-28'),
        ]
        
        cursor.execute("DELETE FROM patient_vaccinations")
        
        for vaccination in vaccinations_data:
            cursor.execute("""
                INSERT INTO patient_vaccinations 
                (patient_id, vaccine_name, date_administered, lot_number, manufacturer, 
                 injection_site, administered_by, next_dose_date)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
            """, vaccination)
        
        print(f"   ✅ {len(vaccinations_data)} vaccinations restaurées")
        
        # 7. HOSPITALISATIONS
        print("\n🏥 Restauration des hospitalisations...")
        hospitalizations_data = [
            (1, 1, 'Cardiologie', '2023-08-15', '2023-08-20', 'Contrôle hypertension', 'Hypertension sévère', 'C101', 'terminée'),
            (2, 2, 'Pneumologie', '2023-09-10', '2023-09-12', 'Crise d\'asthme', 'Asthme aigu', 'P205', 'terminée'),
            (3, 3, 'Pédiatrie', '2023-10-05', None, 'Surveillance', 'Fièvre persistante', 'P301', 'active'),
            (4, 4, 'Gynécologie', '2023-07-20', '2023-07-25', 'Intervention chirurgicale', 'Kyste ovarien', 'G102', 'terminée'),
        ]
        
        cursor.execute("DELETE FROM hospitalizations")
        
        for hospitalization in hospitalizations_data:
            cursor.execute("""
                INSERT INTO hospitalizations 
                (patient_id, doctor_id, service, admission_date, discharge_date, 
                 admission_reason, diagnosis, room, status)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
            """, hospitalization)
        
        print(f"   ✅ {len(hospitalizations_data)} hospitalisations restaurées")
        
        conn.commit()
        
        # Vérification finale
        print(f"\n📊 VÉRIFICATION DES DONNÉES RESTAURÉES:")
        tables_to_check = [
            'patients', 'doctors', 'medical_appointments', 'patient_antecedents',
            'patient_treatments', 'patient_vaccinations', 'hospitalizations'
        ]
        
        for table in tables_to_check:
            cursor.execute(f"SELECT COUNT(*) FROM {table}")
            count = cursor.fetchone()[0]
            print(f"   📋 {table}: {count} enregistrements")
        
        return True
        
    except Error as e:
        print(f"❌ Erreur: {e}")
        return False
    finally:
        if 'cursor' in locals():
            cursor.close()
        if 'conn' in locals():
            conn.close()

if __name__ == "__main__":
    print("🏥 RESTAURATION COMPLÈTE DES DONNÉES DE TEST")
    print("=" * 70)
    
    if restore_all_test_data():
        print(f"\n🎉 TOUTES LES DONNÉES DE TEST RESTAURÉES!")
        print(f"=" * 50)
        print(f"✅ Données restaurées dans tous les espaces:")
        print(f"")
        print(f"👥 Patients: 5 patients avec profils complets")
        print(f"👨‍⚕️ Médecins: 5 médecins spécialisés")
        print(f"📅 Rendez-vous: 15 rendez-vous (passés/futurs)")
        print(f"📚 Antécédents: Allergies, maladies, chirurgies")
        print(f"💊 Traitements: Médicaments actifs et terminés")
        print(f"💉 Vaccinations: Carnet vaccinal complet")
        print(f"🏥 Hospitalisations: Séjours actifs et terminés")
        print(f"")
        print(f"🌐 Connectez-vous avec vos identifiants pour voir les données:")
        print(f"   👨‍⚕️ Dr. Nono: bcnono@udm.cm / admin123")
        print(f"   👩‍💼 Laura: laura@gmail.com / admin123")
        print(f"   👩‍⚕️ Cela: cela@gmail.com / admin123")
        print(f"   💰 Ange: ange@gmail.com / admin123")
        
    else:
        print(f"\n❌ Échec de la restauration des données")
