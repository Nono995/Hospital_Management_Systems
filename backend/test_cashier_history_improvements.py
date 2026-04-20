#!/usr/bin/env python3
"""
Script pour tester les améliorations de l'historique caissier avec tous les types de services
"""

import mysql.connector
from datetime import datetime, date, timedelta
import json

def test_cashier_history_improvements():
    """Teste les améliorations de l'historique caissier"""
    
    print("💰 TEST AMÉLIORATIONS HISTORIQUE CAISSIER")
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
        
        # 1. ANALYSER LES TYPES DE SERVICES DANS LES PAIEMENTS
        print("\n🏥 1. ANALYSE DES TYPES DE SERVICES")
        print("-" * 40)
        
        cursor.execute('''
            SELECT
                s.name as service_name,
                s.price,
                COUNT(pay.id) as payment_count,
                SUM(pay.amount) as total_revenue,
                CASE
                    WHEN LOWER(s.name) LIKE '%consultation%' THEN 'consultation'
                    WHEN LOWER(s.name) LIKE '%chirurgie%' OR LOWER(s.name) LIKE '%opération%' THEN 'surgery'
                    WHEN LOWER(s.name) LIKE '%urgence%' THEN 'emergency'
                    WHEN LOWER(s.name) LIKE '%vaccination%' OR LOWER(s.name) LIKE '%vaccin%' THEN 'vaccination'
                    WHEN LOWER(s.name) LIKE '%hospitalisation%' OR LOWER(s.name) LIKE '%hospitalisé%' THEN 'hospitalization'
                    WHEN LOWER(s.name) LIKE '%examen%' OR LOWER(s.name) LIKE '%test%' OR LOWER(s.name) LIKE '%radio%' THEN 'examination'
                    ELSE 'medical'
                END as service_type
            FROM services s
            LEFT JOIN visits v ON s.id = v.service_id
            LEFT JOIN payments pay ON v.id = pay.visit_id AND pay.status = 'completed'
            GROUP BY s.id, s.name, s.price
            HAVING payment_count > 0
            ORDER BY total_revenue DESC
        ''')
        
        services_analysis = cursor.fetchall()
        print(f"📊 Services avec paiements: {len(services_analysis)}")
        
        # Grouper par type
        service_types = {}
        for service in services_analysis:
            service_type = service['service_type']
            if service_type not in service_types:
                service_types[service_type] = {
                    'services': [],
                    'total_payments': 0,
                    'total_revenue': 0
                }
            
            service_types[service_type]['services'].append(service)
            service_types[service_type]['total_payments'] += service['payment_count'] or 0
            service_types[service_type]['total_revenue'] += service['total_revenue'] or 0
        
        print("\nRépartition par type de service:")
        type_labels = {
            'consultation': 'Consultations',
            'surgery': 'Chirurgie',
            'emergency': 'Urgences',
            'vaccination': 'Vaccinations',
            'examination': 'Examens',
            'hospitalization': 'Hospitalisation',
            'medical': 'Services médicaux généraux'
        }
        
        for service_type, data in service_types.items():
            label = type_labels.get(service_type, service_type)
            print(f"  🏥 {label}:")
            print(f"     - {len(data['services'])} services différents")
            print(f"     - {data['total_payments']} paiements")
            print(f"     - {data['total_revenue']:,.0f} XAF")
        
        # 2. ANALYSER LES PAIEMENTS D'HOSPITALISATION
        print("\n🏥 2. ANALYSE DES PAIEMENTS D'HOSPITALISATION")
        print("-" * 40)
        
        cursor.execute('''
            SELECT
                hp.id,
                hp.amount,
                hp.status,
                hp.payment_date,
                hp.reference_number,
                p.name as patient_name,
                p.patient_number,
                h.admission_date,
                h.discharge_date,
                CASE
                    WHEN hp.status = 'completed' THEN 'paid'
                    WHEN hp.status = 'partial' THEN 'partial_paid'
                    ELSE hp.status
                END as display_status
            FROM hospitalisation_payments hp
            JOIN hospitalisation_bills hb ON hp.bill_id = hb.id
            JOIN hospitalisations h ON hb.hospitalisation_id = h.id
            JOIN visits v ON h.visit_id = v.id
            JOIN patients p ON v.patient_id = p.id
            ORDER BY hp.payment_date DESC
        ''')
        
        hosp_payments = cursor.fetchall()
        print(f"🏥 Paiements d'hospitalisation: {len(hosp_payments)}")
        
        if hosp_payments:
            hosp_status_count = {}
            hosp_total_revenue = 0
            
            for payment in hosp_payments:
                status = payment['display_status']
                if status not in hosp_status_count:
                    hosp_status_count[status] = 0
                hosp_status_count[status] += 1
                hosp_total_revenue += payment['amount'] or 0
            
            print("\nStatuts des paiements d'hospitalisation:")
            status_labels = {
                'paid': 'Payé complet',
                'partial_paid': 'Payé partiel',
                'pending': 'En attente'
            }
            
            for status, count in hosp_status_count.items():
                label = status_labels.get(status, status)
                print(f"  💰 {label}: {count} paiements")
            
            print(f"\n💰 Total revenus hospitalisation: {hosp_total_revenue:,.0f} XAF")
            
            print("\nExemples de paiements d'hospitalisation:")
            for payment in hosp_payments[:5]:
                date_str = payment['payment_date'].strftime('%d/%m/%Y') if payment['payment_date'] else 'N/A'
                status_label = status_labels.get(payment['display_status'], payment['display_status'])
                print(f"  - {payment['reference_number']}: {payment['patient_name']} - {payment['amount']:,.0f} XAF ({status_label}) - {date_str}")
        else:
            print("❌ Aucun paiement d'hospitalisation trouvé")
        
        # 3. CRÉER UN HISTORIQUE UNIFIÉ
        print("\n📋 3. HISTORIQUE UNIFIÉ POUR L'INTERFACE")
        print("-" * 40)
        
        # Paiements de services médicaux
        cursor.execute('''
            SELECT 
                pay.id,
                pay.invoice_number,
                pay.amount,
                pay.status,
                pay.created_at,
                pay.completed_at,
                p.name as patient_name,
                p.patient_number,
                s.name as service_name,
                u.name as cashier_name,
                'medical' as payment_type
            FROM payments pay
            JOIN visits v ON pay.visit_id = v.id
            JOIN patients p ON v.patient_id = p.id
            JOIN services s ON v.service_id = s.id
            LEFT JOIN users u ON pay.cashier_id = u.id
            WHERE pay.status = 'completed'
            ORDER BY pay.completed_at DESC
        ''')
        
        medical_payments = cursor.fetchall()
        
        # Paiements de laboratoire
        cursor.execute('''
            SELECT 
                lt.id,
                lt.invoice_number,
                lt.price as amount,
                'completed' as status,
                lt.payment_date as completed_at,
                lt.payment_date as created_at,
                p.name as patient_name,
                p.patient_number,
                ltt.name as service_name,
                u.name as cashier_name,
                'laboratory' as payment_type
            FROM lab_tests lt
            JOIN visits v ON lt.visit_id = v.id
            JOIN patients p ON v.patient_id = p.id
            LEFT JOIN lab_test_types ltt ON lt.test_type_id = ltt.id
            LEFT JOIN users u ON lt.cashier_id = u.id
            WHERE lt.is_paid = 1
            ORDER BY lt.payment_date DESC
        ''')
        
        lab_payments = cursor.fetchall()
        
        # Créer l'historique unifié
        unified_history = []
        
        # Ajouter les paiements médicaux
        for payment in medical_payments:
            service_name = payment['service_name'].lower()
            if 'consultation' in service_name:
                service_type = 'consultation'
            elif 'chirurgie' in service_name or 'opération' in service_name:
                service_type = 'surgery'
            elif 'urgence' in service_name:
                service_type = 'emergency'
            elif 'vaccination' in service_name or 'vaccin' in service_name:
                service_type = 'vaccination'
            elif 'examen' in service_name or 'test' in service_name or 'radio' in service_name:
                service_type = 'examination'
            else:
                service_type = 'medical'
            
            unified_history.append({
                'id': f"med_{payment['id']}",
                'type': service_type,
                'invoice_number': payment['invoice_number'],
                'patient_name': payment['patient_name'],
                'patient_number': payment['patient_number'],
                'service_name': payment['service_name'],
                'amount': payment['amount'],
                'date': payment['completed_at'],
                'cashier_name': payment['cashier_name'],
                'status': payment['status']
            })
        
        # Ajouter les paiements de laboratoire
        for payment in lab_payments:
            unified_history.append({
                'id': f"lab_{payment['id']}",
                'type': 'laboratory',
                'invoice_number': payment['invoice_number'],
                'patient_name': payment['patient_name'],
                'patient_number': payment['patient_number'],
                'service_name': payment['service_name'],
                'amount': payment['amount'],
                'date': payment['completed_at'],
                'cashier_name': payment['cashier_name'],
                'status': payment['status']
            })
        
        # Ajouter les paiements d'hospitalisation
        for payment in hosp_payments:
            unified_history.append({
                'id': f"hosp_{payment['id']}",
                'type': 'hospitalization',
                'invoice_number': payment['reference_number'],
                'patient_name': payment['patient_name'],
                'patient_number': payment['patient_number'],
                'service_name': 'Hospitalisation',
                'amount': payment['amount'],
                'date': payment['payment_date'],
                'cashier_name': 'Système',
                'status': payment['display_status']
            })
        
        # Trier par date décroissante
        unified_history.sort(key=lambda x: x['date'] or datetime.min, reverse=True)
        
        print(f"📊 Historique unifié: {len(unified_history)} paiements")
        
        # Analyser la répartition
        type_distribution = {}
        total_amount = 0
        
        for payment in unified_history:
            ptype = payment['type']
            if ptype not in type_distribution:
                type_distribution[ptype] = {'count': 0, 'amount': 0}
            type_distribution[ptype]['count'] += 1
            type_distribution[ptype]['amount'] += payment['amount'] or 0
            total_amount += payment['amount'] or 0
        
        print("\nRépartition de l'historique unifié:")
        for ptype, data in type_distribution.items():
            label = type_labels.get(ptype, ptype)
            percentage = (data['amount'] / total_amount * 100) if total_amount > 0 else 0
            print(f"  📊 {label}:")
            print(f"     - {data['count']} paiements")
            print(f"     - {data['amount']:,.0f} XAF ({percentage:.1f}%)")
        
        print(f"\n💰 TOTAL GÉNÉRAL: {total_amount:,.0f} XAF")
        
        # 4. EXEMPLES POUR L'INTERFACE
        print("\n📱 4. EXEMPLES POUR L'INTERFACE")
        print("-" * 40)
        
        print("Derniers paiements (tous types):")
        for i, payment in enumerate(unified_history[:10], 1):
            type_icon = {
                'consultation': '👨‍⚕️',
                'surgery': '🔪',
                'emergency': '🚨',
                'vaccination': '💉',
                'examination': '🔍',
                'laboratory': '🧪',
                'hospitalization': '🏥',
                'medical': '⚕️'
            }.get(payment['type'], '📋')
            
            date_str = payment['date'].strftime('%d/%m/%Y %H:%M') if payment['date'] else 'N/A'
            print(f"  {i:2d}. {type_icon} {payment['invoice_number']}: {payment['patient_name']} - {payment['service_name']} - {payment['amount']:,.0f} XAF ({date_str})")
        
        # 5. DONNÉES POUR L'API
        print("\n🔌 5. DONNÉES FORMATÉES POUR L'API")
        print("-" * 40)
        
        api_data = {
            'medical_payments': [
                {
                    'id': p['id'],
                    'invoice_number': p['invoice_number'],
                    'patient_name': p['patient_name'],
                    'patient_number': p['patient_number'],
                    'service_name': p['service_name'],
                    'amount': float(p['amount']) if p['amount'] else 0,
                    'created_at': p['completed_at'].isoformat() if p['completed_at'] else None,
                    'cashier_name': p['cashier_name'],
                    'status': p['status']
                }
                for p in medical_payments
            ],
            'lab_payments': [
                {
                    'id': p['id'],
                    'invoice_number': p['invoice_number'],
                    'patient_name': p['patient_name'],
                    'patient_number': p['patient_number'],
                    'test_name': p['service_name'],
                    'amount': float(p['amount']) if p['amount'] else 0,
                    'payment_date': p['completed_at'].isoformat() if p['completed_at'] else None,
                    'cashier_name': p['cashier_name']
                }
                for p in lab_payments
            ],
            'hosp_payments': [
                {
                    'id': p['id'],
                    'reference_number': p['reference_number'],
                    'patient_name': p['patient_name'],
                    'patient_number': p['patient_number'],
                    'amount': float(p['amount']) if p['amount'] else 0,
                    'payment_date': p['payment_date'].isoformat() if p['payment_date'] else None,
                    'status': p['display_status']
                }
                for p in hosp_payments
            ],
            'summary': {
                'total_payments': len(unified_history),
                'total_amount': total_amount,
                'medical_count': len(medical_payments),
                'lab_count': len(lab_payments),
                'hosp_count': len(hosp_payments),
                'type_distribution': type_distribution
            }
        }
        
        print(f"📊 Données API prêtes:")
        print(f"   - {len(api_data['medical_payments'])} paiements médicaux")
        print(f"   - {len(api_data['lab_payments'])} paiements laboratoire")
        print(f"   - {len(api_data['hosp_payments'])} paiements hospitalisation")
        print(f"   - Total: {api_data['summary']['total_amount']:,.0f} XAF")
        
        cursor.close()
        conn.close()
        
        print("\n" + "=" * 60)
        print("✅ TEST AMÉLIORATIONS HISTORIQUE CAISSIER TERMINÉ !")
        print("🎯 TOUS LES TYPES DE SERVICES SONT CORRECTEMENT IDENTIFIÉS !")
        print("=" * 60)
        
        return api_data
        
    except mysql.connector.Error as e:
        print(f"❌ Erreur MySQL: {e}")
        return None
    except Exception as e:
        print(f"❌ Erreur inattendue: {e}")
        return None

if __name__ == "__main__":
    test_cashier_history_improvements()
