#!/usr/bin/env python3
"""
Script pour vérifier la structure des tables
"""

import mysql.connector

def check_table_structure():
    """Vérifie la structure des tables"""
    
    print("🔍 VÉRIFICATION STRUCTURE DES TABLES")
    print("=" * 50)
    
    try:
        # Configuration
        config = {
            'host': 'localhost',
            'user': 'root',
            'password': '',
            'database': 'hospital_db'
        }
        
        # Se connecter à la base de données
        conn = mysql.connector.connect(**config)
        cursor = conn.cursor(dictionary=True)
        
        print("✅ Connexion à la base de données réussie")
        
        # Tables à vérifier
        tables_to_check = [
            'hospitalisations',
            'hospitalisation_bills',
            'hospitalisation_payments',
            'services',
            'payments',
            'lab_tests'
        ]
        
        for table in tables_to_check:
            print(f"\n📋 Table: {table}")
            print("-" * 30)
            
            # Vérifier si la table existe
            cursor.execute(f"SHOW TABLES LIKE '{table}'")
            if not cursor.fetchone():
                print(f"❌ Table {table} n'existe pas")
                continue
            
            # Décrire la structure
            cursor.execute(f"DESCRIBE {table}")
            columns = cursor.fetchall()
            
            print(f"Colonnes ({len(columns)}):")
            for col in columns:
                null_info = "NULL" if col['Null'] == 'YES' else "NOT NULL"
                key_info = f" ({col['Key']})" if col['Key'] else ""
                default_info = f" DEFAULT {col['Default']}" if col['Default'] else ""
                print(f"  - {col['Field']}: {col['Type']} {null_info}{key_info}{default_info}")
            
            # Compter les entrées
            cursor.execute(f"SELECT COUNT(*) as count FROM {table}")
            count = cursor.fetchone()['count']
            print(f"Entrées: {count}")
        
        cursor.close()
        conn.close()
        
        print("\n" + "=" * 50)
        print("✅ VÉRIFICATION TERMINÉE")
        
    except mysql.connector.Error as e:
        print(f"❌ Erreur MySQL: {e}")
    except Exception as e:
        print(f"❌ Erreur inattendue: {e}")

if __name__ == "__main__":
    check_table_structure()
