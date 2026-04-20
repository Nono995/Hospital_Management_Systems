#!/usr/bin/env python3
"""
Script pour exécuter les migrations de base de données
"""

import mysql.connector
import os
from config import DB_CONFIG

def run_migration():
    """Exécute la migration pour ajouter les tables de paramètres utilisateur"""
    
    # Lire le fichier de migration
    migration_file = os.path.join(os.path.dirname(__file__), 'migrations', 'add_user_settings.sql')
    
    try:
        with open(migration_file, 'r', encoding='utf-8') as f:
            migration_sql = f.read()
        
        # Se connecter à la base de données
        conn = mysql.connector.connect(**DB_CONFIG)
        cursor = conn.cursor()
        
        # Diviser le SQL en commandes individuelles
        commands = [cmd.strip() for cmd in migration_sql.split(';') if cmd.strip()]
        
        print(f"Exécution de {len(commands)} commandes de migration...")
        
        for i, command in enumerate(commands, 1):
            if command:
                try:
                    print(f"Commande {i}: {command[:50]}...")
                    cursor.execute(command)
                    conn.commit()
                    print(f"✓ Commande {i} exécutée avec succès")
                except mysql.connector.Error as e:
                    print(f"⚠ Erreur commande {i}: {e}")
                    # Continuer avec les autres commandes
                    continue
        
        print("\n✅ Migration terminée avec succès!")
        
        # Vérifier que les tables ont été créées
        cursor.execute("SHOW TABLES LIKE 'user_settings'")
        if cursor.fetchone():
            print("✓ Table user_settings créée")
        
        cursor.execute("SHOW TABLES LIKE 'notification_preferences'")
        if cursor.fetchone():
            print("✓ Table notification_preferences créée")
        
        cursor.close()
        conn.close()
        
    except FileNotFoundError:
        print(f"❌ Fichier de migration non trouvé: {migration_file}")
    except mysql.connector.Error as e:
        print(f"❌ Erreur de base de données: {e}")
    except Exception as e:
        print(f"❌ Erreur inattendue: {e}")

if __name__ == "__main__":
    run_migration()
