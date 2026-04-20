#!/usr/bin/env python3
"""
Vérifier et créer la table hospitalisation_bills si nécessaire
"""

import mysql.connector
from config import DB_CONFIG

def check_hospitalisation_bills_table():
    """Vérifier la table hospitalisation_bills"""
    
    print("🔍 VÉRIFICATION TABLE HOSPITALISATION_BILLS")
    print("=" * 50)
    
    try:
        # Connexion à la base de données
        conn = mysql.connector.connect(**DB_CONFIG)
        cursor = conn.cursor(dictionary=True)
        
        # 1. Vérifier si la table existe
        cursor.execute("SHOW TABLES LIKE 'hospitalisation_bills'")
        if not cursor.fetchone():
            print("❌ Table 'hospitalisation_bills' n'existe pas")
            
            # Créer la table
            print("🔧 Création de la table...")
            cursor.execute('''
                CREATE TABLE hospitalisation_bills (
                    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
                    hospitalisation_id INT NOT NULL,
                    total_amount DECIMAL(10,2) DEFAULT 0.00,
                    status ENUM('pending', 'paid', 'cancelled') DEFAULT 'pending',
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                    INDEX idx_hospitalisation (hospitalisation_id)
                )
            ''')
            conn.commit()
            print("✅ Table 'hospitalisation_bills' créée avec succès")
        else:
            print("✅ Table 'hospitalisation_bills' existe")
        
        # 2. Vérifier la structure
        cursor.execute("DESCRIBE hospitalisation_bills")
        columns = cursor.fetchall()
        
        print(f"\n📋 Structure de la table:")
        print("-" * 60)
        for column in columns:
            print(f"   {column['Field']:<20} {column['Type']:<25} {column['Null']:<5} {column['Key']:<5}")
        
        # 3. Vérifier les données existantes
        cursor.execute("SELECT COUNT(*) as count FROM hospitalisation_bills")
        count = cursor.fetchone()['count']
        print(f"\n📊 Nombre de factures: {count}")
        
        if count > 0:
            cursor.execute('''
                SELECT hb.*, h.service, h.admission_date
                FROM hospitalisation_bills hb
                LEFT JOIN hospitalisations h ON hb.hospitalisation_id = h.id
                ORDER BY hb.created_at DESC
                LIMIT 5
            ''')
            bills = cursor.fetchall()
            
            print(f"\n📄 Dernières factures:")
            print("-" * 80)
            for bill in bills:
                print(f"   ID: {bill['id']}, Hospitalisation: {bill['hospitalisation_id']}, "
                      f"Service: {bill.get('service', 'N/A')}, "
                      f"Montant: {bill['total_amount']} FCFA, Statut: {bill['status']}")
        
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
    success = check_hospitalisation_bills_table()
    if success:
        print("\n✅ Vérification terminée")
    else:
        print("\n❌ Échec de la vérification")
