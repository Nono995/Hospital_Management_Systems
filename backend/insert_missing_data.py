#!/usr/bin/env python3
"""
Script pour insérer toutes les données manquantes
Basé sur le fichier schema.sql complet
"""

import mysql.connector
import json
from datetime import datetime
from config import DB_CONFIG

def insert_missing_data():
    """Insère toutes les données manquantes"""
    
    print("📊 Démarrage de l'insertion des données manquantes...")
    
    try:
        # Se connecter à la base de données
        conn = mysql.connector.connect(**DB_CONFIG)
        cursor = conn.cursor(dictionary=True)
        
        print("✅ Connexion à la base de données réussie")
        
        # 1. Insérer les types d'examens de laboratoire
        print("\n🧪 Insertion des types d'examens de laboratoire...")
        lab_test_types = [
            ('Numération Formule Sanguine', 'Analyse complète du sang', 15000),
            ('Glycémie', 'Mesure du taux de sucre dans le sang', 5000),
            ('Créatinine', 'Évaluation de la fonction rénale', 7000),
            ('Test de Paludisme', 'Recherche de parasites du paludisme', 5000),
            ('Groupe Sanguin Rhésus', 'Détermination du groupe sanguin', 8000),
            ('Temps de Saignement', 'Test de coagulation', 6000),
            ('VIH', 'Test de dépistage du VIH', 12000),
            ('Hépatite B', 'Recherche du virus de l\'hépatite B', 15000),
            ('Électrolytes', 'Mesure des électrolytes sanguins', 20000),
            ('Urée Sanguine', 'Mesure de l\'urée dans le sang', 8000)
        ]
        
        for name, description, price in lab_test_types:
            try:
                cursor.execute("""
                    INSERT IGNORE INTO lab_test_types (name, description, price) 
                    VALUES (%s, %s, %s)
                """, (name, description, price))
                conn.commit()
            except mysql.connector.Error as e:
                print(f"⚠ Erreur insertion lab_test_type {name}: {e}")
        
        print("✓ Types d'examens de laboratoire insérés")
        
        # 2. Insérer les chambres
        print("\n🏠 Insertion des chambres...")
        rooms = [
            ('Cardio-101', 'Cardiologie', 2, 25000, 'standard'),
            ('Cardio-102', 'Cardiologie', 1, 40000, 'vip'),
            ('Cardio-Suite', 'Cardiologie', 1, 75000, 'suite'),
            ('Ped-201', 'Pédiatrie', 4, 15000, 'standard'),
            ('Ped-202', 'Pédiatrie', 2, 30000, 'vip'),
            ('Chir-301', 'Chirurgie', 4, 30000, 'standard'),
            ('Chir-302', 'Chirurgie', 2, 50000, 'vip'),
            ('Chir-Suite', 'Chirurgie', 1, 100000, 'suite'),
            ('Mat-401', 'Maternité', 4, 20000, 'standard'),
            ('Mat-402', 'Maternité', 1, 45000, 'vip'),
            ('Rea-501', 'Réanimation', 4, 50000, 'standard'),
            ('Rea-502', 'Réanimation', 2, 75000, 'vip')
        ]
        
        for name, service, capacity, price_per_day, category in rooms:
            try:
                cursor.execute("""
                    INSERT IGNORE INTO rooms (name, service, capacity, price_per_day, category) 
                    VALUES (%s, %s, %s, %s, %s)
                """, (name, service, capacity, price_per_day, category))
                conn.commit()
            except mysql.connector.Error as e:
                print(f"⚠ Erreur insertion room {name}: {e}")
        
        print("✓ Chambres insérées")
        
        # 3. Insérer les lits
        print("\n🛏️ Insertion des lits...")
        beds = [
            (1, 'A', 0, 'Lit médical standard'),
            (1, 'B', 0, 'Lit médical standard'),
            (2, 'A', 5000, 'Lit électrique confort, TV privée'),
            (3, 'A', 10000, 'Lit premium électrique, TV, Minibar, Vue jardin'),
            (4, 'A', 0, 'Lit enfant standard'),
            (4, 'B', 0, 'Lit enfant standard'),
            (4, 'C', 0, 'Lit enfant standard'),
            (4, 'D', 0, 'Lit enfant standard'),
            (5, 'A', 3000, 'Lit enfant électrique, TV'),
            (5, 'B', 3000, 'Lit enfant électrique, TV'),
            (6, 'A', 0, 'Lit médical post-opératoire'),
            (6, 'B', 0, 'Lit médical post-opératoire'),
            (6, 'C', 0, 'Lit médical post-opératoire'),
            (6, 'D', 0, 'Lit médical post-opératoire'),
            (7, 'A', 5000, 'Lit électrique post-op confort'),
            (7, 'B', 5000, 'Lit électrique post-op confort'),
            (8, 'A', 15000, 'Lit premium post-op, équipement complet'),
            (9, 'A', 0, 'Lit maternité standard'),
            (9, 'B', 0, 'Lit maternité standard'),
            (9, 'C', 0, 'Lit maternité standard'),
            (9, 'D', 0, 'Lit maternité standard'),
            (10, 'A', 7000, 'Lit maternité premium, berceau luxe'),
            (11, 'A', 0, 'Lit médicalisé soins intensifs'),
            (11, 'B', 0, 'Lit médicalisé soins intensifs'),
            (11, 'C', 0, 'Lit médicalisé soins intensifs'),
            (11, 'D', 0, 'Lit médicalisé soins intensifs'),
            (12, 'A', 10000, 'Lit réa premium, monitoring avancé'),
            (12, 'B', 10000, 'Lit réa premium, monitoring avancé')
        ]
        
        for room_id, bed_number, additional_price, features in beds:
            try:
                cursor.execute("""
                    INSERT IGNORE INTO beds (room_id, bed_number, additional_price_per_day, features) 
                    VALUES (%s, %s, %s, %s)
                """, (room_id, bed_number, additional_price, features))
                conn.commit()
            except mysql.connector.Error as e:
                print(f"⚠ Erreur insertion bed {room_id}-{bed_number}: {e}")
        
        print("✓ Lits insérés")
        
        # 4. Insérer les services d'hospitalisation
        print("\n🏥 Insertion des services d'hospitalisation...")
        hosp_services = [
            ('Pose de Perfusion', 'Installation d\'une perfusion intraveineuse', 3000, 'nursing_care'),
            ('Pansement Simple', 'Changement de pansement basique', 2000, 'nursing_care'),
            ('Pansement Complexe', 'Soin de plaie complexe', 5000, 'nursing_care'),
            ('Injection IM/IV', 'Administration de médicament par injection', 2000, 'nursing_care'),
            ('Consultation Spécialiste', 'Visite d\'un médecin spécialiste', 15000, 'consultation'),
            ('ECG au lit', 'Électrocardiogramme en chambre', 12000, 'medical_act'),
            ('Oxygénothérapie', 'Administration d\'oxygène', 8000, 'medical_act'),
            ('Kinésithérapie en chambre', 'Séance de kinésithérapie', 12000, 'medical_act'),
            ('Aspiration bronchique', 'Aspiration des sécrétions bronchiques', 5000, 'nursing_care'),
            ('Surveillance intensive', 'Surveillance rapprochée sur 24h', 20000, 'nursing_care')
        ]
        
        for name, description, price, category in hosp_services:
            try:
                cursor.execute("""
                    INSERT IGNORE INTO hospitalisation_services (name, description, price, category) 
                    VALUES (%s, %s, %s, %s)
                """, (name, description, price, category))
                conn.commit()
            except mysql.connector.Error as e:
                print(f"⚠ Erreur insertion hosp_service {name}: {e}")
        
        print("✓ Services d'hospitalisation insérés")
        
        # 5. Mettre à jour les paramètres utilisateur existants
        print("\n⚙️ Mise à jour des paramètres utilisateur...")
        
        # Vérifier si les colonnes existent dans user_settings
        cursor.execute("DESCRIBE user_settings")
        existing_columns = [row['Field'] for row in cursor.fetchall()]
        
        # Ajouter les colonnes manquantes
        new_columns = [
            ("specialization", "VARCHAR(100)"),
            ("department", "VARCHAR(100)"),
            ("license_number", "VARCHAR(50)"),
            ("signature", "TEXT"),
            ("avatar_url", "VARCHAR(500)")
        ]
        
        for column_name, column_type in new_columns:
            if column_name not in existing_columns:
                try:
                    cursor.execute(f"ALTER TABLE user_settings ADD COLUMN {column_name} {column_type}")
                    conn.commit()
                    print(f"✓ Colonne {column_name} ajoutée à user_settings")
                except mysql.connector.Error as e:
                    print(f"⚠ Erreur ajout colonne {column_name}: {e}")
        
        # Mettre à jour les paramètres utilisateur avec les nouvelles données
        user_updates = [
            (1, 'Administration', 'Direction', 'ADM-2024-001', 'Admin Principal\nDirecteur Général\nHôpital Central'),
            (2, 'Médecine Générale', 'Consultation', 'MD-2024-001', 'Dr. Nono\nMédecin Généraliste\nOrdre des Médecins N° MD-2024-001\nHôpital Central de Kinshasa'),
            (3, 'Cardiologie', 'Consultation', 'MD-2024-002', 'Dr. Jean Michel\nMédecin Cardiologue\nOrdre des Médecins N° MD-2024-002\nHôpital Central de Kinshasa'),
            (4, 'Soins Infirmiers', 'Hospitalisation', 'INF-2024-001', None),
            (5, 'Secrétariat Médical', 'Accueil', 'SEC-2024-001', None),
            (6, 'Gestion Financière', 'Caisse', 'CASH-2024-001', None),
            (7, 'Analyses Médicales', 'Laboratoire', 'LAB-2024-001', None),
            (8, 'Pharmacie Hospitalière', 'Pharmacie', 'PHARM-2024-001', None)
        ]
        
        for user_id, specialization, department, license_number, signature in user_updates:
            try:
                cursor.execute("""
                    UPDATE user_settings 
                    SET specialization = %s, department = %s, license_number = %s, signature = %s
                    WHERE user_id = %s
                """, (specialization, department, license_number, signature, user_id))
                conn.commit()
            except mysql.connector.Error as e:
                print(f"⚠ Erreur mise à jour user {user_id}: {e}")
        
        print("✓ Paramètres utilisateur mis à jour")
        
        # 6. Insérer des notifications de test
        print("\n🔔 Insertion des notifications de test...")
        notifications = [
            (2, 'info', 'patient', 'Nouveau patient assigné', 'Le patient Marie Dupont vous a été assigné pour consultation.', 'normal', '{"patient_id": 1, "appointment_time": "2024-01-20 10:00:00"}'),
            (2, 'warning', 'lab_result', 'Résultat critique', 'Résultat de glycémie critique pour le patient Jean Martin (2.5 g/L).', 'high', '{"patient_id": 2, "test_id": 1, "value": "2.5", "normal_range": "0.7-1.1"}'),
            (2, 'success', 'prescription', 'Prescription dispensée', 'La prescription pour Paul Durand a été dispensée par la pharmacie.', 'normal', '{"patient_id": 3, "prescription_id": 1}'),
            (2, 'urgent', 'alert', 'Patient en urgence', 'Patient en salle d\'attente présente des signes de détresse.', 'critical', '{"patient_id": 5, "symptoms": "détresse respiratoire"}'),
            (3, 'urgent', 'alert', 'Patient en détresse', 'Patient en chambre 101-A présente des signes de détresse respiratoire.', 'critical', '{"room": "101-A", "patient_id": 4, "vital_signs": "critical"}'),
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
                print(f"⚠ Erreur insertion notification: {e}")
        
        print("✓ Notifications de test insérées")
        
        # 7. Insérer des alertes système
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
                print(f"⚠ Erreur insertion system_alert: {e}")
        
        print("✓ Alertes système insérées")
        
        # 8. Créer les index manquants
        print("\n📊 Création des index d'optimisation...")
        indexes = [
            "CREATE INDEX IF NOT EXISTS idx_hospitalisations_visit ON hospitalisations(visit_id)",
            "CREATE INDEX IF NOT EXISTS idx_hospitalisations_doctor ON hospitalisations(doctor_id)",
            "CREATE INDEX IF NOT EXISTS idx_hospitalisations_status ON hospitalisations(status)",
            "CREATE INDEX IF NOT EXISTS idx_care_notes_hosp ON care_notes(hospitalisation_id)",
            "CREATE INDEX IF NOT EXISTS idx_beds_status ON beds(status)",
            "CREATE INDEX IF NOT EXISTS idx_lab_tests_visit ON lab_tests(visit_id)",
            "CREATE INDEX IF NOT EXISTS idx_lab_tests_hosp ON lab_tests(hospitalisation_id)",
            "CREATE INDEX IF NOT EXISTS idx_lab_tests_type ON lab_tests(test_type_id)",
            "CREATE INDEX IF NOT EXISTS idx_lab_tests_status ON lab_tests(status)",
            "CREATE INDEX IF NOT EXISTS idx_hosp_bills_status ON hospitalisation_bills(status)",
            "CREATE INDEX IF NOT EXISTS idx_bill_items_type ON hospitalisation_bill_items(service_type)",
            "CREATE INDEX IF NOT EXISTS idx_hosp_payments_bill ON hospitalisation_payments(bill_id)",
            "CREATE INDEX IF NOT EXISTS idx_nurse_assignments_nurse ON nurse_assignments(nurse_id)",
            "CREATE INDEX IF NOT EXISTS idx_nurse_assignments_hosp ON nurse_assignments(hospitalisation_id)",
            "CREATE INDEX IF NOT EXISTS idx_nurse_assignments_status ON nurse_assignments(status)",
            "CREATE INDEX IF NOT EXISTS idx_nursing_followups_hosp ON nursing_followups(hospitalisation_id)",
            "CREATE INDEX IF NOT EXISTS idx_nursing_followups_nurse ON nursing_followups(nurse_id)",
            "CREATE INDEX IF NOT EXISTS idx_nursing_tasks_hosp ON nursing_tasks(hospitalisation_id)",
            "CREATE INDEX IF NOT EXISTS idx_nursing_tasks_nurse ON nursing_tasks(assigned_nurse_id)",
            "CREATE INDEX IF NOT EXISTS idx_nursing_tasks_status ON nursing_tasks(status)"
        ]
        
        for index_sql in indexes:
            try:
                cursor.execute(index_sql)
                conn.commit()
            except mysql.connector.Error as e:
                if "already exists" not in str(e).lower():
                    print(f"⚠ Erreur création index: {e}")
        
        print("✓ Index d'optimisation créés")
        
        print("\n✅ Toutes les données manquantes ont été insérées avec succès !")
        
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
    success = insert_missing_data()
    if success:
        print("\n🎉 Insertion des données terminée avec succès !")
    else:
        print("\n💥 Échec de l'insertion des données !")
