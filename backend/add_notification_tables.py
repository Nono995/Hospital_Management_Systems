#!/usr/bin/env python3
"""
Script pour ajouter les tables de notifications et autres tables manquantes
"""

import mysql.connector

def add_notification_tables():
    """Ajoute les tables de notifications et autres"""
    
    print("🔔 Ajout des tables de notifications...")
    
    try:
        # Configuration simple
        config = {
            'host': 'localhost',
            'user': 'root',
            'password': '',
            'database': 'hospital_db'
        }
        
        # Se connecter à la base de données
        conn = mysql.connector.connect(**config)
        cursor = conn.cursor()
        
        print("✅ Connexion réussie")
        
        # 1. Table des notifications
        print("\n🔔 Création table notifications...")
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS notifications (
                id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
                user_id BIGINT UNSIGNED NOT NULL,
                type ENUM('info', 'warning', 'error', 'success', 'urgent') NOT NULL DEFAULT 'info',
                category ENUM('patient', 'appointment', 'lab_result', 'prescription', 'system', 'alert', 'reminder') NOT NULL,
                title VARCHAR(255) NOT NULL,
                message TEXT NOT NULL,
                data JSON,
                is_read BOOLEAN DEFAULT FALSE,
                is_archived BOOLEAN DEFAULT FALSE,
                priority ENUM('low', 'normal', 'high', 'critical') DEFAULT 'normal',
                expires_at TIMESTAMP NULL,
                action_url VARCHAR(500),
                action_label VARCHAR(100),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                read_at TIMESTAMP NULL,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
                INDEX idx_notifications_user (user_id),
                INDEX idx_notifications_read (is_read),
                INDEX idx_notifications_type (type),
                INDEX idx_notifications_category (category),
                INDEX idx_notifications_priority (priority),
                INDEX idx_notifications_created (created_at)
            )
        """)
        conn.commit()
        print("✓ Table notifications créée")
        
        # 2. Table des sessions utilisateur
        print("\n🔐 Création table user_sessions...")
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS user_sessions (
                id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
                user_id BIGINT UNSIGNED NOT NULL,
                session_token VARCHAR(255) NOT NULL UNIQUE,
                device_info JSON,
                ip_address VARCHAR(45),
                user_agent TEXT,
                is_active BOOLEAN DEFAULT TRUE,
                last_activity TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                expires_at TIMESTAMP NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
                INDEX idx_sessions_user (user_id),
                INDEX idx_sessions_token (session_token),
                INDEX idx_sessions_active (is_active),
                INDEX idx_sessions_expires (expires_at)
            )
        """)
        conn.commit()
        print("✓ Table user_sessions créée")
        
        # 3. Table des logs d'activité
        print("\n📝 Création table activity_logs...")
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS activity_logs (
                id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
                user_id BIGINT UNSIGNED NOT NULL,
                action VARCHAR(100) NOT NULL,
                entity_type VARCHAR(50),
                entity_id BIGINT UNSIGNED,
                description TEXT,
                ip_address VARCHAR(45),
                user_agent TEXT,
                metadata JSON,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
                INDEX idx_activity_user (user_id),
                INDEX idx_activity_action (action),
                INDEX idx_activity_entity (entity_type, entity_id),
                INDEX idx_activity_created (created_at)
            )
        """)
        conn.commit()
        print("✓ Table activity_logs créée")
        
        # 4. Table des alertes système
        print("\n🚨 Création table system_alerts...")
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS system_alerts (
                id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
                type ENUM('maintenance', 'security', 'update', 'emergency', 'info') NOT NULL,
                severity ENUM('low', 'medium', 'high', 'critical') NOT NULL,
                title VARCHAR(255) NOT NULL,
                message TEXT NOT NULL,
                affected_roles JSON,
                is_active BOOLEAN DEFAULT TRUE,
                start_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                end_time TIMESTAMP NULL,
                created_by BIGINT UNSIGNED NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (created_by) REFERENCES users(id),
                INDEX idx_alerts_active (is_active),
                INDEX idx_alerts_severity (severity),
                INDEX idx_alerts_type (type)
            )
        """)
        conn.commit()
        print("✓ Table system_alerts créée")
        
        # 5. Insérer des notifications de test
        print("\n📨 Insertion des notifications de test...")
        notifications = [
            (2, 'info', 'patient', 'Nouveau patient assigné', 'Le patient Marie Dupont vous a été assigné pour consultation.', 'normal', '{"patient_id": 1, "appointment_time": "2024-01-20 10:00:00"}'),
            (2, 'warning', 'lab_result', 'Résultat critique', 'Résultat de glycémie critique pour le patient Jean Martin (2.5 g/L).', 'high', '{"patient_id": 2, "test_id": 1, "value": "2.5", "normal_range": "0.7-1.1"}'),
            (2, 'success', 'prescription', 'Prescription dispensée', 'La prescription pour Paul Durand a été dispensée par la pharmacie.', 'normal', '{"patient_id": 3, "prescription_id": 1}'),
            (2, 'urgent', 'alert', 'Patient en urgence', 'Patient en salle d\'attente présente des signes de détresse.', 'critical', '{"patient_id": 5, "symptoms": "détresse respiratoire"}'),
            (4, 'info', 'reminder', 'Prise de constantes', 'Rappel: Prise de constantes pour les patients de 14h.', 'normal', '{"task": "vital_signs", "time": "14:00"}'),
            (7, 'info', 'lab_result', 'Analyses terminées', '5 analyses de sang ont été terminées et sont prêtes pour validation.', 'normal', '{"completed_tests": 5}'),
            (8, 'warning', 'prescription', 'Stock faible', 'Stock de Paracétamol 500mg faible (moins de 10 unités).', 'high', '{"medication": "Paracétamol 500mg", "stock": 8}')
        ]
        
        for user_id, type_notif, category, title, message, priority, data in notifications:
            try:
                cursor.execute("""
                    INSERT IGNORE INTO notifications (user_id, type, category, title, message, priority, data) 
                    VALUES (%s, %s, %s, %s, %s, %s, %s)
                """, (user_id, type_notif, category, title, message, priority, data))
                conn.commit()
            except mysql.connector.Error as e:
                print(f"⚠ Erreur notification: {e}")
        
        print("✓ Notifications de test insérées")
        
        # 6. Insérer des alertes système
        print("\n🚨 Insertion des alertes système...")
        system_alerts = [
            ('maintenance', 'medium', 'Maintenance programmée', 'Maintenance du système prévue dimanche de 2h à 6h du matin.', '["admin", "doctor", "nurse", "secretary", "cashier", "labtech", "pharmacist"]', 1),
            ('info', 'low', 'Nouvelle fonctionnalité', 'Le module de gestion des allergies est maintenant disponible.', '["doctor", "nurse"]', 1),
            ('security', 'high', 'Mise à jour sécurité', 'Mise à jour de sécurité importante. Veuillez vous reconnecter.', '["admin"]', 1)
        ]
        
        for alert_type, severity, title, message, affected_roles, created_by in system_alerts:
            try:
                cursor.execute("""
                    INSERT IGNORE INTO system_alerts (type, severity, title, message, affected_roles, created_by) 
                    VALUES (%s, %s, %s, %s, %s, %s)
                """, (alert_type, severity, title, message, affected_roles, created_by))
                conn.commit()
            except mysql.connector.Error as e:
                print(f"⚠ Erreur system_alert: {e}")
        
        print("✓ Alertes système insérées")
        
        # 7. Insérer des logs d'activité pour Dr. Nono
        print("\n📋 Insertion des logs d'activité...")
        activity_logs = [
            (2, 'consultation_created', 'consultation', 1, 'Consultation créée pour Marie Dupont'),
            (2, 'prescription_created', 'prescription', 1, 'Prescription créée pour Marie Dupont'),
            (2, 'patient_viewed', 'patient', 4, 'Dossier patient Sophie Kalala consulté'),
            (2, 'patient_viewed', 'patient', 5, 'Dossier patient Pierre Mukendi consulté'),
            (5, 'patient_registered', 'patient', 1, 'Nouveau patient enregistré'),
            (6, 'payment_processed', 'payment', 1, 'Paiement traité pour consultation')
        ]
        
        for user_id, action, entity_type, entity_id, description in activity_logs:
            try:
                cursor.execute("""
                    INSERT IGNORE INTO activity_logs (user_id, action, entity_type, entity_id, description) 
                    VALUES (%s, %s, %s, %s, %s)
                """, (user_id, action, entity_type, entity_id, description))
                conn.commit()
            except mysql.connector.Error as e:
                print(f"⚠ Erreur activity_log: {e}")
        
        print("✓ Logs d'activité insérés")
        
        # 8. Résumé final
        print("\n📊 RÉSUMÉ FINAL:")
        
        # Compter les nouvelles tables
        try:
            cursor.execute("SELECT COUNT(*) FROM notifications")
            notifications_count = cursor.fetchone()[0]
            print(f"🔔 Notifications: {notifications_count}")
        except:
            print("🔔 Notifications: 0")
        
        try:
            cursor.execute("SELECT COUNT(*) FROM system_alerts")
            alerts_count = cursor.fetchone()[0]
            print(f"🚨 Alertes système: {alerts_count}")
        except:
            print("🚨 Alertes système: 0")
        
        try:
            cursor.execute("SELECT COUNT(*) FROM activity_logs")
            logs_count = cursor.fetchone()[0]
            print(f"📝 Logs d'activité: {logs_count}")
        except:
            print("📝 Logs d'activité: 0")
        
        # Compter toutes les tables
        cursor.execute("SHOW TABLES")
        tables = cursor.fetchall()
        print(f"📋 Total tables: {len(tables)}")
        
        cursor.close()
        conn.close()
        
        print("\n✅ TABLES DE NOTIFICATIONS AJOUTÉES AVEC SUCCÈS !")
        return True
        
    except mysql.connector.Error as e:
        print(f"❌ Erreur MySQL: {e}")
        return False
    except Exception as e:
        print(f"❌ Erreur inattendue: {e}")
        return False

if __name__ == "__main__":
    success = add_notification_tables()
    if success:
        print("\n🎉 Toutes les tables sont maintenant créées !")
    else:
        print("\n💥 Échec de l'ajout des tables !")
