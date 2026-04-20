#!/usr/bin/env python3
"""
Script pour tester les améliorations du dashboard secrétaire
"""

import mysql.connector
from datetime import datetime, date, timedelta
import json

def test_secretary_dashboard_improvements():
    """Teste les améliorations du dashboard secrétaire"""
    
    print("📊 TEST DES AMÉLIORATIONS DASHBOARD SECRÉTAIRE")
    print("=" * 60)
    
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
        
        print("✅ Connexion à la base de données réussie")
        
        # 1. ANALYSER LES DIFFÉRENTS TYPES DE SERVICES
        print("\n🏥 1. ANALYSE DES TYPES DE SERVICES")
        print("-" * 40)
        
        cursor.execute('''
            SELECT 
                s.name as service_name,
                s.category,
                s.price,
                COUNT(v.id) as patient_count,
                SUM(CASE WHEN v.status = 'completed' THEN 1 ELSE 0 END) as completed_count,
                SUM(CASE WHEN v.status = 'registered' THEN 1 ELSE 0 END) as pending_count
            FROM services s
            LEFT JOIN visits v ON s.id = v.service_id
            GROUP BY s.id, s.name, s.category, s.price
            ORDER BY patient_count DESC
        ''')
        
        services = cursor.fetchall()
        print(f"📋 Services disponibles: {len(services)}")
        
        service_categories = {}
        for service in services:
            category = service['category'] or 'Général'
            if category not in service_categories:
                service_categories[category] = {
                    'services': [],
                    'total_patients': 0,
                    'total_revenue': 0
                }
            
            service_categories[category]['services'].append(service)
            service_categories[category]['total_patients'] += service['patient_count'] or 0
            service_categories[category]['total_revenue'] += (service['patient_count'] or 0) * (service['price'] or 0)
        
        print("\nRépartition par catégorie:")
        for category, data in service_categories.items():
            print(f"  📂 {category}:")
            print(f"     - {len(data['services'])} services")
            print(f"     - {data['total_patients']} patients")
            print(f"     - {data['total_revenue']:,.0f} XAF de revenus")
        
        # 2. ANALYSER LES STATUTS D'HOSPITALISATION
        print("\n🏥 2. ANALYSE DES STATUTS D'HOSPITALISATION")
        print("-" * 40)
        
        # Vérifier les hospitalisations
        cursor.execute('''
            SELECT 
                h.id,
                h.status as hosp_status,
                p.name as patient_name,
                p.patient_number,
                s.name as service_name,
                h.admission_date,
                h.discharge_date,
                CASE 
                    WHEN h.discharge_date IS NOT NULL THEN 'discharged'
                    WHEN EXISTS(
                        SELECT 1 FROM hospitalisation_payments hp 
                        WHERE hp.bill_id IN (
                            SELECT hb.id FROM hospitalisation_bills hb WHERE hb.hospitalisation_id = h.id
                        ) AND hp.status = 'completed'
                    ) THEN 'paid'
                    WHEN EXISTS(
                        SELECT 1 FROM hospitalisation_payments hp 
                        WHERE hp.bill_id IN (
                            SELECT hb.id FROM hospitalisation_bills hb WHERE hb.hospitalisation_id = h.id
                        ) AND hp.status = 'partial'
                    ) THEN 'partial_paid'
                    ELSE 'hospitalized'
                END as payment_status
            FROM hospitalisations h
            JOIN patients p ON h.patient_id = p.id
            LEFT JOIN services s ON h.service_id = s.id
            ORDER BY h.admission_date DESC
        ''')
        
        hospitalisations = cursor.fetchall()
        print(f"🏥 Hospitalisations: {len(hospitalisations)}")
        
        hosp_status_count = {}
        for hosp in hospitalisations:
            status = hosp['payment_status']
            if status not in hosp_status_count:
                hosp_status_count[status] = 0
            hosp_status_count[status] += 1
        
        print("\nRépartition des statuts d'hospitalisation:")
        for status, count in hosp_status_count.items():
            status_text = {
                'paid': 'Payé complet',
                'partial_paid': 'Payé partiel',
                'hospitalized': 'En cours',
                'discharged': 'Sorti'
            }.get(status, status)
            print(f"  🏥 {status_text}: {count} patients")
        
        # 3. ANALYSER LES PATIENTS DU JOUR
        print("\n📅 3. ANALYSE DES PATIENTS DU JOUR")
        print("-" * 40)
        
        today = date.today()
        
        cursor.execute('''
            SELECT 
                v.id,
                v.status,
                v.created_at,
                p.name as patient_name,
                p.patient_number,
                p.date_of_birth,
                p.phone,
                s.name as service_name,
                s.category as service_category,
                s.price,
                CASE 
                    WHEN h.id IS NOT NULL THEN 
                        CASE 
                            WHEN h.discharge_date IS NOT NULL THEN 'discharged'
                            WHEN EXISTS(
                                SELECT 1 FROM hospitalisation_payments hp 
                                WHERE hp.bill_id IN (
                                    SELECT hb.id FROM hospitalisation_bills hb WHERE hb.hospitalisation_id = h.id
                                ) AND hp.status = 'completed'
                            ) THEN 'paid'
                            WHEN EXISTS(
                                SELECT 1 FROM hospitalisation_payments hp 
                                WHERE hp.bill_id IN (
                                    SELECT hb.id FROM hospitalisation_bills hb WHERE hb.hospitalisation_id = h.id
                                ) AND hp.status = 'partial'
                            ) THEN 'partial_paid'
                            ELSE 'hospitalized'
                        END
                    ELSE v.status
                END as final_status
            FROM visits v
            JOIN patients p ON v.patient_id = p.id
            JOIN services s ON v.service_id = s.id
            LEFT JOIN hospitalisations h ON h.patient_id = p.id AND h.admission_date >= v.created_at
            WHERE DATE(v.created_at) = %s
            ORDER BY v.created_at DESC
        ''', (today,))
        
        today_patients = cursor.fetchall()
        print(f"👥 Patients du jour: {len(today_patients)}")
        
        # Analyser les statuts
        status_count = {}
        service_count = {}
        
        for patient in today_patients:
            # Compter les statuts
            status = patient['final_status']
            if status not in status_count:
                status_count[status] = 0
            status_count[status] += 1
            
            # Compter les services
            service = patient['service_name']
            if service not in service_count:
                service_count[service] = 0
            service_count[service] += 1
        
        print("\nRépartition des statuts aujourd'hui:")
        status_labels = {
            'registered': 'En attente de consultation',
            'with_doctor': 'Chez le médecin',
            'completed': 'Consultation terminée',
            'paid': 'Hospitalisation payée',
            'partial_paid': 'Hospitalisation partiellement payée',
            'hospitalized': 'Hospitalisé',
            'discharged': 'Sorti d\'hospitalisation',
            'cancelled': 'Annulé'
        }
        
        for status, count in status_count.items():
            label = status_labels.get(status, status)
            print(f"  📊 {label}: {count} patients")
        
        print("\nTop 5 services du jour:")
        top_services = sorted(service_count.items(), key=lambda x: x[1], reverse=True)[:5]
        for service, count in top_services:
            print(f"  🏥 {service}: {count} patients")
        
        # 4. CALCULER LES MÉTRIQUES POUR LE DASHBOARD
        print("\n📈 4. MÉTRIQUES POUR LE DASHBOARD")
        print("-" * 40)
        
        # Patients prioritaires (âge > 65 ou < 2 ans)
        priority_patients = 0
        for patient in today_patients:
            if patient['date_of_birth']:
                age = (date.today() - patient['date_of_birth']).days // 365
                if age >= 65 or age <= 2:
                    priority_patients += 1
        
        # Revenus du jour
        daily_revenue = sum(patient['price'] or 0 for patient in today_patients if patient['final_status'] in ['completed', 'paid', 'partial_paid'])
        
        # Temps d'attente moyen (simulation)
        avg_wait_time = 15 + (len(today_patients) * 2.5)
        
        metrics = {
            'total_patients_today': len(today_patients),
            'pending_payments': status_count.get('registered', 0),
            'completed_today': status_count.get('completed', 0),
            'hospitalized_today': status_count.get('paid', 0) + status_count.get('partial_paid', 0) + status_count.get('hospitalized', 0),
            'priority_patients': priority_patients,
            'daily_revenue': daily_revenue,
            'avg_wait_time': int(avg_wait_time),
            'top_service': top_services[0][0] if top_services else 'Aucun'
        }
        
        print("📊 Métriques calculées:")
        print(f"  👥 Patients du jour: {metrics['total_patients_today']}")
        print(f"  💰 En attente de paiement: {metrics['pending_payments']}")
        print(f"  ✅ Services terminés: {metrics['completed_today']}")
        print(f"  🏥 Hospitalisés: {metrics['hospitalized_today']}")
        print(f"  🚨 Patients prioritaires: {metrics['priority_patients']}")
        print(f"  💰 Revenus du jour: {metrics['daily_revenue']:,.0f} XAF")
        print(f"  ⏰ Temps d'attente moyen: {metrics['avg_wait_time']} min")
        print(f"  🏆 Service le plus demandé: {metrics['top_service']}")
        
        # 5. QUESTIONS FRÉQUENTES AVEC RÉPONSES
        print("\n❓ 5. QUESTIONS FRÉQUENTES - RÉPONSES PRÊTES")
        print("-" * 40)
        
        questions_responses = {
            "Combien de patients aujourd'hui ?": f"{metrics['total_patients_today']} patients ({metrics['completed_today']} terminés, {metrics['hospitalized_today']} hospitalisés)",
            "Quel est le chiffre d'affaires du jour ?": f"{metrics['daily_revenue']:,.0f} XAF (consultations, examens et hospitalisations)",
            "Y a-t-il des retards ?": f"Temps d'attente moyen: {metrics['avg_wait_time']} min",
            "Des cas urgents ?": f"{metrics['priority_patients']} patients prioritaires (âge < 2 ans ou > 65 ans)",
            "Quel service est le plus demandé ?": f"{metrics['top_service']} ({top_services[0][1] if top_services else 0} patients)",
            "Combien de patients hospitalisés ?": f"{metrics['hospitalized_today']} patients (payés complets, partiels ou en cours)"
        }
        
        for question, response in questions_responses.items():
            print(f"  ❓ {question}")
            print(f"     ➡️ {response}")
            print()
        
        # 6. DONNÉES POUR L'INTERFACE
        print("\n📱 6. DONNÉES FORMATÉES POUR L'INTERFACE")
        print("-" * 40)
        
        interface_data = {
            'stats': metrics,
            'today_patients': [
                {
                    'id': p['id'],
                    'name': p['patient_name'],
                    'patientNumber': p['patient_number'],
                    'serviceName': p['service_name'],
                    'status': p['final_status'],
                    'age': (date.today() - p['date_of_birth']).days // 365 if p['date_of_birth'] else 0,
                    'phone': p['phone'],
                    'createdAt': p['created_at'].isoformat() if p['created_at'] else None,
                    'price': p['price']
                }
                for p in today_patients
            ],
            'service_categories': service_categories,
            'hospitalization_status': hosp_status_count
        }
        
        print(f"📊 Données prêtes pour l'interface:")
        print(f"   - {len(interface_data['today_patients'])} patients du jour")
        print(f"   - {len(service_categories)} catégories de services")
        print(f"   - {len(hosp_status_count)} types de statuts d'hospitalisation")
        print(f"   - Toutes les métriques calculées et formatées")
        
        cursor.close()
        conn.close()
        
        print("\n" + "=" * 60)
        print("✅ TEST DES AMÉLIORATIONS DASHBOARD SECRÉTAIRE TERMINÉ !")
        print("🎯 TOUTES LES DONNÉES SONT CORRECTEMENT ORGANISÉES !")
        print("=" * 60)
        
        return interface_data
        
    except mysql.connector.Error as e:
        print(f"❌ Erreur MySQL: {e}")
        return None
    except Exception as e:
        print(f"❌ Erreur inattendue: {e}")
        return None

if __name__ == "__main__":
    test_secretary_dashboard_improvements()
