#!/usr/bin/env python3
"""
Script pour mettre à jour le schéma de la table hospitalisations
"""

import mysql.connector
from config import DB_CONFIG

def update_hospitalisation_schema():
    """Ajouter les colonnes manquantes à la table hospitalisations"""
    
    print("🔧 Mise à jour du schéma de la table hospitalisations...")
    
    try:
        # Connexion à la base de données
        conn = mysql.connector.connect(**DB_CONFIG)
        cursor = conn.cursor()
        
        # Liste des colonnes à ajouter
        columns_to_add = [
            {
                'name': 'medical_condition',
                'type': 'TEXT',
                'description': 'État médical du patient'
            },
            {
                'name': 'special_instructions', 
                'type': 'TEXT',
                'description': 'Instructions spéciales pour les soins'
            },
            {
                'name': 'expected_duration',
                'type': 'INT',
                'description': 'Durée prévue en jours'
            }
        ]
        
        # Vérifier les colonnes existantes
        cursor.execute("DESCRIBE hospitalisations")
        existing_columns = [row[0] for row in cursor.fetchall()]
        print(f"✅ Colonnes existantes: {existing_columns}")
        
        # Ajouter les colonnes manquantes
        for column in columns_to_add:
            if column['name'] not in existing_columns:
                sql = f"ALTER TABLE hospitalisations ADD COLUMN {column['name']} {column['type']}"
                cursor.execute(sql)
                print(f"✅ Colonne '{column['name']}' ajoutée ({column['description']})")
            else:
                print(f"ℹ️  Colonne '{column['name']}' existe déjà")
        
        # Vérifier la table hospitalisation_bill_items
        cursor.execute("SHOW TABLES LIKE 'hospitalisation_bill_items'")
        if not cursor.fetchone():
            print("⚠️  Table 'hospitalisation_bill_items' n'existe pas, création...")
            cursor.execute('''
                CREATE TABLE hospitalisation_bill_items (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    hospitalisation_id INT NOT NULL,
                    service_id INT,
                    quantity INT DEFAULT 1,
                    unit_price DECIMAL(10,2),
                    total_price DECIMAL(10,2),
                    date_added DATETIME DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (hospitalisation_id) REFERENCES hospitalisations(id) ON DELETE CASCADE,
                    FOREIGN KEY (service_id) REFERENCES hospitalisation_services(id) ON DELETE SET NULL
                )
            ''')
            print("✅ Table 'hospitalisation_bill_items' créée")
        else:
            print("ℹ️  Table 'hospitalisation_bill_items' existe déjà")
        
        # Valider les changements
        conn.commit()
        print("✅ Mise à jour du schéma terminée avec succès")
        
        # Afficher la structure finale
        cursor.execute("DESCRIBE hospitalisations")
        columns = cursor.fetchall()
        print("\n📋 Structure finale de la table hospitalisations:")
        for column in columns:
            print(f"   - {column[0]} ({column[1]})")
            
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
    
    return True

if __name__ == "__main__":
    success = update_hospitalisation_schema()
    if success:
        print("\n🎉 Mise à jour terminée ! Vous pouvez maintenant tester l'hospitalisation avec services.")
    else:
        print("\n💥 Échec de la mise à jour. Vérifiez les erreurs ci-dessus.")
