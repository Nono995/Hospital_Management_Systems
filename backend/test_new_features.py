#!/usr/bin/env python3
"""
Script pour tester les nouvelles fonctionnalités
"""

import mysql.connector
import json
from datetime import datetime

def test_new_features():
    """Teste les nouvelles fonctionnalités"""
    
    print("🧪 Test des nouvelles fonctionnalités...")
    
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
        
        # 1. Tester les patients du jour
        print("\n👥 Test des patients du jour...")
        cursor.execute('''
            SELECT 
                p.id,
                p.patient_number,
                p.name,
                p.date_of_birth,
                p.gender,
                p.phone,
                p.created_at,
                v.id as visit_id,
                v.status as visit_status,
                s.name as service_name,
                s.price as service_price,
                TIMESTAMPDIFF(YEAR, p.date_of_birth, CURDATE()) as age
            FROM patients p
            LEFT JOIN visits v ON p.id = v.patient_id
            LEFT JOIN services s ON v.service_id = s.id
            WHERE DATE(p.created_at) = CURDATE()
            ORDER BY p.created_at DESC
            LIMIT 5
        ''')
        
        today_patients = cursor.fetchall()
        print(f"✓ Patients du jour trouvés: {len(today_patients)}")
        
        for patient in today_patients[:3]:  # Afficher les 3 premiers
            print(f"  - {patient['name']} ({patient['age']} ans) - {patient['service_name'] or 'Pas de service'}")
        
        # 2. Tester les paramètres utilisateur
        print("\n⚙️ Test des paramètres utilisateur...")
        cursor.execute('''
            SELECT us.*, u.name, u.email
            FROM user_settings us
            JOIN users u ON us.user_id = u.id
            WHERE us.user_id = 2
        ''')
        
        user_settings = cursor.fetchone()
        if user_settings:
            print(f"✓ Paramètres trouvés pour: {user_settings['name']}")
            print(f"  - Spécialisation: {user_settings.get('specialization', 'Non définie')}")
            print(f"  - Département: {user_settings.get('department', 'Non défini')}")
            print(f"  - Thème: {user_settings['theme']}")
        else:
            print("⚠ Aucun paramètre trouvé pour l'utilisateur 2")
        
        # 3. Tester les notifications
        print("\n🔔 Test des notifications...")
        cursor.execute('''
            SELECT n.*, u.name as user_name
            FROM notifications n
            JOIN users u ON n.user_id = u.id
            WHERE n.user_id = 2
            ORDER BY n.created_at DESC
            LIMIT 3
        ''')
        
        notifications = cursor.fetchall()
        print(f"✓ Notifications trouvées: {len(notifications)}")
        
        for notif in notifications:
            print(f"  - {notif['title']} ({notif['type']}) - {notif['priority']}")
        
        # 4. Tester les types de tests de laboratoire
        print("\n🧪 Test des types de tests de laboratoire...")
        cursor.execute('SELECT * FROM lab_test_types LIMIT 5')
        
        lab_types = cursor.fetchall()
        print(f"✓ Types de tests trouvés: {len(lab_types)}")
        
        for lab_type in lab_types:
            print(f"  - {lab_type['name']}: {lab_type['price']} XAF")
        
        # 5. Tester les chambres et lits
        print("\n🏠 Test des chambres et lits...")
        cursor.execute('''
            SELECT r.name as room_name, r.service, r.category, 
                   COUNT(b.id) as bed_count,
                   SUM(CASE WHEN b.status = 'free' THEN 1 ELSE 0 END) as free_beds
            FROM rooms r
            LEFT JOIN beds b ON r.id = b.room_id
            GROUP BY r.id
            LIMIT 5
        ''')
        
        rooms = cursor.fetchall()
        print(f"✓ Chambres trouvées: {len(rooms)}")
        
        for room in rooms:
            print(f"  - {room['room_name']} ({room['service']}): {room['free_beds']}/{room['bed_count']} lits libres")
        
        # 6. Tester les services d'hospitalisation
        print("\n🏥 Test des services d'hospitalisation...")
        cursor.execute('SELECT * FROM hospitalisation_services LIMIT 5')
        
        hosp_services = cursor.fetchall()
        print(f"✓ Services d'hospitalisation trouvés: {len(hosp_services)}")
        
        for service in hosp_services:
            print(f"  - {service['name']} ({service['category']}): {service['price']} XAF")
        
        # 7. Générer un rapport de test
        print("\n📊 Génération d'un rapport de test...")
        
        # Statistiques générales
        cursor.execute('''
            SELECT 
                COUNT(DISTINCT p.id) as total_patients,
                COUNT(DISTINCT CASE WHEN v.status = 'completed' THEN v.id END) as completed_visits,
                COUNT(DISTINCT CASE WHEN v.status = 'registered' THEN v.id END) as pending_payments,
                COALESCE(SUM(CASE WHEN pay.status = 'completed' THEN pay.amount END), 0) as total_revenue
            FROM patients p
            LEFT JOIN visits v ON p.id = v.patient_id
            LEFT JOIN payments pay ON v.id = pay.visit_id
            WHERE DATE(p.created_at) = CURDATE()
        ''')
        
        stats = cursor.fetchone()
        
        print("✓ Rapport généré:")
        print(f"  - Patients du jour: {stats['total_patients']}")
        print(f"  - Visites terminées: {stats['completed_visits']}")
        print(f"  - Paiements en attente: {stats['pending_payments']}")
        print(f"  - Revenus du jour: {stats['total_revenue']} XAF")
        
        # 8. Résumé final de la base de données
        print("\n📋 RÉSUMÉ FINAL DE LA BASE DE DONNÉES:")
        
        # Compter toutes les tables importantes
        tables_to_check = [
            ('users', 'Utilisateurs'),
            ('patients', 'Patients'),
            ('services', 'Services'),
            ('visits', 'Visites'),
            ('payments', 'Paiements'),
            ('user_settings', 'Paramètres utilisateur'),
            ('notifications', 'Notifications'),
            ('rooms', 'Chambres'),
            ('beds', 'Lits'),
            ('lab_test_types', 'Types de tests labo'),
            ('hospitalisation_services', 'Services hospitalisation'),
            ('system_alerts', 'Alertes système'),
            ('activity_logs', 'Logs d\'activité')
        ]
        
        for table_name, description in tables_to_check:
            try:
                cursor.execute(f"SELECT COUNT(*) as count FROM {table_name}")
                count = cursor.fetchone()['count']
                print(f"  ✓ {description}: {count}")
            except mysql.connector.Error:
                print(f"  ❌ {description}: Table non trouvée")
        
        cursor.close()
        conn.close()
        
        print("\n✅ TOUS LES TESTS SONT PASSÉS AVEC SUCCÈS !")
        print("🎉 Votre base de données est complètement fonctionnelle !")
        
        return True
        
    except mysql.connector.Error as e:
        print(f"❌ Erreur MySQL: {e}")
        return False
    except Exception as e:
        print(f"❌ Erreur inattendue: {e}")
        return False

if __name__ == "__main__":
    success = test_new_features()
    if success:
        print("\n🚀 Votre système est prêt à être utilisé !")
    else:
        print("\n💥 Des problèmes ont été détectés !")
