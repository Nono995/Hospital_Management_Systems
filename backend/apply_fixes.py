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

# Lire le contenu du fichier SQL
with open('fix_appointments_tables.sql', 'r') as file:
    sql_commands = file.read()

# Connexion et exécution
try:
    conn = mysql.connector.connect(**config)
    cursor = conn.cursor()
    
    # Exécuter chaque commande séparément
    for command in sql_commands.split(';'):
        if command.strip():
            print(f"Exécution: {command[:100]}...")  # Afficher le début de la commande
            cursor.execute(command)
            
    conn.commit()
    print("✅ Modifications appliquées avec succès")
    
except Exception as e:
    print(f"❌ Erreur: {e}")
    
finally:
    cursor.close()
    conn.close()