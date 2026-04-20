#!/usr/bin/env python3
"""
Script pour corriger définitivement la table lab_tests
"""

import mysql.connector
from datetime import datetime, date

def fix_lab_tests_table():
    """Corrige la table lab_tests"""
    
    print("🔧 CORRECTION DÉFINITIVE DE LA TABLE LAB_TESTS")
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
        
        # 1. VÉRIFIER LA STRUCTURE ACTUELLE
        print("\n📋 1. STRUCTURE ACTUELLE")
        print("-" * 40)
        
        cursor.execute("DESCRIBE lab_tests")
        columns = cursor.fetchall()
        
        print("Colonnes existantes:")
        for col in columns:
            print(f"  - {col['Field']} ({col['Type']})")
        
        # 2. CORRIGER LES COLONNES MANQUANTES
        print("\n🔧 2. CORRECTION DES COLONNES")
        print("-" * 40)
        
        # Vérifier et ajouter payment_date si elle n'existe pas
        column_names = [col['Field'] for col in columns]
        
        if 'payment_date' not in column_names:
            cursor.execute("ALTER TABLE lab_tests ADD COLUMN payment_date TIMESTAMP NULL")
            conn.commit()
            print("✅ Colonne payment_date ajoutée")
        else:
            print("✅ Colonne payment_date existe déjà")
        
        # 3. METTRE À JOUR LES DONNÉES
        print("\n📊 3. MISE À JOUR DES DONNÉES")
        print("-" * 40)
        
        # Mettre à jour payment_date pour les tests payés
        cursor.execute('''
            UPDATE lab_tests 
            SET payment_date = NOW() 
            WHERE is_paid = 1 AND payment_date IS NULL
        ''')
        
        updated_rows = cursor.rowcount
        conn.commit()
        print(f"✅ {updated_rows} tests mis à jour avec payment_date")
        
        # 4. GÉNÉRER LES NUMÉROS DE FACTURE MANQUANTS
        print("\n📄 4. NUMÉROS DE FACTURE")
        print("-" * 40)
        
        cursor.execute("SELECT id FROM lab_tests WHERE invoice_number IS NULL")
        tests_without_invoice = cursor.fetchall()
        
        for test in tests_without_invoice:
            invoice_number = f"LAB-{datetime.now().year}-{test['id']:06d}"
            cursor.execute(
                "UPDATE lab_tests SET invoice_number = %s WHERE id = %s",
                (invoice_number, test['id'])
            )
        
        conn.commit()
        print(f"✅ {len(tests_without_invoice)} numéros de facture générés")
        
        # 5. VÉRIFIER LES DONNÉES FINALES
        print("\n📈 5. VÉRIFICATION FINALE")
        print("-" * 40)
        
        # Statistiques des tests de laboratoire
        cursor.execute('''
            SELECT 
                COUNT(*) as total_tests,
                SUM(CASE WHEN is_paid = 1 THEN 1 ELSE 0 END) as paid_tests,
                SUM(CASE WHEN is_paid = 0 OR is_paid IS NULL THEN 1 ELSE 0 END) as unpaid_tests,
                SUM(CASE WHEN is_paid = 1 THEN price ELSE 0 END) as paid_amount,
                SUM(CASE WHEN is_paid = 0 OR is_paid IS NULL THEN price ELSE 0 END) as unpaid_amount
            FROM lab_tests
        ''')
        
        stats = cursor.fetchone()
        
        print(f"📊 Total tests: {stats['total_tests']}")
        print(f"✅ Tests payés: {stats['paid_tests']} ({stats['paid_amount']:,.0f} XAF)")
        print(f"⏳ Tests en attente: {stats['unpaid_tests']} ({stats['unpaid_amount']:,.0f} XAF)")
        
        # Tests avec payment_date
        cursor.execute("SELECT COUNT(*) as count FROM lab_tests WHERE payment_date IS NOT NULL")
        with_payment_date = cursor.fetchone()['count']
        print(f"📅 Tests avec payment_date: {with_payment_date}")
        
        # Tests avec invoice_number
        cursor.execute("SELECT COUNT(*) as count FROM lab_tests WHERE invoice_number IS NOT NULL")
        with_invoice = cursor.fetchone()['count']
        print(f"📄 Tests avec numéro de facture: {with_invoice}")
        
        # 6. GÉNÉRER L'ÉTAT FINANCIER LABORATOIRE
        print("\n💰 6. ÉTAT FINANCIER LABORATOIRE")
        print("-" * 40)
        
        today = date.today()
        
        # Revenus du jour
        cursor.execute('''
            SELECT 
                COALESCE(SUM(price), 0) as today_revenue,
                COUNT(*) as today_count
            FROM lab_tests
            WHERE is_paid = 1 AND DATE(payment_date) = %s
        ''', (today,))
        
        today_stats = cursor.fetchone()
        
        # Revenus totaux
        cursor.execute('''
            SELECT 
                COALESCE(SUM(price), 0) as total_revenue,
                COUNT(*) as total_count
            FROM lab_tests
            WHERE is_paid = 1
        ''')
        
        total_stats = cursor.fetchone()
        
        print(f"💰 Revenus du jour: {today_stats['today_revenue']:,.0f} XAF ({today_stats['today_count']} tests)")
        print(f"💰 Revenus totaux: {total_stats['total_revenue']:,.0f} XAF ({total_stats['total_count']} tests)")
        print(f"💰 En attente: {stats['unpaid_amount']:,.0f} XAF ({stats['unpaid_tests']} tests)")
        
        cursor.close()
        conn.close()
        
        print("\n" + "=" * 60)
        print("🎉 TABLE LAB_TESTS CORRIGÉE AVEC SUCCÈS !")
        print("=" * 60)
        
        return True
        
    except mysql.connector.Error as e:
        print(f"❌ Erreur MySQL: {e}")
        return False
    except Exception as e:
        print(f"❌ Erreur inattendue: {e}")
        return False

if __name__ == "__main__":
    fix_lab_tests_table()
