#!/usr/bin/env python3
"""
Script complet de mise à jour de la base de données
Basé sur le fichier schema.sql complet
"""

import mysql.connector
import json
from datetime import datetime
from config import DB_CONFIG

def execute_sql_commands(cursor, conn, sql_commands, description=""):
    """Exécute une liste de commandes SQL"""
    print(f"\n🔧 {description}")
    success_count = 0
    error_count = 0
    
    for i, command in enumerate(sql_commands, 1):
        if command.strip():
            try:
                cursor.execute(command)
                conn.commit()
                print(f"✓ Commande {i} exécutée avec succès")
                success_count += 1
            except mysql.connector.Error as e:
                if "already exists" in str(e).lower() or "duplicate" in str(e).lower():
                    print(f"⚠ Commande {i}: Déjà existant (ignoré)")
                else:
                    print(f"❌ Erreur commande {i}: {e}")
                    error_count += 1
                continue
    
    print(f"📊 Résumé: {success_count} succès, {error_count} erreurs")
    return success_count, error_count

def update_database():
    """Met à jour complètement la base de données"""
    
    print("🏥 Démarrage de la mise à jour complète de la base de données...")
    
    try:
        # Se connecter à la base de données
        conn = mysql.connector.connect(**DB_CONFIG)
        cursor = conn.cursor(dictionary=True)
        
        print("✅ Connexion à la base de données réussie")
        
        # 1. Créer les nouvelles tables manquantes
        new_tables = [
            # Table des types d'examens de laboratoire
            """CREATE TABLE IF NOT EXISTS lab_test_types (
                id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                description TEXT,
                price DECIMAL(10,2) NOT NULL,
                department VARCHAR(50) DEFAULT 'laboratory',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )""",
            
            # Table des services pendant hospitalisation
            """CREATE TABLE IF NOT EXISTS hospitalisation_services (
                id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                description TEXT,
                price DECIMAL(10,2) NOT NULL,
                category ENUM('medical_act', 'consultation', 'nursing_care', 'other') NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )""",
            
            # Table des chambres
            """CREATE TABLE IF NOT EXISTS rooms (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(50) NOT NULL,
                service VARCHAR(50) NOT NULL,
                capacity INT NOT NULL DEFAULT 1,
                status ENUM('active', 'maintenance', 'closed') DEFAULT 'active',
                price_per_day DECIMAL(10,2) NOT NULL DEFAULT 0,
                category ENUM('standard', 'vip', 'suite') DEFAULT 'standard',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )""",
            
            # Table des lits
            """CREATE TABLE IF NOT EXISTS beds (
                id INT AUTO_INCREMENT PRIMARY KEY,
                room_id INT NOT NULL,
                bed_number VARCHAR(10) NOT NULL,
                status ENUM('free', 'occupied', 'maintenance') DEFAULT 'free',
                additional_price_per_day DECIMAL(10,2) DEFAULT 0,
                features TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (room_id) REFERENCES rooms(id),
                UNIQUE KEY unique_bed_room (room_id, bed_number)
            )""",
            
            # Table des hospitalisations
            """CREATE TABLE IF NOT EXISTS hospitalisations (
                id INT AUTO_INCREMENT PRIMARY KEY,
                visit_id BIGINT UNSIGNED NOT NULL,
                service VARCHAR(50) NOT NULL,
                room_id INT NOT NULL,
                bed_id INT NOT NULL,
                doctor_id BIGINT UNSIGNED NOT NULL,
                notes TEXT,
                admission_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                discharge_date TIMESTAMP NULL,
                discharge_notes TEXT,
                discharge_summary TEXT,
                discharged_by BIGINT UNSIGNED,
                status ENUM('active', 'discharged') DEFAULT 'active',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (visit_id) REFERENCES visits(id),
                FOREIGN KEY (room_id) REFERENCES rooms(id),
                FOREIGN KEY (bed_id) REFERENCES beds(id),
                FOREIGN KEY (doctor_id) REFERENCES users(id),
                FOREIGN KEY (discharged_by) REFERENCES users(id)
            )""",
            
            # Table des factures d'hospitalisation
            """CREATE TABLE IF NOT EXISTS hospitalisation_bills (
                id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
                hospitalisation_id INT NOT NULL,
                total_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
                status ENUM('pending', 'partially_paid', 'paid') DEFAULT 'pending',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (hospitalisation_id) REFERENCES hospitalisations(id)
            )""",
            
            # Table des détails des services facturés
            """CREATE TABLE IF NOT EXISTS hospitalisation_bill_items (
                id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
                bill_id BIGINT UNSIGNED NOT NULL,
                service_type ENUM('room_day', 'lab_test', 'medication', 'medical_act', 'consultation', 'nursing_care', 'other') NOT NULL,
                service_id BIGINT UNSIGNED,
                description TEXT NOT NULL,
                quantity INT NOT NULL DEFAULT 1,
                unit_price DECIMAL(10,2) NOT NULL,
                total_price DECIMAL(10,2) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (bill_id) REFERENCES hospitalisation_bills(id)
            )""",
            
            # Table des paiements d'hospitalisation
            """CREATE TABLE IF NOT EXISTS hospitalisation_payments (
                id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
                bill_id BIGINT UNSIGNED NOT NULL,
                amount DECIMAL(10,2) NOT NULL,
                payment_method ENUM('cash', 'card', 'insurance', 'other') NOT NULL,
                cashier_id BIGINT UNSIGNED NOT NULL,
                reference_number VARCHAR(50),
                notes TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (bill_id) REFERENCES hospitalisation_bills(id),
                FOREIGN KEY (cashier_id) REFERENCES users(id)
            )""",
            
            # Table des notes de soins
            """CREATE TABLE IF NOT EXISTS care_notes (
                id INT AUTO_INCREMENT PRIMARY KEY,
                hospitalisation_id INT NOT NULL,
                type ENUM('medication', 'observation', 'treatment', 'other') NOT NULL,
                note TEXT NOT NULL,
                created_by BIGINT UNSIGNED NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (hospitalisation_id) REFERENCES hospitalisations(id),
                FOREIGN KEY (created_by) REFERENCES users(id)
            )""",
            
            # Table des affectations des infirmières
            """CREATE TABLE IF NOT EXISTS nurse_assignments (
                id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
                nurse_id BIGINT UNSIGNED NOT NULL,
                hospitalisation_id INT NOT NULL,
                shift ENUM('morning', 'evening', 'night') NOT NULL,
                start_date DATE NOT NULL,
                end_date DATE,
                status ENUM('active', 'completed', 'transferred') DEFAULT 'active',
                notes TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (nurse_id) REFERENCES users(id),
                FOREIGN KEY (hospitalisation_id) REFERENCES hospitalisations(id)
            )""",
            
            # Table des suivis infirmiers
            """CREATE TABLE IF NOT EXISTS nursing_followups (
                id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
                hospitalisation_id INT NOT NULL,
                nurse_id BIGINT UNSIGNED NOT NULL,
                vital_signs_id BIGINT UNSIGNED,
                consciousness_level ENUM('alert', 'verbal', 'pain', 'unresponsive') NOT NULL,
                pain_level INT CHECK (pain_level BETWEEN 0 AND 10),
                mobility_status ENUM('autonomous', 'needs_assistance', 'bedridden') NOT NULL,
                nutrition_status ENUM('normal', 'reduced', 'null') NOT NULL,
                fluid_intake INT,
                fluid_output INT,
                notes TEXT,
                next_checkup_time TIMESTAMP,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (hospitalisation_id) REFERENCES hospitalisations(id),
                FOREIGN KEY (nurse_id) REFERENCES users(id),
                FOREIGN KEY (vital_signs_id) REFERENCES vital_signs(id)
            )""",
            
            # Table des tâches infirmières
            """CREATE TABLE IF NOT EXISTS nursing_tasks (
                id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
                hospitalisation_id INT NOT NULL,
                assigned_nurse_id BIGINT UNSIGNED NOT NULL,
                created_by_id BIGINT UNSIGNED NOT NULL,
                task_type ENUM('medication', 'vital_signs', 'care', 'observation', 'other') NOT NULL,
                description TEXT NOT NULL,
                scheduled_time TIMESTAMP NOT NULL,
                completed_time TIMESTAMP,
                status ENUM('pending', 'completed', 'cancelled') DEFAULT 'pending',
                priority ENUM('low', 'normal', 'high', 'urgent') DEFAULT 'normal',
                notes TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (hospitalisation_id) REFERENCES hospitalisations(id),
                FOREIGN KEY (assigned_nurse_id) REFERENCES users(id),
                FOREIGN KEY (created_by_id) REFERENCES users(id)
            )""",
            
            # Table des paiements de tests de laboratoire
            """CREATE TABLE IF NOT EXISTS lab_test_payments (
                id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
                lab_test_id BIGINT UNSIGNED NOT NULL,
                visit_id BIGINT UNSIGNED NOT NULL,
                amount DECIMAL(10,2) NOT NULL,
                payment_status ENUM('pending', 'paid', 'cancelled') DEFAULT 'pending',
                payment_date TIMESTAMP NULL,
                cashier_id BIGINT UNSIGNED NULL,
                payer_name VARCHAR(100),
                FOREIGN KEY (lab_test_id) REFERENCES lab_tests(id),
                FOREIGN KEY (visit_id) REFERENCES visits(id),
                FOREIGN KEY (cashier_id) REFERENCES users(id)
            )""",
            
            # Table des diagnostics préliminaires
            """CREATE TABLE IF NOT EXISTS preliminary_diagnoses (
                id INT AUTO_INCREMENT PRIMARY KEY,
                visit_id BIGINT UNSIGNED NOT NULL,
                nurse_id BIGINT UNSIGNED NOT NULL,
                doctor_id BIGINT UNSIGNED NOT NULL,
                symptoms TEXT NOT NULL,
                preliminary_diagnosis TEXT NOT NULL,
                notes TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                INDEX idx_visit_id (visit_id),
                INDEX idx_nurse_id (nurse_id),
                INDEX idx_doctor_id (doctor_id),
                FOREIGN KEY (visit_id) REFERENCES visits(id),
                FOREIGN KEY (nurse_id) REFERENCES users(id),
                FOREIGN KEY (doctor_id) REFERENCES users(id)
            )""",
            
            # Table des notifications
            """CREATE TABLE IF NOT EXISTS notifications (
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
            )""",
            
            # Table des sessions utilisateur
            """CREATE TABLE IF NOT EXISTS user_sessions (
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
            )""",
            
            # Table des logs d'activité
            """CREATE TABLE IF NOT EXISTS activity_logs (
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
            )""",
            
            # Table des alertes système
            """CREATE TABLE IF NOT EXISTS system_alerts (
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
            )"""
        ]
        
        execute_sql_commands(cursor, conn, new_tables, "Création des nouvelles tables")
        
        print("\n✅ Toutes les nouvelles tables ont été créées ou vérifiées !")
        
    except Exception as e:
        print(f"❌ Erreur inattendue: {e}")
        return False
        
    finally:
        if 'cursor' in locals():
            cursor.close()
        if 'conn' in locals():
            conn.close()
    
    return True

if __name__ == "__main__":
    success = update_database()
    if success:
        print("\n🎉 Mise à jour de la base de données terminée avec succès !")
    else:
        print("\n💥 Échec de la mise à jour de la base de données !")
