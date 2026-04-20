#!/usr/bin/env python3
"""
Script de restauration de base de données pour Hosp_Ges_MVP
"""

import os
import sys
import subprocess
from datetime import datetime
import mysql.connector
from mysql.connector import Error

def get_db_config():
    """Récupère la configuration de la base de données depuis .env"""
    config = {
        'host': 'localhost',
        'user': 'root',
        'password': '',
        'database': 'hospital_db'
    }
    
    env_file = os.path.join('backend', '.env')
    if os.path.exists(env_file):
        with open(env_file, 'r') as f:
            for line in f:
                if line.startswith('MYSQL_'):
                    key, value = line.strip().split('=', 1)
                    if key == 'MYSQL_HOST':
                        config['host'] = value
                    elif key == 'MYSQL_USER':
                        config['user'] = value
                    elif key == 'MYSQL_PASSWORD':
                        config['password'] = value
                    elif key == 'MYSQL_DB':
                        config['database'] = value
    
    return config

def test_connection(config):
    """Test la connexion à MySQL"""
    try:
        connection = mysql.connector.connect(
            host=config['host'],
            user=config['user'],
            password=config['password']
        )
        if connection.is_connected():
            print("✅ Connexion MySQL réussie")
            connection.close()
            return True
    except Error as e:
        print(f"❌ Erreur de connexion MySQL: {e}")
        return False

def create_database(config):
    """Crée la base de données si elle n'existe pas"""
    try:
        connection = mysql.connector.connect(
            host=config['host'],
            user=config['user'],
            password=config['password']
        )
        cursor = connection.cursor()
        cursor.execute(f"CREATE DATABASE IF NOT EXISTS {config['database']}")
        print(f"✅ Base de données '{config['database']}' créée/vérifiée")
        connection.close()
        return True
    except Error as e:
        print(f"❌ Erreur création base: {e}")
        return False

def restore_from_file(config, sql_file):
    """Restaure la base depuis un fichier SQL"""
    try:
        # Commande mysql
        cmd = [
            'mysql',
            f'-h{config["host"]}',
            f'-u{config["user"]}',
            f'-p{config["password"]}' if config['password'] else '',
            config['database']
        ]
        
        # Supprime l'option password vide
        if not config['password']:
            cmd = [x for x in cmd if not x.startswith('-p')]
        
        with open(sql_file, 'r', encoding='utf-8') as f:
            result = subprocess.run(cmd, stdin=f, capture_output=True, text=True)
        
        if result.returncode == 0:
            print(f"✅ Restauration réussie depuis {sql_file}")
            return True
        else:
            print(f"❌ Erreur restauration: {result.stderr}")
            return False
            
    except Exception as e:
        print(f"❌ Erreur: {e}")
        return False

def main():
    print("=" * 50)
    print("   RESTAURATION BASE DE DONNÉES HOSP_GES_MVP")
    print("=" * 50)
    
    # Configuration
    config = get_db_config()
    print(f"Configuration: {config['user']}@{config['host']}/{config['database']}")
    
    # Test connexion
    if not test_connection(config):
        print("Vérifiez que MySQL est démarré et les identifiants dans backend/.env")
        return
    
    # Création base
    if not create_database(config):
        return
    
    # Options de restauration
    print("\nOptions de restauration:")
    print("1. Schema de base (structure + données de test)")
    print("2. Sauvegarde la plus récente")
    
    # Liste des sauvegardes
    backup_dir = os.path.join('backend', 'backups')
    if os.path.exists(backup_dir):
        backups = [f for f in os.listdir(backup_dir) if f.endswith('.sql')]
        backups.sort(reverse=True)
        
        for i, backup in enumerate(backups[:5], 3):
            print(f"{i}. {backup}")
    
    choice = input("\nChoisissez une option: ")
    
    if choice == '1':
        sql_file = os.path.join('backend', 'schema.sql')
    elif choice == '2' and backups:
        sql_file = os.path.join(backup_dir, backups[0])
    elif choice.isdigit() and int(choice) >= 3:
        idx = int(choice) - 3
        if idx < len(backups):
            sql_file = os.path.join(backup_dir, backups[idx])
        else:
            print("Option invalide")
            return
    else:
        print("Option invalide")
        return
    
    if not os.path.exists(sql_file):
        print(f"❌ Fichier non trouvé: {sql_file}")
        return
    
    print(f"\nRestauration depuis: {sql_file}")
    confirm = input("Confirmer? (o/N): ")
    
    if confirm.lower() == 'o':
        if restore_from_file(config, sql_file):
            print("\n🎉 Restauration terminée avec succès!")
        else:
            print("\n❌ Échec de la restauration")
    else:
        print("Restauration annulée")

if __name__ == "__main__":
    main()