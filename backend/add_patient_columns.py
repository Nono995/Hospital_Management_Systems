#!/usr/bin/env python3
"""
Script pour ajouter les colonnes manquantes à la table patients
"""

import mysql.connector
from mysql.connector import Error

def add_patient_columns():
    """Ajouter les colonnes manquantes à la table patients"""
    
    print("🔧 AJOUT DES COLONNES PATIENTS")
    print("=" * 40)
    
    try:
        # Connexion à hospital_management
        conn = mysql.connector.connect(
            host='localhost',
            database='hospital_management',
            user='root',
            password=''
        )
        
        cursor = conn.cursor()
        
        print("✅ Connexion à hospital_management réussie")
        
        # Vérifier la structure actuelle
        print("\n📋 Structure actuelle:")
        cursor.execute("DESCRIBE patients")
        columns = cursor.fetchall()
        existing_columns = [col[0] for col in columns]
        
        for col in columns:
            print(f"   - {col[0]} ({col[1]})")
        
        # Colonnes à ajouter
        columns_to_add = [
            "ADD COLUMN IF NOT EXISTS date_of_birth DATE",
            "ADD COLUMN IF NOT EXISTS gender ENUM('M', 'F', 'Autre')",
            "ADD COLUMN IF NOT EXISTS blood_type VARCHAR(10)",
            "ADD COLUMN IF NOT EXISTS emergency_contact VARCHAR(255)",
            "ADD COLUMN IF NOT EXISTS emergency_phone VARCHAR(20)",
            "ADD COLUMN IF NOT EXISTS insurance_number VARCHAR(100)",
            "ADD COLUMN IF NOT EXISTS insurance_provider VARCHAR(255)",
            "ADD COLUMN IF NOT EXISTS profession VARCHAR(255)",
            "ADD COLUMN IF NOT EXISTS marital_status VARCHAR(50)",
            "ADD COLUMN IF NOT EXISTS nationality VARCHAR(100)"
        ]
        
        print(f"\n🔧 Ajout des colonnes:")
        for column_sql in columns_to_add:
            try:
                cursor.execute(f"ALTER TABLE patients {column_sql}")
                column_name = column_sql.split()[4]  # Extraire le nom de la colonne
                print(f"   ✅ {column_name}")
            except Error as e:
                if "Duplicate column name" in str(e):
                    column_name = column_sql.split()[4]
                    print(f"   ✓ {column_name} (existe déjà)")
                else:
                    print(f"   ❌ Erreur: {e}")
        
        conn.commit()
        
        # Vérifier la nouvelle structure
        print(f"\n📋 Nouvelle structure:")
        cursor.execute("DESCRIBE patients")
        columns = cursor.fetchall()
        
        for col in columns:
            print(f"   - {col[0]} ({col[1]})")
        
        # Mettre à jour les données existantes
        print(f"\n📝 Mise à jour des données existantes:")
        cursor.execute("""
            UPDATE patients SET 
                date_of_birth = '1985-03-15',
                gender = 'M',
                blood_type = 'A+',
                emergency_contact = 'Marie Kenne',
                emergency_phone = '+237654321098',
                profession = 'Enseignant',
                marital_status = 'Marié',
                nationality = 'Camerounaise'
            WHERE id = 1
        """)
        
        cursor.execute("""
            UPDATE patients SET 
                date_of_birth = '1990-07-22',
                gender = 'F',
                blood_type = 'O+',
                emergency_contact = 'Paul Mballa',
                emergency_phone = '+237698765432',
                profession = 'Infirmière',
                marital_status = 'Célibataire',
                nationality = 'Camerounaise'
            WHERE id = 2
        """)
        
        conn.commit()
        print("   ✅ Données mises à jour")
        
        # Vérifier les données
        print(f"\n📊 Vérification des données:")
        cursor.execute("SELECT id, name, blood_type, profession, nationality FROM patients")
        patients = cursor.fetchall()
        
        for patient in patients:
            print(f"   - ID {patient[0]}: {patient[1]} ({patient[2]}, {patient[3]}, {patient[4]})")
        
        print(f"\n✅ Colonnes ajoutées avec succès!")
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
    print("🏥 AJOUT COLONNES TABLE PATIENTS")
    print("=" * 50)
    
    if add_patient_columns():
        print(f"\n🎉 Colonnes ajoutées!")
        print(f"📋 La table patients est maintenant complète.")
        print(f"🚀 Testez maintenant la sauvegarde dans l'application!")
    else:
        print(f"\n❌ Échec de l'ajout des colonnes")
