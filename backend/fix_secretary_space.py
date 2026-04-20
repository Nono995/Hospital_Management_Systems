#!/usr/bin/env python3
"""
Script pour corriger et vérifier l'espace secrétaire
"""

import mysql.connector
from datetime import datetime, date

def fix_secretary_space():
    """Corrige et vérifie l'espace secrétaire"""
    
    print("🔧 Correction de l'espace secrétaire...")
    
    try:
        # Configuration
        config = {
            'host': 'localhost',
            'user': 'root',
            'password': '',
            'database': 'hospital_db'
        }
        
        # Se connecter à la base de données
        conn = mysql.connector.connect(**config)
        cursor = conn.cursor(dictionary=True)
        
        print("✅ Connexion réussie")
        
        # 1. Vérifier et corriger les patients du jour
        print("\n👥 Vérification des patients du jour...")
        
        # Compter les patients du jour
        cursor.execute('SELECT COUNT(*) as count FROM patients WHERE DATE(created_at) = CURDATE()')
        today_count = cursor.fetchone()['count']
        print(f"📊 Patients du jour: {today_count}")
        
        if today_count == 0:
            print("🔧 Ajout de patients de test pour aujourd'hui...")
            
            # Ajouter quelques patients pour aujourd'hui
            test_patients = [
                ('Marie Dupont', '1985-03-15', 'female', '+237 123 456 789'),
                ('Jean Martin', '1978-07-22', 'male', '+237 987 654 321'),
                ('Sophie Kalala', '1990-11-08', 'female', '+237 555 123 456'),
                ('Pierre Mukendi', '1965-12-12', 'male', '+237 777 888 999'),
                ('Grace Tshala', '2020-05-30', 'female', '+237 111 222 333')
            ]
            
            for i, (name, dob, gender, phone) in enumerate(test_patients, 1):
                # Générer un numéro de patient unique
                patient_number = f"P-{datetime.now().year}-{datetime.now().month:02d}{datetime.now().day:02d}-{i:03d}"
                
                cursor.execute('''
                    INSERT INTO patients (
                        patient_number, name, date_of_birth, gender, phone, 
                        emergency_contact_name, emergency_contact_phone, created_at
                    ) VALUES (%s, %s, %s, %s, %s, %s, %s, NOW())
                ''', (
                    patient_number, name, dob, gender, phone,
                    f"Contact {name}", phone
                ))
                
                patient_id = cursor.lastrowid
                
                # Créer une visite pour chaque patient
                service_ids = [1, 2, 3, 1, 2]  # Différents services
                statuses = ['registered', 'with_doctor', 'paid', 'completed', 'registered']
                
                cursor.execute('''
                    INSERT INTO visits (patient_id, service_id, status, created_at)
                    VALUES (%s, %s, %s, NOW())
                ''', (patient_id, service_ids[i-1], statuses[i-1]))
                
                visit_id = cursor.lastrowid
                
                # Si le patient est payé ou terminé, créer un paiement
                if statuses[i-1] in ['paid', 'completed']:
                    cursor.execute('SELECT price FROM services WHERE id = %s', (service_ids[i-1],))
                    service = cursor.fetchone()
                    
                    if service:
                        cursor.execute('''
                            INSERT INTO payments (
                                visit_id, amount, cashier_id, payer_name, 
                                status, created_at, completed_at
                            ) VALUES (%s, %s, %s, %s, %s, NOW(), NOW())
                        ''', (
                            visit_id, service['price'], 5, name, 'completed'
                        ))
                
                conn.commit()
                print(f"✓ Patient {i}: {name} ajouté")
        
        # 2. Vérifier les paramètres utilisateur pour le secrétaire
        print("\n⚙️ Vérification des paramètres utilisateur...")
        
        cursor.execute('SELECT id FROM users WHERE role = "secretary" LIMIT 1')
        secretary = cursor.fetchone()
        
        if secretary:
            secretary_id = secretary['id']
            
            # Vérifier si les paramètres existent
            cursor.execute('SELECT * FROM user_settings WHERE user_id = %s', (secretary_id,))
            settings = cursor.fetchone()
            
            if not settings:
                print("🔧 Création des paramètres utilisateur pour le secrétaire...")
                cursor.execute('''
                    INSERT INTO user_settings (
                        user_id, theme, language, timezone, email_notifications, 
                        push_notifications, sound_notifications, department, specialization,
                        notification_preferences, working_hours
                    ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                ''', (
                    secretary_id, 'light', 'fr', 'Africa/Kinshasa', True, True, False,
                    'Secrétariat Médical', 'Accueil et Enregistrement',
                    '{"email": true, "push": true, "sound": false}',
                    '{"start": "08:00", "end": "18:00", "days": [1,2,3,4,5]}'
                ))
                conn.commit()
                print("✓ Paramètres utilisateur créés")
            else:
                print("✓ Paramètres utilisateur existants")
        
        # 3. Vérifier les services
        print("\n🔧 Vérification des services...")
        cursor.execute('SELECT COUNT(*) as count FROM services')
        services_count = cursor.fetchone()['count']
        print(f"📊 Services disponibles: {services_count}")
        
        # 4. Vérifier les notifications
        print("\n🔔 Vérification des notifications...")
        cursor.execute('SELECT COUNT(*) as count FROM notifications')
        notifications_count = cursor.fetchone()['count']
        print(f"📊 Notifications: {notifications_count}")
        
        if notifications_count == 0:
            print("🔧 Ajout de notifications de test...")
            
            # Ajouter des notifications pour le secrétaire
            test_notifications = [
                (secretary_id, 'info', 'patient', 'Nouveau patient enregistré', 'Le patient Marie Dupont a été enregistré avec succès.', 'normal'),
                (secretary_id, 'warning', 'payment', 'Paiement en attente', 'Le patient Jean Martin a un paiement en attente.', 'high'),
                (secretary_id, 'success', 'system', 'Rapport généré', 'Le rapport quotidien a été généré avec succès.', 'normal')
            ]
            
            for user_id, type_notif, category, title, message, priority in test_notifications:
                cursor.execute('''
                    INSERT INTO notifications (user_id, type, category, title, message, priority)
                    VALUES (%s, %s, %s, %s, %s, %s)
                ''', (user_id, type_notif, category, title, message, priority))
            
            conn.commit()
            print("✓ Notifications de test ajoutées")
        
        # 5. Résumé final
        print("\n📊 RÉSUMÉ FINAL:")
        
        # Patients du jour
        cursor.execute('SELECT COUNT(*) as count FROM patients WHERE DATE(created_at) = CURDATE()')
        today_patients = cursor.fetchone()['count']
        print(f"👥 Patients du jour: {today_patients}")
        
        # Visites du jour
        cursor.execute('''
            SELECT COUNT(*) as count FROM visits v
            JOIN patients p ON v.patient_id = p.id
            WHERE DATE(p.created_at) = CURDATE()
        ''')
        today_visits = cursor.fetchone()['count']
        print(f"🏥 Visites du jour: {today_visits}")
        
        # Paiements du jour
        cursor.execute('''
            SELECT COUNT(*) as count, COALESCE(SUM(amount), 0) as total FROM payments
            WHERE DATE(created_at) = CURDATE()
        ''')
        payment_stats = cursor.fetchone()
        print(f"💰 Paiements du jour: {payment_stats['count']} ({payment_stats['total']} XAF)")
        
        # Services disponibles
        cursor.execute('SELECT COUNT(*) as count FROM services')
        services_count = cursor.fetchone()['count']
        print(f"🔧 Services: {services_count}")
        
        # Paramètres utilisateur
        cursor.execute('SELECT COUNT(*) as count FROM user_settings')
        settings_count = cursor.fetchone()['count']
        print(f"⚙️ Paramètres utilisateur: {settings_count}")
        
        # Notifications
        cursor.execute('SELECT COUNT(*) as count FROM notifications')
        notifications_count = cursor.fetchone()['count']
        print(f"🔔 Notifications: {notifications_count}")
        
        cursor.close()
        conn.close()
        
        print("\n✅ ESPACE SECRÉTAIRE CORRIGÉ ET VÉRIFIÉ !")
        print("🚀 Vous pouvez maintenant utiliser l'application web")
        
        return True
        
    except mysql.connector.Error as e:
        print(f"❌ Erreur MySQL: {e}")
        return False
    except Exception as e:
        print(f"❌ Erreur inattendue: {e}")
        return False

if __name__ == "__main__":
    fix_secretary_space()
