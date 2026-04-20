#!/usr/bin/env python3
"""
Script pour corriger les numéros de facture manquants
"""

import mysql.connector
from datetime import datetime

def fix_missing_invoice_numbers():
    """Corrige les numéros de facture manquants"""
    
    print("🔧 CORRECTION DES NUMÉROS DE FACTURE MANQUANTS")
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
        
        # 1. CORRIGER LES PAIEMENTS SANS NUMÉRO DE FACTURE
        print("\n💰 1. CORRECTION PAIEMENTS CONSULTATION")
        print("-" * 40)
        
        # Trouver les paiements sans numéro de facture
        cursor.execute("SELECT id FROM payments WHERE invoice_number IS NULL")
        payments_without_invoice = cursor.fetchall()
        
        print(f"📄 Paiements sans numéro de facture: {len(payments_without_invoice)}")
        
        for payment in payments_without_invoice:
            invoice_number = f"CONS-{datetime.now().year}-{payment['id']:06d}"
            cursor.execute(
                "UPDATE payments SET invoice_number = %s WHERE id = %s",
                (invoice_number, payment['id'])
            )
            print(f"  ✅ Paiement {payment['id']}: {invoice_number}")
        
        conn.commit()
        print(f"✅ {len(payments_without_invoice)} numéros de facture consultation générés")
        
        # 2. CORRIGER LES TESTS LABO SANS NUMÉRO DE FACTURE
        print("\n🧪 2. CORRECTION TESTS LABORATOIRE")
        print("-" * 40)
        
        # Trouver les tests sans numéro de facture
        cursor.execute("SELECT id FROM lab_tests WHERE invoice_number IS NULL")
        tests_without_invoice = cursor.fetchall()
        
        print(f"📄 Tests sans numéro de facture: {len(tests_without_invoice)}")
        
        for test in tests_without_invoice:
            invoice_number = f"LAB-{datetime.now().year}-{test['id']:06d}"
            cursor.execute(
                "UPDATE lab_tests SET invoice_number = %s WHERE id = %s",
                (invoice_number, test['id'])
            )
            print(f"  ✅ Test {test['id']}: {invoice_number}")
        
        conn.commit()
        print(f"✅ {len(tests_without_invoice)} numéros de facture laboratoire générés")
        
        # 3. VÉRIFICATION FINALE
        print("\n📊 3. VÉRIFICATION FINALE")
        print("-" * 40)
        
        # Vérifier les paiements
        cursor.execute('''
            SELECT 
                COUNT(*) as total_payments,
                COUNT(CASE WHEN invoice_number IS NOT NULL THEN 1 END) as with_invoice
            FROM payments
        ''')
        payment_stats = cursor.fetchone()
        
        # Vérifier les tests
        cursor.execute('''
            SELECT 
                COUNT(*) as total_tests,
                COUNT(CASE WHEN invoice_number IS NOT NULL THEN 1 END) as with_invoice
            FROM lab_tests
        ''')
        test_stats = cursor.fetchone()
        
        print(f"💰 Paiements consultation: {payment_stats['with_invoice']}/{payment_stats['total_payments']} avec facture")
        print(f"🧪 Tests laboratoire: {test_stats['with_invoice']}/{test_stats['total_tests']} avec facture")
        
        # 4. EXEMPLES DE FACTURES RÉCENTES
        print("\n📋 4. EXEMPLES DE FACTURES RÉCENTES")
        print("-" * 40)
        
        # Dernières factures de consultation
        cursor.execute('''
            SELECT 
                pay.invoice_number,
                pay.amount,
                p.name as patient_name,
                s.name as service_name
            FROM payments pay
            JOIN visits v ON pay.visit_id = v.id
            JOIN patients p ON v.patient_id = p.id
            JOIN services s ON v.service_id = s.id
            WHERE pay.invoice_number IS NOT NULL
            ORDER BY pay.id DESC
            LIMIT 5
        ''')
        recent_consultations = cursor.fetchall()
        
        print("💰 Dernières factures consultation:")
        for invoice in recent_consultations:
            print(f"  - {invoice['invoice_number']}: {invoice['patient_name']} - {invoice['service_name']} - {invoice['amount']:,.0f} XAF")
        
        # Dernières factures de laboratoire
        cursor.execute('''
            SELECT 
                lt.invoice_number,
                lt.price,
                p.name as patient_name,
                ltt.name as test_name
            FROM lab_tests lt
            JOIN visits v ON lt.visit_id = v.id
            JOIN patients p ON v.patient_id = p.id
            LEFT JOIN lab_test_types ltt ON lt.test_type_id = ltt.id
            WHERE lt.invoice_number IS NOT NULL
            ORDER BY lt.id DESC
            LIMIT 5
        ''')
        recent_lab_tests = cursor.fetchall()
        
        print("\n🧪 Dernières factures laboratoire:")
        for invoice in recent_lab_tests:
            print(f"  - {invoice['invoice_number']}: {invoice['patient_name']} - {invoice['test_name']} - {invoice['price']:,.0f} XAF")
        
        # 5. STATISTIQUES GLOBALES
        print("\n📈 5. STATISTIQUES GLOBALES")
        print("-" * 40)
        
        total_invoices = payment_stats['with_invoice'] + test_stats['with_invoice']
        total_amount_consultations = 0
        total_amount_lab = 0
        
        # Calculer le total des consultations
        cursor.execute("SELECT COALESCE(SUM(amount), 0) as total FROM payments WHERE status = 'completed'")
        total_amount_consultations = cursor.fetchone()['total']
        
        # Calculer le total du laboratoire
        cursor.execute("SELECT COALESCE(SUM(price), 0) as total FROM lab_tests WHERE is_paid = 1")
        total_amount_lab = cursor.fetchone()['total']
        
        total_amount = total_amount_consultations + total_amount_lab
        
        print(f"📄 Total factures générées: {total_invoices}")
        print(f"💰 Revenus consultations: {total_amount_consultations:,.0f} XAF")
        print(f"🧪 Revenus laboratoire: {total_amount_lab:,.0f} XAF")
        print(f"💰 REVENUS TOTAUX: {total_amount:,.0f} XAF")
        
        cursor.close()
        conn.close()
        
        print("\n" + "=" * 60)
        print("✅ CORRECTION DES NUMÉROS DE FACTURE TERMINÉE !")
        print("🎯 TOUTES LES FACTURES SONT MAINTENANT NUMÉROTÉES !")
        print("=" * 60)
        
        return True
        
    except mysql.connector.Error as e:
        print(f"❌ Erreur MySQL: {e}")
        return False
    except Exception as e:
        print(f"❌ Erreur inattendue: {e}")
        return False

if __name__ == "__main__":
    fix_missing_invoice_numbers()
