import mysql.connector
import os
from dotenv import load_dotenv

# Charger les variables d'environnement
load_dotenv()

# Configuration MySQL depuis .env
config = {
    'host': os.getenv('MYSQL_HOST', 'localhost'),
    'user': os.getenv('MYSQL_USER', 'root'),
    'password': os.getenv('MYSQL_PASSWORD', ''),
    'database': os.getenv('MYSQL_DB', 'hospital_db')
}

# Connexion et exécution
try:
    conn = mysql.connector.connect(**config)
    cursor = conn.cursor()
    
    # Lister toutes les tables
    cursor.execute("SHOW TABLES")
    print("\nTables dans la base de données:")
    for table in cursor.fetchall():
        print(f"- {table[0]}")
        # Afficher la structure de chaque table
        cursor.execute(f"DESCRIBE {table[0]}")
        for column in cursor.fetchall():
            print(f"  {column[0]}: {column[1]}")
    
except Exception as e:
    print(f"❌ Erreur: {e}")
    
finally:
    cursor.close()
    conn.close()