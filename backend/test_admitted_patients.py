#!/usr/bin/env python3
"""
Test pour vérifier le problème des patients admis
"""

import mysql.connector
from datetime import datetime

def test_admitted_patients():
    try:
        # Connexion à la base de données
        conn = mysql.connector.connect(
            host='localhost',
            user='root',
            password='',
            database='hospital_db',
            auth_plugin='mysql_native_password'
        )
        cursor = conn.cursor(dictionary=True)
        
        print("✅ Connexion réussie à la base de données")
        
        # Test de la requête des patients admis
        query = """
            SELECT p.id, p.patient_number, p.name, p.date_of_birth, p.gender,
                   p.blood_group, p.phone, p.email, p.address,
                   p.emergency_contact_name, p.emergency_contact_phone,
                   p.created_at,
                   v.id as visit_id, v.status as visit_status, v.created_at as visit_date,
                   s.name as service_name, s.price as service_price,
                   pay.status as payment_status, pay.amount as payment_amount,
                   pay.payer_name, pay.created_at as payment_date,
                   TIMESTAMPDIFF(YEAR, p.date_of_birth, CURDATE()) as age
            FROM patients p
            INNER JOIN visits v ON p.id = v.patient_id
            INNER JOIN services s ON v.service_id = s.id
            LEFT JOIN payments pay ON v.id = pay.visit_id
            WHERE v.status IN ('paid', 'vitals_recorded', 'with_doctor', 'consulted', 'lab_test', 'pharmacy')
            ORDER BY v.created_at DESC
        """
        
        cursor.execute(query)
        patients = cursor.fetchall()
        
        print(f"📊 Nombre de patients admis trouvés: {len(patients)}")
        
        if patients:
            print("\n🔍 Premiers patients admis:")
            for i, patient in enumerate(patients[:3]):
                print(f"  {i+1}. {patient['name']} - {patient['service_name']} - Statut: {patient['visit_status']}")
        else:
            print("\n⚠️  Aucun patient admis trouvé")
            
            # Vérifier s'il y a des patients avec d'autres statuts
            cursor.execute("SELECT DISTINCT status FROM visits")
            statuses = cursor.fetchall()
            print("\n📋 Statuts de visites disponibles:")
            for status in statuses:
                cursor.execute("SELECT COUNT(*) as count FROM visits WHERE status = %s", (status['status'],))
                count = cursor.fetchone()['count']
                print(f"  - {status['status']}: {count} patients")
                
            # Vérifier s'il y a des patients et des visites
            cursor.execute("SELECT COUNT(*) as count FROM patients")
            patient_count = cursor.fetchone()['count']
            print(f"\n👥 Total patients dans la base: {patient_count}")
            
            cursor.execute("SELECT COUNT(*) as count FROM visits")
            visit_count = cursor.fetchone()['count']
            print(f"🏥 Total visites dans la base: {visit_count}")
            
            # Vérifier s'il y a des paiements
            cursor.execute("SELECT COUNT(*) as count FROM payments")
            payment_count = cursor.fetchone()['count']
            print(f"💰 Total paiements dans la base: {payment_count}")
            
            # Créer des données de test si nécessaire
            if patient_count == 0:
                print("\n🔧 Création de données de test...")
                create_test_data(cursor, conn)
        
        cursor.close()
        conn.close()
        
    except Exception as e:
        print(f"❌ Erreur: {str(e)}")

def create_test_data(cursor, conn):
    """Créer des données de test pour les patients admis"""
    try:
        # Créer un patient de test
        cursor.execute("""
            INSERT INTO patients (patient_number, name, date_of_birth, gender, phone, created_at)
            VALUES ('P-2024-TEST001', 'Patient Test Admis', '1990-01-01', 'male', '0123456789', NOW())
        """)
        patient_id = cursor.lastrowid
        
        # Créer une visite avec statut 'paid'
        cursor.execute("""
            INSERT INTO visits (patient_id, service_id, status, created_at)
            VALUES (%s, 1, 'paid', NOW())
        """, (patient_id,))
        visit_id = cursor.lastrowid
        
        # Créer un paiement
        cursor.execute("""
            INSERT INTO payments (visit_id, amount, status, payer_name, created_at)
            VALUES (%s, 5000, 'completed', 'Patient Test', NOW())
        """, (visit_id,))
        
        conn.commit()
        print("✅ Données de test créées avec succès")
        
    except Exception as e:
        print(f"❌ Erreur lors de la création des données de test: {str(e)}")
        conn.rollback()

if __name__ == "__main__":
    test_admitted_patients()
