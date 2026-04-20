#!/usr/bin/env python3
"""
Corriger l'encodage de la table system_logs pour supporter les emojis
"""

import mysql.connector
from mysql.connector import Error

def fix_logs_encoding():
    """Corriger l'encodage de la table system_logs"""
    
    print("🔧 CORRECTION ENCODAGE TABLE SYSTEM_LOGS")
    print("=" * 50)
    
    try:
        conn = mysql.connector.connect(
            host='localhost',
            database='hospital_db',
            user='root',
            password='',
            charset='utf8mb4',
            collation='utf8mb4_unicode_ci'
        )
        
        cursor = conn.cursor()
        
        # 1. Modifier la table pour supporter UTF8MB4
        print("📝 Modification de l'encodage de la table...")
        
        cursor.execute("""
            ALTER TABLE system_logs 
            CONVERT TO CHARACTER SET utf8mb4 
            COLLATE utf8mb4_unicode_ci
        """)
        
        # 2. Modifier spécifiquement la colonne message
        cursor.execute("""
            ALTER TABLE system_logs 
            MODIFY COLUMN message TEXT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci
        """)
        
        # 3. Modifier la colonne user_agent aussi
        cursor.execute("""
            ALTER TABLE system_logs 
            MODIFY COLUMN user_agent TEXT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci
        """)
        
        conn.commit()
        print("✅ Encodage de la table corrigé")
        
        # 4. Tester l'insertion d'un emoji
        test_message = "🎉 Test emoji dans les logs système"
        cursor.execute("""
            INSERT INTO system_logs (level, message, created_at)
            VALUES ('info', %s, NOW())
        """, (test_message,))
        
        conn.commit()
        print("✅ Test emoji réussi")
        
        # 5. Vérifier les logs existants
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
        
        # 6. Afficher les logs récents
        cursor.execute("""
            SELECT level, message, created_at 
            FROM system_logs 
            ORDER BY created_at DESC 
            LIMIT 5
        """)
        recent_logs = cursor.fetchall()
        
        print(f"\n📝 LOGS RÉCENTS:")
        for level, message, created_at in recent_logs:
            print(f"   [{level.upper()}] {message} ({created_at})")
        
        return True
        
    except Error as e:
        print(f"❌ Erreur: {e}")
        return False
    finally:
        if 'cursor' in locals():
            cursor.close()
        if 'conn' in locals():
            conn.close()

def test_activity_logging():
    """Tester le système de logging d'activité"""
    
    print(f"\n🧪 TEST DU SYSTÈME DE LOGGING")
    print("=" * 50)
    
    try:
        # Importer le module de logging
        import sys
        import os
        sys.path.append(os.path.dirname(os.path.abspath(__file__)))
        
        from activity_logger import log_system_activity, log_admin_activity
        
        # Tester différents types de logs
        test_logs = [
            ("Système démarré", "info"),
            ("Test de sauvegarde", "info"),
            ("Attention: Espace disque faible", "warning"),
            ("Test d'erreur simulée", "error")
        ]
        
        for message, level in test_logs:
            log_system_activity(message, level=level)
            print(f"✅ Log testé: [{level.upper()}] {message}")
        
        # Tester les logs d'administration
        log_admin_activity("Test des fonctionnalités admin")
        print("✅ Log admin testé")
        
        return True
        
    except Exception as e:
        print(f"❌ Erreur test logging: {e}")
        return False

if __name__ == "__main__":
    print("🏥 CORRECTION SYSTÈME DE LOGS AF-MED")
    print("=" * 70)
    
    # Étape 1: Corriger l'encodage
    encoding_ok = fix_logs_encoding()
    
    # Étape 2: Tester le logging
    if encoding_ok:
        logging_ok = test_activity_logging()
        
        if logging_ok:
            print(f"\n🎉 CORRECTION TERMINÉE!")
            print(f"=" * 50)
            print(f"✅ Encodage UTF8MB4 configuré")
            print(f"✅ Support des emojis activé")
            print(f"✅ Système de logging opérationnel")
            print(f"")
            print(f"🚀 FONCTIONNALITÉS LOGS DISPONIBLES:")
            print(f"   📝 Logs système avec emojis")
            print(f"   👥 Traçage activité utilisateurs")
            print(f"   🔧 Logs d'administration")
            print(f"   📊 Statistiques d'activité")
            print(f"   🕒 Historique complet")
            print(f"")
            print(f"🌐 Testez dans l'interface admin:")
            print(f"   http://localhost:3000/dashboard/admin")
            print(f"   Onglet 'Système' → Logs Système")
        else:
            print(f"\n❌ Échec du test de logging")
    else:
        print(f"\n❌ Échec de la correction d'encodage")
