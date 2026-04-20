#!/usr/bin/env python3
"""
Correction des colonnes manquantes pour l'hospitalisation
Exécuter avec: python fix_missing_columns.py
"""

import mysql.connector
import os
from dotenv import load_dotenv

# Charger les variables d'environnement
load_dotenv()

def get_db_connection():
    """Connexion à la base de données"""
    try:
        return mysql.connector.connect(
            host=os.getenv('MYSQL_HOST', 'localhost'),
            user=os.getenv('MYSQL_USER', 'root'),
            password=os.getenv('MYSQL_PASSWORD', ''),
            database=os.getenv('MYSQL_DB', 'hospital_db'),
            auth_plugin='mysql_native_password'
        )
    except mysql.connector.Error as err:
        print(f"❌ Erreur de connexion MySQL: {err}")
        return None

def check_and_fix_hospitalisation_bill_items():
    """Vérifier et corriger la table hospitalisation_bill_items"""
    print("🔧 Vérification de la table hospitalisation_bill_items...")
    
    conn = get_db_connection()
    if not conn:
        return False
    
    cursor = conn.cursor()
    
    try:
        # Vérifier si la table existe
        cursor.execute("SHOW TABLES LIKE 'hospitalisation_bill_items'")
        table_exists = cursor.fetchone() is not None
        
        if not table_exists:
            print("❌ Table hospitalisation_bill_items n'existe pas. Création...")
            cursor.execute("""
                CREATE TABLE hospitalisation_bill_items (
                    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
                    bill_id BIGINT UNSIGNED NOT NULL,
                    service_type ENUM('room_day', 'lab_test', 'medication', 'medical_act', 'consultation', 'nursing_care', 'other') NOT NULL,
                    service_id BIGINT UNSIGNED,
                    description TEXT NOT NULL,
                    quantity INT NOT NULL DEFAULT 1,
                    unit_price DECIMAL(10,2) NOT NULL,
                    total_price DECIMAL(10,2) NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (bill_id) REFERENCES hospitalisation_bills(id)
                )
            """)
            conn.commit()
            print("✅ Table hospitalisation_bill_items créée")
            return True
        
        # Vérifier si la colonne service_type existe
        cursor.execute("DESCRIBE hospitalisation_bill_items")
        columns = [row[0] for row in cursor.fetchall()]
        
        if 'service_type' not in columns:
            print("❌ Colonne service_type manquante. Ajout...")
            cursor.execute("""
                ALTER TABLE hospitalisation_bill_items 
                ADD COLUMN service_type ENUM('room_day', 'lab_test', 'medication', 'medical_act', 'consultation', 'nursing_care', 'other') NOT NULL
                AFTER bill_id
            """)
            conn.commit()
            print("✅ Colonne service_type ajoutée")
        else:
            print("✅ Colonne service_type existe")
        
        return True
        
    except Exception as e:
        print(f"❌ Erreur: {e}")
        conn.rollback()
        return False
    finally:
        cursor.close()
        conn.close()

def check_and_fix_activity_logs():
    """Vérifier et corriger la table activity_logs"""
    print("\n🔧 Vérification de la table activity_logs...")
    
    conn = get_db_connection()
    if not conn:
        return False
    
    cursor = conn.cursor()
    
    try:
        # Vérifier si la table existe
        cursor.execute("SHOW TABLES LIKE 'activity_logs'")
        table_exists = cursor.fetchone() is not None
        
        if not table_exists:
            print("❌ Table activity_logs n'existe pas. Création...")
            cursor.execute("""
                CREATE TABLE activity_logs (
                    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
                    user_id BIGINT UNSIGNED,
                    action VARCHAR(100) NOT NULL,
                    entity_type VARCHAR(50),
                    entity_id BIGINT UNSIGNED,
                    details TEXT,
                    level ENUM('info', 'warning', 'error', 'success') DEFAULT 'info',
                    ip_address VARCHAR(45),
                    user_agent TEXT,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (user_id) REFERENCES users(id)
                )
            """)
            conn.commit()
            print("✅ Table activity_logs créée")
            return True
        
        # Vérifier si la colonne level existe
        cursor.execute("DESCRIBE activity_logs")
        columns = [row[0] for row in cursor.fetchall()]
        
        if 'level' not in columns:
            print("❌ Colonne level manquante. Ajout...")
            cursor.execute("""
                ALTER TABLE activity_logs 
                ADD COLUMN level ENUM('info', 'warning', 'error', 'success') DEFAULT 'info'
                AFTER details
            """)
            conn.commit()
            print("✅ Colonne level ajoutée")
        else:
            print("✅ Colonne level existe")
        
        return True
        
    except Exception as e:
        print(f"❌ Erreur: {e}")
        conn.rollback()
        return False
    finally:
        cursor.close()
        conn.close()

