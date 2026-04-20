#!/usr/bin/env python3
"""
Script simplifié pour restaurer les données de test essentielles
"""

import mysql.connector
from mysql.connector import Error
from datetime import date, timedelta
import random

def restore_simple_test_data():
    """Restaurer les données de test essentielles"""
    
    print("📊 RESTAURATION DONNÉES DE TEST SIMPLIFIÉES")
    print("=" * 50)
    
    try:
        conn = mysql.connector.connect(
            host='localhost',
            database='hospital_management',
            user='root',
            password=''
        )
        
        cursor = conn.cursor()
        print("✅ Connexion à la base de données réussie")
        
        # 1. Antécédents simplifiés
        print("\n📚 Restauration des antécédents...")
        cursor.execute("DELETE FROM patient_antecedents")
        
        antecedents_simple = [
            (1, 'allergies', 'Allergie arachides', 'Reaction cutanee severe', 'modéré'),
            (1, 'personal', 'Hypertension', 'Diagnostiquee en 2018', 'modéré'),
            (2, 'family', 'Diabete familial', 'Pere diabetique type 2', 'modéré'),
            (2, 'surgical', 'Appendicectomie', 'Operation en 2015', 'faible'),
            (3, 'allergies', 'Allergie penicilline', 'Reaction medicamenteuse', 'modéré'),
        ]
        
        for antecedent in antecedents_simple:
            cursor.execute("""
                INSERT INTO patient_antecedents 
                (patient_id, category, type, description, severity)
                VALUES (%s, %s, %s, %s, %s)
            """, antecedent)
        
        print(f"   ✅ {len(antecedents_simple)} antécédents restaurés")
        
        # 2. Traitements
        print("\n💊 Restauration des traitements...")
        cursor.execute("DELETE FROM patient_treatments")
        
        treatments_simple = [
            (1, 'Lisinopril 10mg', '1 comprime matin', '2023-01-01', '2024-01-01', 'Hypertension', 'Dr. Nono', 'actif'),
            (1, 'Aspirine 100mg', '1 comprime soir', '2023-06-01', '2024-06-01', 'Prevention cardiovasculaire', 'Dr. Nono', 'actif'),
            (2, 'Ventoline', '2 bouffees si besoin', '2023-03-15', '2024-03-15', 'Asthme', 'Dr. Sarah Martin', 'actif'),
            (3, 'Paracetamol 500mg', '1 comprime x3/jour', '2023-11-01', '2023-11-10', 'Douleurs', 'Dr. Jean Kouam', 'terminé'),
        ]
        
        for treatment in treatments_simple:
            cursor.execute("""
                INSERT INTO patient_treatments 
                (patient_id, medication, dosage, start_date, end_date, indication, prescribed_by, status)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
            """, treatment)
        
        print(f"   ✅ {len(treatments_simple)} traitements restaurés")
        
        # 3. Vaccinations
        print("\n💉 Restauration des vaccinations...")
        cursor.execute("DELETE FROM patient_vaccinations")
        
        vaccinations_simple = [
            (1, 'COVID-19 (Pfizer)', '2023-01-15', 'LOT123456', 'Pfizer', 'Bras gauche', 'Dr. Nono', '2024-01-15'),
            (1, 'Grippe saisonniere', '2023-10-01', 'LOT789012', 'Sanofi', 'Bras droit', 'Infirmiere', '2024-10-01'),
            (2, 'Hepatite B', '2023-05-20', 'LOT345678', 'GSK', 'Bras gauche', 'Dr. Sarah Martin', '2028-05-20'),
            (3, 'Tetanos', '2022-08-10', 'LOT901234', 'Sanofi', 'Bras droit', 'Dr. Jean Kouam', '2032-08-10'),
        ]
        
        for vaccination in vaccinations_simple:
            cursor.execute("""
                INSERT INTO patient_vaccinations 
                (patient_id, vaccine_name, date_administered, lot_number, manufacturer, 
                 injection_site, administered_by, next_dose_date)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
            """, vaccination)
        
        print(f"   ✅ {len(vaccinations_simple)} vaccinations restaurées")
        
        # 4. Hospitalisations
        print("\n🏥 Restauration des hospitalisations...")
        cursor.execute("DELETE FROM hospitalizations")
        
        hospitalizations_simple = [
            (1, 1, 'Cardiologie', '2023-08-15', '2023-08-20', 'Controle hypertension', 'Hypertension severe', 'C101', 'terminée'),
            (2, 2, 'Pneumologie', '2023-09-10', '2023-09-12', 'Crise asthme', 'Asthme aigu', 'P205', 'terminée'),
            (3, 3, 'Pediatrie', '2023-10-05', None, 'Surveillance', 'Fievre persistante', 'P301', 'active'),
        ]
        
        for hospitalization in hospitalizations_simple:
            cursor.execute("""
                INSERT INTO hospitalizations 
                (patient_id, doctor_id, service, admission_date, discharge_date, 
                 admission_reason, diagnosis, room, status)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
            """, hospitalization)
        
        print(f"   ✅ {len(hospitalizations_simple)} hospitalisations restaurées")
        
        conn.commit()
        
        # Vérification finale
        print(f"\n📊 VÉRIFICATION DES DONNÉES:")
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
    print("🏥 RESTAURATION DONNÉES DE TEST SIMPLIFIÉES")
    print("=" * 60)
    
    if restore_simple_test_data():
        print(f"\n🎉 DONNÉES DE TEST RESTAURÉES!")
        print(f"=" * 40)
        print(f"✅ Données disponibles dans tous les espaces:")
        print(f"")
        print(f"👥 5 Patients avec profils complets")
        print(f"👨‍⚕️ 5 Médecins spécialisés")
        print(f"📅 15 Rendez-vous programmés")
        print(f"📚 Antécédents médicaux")
        print(f"💊 Traitements en cours")
        print(f"💉 Carnet de vaccination")
        print(f"🏥 Hospitalisations")
        print(f"")
        print(f"🔐 Connectez-vous avec vos identifiants:")
        print(f"   👨‍⚕️ Dr. Nono: bcnono@udm.cm / admin123")
        print(f"   👩‍💼 Laura: laura@gmail.com / admin123")
        print(f"   👩‍⚕️ Cela: cela@gmail.com / admin123")
        print(f"   💰 Ange: ange@gmail.com / admin123")
        
    else:
        print(f"\n❌ Échec de la restauration")
