import mysql.connector
from dotenv import load_dotenv
import os

# Charger les variables d'environnement
load_dotenv()

def apply_database_updates():
    try:
        # Connexion à la base de données
        conn = mysql.connector.connect(
            host=os.getenv('MYSQL_HOST', 'localhost'),
            user=os.getenv('MYSQL_USER', 'root'),
            password=os.getenv('MYSQL_PASSWORD', ''),
            database=os.getenv('MYSQL_DB', 'hospital_db')
        )
        
        cursor = conn.cursor()
        
        # Vérifier si la colonne level existe déjà
        cursor.execute("""
            SELECT COUNT(*)
            FROM information_schema.COLUMNS 
            WHERE TABLE_SCHEMA = %s
            AND TABLE_NAME = 'activity_logs'
            AND COLUMN_NAME = 'level'
        """, (os.getenv('MYSQL_DB', 'hospital_db'),))
        
        if cursor.fetchone()[0] == 0:
            print("🔄 Ajout des colonnes manquantes...")
            
            # Ajouter les colonnes manquantes
            cursor.execute("""
                ALTER TABLE activity_logs
                ADD COLUMN level VARCHAR(20) DEFAULT 'info',
                ADD COLUMN category VARCHAR(50),
                ADD COLUMN entity_type VARCHAR(50),
                ADD COLUMN entity_id BIGINT(20) UNSIGNED
            """)
            
            print("✅ Colonnes ajoutées avec succès")
        else:
            print("✅ La colonne level existe déjà")
        
        # Valider les changements
        conn.commit()
        
        print("✅ Mise à jour de la base de données terminée")
        
    except mysql.connector.Error as err:
        print(f"❌ Erreur MySQL: {err}")
    except Exception as e:
        print(f"❌ Erreur: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()
            print("🔌 Connexion à la base de données fermée")

if __name__ == "__main__":
    apply_database_updates()