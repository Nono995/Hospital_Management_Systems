#!/usr/bin/env python3
"""
Script pour tester et organiser l'historique des paiements
"""

import mysql.connector
from datetime import datetime, date, timedelta
import json

def test_payment_history():
    """Teste et organise l'historique des paiements"""
    
    print("📋 TEST DE L'HISTORIQUE DES PAIEMENTS")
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
        
        # 1. HISTORIQUE DES PAIEMENTS DE CONSULTATION
        print("\n💰 1. PAIEMENTS DE CONSULTATION")
        print("-" * 40)
        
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
                u.name as cashier_name
            FROM payments pay
            JOIN visits v ON pay.visit_id = v.id
            JOIN patients p ON v.patient_id = p.id
            JOIN services s ON v.service_id = s.id
            LEFT JOIN users u ON pay.cashier_id = u.id
            WHERE pay.status = 'completed'
            ORDER BY pay.completed_at DESC
            LIMIT 10
        ''')
        
        consultation_payments = cursor.fetchall()
        print(f"📊 Paiements de consultation: {len(consultation_payments)}")
        
        total_consultation = 0
        for payment in consultation_payments:
            total_consultation += payment['amount'] or 0
            completed_date = payment['completed_at'].strftime('%d/%m/%Y %H:%M') if payment['completed_at'] else 'N/A'
            print(f"  - {payment['invoice_number']}: {payment['patient_name']} - {payment['service_name']} - {payment['amount']:,.0f} XAF ({completed_date})")
        
        print(f"💰 Total consultations: {total_consultation:,.0f} XAF")
        
        # 2. HISTORIQUE DES PAIEMENTS DE LABORATOIRE
        print("\n🧪 2. PAIEMENTS DE LABORATOIRE")
        print("-" * 40)
        
        cursor.execute('''
            SELECT 
                lt.id,
                lt.invoice_number,
                lt.price as amount,
                lt.is_paid,
                lt.payment_date,
                lt.payer_name,
                p.name as patient_name,
                p.patient_number,
                ltt.name as test_name,
                u.name as cashier_name
            FROM lab_tests lt
            JOIN visits v ON lt.visit_id = v.id
            JOIN patients p ON v.patient_id = p.id
            LEFT JOIN lab_test_types ltt ON lt.test_type_id = ltt.id
            LEFT JOIN users u ON lt.cashier_id = u.id
            WHERE lt.is_paid = 1
            ORDER BY lt.payment_date DESC
            LIMIT 10
        ''')
        
        lab_payments = cursor.fetchall()
        print(f"📊 Paiements de laboratoire: {len(lab_payments)}")
        
        total_lab = 0
        for payment in lab_payments:
            total_lab += payment['amount'] or 0
            payment_date = payment['payment_date'].strftime('%d/%m/%Y %H:%M') if payment['payment_date'] else 'N/A'
            print(f"  - {payment['invoice_number']}: {payment['patient_name']} - {payment['test_name']} - {payment['amount']:,.0f} XAF ({payment_date})")
        
        print(f"💰 Total laboratoire: {total_lab:,.0f} XAF")
        
        # 3. HISTORIQUE UNIFIÉ ET ORGANISÉ
        print("\n📋 3. HISTORIQUE UNIFIÉ")
        print("-" * 40)
        
        # Créer un historique unifié
        unified_history = []
        
        # Ajouter les paiements de consultation
        for payment in consultation_payments:
            unified_history.append({
                'id': f"cons_{payment['id']}",
                'type': 'consultation',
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
                'service_name': payment['test_name'],
                'amount': payment['amount'],
                'date': payment['payment_date'],
                'cashier_name': payment['cashier_name'],
                'status': 'completed'
            })
        
        # Trier par date décroissante
        unified_history.sort(key=lambda x: x['date'] or datetime.min, reverse=True)
        
        print(f"📊 Historique unifié: {len(unified_history)} paiements")
        print("\nDerniers paiements (tous types confondus):")
        
        for i, payment in enumerate(unified_history[:10], 1):
            type_icon = "💰" if payment['type'] == 'consultation' else "🧪"
            date_str = payment['date'].strftime('%d/%m/%Y %H:%M') if payment['date'] else 'N/A'
            print(f"  {i:2d}. {type_icon} {payment['invoice_number']}: {payment['patient_name']} - {payment['service_name']} - {payment['amount']:,.0f} XAF ({date_str})")
        
        # 4. STATISTIQUES PAR PÉRIODE
        print("\n📈 4. STATISTIQUES PAR PÉRIODE")
        print("-" * 40)
        
        today = date.today()
        yesterday = today - timedelta(days=1)
        week_ago = today - timedelta(days=7)
        
        # Aujourd'hui
        today_payments = [p for p in unified_history if p['date'] and p['date'].date() == today]
        today_amount = sum(p['amount'] or 0 for p in today_payments)
        
        # Hier
        yesterday_payments = [p for p in unified_history if p['date'] and p['date'].date() == yesterday]
        yesterday_amount = sum(p['amount'] or 0 for p in yesterday_payments)
        
        # Cette semaine
        week_payments = [p for p in unified_history if p['date'] and p['date'].date() >= week_ago]
        week_amount = sum(p['amount'] or 0 for p in week_payments)
        
        print(f"📅 Aujourd'hui ({today.strftime('%d/%m/%Y')}):")
        print(f"   - {len(today_payments)} paiements")
        print(f"   - {today_amount:,.0f} XAF")
        
        print(f"📅 Hier ({yesterday.strftime('%d/%m/%Y')}):")
        print(f"   - {len(yesterday_payments)} paiements")
        print(f"   - {yesterday_amount:,.0f} XAF")
        
        print(f"📅 Cette semaine (depuis le {week_ago.strftime('%d/%m/%Y')}):")
        print(f"   - {len(week_payments)} paiements")
        print(f"   - {week_amount:,.0f} XAF")
        
        # 5. RÉPARTITION PAR TYPE
        print("\n📊 5. RÉPARTITION PAR TYPE")
        print("-" * 40)
        
        consultation_count = len([p for p in unified_history if p['type'] == 'consultation'])
        lab_count = len([p for p in unified_history if p['type'] == 'laboratory'])
        
        consultation_amount = sum(p['amount'] or 0 for p in unified_history if p['type'] == 'consultation')
        lab_amount = sum(p['amount'] or 0 for p in unified_history if p['type'] == 'laboratory')
        
        total_amount = consultation_amount + lab_amount
        total_count = consultation_count + lab_count
        
        if total_count > 0:
            consultation_percent = (consultation_count / total_count) * 100
            lab_percent = (lab_count / total_count) * 100
            
            consultation_amount_percent = (consultation_amount / total_amount) * 100 if total_amount > 0 else 0
            lab_amount_percent = (lab_amount / total_amount) * 100 if total_amount > 0 else 0
            
            print(f"💰 Consultations:")
            print(f"   - {consultation_count} paiements ({consultation_percent:.1f}%)")
            print(f"   - {consultation_amount:,.0f} XAF ({consultation_amount_percent:.1f}%)")
            
            print(f"🧪 Laboratoire:")
            print(f"   - {lab_count} paiements ({lab_percent:.1f}%)")
            print(f"   - {lab_amount:,.0f} XAF ({lab_amount_percent:.1f}%)")
            
            print(f"📊 TOTAL:")
            print(f"   - {total_count} paiements")
            print(f"   - {total_amount:,.0f} XAF")
        
        # 6. TOP SERVICES
        print("\n🏆 6. TOP SERVICES")
        print("-" * 40)
        
        # Compter par service
        service_stats = {}
        for payment in unified_history:
            service = payment['service_name']
            if service not in service_stats:
                service_stats[service] = {'count': 0, 'amount': 0}
            service_stats[service]['count'] += 1
            service_stats[service]['amount'] += payment['amount'] or 0
        
        # Trier par montant
        top_services = sorted(service_stats.items(), key=lambda x: x[1]['amount'], reverse=True)
        
        print("Top 5 services par revenus:")
        for i, (service, stats) in enumerate(top_services[:5], 1):
            print(f"  {i}. {service}: {stats['count']} paiements - {stats['amount']:,.0f} XAF")
        
        # 7. RÉSUMÉ POUR L'INTERFACE
        print("\n📱 7. DONNÉES POUR L'INTERFACE")
        print("-" * 40)
        
        interface_data = {
            'total_payments': total_count,
            'total_amount': total_amount,
            'consultation_payments': consultation_count,
            'consultation_amount': consultation_amount,
            'lab_payments': lab_count,
            'lab_amount': lab_amount,
            'today_payments': len(today_payments),
            'today_amount': today_amount,
            'last_payment': unified_history[0] if unified_history else None,
            'recent_payments': unified_history[:10]
        }
        
        print(f"📊 Données prêtes pour l'interface:")
        print(f"   - Total paiements: {interface_data['total_payments']}")
        print(f"   - Total montant: {interface_data['total_amount']:,.0f} XAF")
        print(f"   - Paiements du jour: {interface_data['today_payments']}")
        print(f"   - Montant du jour: {interface_data['today_amount']:,.0f} XAF")
        
        if interface_data['last_payment']:
            last = interface_data['last_payment']
            last_date = last['date'].strftime('%H:%M') if last['date'] else 'N/A'
            print(f"   - Dernier paiement: {last_date} ({last['type']})")
        
        cursor.close()
        conn.close()
        
        print("\n" + "=" * 60)
        print("✅ TEST DE L'HISTORIQUE DES PAIEMENTS TERMINÉ !")
        print("🎯 L'HISTORIQUE EST BIEN ORGANISÉ ET PRÊT POUR L'INTERFACE !")
        print("=" * 60)
        
        return interface_data
        
    except mysql.connector.Error as e:
        print(f"❌ Erreur MySQL: {e}")
        return None
    except Exception as e:
        print(f"❌ Erreur inattendue: {e}")
        return None

if __name__ == "__main__":
    test_payment_history()
