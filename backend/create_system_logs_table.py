#!/usr/bin/env python3
"""
Script pour créer la table system_logs
"""

import mysql.connector
from mysql.connector import Error

def create_system_logs_table():
    """Créer la table system_logs pour les logs système"""
    
    print("🔧 CRÉATION TABLE SYSTEM_LOGS")
    print("=" * 50)
    
    try:
        conn = mysql.connector.connect(
            host='localhost',
            database='hospital_db',
            user='root',
            password=''
        )
        
        cursor = conn.cursor()
        
        # Vérifier si la table existe déjà
        cursor.execute("SHOW TABLES LIKE 'system_logs'")
        if cursor.fetchone():
            print("✅ Table system_logs existe déjà")
            
            # Vérifier la structure
            cursor.execute("DESCRIBE system_logs")
            columns = cursor.fetchall()
            print(f"📋 Structure actuelle:")
            for col in columns:
                print(f"   - {col[0]}: {col[1]}")
        else:
            print("📝 Création de la table system_logs...")
            
            # Créer la table system_logs (sans contrainte FK pour éviter les erreurs)
            cursor.execute("""
                CREATE TABLE system_logs (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    level ENUM('info', 'warning', 'error', 'debug') DEFAULT 'info',
                    message TEXT NOT NULL,
                    user_id INT NULL,
                    ip_address VARCHAR(45) NULL,
                    user_agent TEXT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    INDEX idx_level (level),
                    INDEX idx_created_at (created_at)
                )
            """)
            
            print("✅ Table system_logs créée")
            
            # Ajouter quelques logs de test
            test_logs = [
                ('info', 'Système démarré avec succès'),
                ('info', 'Connexion utilisateur: Dr. Nono'),
                ('warning', 'Tentative de connexion échouée'),
                ('info', 'Sauvegarde automatique effectuée'),
                ('warning', 'Espace disque faible'),
                ('info', 'Maintenance système programmée'),
                ('error', 'Erreur de connexion base de données (résolu)'),
                ('info', 'Mise à jour système appliquée'),
                ('info', 'Nouveau patient enregistré'),
                ('warning', 'Session utilisateur expirée')
            ]
            
            for level, message in test_logs:
                cursor.execute("""
                    INSERT INTO system_logs (level, message, created_at)
                    VALUES (%s, %s, NOW() - INTERVAL FLOOR(RAND() * 24) HOUR)
                """, (level, message))
            
            print(f"✅ {len(test_logs)} logs de test ajoutés")
        
        conn.commit()
        
        # Afficher les statistiques
        cursor.execute("SELECT COUNT(*) as total FROM system_logs")
        total = cursor.fetchone()[0]
        
        cursor.execute("""
            SELECT level, COUNT(*) as count 
            FROM system_logs 
            GROUP BY level 
            ORDER BY count DESC
        """)
        stats = cursor.fetchall()
        
        print(f"\n📊 STATISTIQUES LOGS:")
        print(f"   Total logs: {total}")
        for level, count in stats:
            print(f"   {level}: {count}")
        
        return True
        
    except Error as e:
        print(f"❌ Erreur: {e}")
        return False
    finally:
        if 'cursor' in locals():
            cursor.close()
        if 'conn' in locals():
            conn.close()

def create_backups_directory():
    """Créer le dossier de sauvegardes"""
    
    print(f"\n📁 CRÉATION DOSSIER SAUVEGARDES")
    print("=" * 50)
    
    import os
    
    backup_dir = 'backups'
    
    try:
        if not os.path.exists(backup_dir):
            os.makedirs(backup_dir)
            print(f"✅ Dossier '{backup_dir}' créé")
        else:
            print(f"✅ Dossier '{backup_dir}' existe déjà")
        
        # Créer un fichier .gitkeep pour garder le dossier dans git
        gitkeep_file = os.path.join(backup_dir, '.gitkeep')
        if not os.path.exists(gitkeep_file):
            with open(gitkeep_file, 'w') as f:
                f.write('# Dossier pour les sauvegardes de la base de données\n')
            print(f"✅ Fichier .gitkeep créé")
        
        return True
        
    except Exception as e:
        print(f"❌ Erreur création dossier: {e}")
        return False

if __name__ == "__main__":
    print("🏥 CONFIGURATION SYSTÈME AF-MED")
    print("=" * 70)
    
    # Étape 1: Créer la table system_logs
    logs_ok = create_system_logs_table()
    
    # Étape 2: Créer le dossier de sauvegardes
    backup_ok = create_backups_directory()
    
    if logs_ok and backup_ok:
        print(f"\n🎉 CONFIGURATION SYSTÈME TERMINÉE!")
        print(f"=" * 50)
        print(f"✅ Table system_logs configurée")
        print(f"✅ Dossier sauvegardes créé")
        print(f"")
        print(f"🚀 FONCTIONNALITÉS SYSTÈME DISPONIBLES:")
        print(f"   💾 Sauvegarde/restauration base de données")
        print(f"   🧹 Nettoyage automatique des logs")
        print(f"   🔄 Redémarrage des services")
        print(f"   🏥 Vérification santé système")
        print(f"   📝 Logs système détaillés")
        print(f"")
        print(f"🌐 Testez dans l'interface admin:")
        print(f"   http://localhost:3000/dashboard/admin")
        print(f"   Onglet 'Système'")
    else:
        print(f"\n❌ Échec de la configuration système")