def check_and_fix_hospitalisation_bills():
    """Vérifier et corriger la table hospitalisation_bills"""
    print("\n🔧 Vérification de la table hospitalisation_bills...")
    
    conn = get_db_connection()
    if not conn:
        return False
    
    cursor = conn.cursor()
    
    try:
        # Vérifier si la table existe
        cursor.execute("SHOW TABLES LIKE 'hospitalisation_bills'")
        table_exists = cursor.fetchone() is not None
        
        if not table_exists:
            print("❌ Table hospitalisation_bills n'existe pas. Création...")
            cursor.execute("""
                CREATE TABLE hospitalisation_bills (
                    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
                    hospitalisation_id INT NOT NULL,
                    bill_number VARCHAR(50) UNIQUE,
                    total_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
                    status ENUM('pending', 'partially_paid', 'paid') DEFAULT 'pending',
                    generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                    FOREIGN KEY (hospitalisation_id) REFERENCES hospitalisations(id)
                )
            """)
            conn.commit()
            print("✅ Table hospitalisation_bills créée")
        else:
            print("✅ Table hospitalisation_bills existe")
        
        return True
        
    except Exception as e:
        print(f"❌ Erreur: {e}")
        conn.rollback()
        return False
    finally:
        cursor.close()
        conn.close()

def verify_all_tables():
    """Vérifier que toutes les tables nécessaires existent"""
    print("\n✅ VÉRIFICATION FINALE DES TABLES")
    print("=" * 50)
    
    conn = get_db_connection()
    if not conn:
        return False
    
    cursor = conn.cursor()
    
    try:
        tables_to_check = [
            'hospitalisations',
            'hospitalisation_bills', 
            'hospitalisation_bill_items',
            'hospitalisation_services',
            'activity_logs',
            'rooms',
            'beds'
        ]
        
        all_ok = True
        
        for table in tables_to_check:
            cursor.execute(f"SHOW TABLES LIKE '{table}'")
            exists = cursor.fetchone() is not None
            status = "✅ OK" if exists else "❌ MANQUANTE"
            print(f"{table:<30} {status}")
            
            if not exists:
                all_ok = False
        
        if all_ok:
            print("\n🎉 Toutes les tables nécessaires existent!")
        else:
            print("\n⚠️  Certaines tables manquent encore")
        
        return all_ok
        
    finally:
        cursor.close()
        conn.close()

def main():
    """Fonction principale de correction"""
    print("🔧 CORRECTION DES COLONNES MANQUANTES")
    print("=" * 80)
    
    success = True
    
    # 1. Corriger hospitalisation_bill_items
    if not check_and_fix_hospitalisation_bill_items():
        success = False
    
    # 2. Corriger activity_logs
    if not check_and_fix_activity_logs():
        success = False
    
    # 3. Vérifier hospitalisation_bills
    if not check_and_fix_hospitalisation_bills():
        success = False
    
    # 4. Vérification finale
    verify_all_tables()
    
    if success:
        print("\n🎉 CORRECTIONS TERMINÉES!")
        print("   Redémarrez le serveur Flask et testez l'hospitalisation.")
        print("   Les erreurs de colonnes manquantes devraient être résolues.")
    else:
        print("\n❌ CERTAINES CORRECTIONS ONT ÉCHOUÉ")
        print("   Vérifiez les erreurs ci-dessus.")

if __name__ == "__main__":
    main()