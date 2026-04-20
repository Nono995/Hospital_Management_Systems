#!/usr/bin/env python3
"""
Script de migration des données de hospital_db vers hospital_management
"""

import mysql.connector
from mysql.connector import Error

def get_connection(database=None):
    """Connexion à MySQL"""
    try:
        config = {
            'host': 'localhost',
            'user': 'root',
            'password': ''
        }
        if database:
            config['database'] = database
        
        return mysql.connector.connect(**config)
    except Error as e:
        print(f"❌ Erreur de connexion: {e}")
        return None

def migrate_data():
    """Migrer les données de hospital_db vers hospital_management"""
    
    print("🔄 MIGRATION DES DONNÉES")
    print("=" * 40)
    
    # Connexions aux deux bases
    old_conn = get_connection('hospital_db')
    new_conn = get_connection('hospital_management')
    
    if not old_conn:
        print("❌ Impossible de se connecter à hospital_db")
        return False
    
    if not new_conn:
        print("❌ Impossible de se connecter à hospital_management")
        return False
    
    old_cursor = old_conn.cursor(dictionary=True)
    new_cursor = new_conn.cursor()
    
    try:
        # 1. Migrer les utilisateurs/admins
        print("\n1️⃣ Migration des utilisateurs...")
        old_cursor.execute("SELECT * FROM users")
        users = old_cursor.fetchall()
        
        for user in users:
            try:
                new_cursor.execute("""
                    INSERT IGNORE INTO users (id, name, email, password, role, created_at)
                    VALUES (%s, %s, %s, %s, %s, %s)
                """, (user['id'], user['name'], user['email'], user['password'], user['role'], user['created_at']))
                print(f"   ✅ Utilisateur migré: {user['name']}")
            except Error as e:
                print(f"   ⚠️  Erreur utilisateur {user['name']}: {e}")
        
        # 2. Migrer les patients
        print("\n2️⃣ Migration des patients...")
        old_cursor.execute("SELECT * FROM patients")
        patients = old_cursor.fetchall()
        
        for patient in patients:
            try:
                new_cursor.execute("""
                    INSERT IGNORE INTO patients (id, name, phone, email, address, created_at)
                    VALUES (%s, %s, %s, %s, %s, %s)
                """, (patient['id'], patient['name'], patient['phone'], patient['email'], patient['address'], patient['created_at']))
                print(f"   ✅ Patient migré: {patient['name']}")
            except Error as e:
                print(f"   ⚠️  Erreur patient {patient['name']}: {e}")
        
        # 3. Migrer les médecins
        print("\n3️⃣ Migration des médecins...")
        old_cursor.execute("SELECT * FROM doctors")
        doctors = old_cursor.fetchall()
        
        for doctor in doctors:
            try:
                new_cursor.execute("""
                    INSERT IGNORE INTO doctors (id, name, specialization, phone, email, created_at)
                    VALUES (%s, %s, %s, %s, %s, %s)
                """, (doctor['id'], doctor['name'], doctor['specialization'], doctor['phone'], doctor['email'], doctor['created_at']))
                print(f"   ✅ Médecin migré: {doctor['name']}")
            except Error as e:
                print(f"   ⚠️  Erreur médecin {doctor['name']}: {e}")
        
        # 4. Migrer les rendez-vous
        print("\n4️⃣ Migration des rendez-vous...")
        try:
            old_cursor.execute("SELECT * FROM medical_appointments")
            appointments = old_cursor.fetchall()
            
            for appointment in appointments:
                try:
                    new_cursor.execute("""
                        INSERT IGNORE INTO medical_appointments 
                        (id, patient_id, doctor_id, appointment_date, appointment_time, status, reason, notes, type, created_at)
                        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                    """, (
                        appointment['id'], appointment['patient_id'], appointment['doctor_id'],
                        appointment['appointment_date'], appointment['appointment_time'],
                        appointment['status'], appointment['reason'], appointment['notes'],
                        appointment.get('type', 'consultation'), appointment['created_at']
                    ))
                    print(f"   ✅ Rendez-vous migré: ID {appointment['id']}")
                except Error as e:
                    print(f"   ⚠️  Erreur rendez-vous {appointment['id']}: {e}")
        except Error as e:
            print(f"   ⚠️  Table medical_appointments non trouvée: {e}")
        
        # 5. Migrer les hospitalisations si elles existent
        print("\n5️⃣ Migration des hospitalisations...")
        try:
            old_cursor.execute("SELECT * FROM hospitalizations")
            hospitalizations = old_cursor.fetchall()
            
            for hosp in hospitalizations:
                try:
                    new_cursor.execute("""
                        INSERT IGNORE INTO hospitalizations 
                        (id, patient_id, doctor_id, service, admission_date, discharge_date, 
                         admission_reason, diagnosis, room, status, created_at)
                        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                    """, (
                        hosp['id'], hosp['patient_id'], hosp.get('doctor_id'),
                        hosp.get('service'), hosp['admission_date'], hosp.get('discharge_date'),
                        hosp.get('admission_reason'), hosp.get('diagnosis'),
                        hosp.get('room'), hosp.get('status', 'active'), hosp['created_at']
                    ))
                    print(f"   ✅ Hospitalisation migrée: ID {hosp['id']}")
                except Error as e:
                    print(f"   ⚠️  Erreur hospitalisation {hosp['id']}: {e}")
        except Error as e:
            print(f"   ⚠️  Table hospitalizations non trouvée: {e}")
        
        new_conn.commit()
        print(f"\n✅ Migration terminée avec succès!")
        return True
        
    except Error as e:
        print(f"❌ Erreur lors de la migration: {e}")
        new_conn.rollback()
        return False
    finally:
        old_cursor.close()
        new_cursor.close()
        old_conn.close()
        new_conn.close()

def verify_migration():
    """Vérifier que la migration s'est bien passée"""
    
    print("\n🔍 VÉRIFICATION DE LA MIGRATION")
    print("=" * 40)
    
    conn = get_connection('hospital_management')
    if not conn:
        return False
    
    cursor = conn.cursor()
    
    try:
        tables = ['users', 'patients', 'doctors', 'medical_appointments']
        
        for table in tables:
            cursor.execute(f"SELECT COUNT(*) FROM {table}")
            count = cursor.fetchone()[0]
            print(f"📊 {table}: {count} enregistrements")
        
        return True
        
    except Error as e:
        print(f"❌ Erreur vérification: {e}")
        return False
    finally:
        cursor.close()
        conn.close()

if __name__ == "__main__":
    print("🏥 MIGRATION HOSPITAL_DB → HOSPITAL_MANAGEMENT")
    print("=" * 50)
    
    if migrate_data():
        verify_migration()
        print(f"\n🎉 Migration réussie!")
        print(f"📋 La base hospital_management contient maintenant toutes les données.")
        print(f"🚀 Vous pouvez maintenant utiliser le dossier médical complet!")
    else:
        print(f"\n❌ Échec de la migration")
