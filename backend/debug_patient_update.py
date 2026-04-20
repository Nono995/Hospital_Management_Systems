#!/usr/bin/env python3
"""
Script pour déboguer et corriger la mise à jour des patients
"""

import mysql.connector
from mysql.connector import Error

def get_connection():
    """Connexion à la base de données"""
    try:
        return mysql.connector.connect(
            host='localhost',
            database='hospital_management',
            user='root',
            password=''
        )
    except Error as e:
        print(f"❌ Erreur de connexion: {e}")
        return None

def check_patient_table():
    """Vérifier la structure de la table patients"""
    
    print("🔍 VÉRIFICATION DE LA TABLE PATIENTS")
    print("=" * 40)
    
    conn = get_connection()
    if not conn:
        return False
    
    cursor = conn.cursor()
    
    try:
        # Vérifier la structure
        print("\n📋 Structure actuelle de la table patients:")
        cursor.execute("DESCRIBE patients")
        columns = cursor.fetchall()
        
        existing_columns = []
        for col in columns:
            print(f"   - {col[0]} ({col[1]})")
            existing_columns.append(col[0])
        
        # Colonnes requises
        required_columns = [
            ('date_of_birth', 'DATE'),
            ('gender', "ENUM('M', 'F', 'Autre')"),
            ('blood_type', 'VARCHAR(10)'),
            ('emergency_contact', 'VARCHAR(255)'),
            ('emergency_phone', 'VARCHAR(20)'),
            ('insurance_number', 'VARCHAR(100)'),
            ('insurance_provider', 'VARCHAR(255)'),
            ('profession', 'VARCHAR(255)'),
            ('marital_status', 'VARCHAR(50)'),
            ('nationality', 'VARCHAR(100)')
        ]
        
        # Ajouter les colonnes manquantes
        print(f"\n🔧 Ajout des colonnes manquantes:")
        for col_name, col_type in required_columns:
            if col_name not in existing_columns:
                try:
                    cursor.execute(f"ALTER TABLE patients ADD COLUMN {col_name} {col_type}")
                    print(f"   ✅ Ajouté: {col_name}")
                except Error as e:
                    print(f"   ❌ Erreur {col_name}: {e}")
            else:
                print(f"   ✓ Existe: {col_name}")
        
        conn.commit()
        
        # Vérifier les données
        print(f"\n📊 Données des patients:")
        cursor.execute("SELECT id, name, phone, email FROM patients")
        patients = cursor.fetchall()
        
        for patient in patients:
            print(f"   - ID {patient[0]}: {patient[1]} ({patient[2]})")
        
        return True
        
    except Error as e:
        print(f"❌ Erreur: {e}")
        return False
    finally:
        cursor.close()
        conn.close()

def test_patient_update():
    """Tester la mise à jour d'un patient"""
    
    print("\n🧪 TEST DE MISE À JOUR PATIENT")
    print("=" * 40)
    
    conn = get_connection()
    if not conn:
        return False
    
    cursor = conn.cursor()
    
    try:
        patient_id = 1
        
        # Test de mise à jour simple
        print(f"\n📝 Test mise à jour patient {patient_id}...")
        
        update_data = {
            'name': 'Kenne Cedric (Test)',
            'profession': 'Enseignant Senior',
            'blood_type': 'A+',
            'nationality': 'Camerounaise'
        }
        
        # Construire la requête
        update_fields = []
        params = []
        
        for field, value in update_data.items():
            if field == 'name':
                update_fields.append('name = %s')
            elif field == 'profession':
                update_fields.append('profession = %s')
            elif field == 'blood_type':
                update_fields.append('blood_type = %s')
            elif field == 'nationality':
                update_fields.append('nationality = %s')
            params.append(value)
        
        params.append(patient_id)
        
        update_query = f'''
            UPDATE patients 
            SET {', '.join(update_fields)}
            WHERE id = %s
        '''
        
        print(f"📡 Requête: {update_query}")
        print(f"📡 Paramètres: {params}")
        
        cursor.execute(update_query, params)
        
        if cursor.rowcount > 0:
            print(f"✅ Mise à jour réussie ({cursor.rowcount} ligne(s) affectée(s))")
            conn.commit()
            
            # Vérifier le résultat
            cursor.execute("SELECT * FROM patients WHERE id = %s", (patient_id,))
            updated_patient = cursor.fetchone()
            print(f"📋 Patient mis à jour: {updated_patient}")
            
        else:
            print(f"❌ Aucune ligne affectée")
        
        return True
        
    except Error as e:
        print(f"❌ Erreur mise à jour: {e}")
        conn.rollback()
        return False
    finally:
        cursor.close()
        conn.close()

if __name__ == "__main__":
    print("🏥 DÉBOGAGE MISE À JOUR PATIENTS")
    print("=" * 50)
    
    if check_patient_table():
        test_patient_update()
        print(f"\n🎉 Débogage terminé!")
        print(f"📋 La table patients devrait maintenant fonctionner.")
    else:
        print(f"\n❌ Échec du débogage")
