#!/usr/bin/env python3
"""
Script pour corriger définitivement toutes les tables de facturation
"""

import mysql.connector
from datetime import datetime, date, timedelta
import json

def final_billing_fix():
    """Correction finale de toutes les tables de facturation"""
    
    print("🔧 CORRECTION FINALE DU SYSTÈME DE FACTURATION")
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
        
        # 1. VÉRIFIER ET CORRIGER TOUTES LES TABLES
        print("\n📋 1. VÉRIFICATION DES TABLES")
        print("-" * 40)
        
        # Vérifier hospitalisation_payments
        cursor.execute("SHOW TABLES LIKE 'hospitalisation_payments'")
        if cursor.fetchone():
            cursor.execute("DESCRIBE hospitalisation_payments")
            hosp_columns = [col['Field'] for col in cursor.fetchall()]
            print(f"✅ hospitalisation_payments: {', '.join(hosp_columns)}")
            
            # Ajouter payment_date si manquant
            if 'payment_date' not in hosp_columns:
                cursor.execute("ALTER TABLE hospitalisation_payments ADD COLUMN payment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP")
                conn.commit()
                print("✅ Colonne payment_date ajoutée à hospitalisation_payments")
        else:
            print("❌ Table hospitalisation_payments manquante")
        
        # 2. GÉNÉRER UN ÉTAT FINANCIER SIMPLIFIÉ
        print("\n📊 2. ÉTAT FINANCIER SIMPLIFIÉ")
        print("-" * 40)
        
        today = date.today()
        
        # Revenus consultations
        cursor.execute('''
            SELECT 
                COALESCE(SUM(amount), 0) as consultation_revenue,
                COUNT(*) as consultation_count
            FROM payments
            WHERE status = 'completed'
        ''')
        consultation_stats = cursor.fetchone()
        
        cursor.execute('''
            SELECT 
                COALESCE(SUM(amount), 0) as consultation_today,
                COUNT(*) as consultation_today_count
            FROM payments
            WHERE status = 'completed' AND DATE(completed_at) = %s
        ''', (today,))
        consultation_today = cursor.fetchone()
        
        # Revenus laboratoire
        cursor.execute('''
            SELECT 
                COALESCE(SUM(price), 0) as lab_revenue,
                COUNT(*) as lab_count
            FROM lab_tests
            WHERE is_paid = 1
        ''')
        lab_stats = cursor.fetchone()
        
        cursor.execute('''
            SELECT 
                COALESCE(SUM(price), 0) as lab_today,
                COUNT(*) as lab_today_count
            FROM lab_tests
            WHERE is_paid = 1 AND DATE(payment_date) = %s
        ''', (today,))
        lab_today = cursor.fetchone()
        
        # Revenus hospitalisation (simplifié)
        cursor.execute('''
            SELECT 
                COALESCE(SUM(amount), 0) as hosp_revenue,
                COUNT(*) as hosp_count
            FROM hospitalisation_payments
            WHERE status = 'completed'
        ''')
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
        
        total_today = (consultation_today['consultation_today'] + 
                      lab_today['lab_today'])
        
        total_pending = (consultation_pending['consultation_pending'] + 
                        lab_pending['lab_pending'])
        
        print(f"💰 Revenus totaux: {total_revenue:,.0f} XAF")
        print(f"💰 Revenus du jour: {total_today:,.0f} XAF")
        print(f"💰 En attente: {total_pending:,.0f} XAF")
        
        # 3. CRÉER DES FACTURES ORGANISÉES
        print("\n📄 3. ORGANISATION DES FACTURES")
        print("-" * 40)
        
        # Factures de consultation
        cursor.execute('''
            SELECT 
                pay.id,
                pay.invoice_number,
                pay.amount,
                pay.completed_at,
                pay.status,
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
        
        consultation_invoices = cursor.fetchall()
        print(f"📋 Factures de consultation: {len(consultation_invoices)}")
        
        # Factures de laboratoire
        cursor.execute('''
            SELECT 
                lt.id,
                lt.invoice_number,
                lt.price,
                lt.payment_date,
                lt.is_paid,
                p.name as patient_name,
                p.patient_number,
                ltt.name as test_name
            FROM lab_tests lt
            JOIN visits v ON lt.visit_id = v.id
            JOIN patients p ON v.patient_id = p.id
            LEFT JOIN lab_test_types ltt ON lt.test_type_id = ltt.id
            WHERE lt.is_paid = 1
            ORDER BY lt.payment_date DESC
            LIMIT 10
        ''')
        
        lab_invoices = cursor.fetchall()
        print(f"🧪 Factures de laboratoire: {len(lab_invoices)}")
        
        # 4. CRÉER UN SYSTÈME DE NUMÉROTATION COHÉRENT
        print("\n🔢 4. SYSTÈME DE NUMÉROTATION")
        print("-" * 40)
        
        # Vérifier les numéros de facture manquants
        cursor.execute("SELECT COUNT(*) as count FROM payments WHERE invoice_number IS NULL")
        missing_payment_invoices = cursor.fetchone()['count']
        
        cursor.execute("SELECT COUNT(*) as count FROM lab_tests WHERE invoice_number IS NULL")
        missing_lab_invoices = cursor.fetchone()['count']
        
        print(f"📄 Factures consultation sans numéro: {missing_payment_invoices}")
        print(f"🧪 Factures laboratoire sans numéro: {missing_lab_invoices}")
        
        # Générer les numéros manquants
        if missing_payment_invoices > 0:
            cursor.execute("SELECT id FROM payments WHERE invoice_number IS NULL")
            payments = cursor.fetchall()
            for payment in payments:
                invoice_number = f"CONS-{datetime.now().year}-{payment['id']:06d}"
                cursor.execute(
                    "UPDATE payments SET invoice_number = %s WHERE id = %s",
                    (invoice_number, payment['id'])
                )
            conn.commit()
            print(f"✅ {len(payments)} numéros de facture consultation générés")
        
        if missing_lab_invoices > 0:
            cursor.execute("SELECT id FROM lab_tests WHERE invoice_number IS NULL")
            tests = cursor.fetchall()
            for test in tests:
                invoice_number = f"LAB-{datetime.now().year}-{test['id']:06d}"
                cursor.execute(
                    "UPDATE lab_tests SET invoice_number = %s WHERE id = %s",
                    (invoice_number, test['id'])
                )
            conn.commit()
            print(f"✅ {len(tests)} numéros de facture laboratoire générés")
        
        # 5. CRÉER UN RAPPORT FINANCIER DÉTAILLÉ
        print("\n📊 5. RAPPORT FINANCIER DÉTAILLÉ")
        print("-" * 40)
        
        report_data = {
            'report_date': today.isoformat(),
            'generated_at': datetime.now().isoformat(),
            'summary': {
                'total_revenue': float(total_revenue),
                'total_today': float(total_today),
                'total_pending': float(total_pending),
                'collection_rate': (float(total_revenue) / (float(total_revenue) + float(total_pending)) * 100) if (total_revenue + total_pending) > 0 else 0
            },
            'by_category': {
                'consultations': {
                    'total_revenue': float(consultation_stats['consultation_revenue']),
                    'today_revenue': float(consultation_today['consultation_today']),
                    'total_transactions': consultation_stats['consultation_count'],
                    'today_transactions': consultation_today['consultation_today_count'],
                    'pending_amount': float(consultation_pending['consultation_pending']),
                    'pending_count': consultation_pending['consultation_pending_count']
                },
                'laboratory': {
                    'total_revenue': float(lab_stats['lab_revenue']),
                    'today_revenue': float(lab_today['lab_today']),
                    'total_transactions': lab_stats['lab_count'],
                    'today_transactions': lab_today['lab_today_count'],
                    'pending_amount': float(lab_pending['lab_pending']),
                    'pending_count': lab_pending['lab_pending_count']
                },
                'hospitalisation': {
                    'total_revenue': float(hosp_stats['hosp_revenue']),
                    'total_transactions': hosp_stats['hosp_count']
                }
            }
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
            total_pending, consultation_stats['consultation_count'] + lab_stats['lab_count'], 1, 
            json.dumps(report_data, default=str)
        ))
        
        conn.commit()
        print("✅ Rapport financier sauvegardé")
        
        # 6. RÉSUMÉ FINAL
        print("\n📋 6. RÉSUMÉ FINAL DU SYSTÈME DE FACTURATION")
        print("-" * 40)
        
        print("💰 FINANCES:")
        print(f"  - Revenus totaux: {total_revenue:,.0f} XAF")
        print(f"  - Revenus du jour: {total_today:,.0f} XAF")
        print(f"  - En attente: {total_pending:,.0f} XAF")
        print(f"  - Potentiel total: {total_revenue + total_pending:,.0f} XAF")
        
        if total_revenue + total_pending > 0:
            collection_rate = (total_revenue / (total_revenue + total_pending)) * 100
            print(f"  - Taux de recouvrement: {collection_rate:.1f}%")
        
        print("\n📊 TRANSACTIONS:")
        print(f"  - Consultations: {consultation_stats['consultation_count']} factures ({consultation_stats['consultation_revenue']:,.0f} XAF)")
        print(f"  - Laboratoire: {lab_stats['lab_count']} factures ({lab_stats['lab_revenue']:,.0f} XAF)")
        print(f"  - Hospitalisation: {hosp_stats['hosp_count']} factures ({hosp_stats['hosp_revenue']:,.0f} XAF)")
        
        print("\n📄 FACTURATION:")
        cursor.execute("SELECT COUNT(*) as count FROM payments WHERE invoice_number IS NOT NULL")
        payment_invoices = cursor.fetchone()['count']
        
        cursor.execute("SELECT COUNT(*) as count FROM lab_tests WHERE invoice_number IS NOT NULL")
        lab_invoices_count = cursor.fetchone()['count']
        
        print(f"  - Factures consultation: {payment_invoices}")
        print(f"  - Factures laboratoire: {lab_invoices_count}")
        
        print("\n🗄️ TABLES:")
        billing_tables = ['billing_settings', 'financial_reports', 'invoice_templates']
        for table in billing_tables:
            cursor.execute(f"SELECT COUNT(*) as count FROM {table}")
            count = cursor.fetchone()['count']
            print(f"  - {table}: {count} entrées")
        
        cursor.close()
        conn.close()
        
        print("\n" + "=" * 60)
        print("🎉 SYSTÈME DE FACTURATION ENTIÈREMENT OPÉRATIONNEL !")
        print("=" * 60)
        
        return report_data
        
    except mysql.connector.Error as e:
        print(f"❌ Erreur MySQL: {e}")
        return None
    except Exception as e:
        print(f"❌ Erreur inattendue: {e}")
        return None

if __name__ == "__main__":
    final_billing_fix()
