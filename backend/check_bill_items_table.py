#!/usr/bin/env python3
"""
Vérifier la structure de la table hospitalisation_bill_items
"""

import mysql.connector
from config import DB_CONFIG

def check_bill_items_table():
    """Vérifier la table hospitalisation_bill_items"""
    
    print("🔍 VÉRIFICATION TABLE HOSPITALISATION_BILL_ITEMS")
    print("=" * 55)
    
    try:
        # Connexion à la base de données
        conn = mysql.connector.connect(**DB_CONFIG)
        cursor = conn.cursor(dictionary=True)
        
        # 1. Vérifier si la table existe
        cursor.execute("SHOW TABLES LIKE 'hospitalisation_bill_items'")
        if not cursor.fetchone():
            print("❌ Table 'hospitalisation_bill_items' n'existe pas")
            
            # Créer la table
            print("🔧 Création de la table...")
            cursor.execute('''
                CREATE TABLE hospitalisation_bill_items (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    hospitalisation_id INT NOT NULL,
                    service_id INT,
                    quantity INT DEFAULT 1,
                    unit_price DECIMAL(10,2),
                    total_price DECIMAL(10,2),
                    date_added DATETIME DEFAULT CURRENT_TIMESTAMP,
                    INDEX idx_hospitalisation (hospitalisation_id),
                    INDEX idx_service (service_id)
                )
            ''')
            conn.commit()
            print("✅ Table créée avec succès")
        else:
            print("✅ Table 'hospitalisation_bill_items' existe")
        
        # 2. Vérifier la structure
        cursor.execute("DESCRIBE hospitalisation_bill_items")
        columns = cursor.fetchall()
        
        print(f"\n📋 Structure de la table:")
        print("-" * 60)
        for column in columns:
            print(f"   {column['Field']:<20} {column['Type']:<15} {column['Null']:<5} {column['Key']:<5} {column['Default']}")
        
        # 3. Vérifier les données existantes
        cursor.execute("SELECT COUNT(*) as count FROM hospitalisation_bill_items")
        count = cursor.fetchone()['count']
        print(f"\n📊 Nombre d'enregistrements: {count}")
        
        if count > 0:
            cursor.execute('''
                SELECT hbi.*, hs.name as service_name 
                FROM hospitalisation_bill_items hbi
                LEFT JOIN hospitalisation_services hs ON hbi.service_id = hs.id
                ORDER BY hbi.date_added DESC
                LIMIT 5
            ''')
            items = cursor.fetchall()
            
            print(f"\n📄 Derniers enregistrements:")
            print("-" * 80)
            for item in items:
                print(f"   ID: {item['id']}, Hospitalisation: {item['hospitalisation_id']}, "
                      f"Service: {item['service_name']} ({item['service_id']}), "
                      f"Quantité: {item['quantity']}, Prix: {item['total_price']} FCFA")
        
        # 4. Test d'insertion
        print(f"\n🧪 Test d'insertion...")
        try:
            cursor.execute('''
                INSERT INTO hospitalisation_bill_items 
                (hospitalisation_id, service_id, quantity, unit_price, total_price, date_added)
                VALUES (%s, %s, %s, %s, %s, NOW())
            ''', (999, 1, 1, 5000.00, 5000.00))
            
            test_id = cursor.lastrowid
            print(f"✅ Test d'insertion réussi (ID: {test_id})")
            
            # Supprimer le test
            cursor.execute("DELETE FROM hospitalisation_bill_items WHERE id = %s", (test_id,))
            conn.commit()
            print("✅ Test nettoyé")
            
        except Exception as e:
            print(f"❌ Erreur test d'insertion: {e}")
        
        # 5. Vérifier les contraintes de clés étrangères
        cursor.execute('''
            SELECT 
                CONSTRAINT_NAME,
                COLUMN_NAME,
                REFERENCED_TABLE_NAME,
                REFERENCED_COLUMN_NAME
            FROM information_schema.KEY_COLUMN_USAGE 
            WHERE TABLE_NAME = 'hospitalisation_bill_items' 
            AND TABLE_SCHEMA = DATABASE()
            AND REFERENCED_TABLE_NAME IS NOT NULL
        ''')
        
        foreign_keys = cursor.fetchall()
        if foreign_keys:
            print(f"\n🔗 Clés étrangères:")
            for fk in foreign_keys:
                print(f"   {fk['COLUMN_NAME']} -> {fk['REFERENCED_TABLE_NAME']}.{fk['REFERENCED_COLUMN_NAME']}")
        else:
            print(f"\n⚠️  Aucune clé étrangère définie")
        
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
    success = check_bill_items_table()
    if success:
        print("\n✅ Vérification terminée")
    else:
        print("\n❌ Échec de la vérification")
