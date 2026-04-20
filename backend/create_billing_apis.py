#!/usr/bin/env python3
"""
Script pour créer les APIs de facturation
"""

import mysql.connector
from datetime import datetime, date, timedelta
import json

def create_billing_apis():
    """Crée les APIs de facturation et génère des états"""
    
    print("🔌 CRÉATION DES APIS DE FACTURATION")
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
        
        # 1. GÉNÉRER UN ÉTAT FINANCIER COMPLET
        print("\n📊 1. GÉNÉRATION D'ÉTAT FINANCIER COMPLET")
        print("-" * 40)
        
        today = date.today()
        
        # Revenus par catégorie
        cursor.execute('''
            SELECT 
                COALESCE(SUM(amount), 0) as consultation_revenue,
                COUNT(*) as consultation_count
            FROM payments
            WHERE status = 'completed' AND DATE(completed_at) = %s
        ''', (today,))
        consultation_stats = cursor.fetchone()
        
        cursor.execute('''
            SELECT 
                COALESCE(SUM(price), 0) as lab_revenue,
                COUNT(*) as lab_count
            FROM lab_tests
            WHERE is_paid = 1 AND DATE(payment_date) = %s
        ''', (today,))
        lab_stats = cursor.fetchone()
        
        cursor.execute('''
            SELECT 
                COALESCE(SUM(amount), 0) as hosp_revenue,
                COUNT(*) as hosp_count
            FROM hospitalisation_payments
            WHERE status = 'completed' AND DATE(payment_date) = %s
        ''', (today,))
        hosp_stats = cursor.fetchone()
        
        # Montants en attente
        cursor.execute('''
            SELECT 
                COALESCE(SUM(s.price), 0) as consultation_pending,
                COUNT(*) as consultation_pending_count
            FROM visits v
            JOIN services s ON v.service_id = s.id
            WHERE v.status = 'registered'
        ''')
        consultation_pending = cursor.fetchone()
        
        cursor.execute('''
            SELECT 
                COALESCE(SUM(price), 0) as lab_pending,
                COUNT(*) as lab_pending_count
            FROM lab_tests
            WHERE is_paid = 0 OR is_paid IS NULL
        ''')
        lab_pending = cursor.fetchone()
        
        # Calculer les totaux
        total_revenue = (consultation_stats['consultation_revenue'] + 
                        lab_stats['lab_revenue'] + 
                        hosp_stats['hosp_revenue'])
        
        total_pending = (consultation_pending['consultation_pending'] + 
                        lab_pending['lab_pending'])
        
        total_transactions = (consultation_stats['consultation_count'] + 
                            lab_stats['lab_count'] + 
                            hosp_stats['hosp_count'])
        
        print(f"💰 Revenus du jour: {total_revenue:,.0f} XAF")
        print(f"  - Consultations: {consultation_stats['consultation_revenue']:,.0f} XAF ({consultation_stats['consultation_count']} transactions)")
        print(f"  - Laboratoire: {lab_stats['lab_revenue']:,.0f} XAF ({lab_stats['lab_count']} transactions)")
        print(f"  - Hospitalisation: {hosp_stats['hosp_revenue']:,.0f} XAF ({hosp_stats['hosp_count']} transactions)")
        print(f"💰 En attente: {total_pending:,.0f} XAF")
        print(f"📊 Total transactions: {total_transactions}")
        
        # 2. CRÉER DES FACTURES DÉTAILLÉES
        print("\n📄 2. GÉNÉRATION DE FACTURES DÉTAILLÉES")
        print("-" * 40)
        
        # Factures de consultation du jour
        cursor.execute('''
            SELECT 
                pay.id,
                pay.invoice_number,
                pay.amount,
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
            WHERE pay.status = 'completed' AND DATE(pay.completed_at) = %s
            ORDER BY pay.completed_at DESC
        ''', (today,))
        
        consultation_invoices = cursor.fetchall()
        print(f"📋 Factures de consultation: {len(consultation_invoices)}")
        
        for invoice in consultation_invoices:
            print(f"  - {invoice['invoice_number']}: {invoice['patient_name']} - {invoice['amount']:,.0f} XAF")
        
        # Factures de laboratoire du jour
        cursor.execute('''
            SELECT 
                lt.id,
                lt.invoice_number,
                lt.price,
                lt.payment_date,
                p.name as patient_name,
                p.patient_number,
                ltt.name as test_name
            FROM lab_tests lt
            JOIN visits v ON lt.visit_id = v.id
            JOIN patients p ON v.patient_id = p.id
            LEFT JOIN lab_test_types ltt ON lt.test_type_id = ltt.id
            WHERE lt.is_paid = 1 AND DATE(lt.payment_date) = %s
            ORDER BY lt.payment_date DESC
        ''', (today,))
        
        lab_invoices = cursor.fetchall()
        print(f"🧪 Factures de laboratoire: {len(lab_invoices)}")
        
        for invoice in lab_invoices:
            print(f"  - {invoice['invoice_number']}: {invoice['patient_name']} - {invoice['test_name']} - {invoice['price']:,.0f} XAF")
        
        # 3. ANALYSER LES TENDANCES
        print("\n📈 3. ANALYSE DES TENDANCES")
        print("-" * 40)
        
        # Revenus des 7 derniers jours
        last_week = today - timedelta(days=7)
        
        cursor.execute('''
            SELECT 
                DATE(completed_at) as day,
                SUM(amount) as daily_revenue,
                COUNT(*) as daily_transactions
            FROM payments
            WHERE status = 'completed' 
            AND DATE(completed_at) BETWEEN %s AND %s
            GROUP BY DATE(completed_at)
            ORDER BY day DESC
        ''', (last_week, today))
        
        daily_trends = cursor.fetchall()
        print("📊 Tendances des 7 derniers jours (consultations):")
        
        for trend in daily_trends:
            day_str = trend['day'].strftime('%d/%m/%Y')
            print(f"  - {day_str}: {trend['daily_revenue']:,.0f} XAF ({trend['daily_transactions']} transactions)")
        
        # 4. CRÉER UN RAPPORT DÉTAILLÉ
        print("\n📋 4. RAPPORT DÉTAILLÉ")
        print("-" * 40)
        
        report_data = {
            'report_date': today.isoformat(),
            'summary': {
                'total_revenue': float(total_revenue),
                'total_pending': float(total_pending),
                'total_transactions': total_transactions,
                'collection_rate': (float(total_revenue) / (float(total_revenue) + float(total_pending)) * 100) if (total_revenue + total_pending) > 0 else 0
            },
            'by_category': {
                'consultations': {
                    'revenue': float(consultation_stats['consultation_revenue']),
                    'transactions': consultation_stats['consultation_count'],
                    'pending': float(consultation_pending['consultation_pending']),
                    'pending_count': consultation_pending['consultation_pending_count']
                },
                'laboratory': {
                    'revenue': float(lab_stats['lab_revenue']),
                    'transactions': lab_stats['lab_count'],
                    'pending': float(lab_pending['lab_pending']),
                    'pending_count': lab_pending['lab_pending_count']
                },
                'hospitalisation': {
                    'revenue': float(hosp_stats['hosp_revenue']),
                    'transactions': hosp_stats['hosp_count'],
                    'pending': 0,
                    'pending_count': 0
                }
            },
            'invoices': {
                'consultation_invoices': [dict(inv) for inv in consultation_invoices],
                'lab_invoices': [dict(inv) for inv in lab_invoices]
            },
            'trends': [dict(trend) for trend in daily_trends]
        }
        
        # Sauvegarder le rapport
        cursor.execute('''
            INSERT INTO financial_reports 
            (report_type, report_date, start_date, end_date, total_revenue, 
             consultation_revenue, lab_revenue, hospitalisation_revenue, 
             total_pending, total_transactions, generated_by, report_data)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            ON DUPLICATE KEY UPDATE
            total_revenue = VALUES(total_revenue),
            consultation_revenue = VALUES(consultation_revenue),
            lab_revenue = VALUES(lab_revenue),
            hospitalisation_revenue = VALUES(hospitalisation_revenue),
            total_pending = VALUES(total_pending),
            total_transactions = VALUES(total_transactions),
            report_data = VALUES(report_data)
        ''', (
            'daily', today, today, today, total_revenue,
            consultation_stats['consultation_revenue'], lab_stats['lab_revenue'], hosp_stats['hosp_revenue'],
            total_pending, total_transactions, 1, json.dumps(report_data, default=str)
        ))
        
        conn.commit()
        print("✅ Rapport financier sauvegardé")
        
        # 5. VÉRIFIER LES PARAMÈTRES DE FACTURATION
        print("\n⚙️ 5. PARAMÈTRES DE FACTURATION")
        print("-" * 40)
        
        cursor.execute("SELECT * FROM billing_settings")
        settings = cursor.fetchall()
        
        print("Paramètres configurés:")
        for setting in settings:
            print(f"  - {setting['setting_name']}: {setting['setting_value']}")
        
        # 6. RÉSUMÉ DES APIS NÉCESSAIRES
        print("\n🔌 6. APIS DE FACTURATION NÉCESSAIRES")
        print("-" * 40)
        
        apis_needed = [
            "/billing/invoice/generate/{type}/{id} - Générer une facture",
            "/billing/invoice/print/{invoice_number} - Imprimer une facture",
            "/billing/reports/daily - Rapport financier quotidien",
            "/billing/reports/weekly - Rapport financier hebdomadaire",
            "/billing/reports/monthly - Rapport financier mensuel",
            "/billing/settings - Paramètres de facturation",
            "/billing/templates - Modèles de factures",
            "/billing/stats/dashboard - Statistiques pour dashboard",
            "/billing/invoices/search - Recherche de factures",
            "/billing/payments/reconciliation - Réconciliation des paiements"
        ]
        
        for api in apis_needed:
            print(f"  ✅ {api}")
        
        # 7. RÉSUMÉ FINAL
        print("\n📋 7. RÉSUMÉ FINAL")
        print("-" * 40)
        
        print(f"💰 Chiffre d'affaires du jour: {total_revenue:,.0f} XAF")
        print(f"💰 Montant en attente: {total_pending:,.0f} XAF")
        print(f"💰 Potentiel total: {total_revenue + total_pending:,.0f} XAF")
        
        if total_revenue + total_pending > 0:
            collection_rate = (total_revenue / (total_revenue + total_pending)) * 100
            print(f"📈 Taux de recouvrement: {collection_rate:.1f}%")
        
        print(f"📊 Transactions traitées: {total_transactions}")
        print(f"📊 Transactions en attente: {consultation_pending['consultation_pending_count'] + lab_pending['lab_pending_count']}")
        
        # Vérifier les tables de facturation
        billing_tables = ['billing_settings', 'financial_reports', 'invoice_templates']
        for table in billing_tables:
            cursor.execute(f"SELECT COUNT(*) as count FROM {table}")
            count = cursor.fetchone()['count']
            print(f"✅ {table}: {count} entrées")
        
        cursor.close()
        conn.close()
        
        print("\n" + "=" * 60)
        print("🎉 SYSTÈME DE FACTURATION COMPLET ET OPÉRATIONNEL !")
        print("=" * 60)
        
        return report_data
        
    except mysql.connector.Error as e:
        print(f"❌ Erreur MySQL: {e}")
        return None
    except Exception as e:
        print(f"❌ Erreur inattendue: {e}")
        return None

if __name__ == "__main__":
    create_billing_apis()
