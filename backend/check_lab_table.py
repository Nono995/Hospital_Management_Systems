#!/usr/bin/env python3
"""
Script pour vérifier la structure de la table lab_tests
"""

import mysql.connector

def check_lab_table():
    try:
        config = {
            'host': 'localhost',
            'user': 'root',
            'password': '',
            'database': 'hospital_db'
        }
        
        conn = mysql.connector.connect(**config)
        cursor = conn.cursor(dictionary=True)
        
        print("🔍 VÉRIFICATION DE LA STRUCTURE DE LA TABLE LAB_TESTS")
        print("=" * 60)
        
        # Vérifier si la table existe
        cursor.execute("SHOW TABLES LIKE 'lab_tests'")
        table_exists = cursor.fetchone()
        
        if table_exists:
            print("✅ Table lab_tests trouvée")
            
            # Décrire la structure
            cursor.execute("DESCRIBE lab_tests")
            columns = cursor.fetchall()
            
            print("\n📋 Structure de la table lab_tests:")
            for col in columns:
                print(f"   - {col['Field']}: {col['Type']} ({col['Null']}, {col['Key']})")
            
            # Vérifier le contenu
            cursor.execute("SELECT COUNT(*) as count FROM lab_tests")
            count = cursor.fetchone()['count']
            print(f"\n📊 Nombre d'enregistrements: {count}")
            
            if count > 0:
                cursor.execute("SELECT * FROM lab_tests LIMIT 3")
                samples = cursor.fetchall()
                print("\n📝 Exemples d'enregistrements:")
                for i, sample in enumerate(samples, 1):
                    print(f"   Enregistrement {i}:")
                    for key, value in sample.items():
                        print(f"     {key}: {value}")
                    print()
        else:
            print("❌ Table lab_tests non trouvée")
            
            # Vérifier les autres tables liées
            cursor.execute("SHOW TABLES")
            tables = cursor.fetchall()
            print("\n📋 Tables disponibles:")
            for table in tables:
                table_name = list(table.values())[0]
                if 'lab' in table_name.lower() or 'test' in table_name.lower():
                    print(f"   - {table_name}")
        
        cursor.close()
        conn.close()
        
    except mysql.connector.Error as e:
        print(f"❌ Erreur MySQL: {e}")
    except Exception as e:
        print(f"❌ Erreur inattendue: {e}")

if __name__ == "__main__":
    check_lab_table()
