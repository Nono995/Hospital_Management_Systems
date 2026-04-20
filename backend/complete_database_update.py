#!/usr/bin/env python3
"""
Script principal de mise à jour complète de la base de données
Exécute toutes les mises à jour nécessaires en séquence
"""

import mysql.connector
import subprocess
import sys
import os
from config import DB_CONFIG

def run_script(script_name):
    """Exécute un script Python et retourne le résultat"""
    try:
        print(f"\n🚀 Exécution de {script_name}...")
        result = subprocess.run([sys.executable, script_name], 
                              capture_output=True, text=True, cwd=os.path.dirname(__file__))
        
        if result.returncode == 0:
            print(f"✅ {script_name} exécuté avec succès")
            print(result.stdout)
            return True
        else:
            print(f"❌ Erreur dans {script_name}")
            print(result.stderr)
            return False
    except Exception as e:
        print(f"❌ Erreur lors de l'exécution de {script_name}: {e}")
        return False

def check_database_connection():
    """Vérifie la connexion à la base de données"""
    try:
        conn = mysql.connector.connect(**DB_CONFIG)
        cursor = conn.cursor()
        cursor.execute("SELECT 1")
        cursor.close()
        conn.close()
        print("✅ Connexion à la base de données réussie")
        return True
    except Exception as e:
        print(f"❌ Erreur de connexion à la base de données: {e}")
        return False

def show_database_summary():
    """Affiche un résumé de l'état de la base de données"""
    try:
        conn = mysql.connector.connect(**DB_CONFIG)
        cursor = conn.cursor(dictionary=True)
        
        print("\n📊 RÉSUMÉ DE LA BASE DE DONNÉES")
        print("=" * 50)
        
        # Compter les tables
        cursor.execute("SHOW TABLES")
        tables = cursor.fetchall()
        print(f"📋 Nombre de tables: {len(tables)}")
        
        # Compter les utilisateurs
        cursor.execute("SELECT COUNT(*) as count FROM users")
        users_count = cursor.fetchone()['count']
        print(f"👥 Nombre d'utilisateurs: {users_count}")
        
        # Compter les patients
        cursor.execute("SELECT COUNT(*) as count FROM patients")
        patients_count = cursor.fetchone()['count']
        print(f"🏥 Nombre de patients: {patients_count}")
        
        # Compter les services
        cursor.execute("SELECT COUNT(*) as count FROM services")
        services_count = cursor.fetchone()['count']
        print(f"🔧 Nombre de services: {services_count}")
        
        # Compter les chambres
        try:
            cursor.execute("SELECT COUNT(*) as count FROM rooms")
            rooms_count = cursor.fetchone()['count']
            print(f"🏠 Nombre de chambres: {rooms_count}")
        except:
            print("🏠 Table rooms: Non disponible")
        
        # Compter les lits
        try:
            cursor.execute("SELECT COUNT(*) as count FROM beds")
            beds_count = cursor.fetchone()['count']
            print(f"🛏️ Nombre de lits: {beds_count}")
        except:
            print("🛏️ Table beds: Non disponible")
        
        # Compter les types de tests de laboratoire
        try:
            cursor.execute("SELECT COUNT(*) as count FROM lab_test_types")
            lab_types_count = cursor.fetchone()['count']
            print(f"🧪 Types de tests labo: {lab_types_count}")
        except:
            print("🧪 Table lab_test_types: Non disponible")
        
        # Compter les paramètres utilisateur
        try:
            cursor.execute("SELECT COUNT(*) as count FROM user_settings")
            settings_count = cursor.fetchone()['count']
            print(f"⚙️ Paramètres utilisateur: {settings_count}")
        except:
            print("⚙️ Table user_settings: Non disponible")
        
        # Compter les notifications
        try:
            cursor.execute("SELECT COUNT(*) as count FROM notifications")
            notifications_count = cursor.fetchone()['count']
            print(f"🔔 Notifications: {notifications_count}")
        except:
            print("🔔 Table notifications: Non disponible")
        
        print("=" * 50)
        
        cursor.close()
        conn.close()
        
    except Exception as e:
        print(f"❌ Erreur lors du résumé: {e}")

def main():
    """Fonction principale"""
    print("🏥 MISE À JOUR COMPLÈTE DE LA BASE DE DONNÉES")
    print("=" * 60)
    print("Ce script va mettre à jour votre base de données avec:")
    print("• Toutes les nouvelles tables du schema.sql")
    print("• Tous les paramètres utilisateur")
    print("• Toutes les données de base")
    print("• Les index d'optimisation")
    print("=" * 60)
    
    # Vérifier la connexion
    if not check_database_connection():
        print("❌ Impossible de continuer sans connexion à la base de données")
        return False
    
    # Étape 1: Créer les tables manquantes
    print("\n📋 ÉTAPE 1: Création des nouvelles tables")
    if not run_script("update_database_complete.py"):
        print("❌ Échec de la création des tables")
        return False
    
    # Étape 2: Insérer les données manquantes
    print("\n📊 ÉTAPE 2: Insertion des données manquantes")
    if not run_script("insert_missing_data.py"):
        print("❌ Échec de l'insertion des données")
        return False
    
    # Étape 3: Afficher le résumé
    print("\n📈 ÉTAPE 3: Résumé final")
    show_database_summary()
    
    print("\n🎉 MISE À JOUR COMPLÈTE TERMINÉE AVEC SUCCÈS !")
    print("=" * 60)
    print("Votre base de données est maintenant à jour avec:")
    print("✅ Toutes les tables nécessaires")
    print("✅ Tous les paramètres utilisateur")
    print("✅ Toutes les données de base")
    print("✅ Les index d'optimisation")
    print("✅ Les nouvelles fonctionnalités activées")
    print("=" * 60)
    
    return True

if __name__ == "__main__":
    success = main()
    if not success:
        print("\n💥 La mise à jour a échoué. Vérifiez les erreurs ci-dessus.")
        sys.exit(1)
    else:
        print("\n🚀 Vous pouvez maintenant redémarrer votre application !")
        sys.exit(0)
