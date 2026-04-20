#!/usr/bin/env python3
"""
Vérifier la structure de la table hospitalisation_bill_items
"""

import mysql.connector
from config import DB_CONFIG

def check_bill_items_structure():
    """Vérifier la structure de hospitalisation_bill_items"""
    
    print("🔍 STRUCTURE TABLE HOSPITALISATION_BILL_ITEMS")
    print("=" * 50)
    
    try:
        conn = mysql.connector.connect(**DB_CONFIG)
        cursor = conn.cursor(dictionary=True)
        
        # Structure de la table
        cursor.execute("DESCRIBE hospitalisation_bill_items")
        columns = cursor.fetchall()
        
        print(f"\n📋 Colonnes de la table:")
        print("-" * 60)
        for column in columns:
            print(f"   {column['Field']:<20} {column['Type']:<25} {column['Null']:<5} {column['Key']:<5}")
        
        # Vérifier les valeurs ENUM pour service_type
        cursor.execute('''
            SELECT COLUMN_TYPE 
            FROM information_schema.COLUMNS 
            WHERE TABLE_NAME = 'hospitalisation_bill_items' 
            AND COLUMN_NAME = 'service_type'
            AND TABLE_SCHEMA = DATABASE()
        ''')
        
        service_type_info = cursor.fetchone()
        if service_type_info:
            print(f"\n🏷️  Type de service_type: {service_type_info['COLUMN_TYPE']}")
        
        # Exemples de données existantes
        cursor.execute("SELECT * FROM hospitalisation_bill_items LIMIT 3")
        examples = cursor.fetchall()
        
        if examples:
            print(f"\n📄 Exemples de données existantes:")
            print("-" * 80)
            for example in examples:
                print(f"   ID: {example['id']}, Type: {example.get('service_type', 'N/A')}, "
                      f"Description: {example.get('description', 'N/A')[:30]}...")
        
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
    check_bill_items_structure()
