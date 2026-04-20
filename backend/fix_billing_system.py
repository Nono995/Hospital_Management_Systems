#!/usr/bin/env python3
"""
Script pour corriger et améliorer le système de facturation
"""

import mysql.connector
from datetime import datetime, date
import random

def fix_billing_system():
    """Corrige et améliore le système de facturation"""
    
    print("🔧 CORRECTION DU SYSTÈME DE FACTURATION")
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
        
        # 1. CORRIGER LA TABLE LAB_TESTS
        print("\n🧪 1. CORRECTION TABLE LAB_TESTS")
        print("-" * 40)
        
        # Vérifier les colonnes existantes
        cursor.execute("DESCRIBE lab_tests")
        columns = [col['Field'] for col in cursor.fetchall()]
        
        # Ajouter les colonnes manquantes
        missing_columns = [
            ('payment_date', 'TIMESTAMP NULL'),
            ('invoice_number', 'VARCHAR(50)'),
            ('payer_name', 'VARCHAR(255)'),
            ('cashier_id', 'BIGINT UNSIGNED'),
        ]
        
        for column_name, column_type in missing_columns:
            if column_name not in columns:
                try:
                    cursor.execute(f"ALTER TABLE lab_tests ADD COLUMN {column_name} {column_type}")
                    conn.commit()
                    print(f"✅ Colonne {column_name} ajoutée à lab_tests")
                except mysql.connector.Error as e:
                    print(f"⚠ Erreur ajout colonne {column_name}: {e}")
        
        # 2. AJOUTER NUMÉROTATION AUTOMATIQUE AUX FACTURES
        print("\n📄 2. NUMÉROTATION AUTOMATIQUE DES FACTURES")
        print("-" * 40)
        
        # Ajouter invoice_number aux payments si manquant
        cursor.execute("DESCRIBE payments")
        payment_columns = [col['Field'] for col in cursor.fetchall()]
        
        if 'invoice_number' not in payment_columns:
            cursor.execute("ALTER TABLE payments ADD COLUMN invoice_number VARCHAR(50) UNIQUE")
            conn.commit()
            print("✅ Colonne invoice_number ajoutée à payments")
        
        # Générer des numéros de facture pour les paiements existants
        cursor.execute("SELECT id FROM payments WHERE invoice_number IS NULL")
        payments_without_invoice = cursor.fetchall()
        
        for payment in payments_without_invoice:
            invoice_number = f"FAC-{datetime.now().year}-{payment['id']:06d}"
            cursor.execute(
                "UPDATE payments SET invoice_number = %s WHERE id = %s",
                (invoice_number, payment['id'])
            )
        
        conn.commit()
        print(f"✅ {len(payments_without_invoice)} numéros de facture générés")
        
        # 3. CRÉER TABLE DES PARAMÈTRES DE FACTURATION
        print("\n⚙️ 3. PARAMÈTRES DE FACTURATION")
        print("-" * 40)
        
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS billing_settings (
                id INT AUTO_INCREMENT PRIMARY KEY,
                setting_name VARCHAR(100) NOT NULL UNIQUE,
                setting_value TEXT,
                description TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        ''')
        conn.commit()
        print("✅ Table billing_settings créée")
        
        # Insérer les paramètres par défaut
        default_settings = [
            ('hospital_name', 'Hôpital Général', 'Nom de l\'hôpital'),
            ('hospital_address', '123 Rue de la Santé, Kinshasa, RDC', 'Adresse de l\'hôpital'),
            ('hospital_phone', '+243 123 456 789', 'Téléphone de l\'hôpital'),
            ('hospital_email', 'contact@hopital.cd', 'Email de l\'hôpital'),
            ('tax_rate', '16', 'Taux de TVA en pourcentage'),
            ('invoice_prefix', 'FAC', 'Préfixe des numéros de facture'),
            ('currency', 'XAF', 'Devise utilisée'),
            ('payment_terms', '30', 'Délai de paiement en jours'),
        ]
        
        for setting_name, setting_value, description in default_settings:
            cursor.execute('''
                INSERT IGNORE INTO billing_settings (setting_name, setting_value, description)
                VALUES (%s, %s, %s)
            ''', (setting_name, setting_value, description))
        
        conn.commit()
        print("✅ Paramètres de facturation configurés")
        
        # 4. CRÉER TABLE DES ÉTATS FINANCIERS
        print("\n📊 4. ÉTATS FINANCIERS")
        print("-" * 40)
        
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS financial_reports (
                id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
                report_type ENUM('daily', 'weekly', 'monthly', 'yearly', 'custom') NOT NULL,
                report_date DATE NOT NULL,
                start_date DATE NOT NULL,
                end_date DATE NOT NULL,
                total_revenue DECIMAL(15,2) DEFAULT 0,
                consultation_revenue DECIMAL(15,2) DEFAULT 0,
                lab_revenue DECIMAL(15,2) DEFAULT 0,
                hospitalisation_revenue DECIMAL(15,2) DEFAULT 0,
                total_pending DECIMAL(15,2) DEFAULT 0,
                total_transactions INT DEFAULT 0,
                generated_by BIGINT UNSIGNED,
                report_data JSON,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (generated_by) REFERENCES users(id),
                INDEX idx_report_date (report_date),
                INDEX idx_report_type (report_type)
            )
        ''')
        conn.commit()
        print("✅ Table financial_reports créée")
        
        # 5. CRÉER TABLE DES MODÈLES DE FACTURES
        print("\n🖨️ 5. MODÈLES DE FACTURES")
        print("-" * 40)
        
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS invoice_templates (
                id INT AUTO_INCREMENT PRIMARY KEY,
                template_name VARCHAR(100) NOT NULL,
                template_type ENUM('consultation', 'laboratory', 'hospitalisation', 'general') NOT NULL,
                header_html TEXT,
                body_html TEXT,
                footer_html TEXT,
                css_styles TEXT,
                is_default BOOLEAN DEFAULT FALSE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        ''')
        conn.commit()
        print("✅ Table invoice_templates créée")
        
        # Insérer un modèle par défaut
        default_template = '''
        <div class="invoice-header">
            <h1>{{hospital_name}}</h1>
            <p>{{hospital_address}}</p>
            <p>Tél: {{hospital_phone}} | Email: {{hospital_email}}</p>
        </div>
        <div class="invoice-details">
            <h2>Facture N° {{invoice_number}}</h2>
            <p>Date: {{invoice_date}}</p>
            <p>Patient: {{patient_name}} ({{patient_number}})</p>
        </div>
        <table class="invoice-items">
            <thead>
                <tr><th>Description</th><th>Quantité</th><th>Prix unitaire</th><th>Total</th></tr>
            </thead>
            <tbody>
                {{invoice_items}}
            </tbody>
        </table>
        <div class="invoice-total">
            <p>Sous-total: {{subtotal}} {{currency}}</p>
            <p>TVA ({{tax_rate}}%): {{tax_amount}} {{currency}}</p>
            <p><strong>Total: {{total_amount}} {{currency}}</strong></p>
        </div>
        '''
        
        cursor.execute('''
            INSERT IGNORE INTO invoice_templates 
            (template_name, template_type, body_html, is_default)
            VALUES (%s, %s, %s, %s)
        ''', ('Modèle Standard', 'general', default_template, True))
        
        conn.commit()
        print("✅ Modèle de facture par défaut créé")
        
        # 6. METTRE À JOUR LES DONNÉES EXISTANTES
        print("\n🔄 6. MISE À JOUR DES DONNÉES")
        print("-" * 40)
        
        # Mettre à jour les tests de laboratoire avec des données de facturation
        cursor.execute("SELECT id FROM lab_tests WHERE payment_date IS NULL AND is_paid = 1")
        paid_lab_tests = cursor.fetchall()
        
        for test in paid_lab_tests:
            payment_date = datetime.now()
            invoice_number = f"LAB-{datetime.now().year}-{test['id']:06d}"
            cursor.execute('''
                UPDATE lab_tests 
                SET payment_date = %s, invoice_number = %s, payer_name = 'Patient'
                WHERE id = %s
            ''', (payment_date, invoice_number, test['id']))
        
        conn.commit()
        print(f"✅ {len(paid_lab_tests)} tests de laboratoire mis à jour")
        
        # 7. GÉNÉRER UN ÉTAT FINANCIER DU JOUR
        print("\n📈 7. GÉNÉRATION D'ÉTAT FINANCIER")
        print("-" * 40)
        
        today = date.today()
        
        # Calculer les revenus par catégorie
        cursor.execute('''
            SELECT COALESCE(SUM(amount), 0) as consultation_revenue
            FROM payments
            WHERE status = 'completed' AND DATE(completed_at) = %s
        ''', (today,))
        consultation_revenue = cursor.fetchone()['consultation_revenue']
        
        cursor.execute('''
            SELECT COALESCE(SUM(price), 0) as lab_revenue
            FROM lab_tests
            WHERE is_paid = 1 AND DATE(payment_date) = %s
        ''', (today,))
        lab_revenue = cursor.fetchone()['lab_revenue']
        
        cursor.execute('''
            SELECT COALESCE(SUM(amount), 0) as hosp_revenue
            FROM hospitalisation_payments
            WHERE status = 'completed' AND DATE(payment_date) = %s
        ''', (today,))
        hosp_revenue = cursor.fetchone()['hosp_revenue']
        
        total_revenue = consultation_revenue + lab_revenue + hosp_revenue
        
        # Calculer les montants en attente
        cursor.execute('''
            SELECT COALESCE(SUM(s.price), 0) as pending_amount
            FROM visits v
            JOIN services s ON v.service_id = s.id
            WHERE v.status = 'registered'
        ''')
        consultation_pending = cursor.fetchone()['pending_amount']
        
        cursor.execute('''
            SELECT COALESCE(SUM(price), 0) as lab_pending
            FROM lab_tests
            WHERE is_paid = 0 OR is_paid IS NULL
        ''')
        lab_pending = cursor.fetchone()['lab_pending']
        
        total_pending = consultation_pending + lab_pending
        
        # Compter les transactions
        cursor.execute('''
            SELECT COUNT(*) as total_transactions
            FROM (
                SELECT id FROM payments WHERE status = 'completed' AND DATE(completed_at) = %s
                UNION ALL
                SELECT id FROM lab_tests WHERE is_paid = 1 AND DATE(payment_date) = %s
                UNION ALL
                SELECT id FROM hospitalisation_payments WHERE status = 'completed' AND DATE(payment_date) = %s
            ) as all_transactions
        ''', (today, today, today))
        total_transactions = cursor.fetchone()['total_transactions']
        
        # Insérer l'état financier
        report_data = {
            'consultation_details': {'revenue': float(consultation_revenue), 'pending': float(consultation_pending)},
            'lab_details': {'revenue': float(lab_revenue), 'pending': float(lab_pending)},
            'hospitalisation_details': {'revenue': float(hosp_revenue), 'pending': 0},
            'generated_at': datetime.now().isoformat()
        }
        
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
            consultation_revenue, lab_revenue, hosp_revenue,
            total_pending, total_transactions, 1, str(report_data)
        ))
        
        conn.commit()
        print("✅ État financier du jour généré")
        
        # 8. RÉSUMÉ FINAL
        print("\n📋 8. RÉSUMÉ FINAL")
        print("-" * 40)
        
        print(f"💰 Revenus du jour: {total_revenue:,.0f} XAF")
        print(f"  - Consultations: {consultation_revenue:,.0f} XAF")
        print(f"  - Laboratoire: {lab_revenue:,.0f} XAF")
        print(f"  - Hospitalisation: {hosp_revenue:,.0f} XAF")
        print(f"💰 En attente: {total_pending:,.0f} XAF")
        print(f"📊 Transactions: {total_transactions}")
        
        # Vérifier les nouvelles tables
        new_tables = ['billing_settings', 'financial_reports', 'invoice_templates']
        for table in new_tables:
            cursor.execute(f"SELECT COUNT(*) as count FROM {table}")
            count = cursor.fetchone()['count']
            print(f"✅ {table}: {count} entrées")
        
        cursor.close()
        conn.close()
        
        print("\n" + "=" * 60)
        print("🎉 SYSTÈME DE FACTURATION CORRIGÉ ET AMÉLIORÉ !")
        print("=" * 60)
        
        return True
        
    except mysql.connector.Error as e:
        print(f"❌ Erreur MySQL: {e}")
        return False
    except Exception as e:
        print(f"❌ Erreur inattendue: {e}")
        return False

if __name__ == "__main__":
    fix_billing_system()
