#!/usr/bin/env python3
"""
Script d'analyse du système de facturation
"""

import mysql.connector
from datetime import datetime, date

def analyze_billing_system():
    """Analyse le système de facturation complet"""
    
    print("🧾 ANALYSE DU SYSTÈME DE FACTURATION")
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
        
        # 1. VÉRIFICATION DES TABLES DE FACTURATION
        print("\n📋 1. TABLES DE FACTURATION")
        print("-" * 40)
        
        billing_tables = [
            'visits',
            'payments', 
            'lab_tests',
            'hospitalisations',
            'hospitalisation_bills',
            'hospitalisation_bill_items',
            'hospitalisation_payments'
        ]
        
        existing_tables = []
        for table in billing_tables:
            cursor.execute(f"SHOW TABLES LIKE '{table}'")
            if cursor.fetchone():
                cursor.execute(f"SELECT COUNT(*) as count FROM {table}")
                count = cursor.fetchone()['count']
                print(f"✅ {table}: {count} entrées")
                existing_tables.append(table)
            else:
                print(f"❌ {table}: Table manquante")
        
        # 2. ANALYSE DES FACTURES DE CONSULTATION
        print("\n🏥 2. FACTURES DE CONSULTATION")
        print("-" * 40)
        
        cursor.execute('''
            SELECT 
                v.id as visit_id,
                p.patient_number,
                p.name as patient_name,
                s.name as service_name,
                s.price,
                v.status,
                v.created_at,
                pay.id as payment_id,
                pay.amount as paid_amount,
                pay.status as payment_status,
                pay.completed_at
            FROM visits v
            JOIN patients p ON v.patient_id = p.id
            JOIN services s ON v.service_id = s.id
            LEFT JOIN payments pay ON v.id = pay.visit_id
            ORDER BY v.created_at DESC
            LIMIT 10
        ''')
        
        consultation_bills = cursor.fetchall()
        print(f"📊 Factures de consultation analysées: {len(consultation_bills)}")
        
        # Statistiques des consultations
        paid_consultations = [b for b in consultation_bills if b['payment_status'] == 'completed']
        pending_consultations = [b for b in consultation_bills if b['status'] == 'registered']
        
        print(f"✅ Consultations payées: {len(paid_consultations)}")
        print(f"⏳ Consultations en attente: {len(pending_consultations)}")
        
        # Montants
        total_consultation_revenue = sum(b['paid_amount'] or 0 for b in paid_consultations)
        pending_consultation_amount = sum(b['price'] or 0 for b in pending_consultations)
        
        print(f"💰 Revenus consultations: {total_consultation_revenue:,.0f} XAF")
        print(f"💰 En attente consultations: {pending_consultation_amount:,.0f} XAF")
        
        # 3. ANALYSE DES FACTURES DE LABORATOIRE
        print("\n🧪 3. FACTURES DE LABORATOIRE")
        print("-" * 40)
        
        if 'lab_tests' in existing_tables:
            cursor.execute('''
                SELECT 
                    lt.id,
                    lt.price,
                    lt.is_paid,
                    lt.payment_date,
                    p.patient_number,
                    p.name as patient_name,
                    ltt.name as test_name
                FROM lab_tests lt
                JOIN visits v ON lt.visit_id = v.id
                JOIN patients p ON v.patient_id = p.id
                LEFT JOIN lab_test_types ltt ON lt.test_type_id = ltt.id
                ORDER BY lt.created_at DESC
                LIMIT 10
            ''')
            
            lab_bills = cursor.fetchall()
            print(f"📊 Factures de laboratoire analysées: {len(lab_bills)}")
            
            paid_lab_tests = [b for b in lab_bills if b['is_paid']]
            pending_lab_tests = [b for b in lab_bills if not b['is_paid']]
            
            print(f"✅ Tests labo payés: {len(paid_lab_tests)}")
            print(f"⏳ Tests labo en attente: {len(pending_lab_tests)}")
            
            total_lab_revenue = sum(b['price'] or 0 for b in paid_lab_tests)
            pending_lab_amount = sum(b['price'] or 0 for b in pending_lab_tests)
            
            print(f"💰 Revenus laboratoire: {total_lab_revenue:,.0f} XAF")
            print(f"💰 En attente laboratoire: {pending_lab_amount:,.0f} XAF")
        else:
            print("❌ Table lab_tests manquante")
        
        # 4. ANALYSE DES FACTURES D'HOSPITALISATION
        print("\n🏥 4. FACTURES D'HOSPITALISATION")
        print("-" * 40)
        
        if 'hospitalisation_bills' in existing_tables:
            cursor.execute('''
                SELECT 
                    hb.id,
                    hb.bill_number,
                    hb.total_amount,
                    hb.paid_amount,
                    hb.status,
                    hb.created_at,
                    p.patient_number,
                    p.name as patient_name,
                    h.admission_date,
                    h.discharge_date
                FROM hospitalisation_bills hb
                JOIN hospitalisations h ON hb.hospitalisation_id = h.id
                JOIN patients p ON h.patient_id = p.id
                ORDER BY hb.created_at DESC
                LIMIT 10
            ''')
            
            hosp_bills = cursor.fetchall()
            print(f"📊 Factures d'hospitalisation analysées: {len(hosp_bills)}")
            
            if hosp_bills:
                paid_hosp_bills = [b for b in hosp_bills if b['status'] == 'paid']
                pending_hosp_bills = [b for b in hosp_bills if b['status'] in ['pending', 'partially_paid']]
                
                print(f"✅ Factures hosp. payées: {len(paid_hosp_bills)}")
                print(f"⏳ Factures hosp. en attente: {len(pending_hosp_bills)}")
                
                total_hosp_revenue = sum(b['paid_amount'] or 0 for b in paid_hosp_bills)
                pending_hosp_amount = sum((b['total_amount'] or 0) - (b['paid_amount'] or 0) for b in pending_hosp_bills)
                
                print(f"💰 Revenus hospitalisation: {total_hosp_revenue:,.0f} XAF")
                print(f"💰 En attente hospitalisation: {pending_hosp_amount:,.0f} XAF")
            else:
                print("📊 Aucune facture d'hospitalisation trouvée")
        else:
            print("❌ Table hospitalisation_bills manquante")
        
        # 5. PROBLÈMES IDENTIFIÉS
        print("\n🚨 5. PROBLÈMES IDENTIFIÉS")
        print("-" * 40)
        
        problems = []
        
        # Vérifier la numérotation des factures
        cursor.execute("DESCRIBE payments")
        payment_columns = [col['Field'] for col in cursor.fetchall()]
        if 'invoice_number' not in payment_columns:
            problems.append("❌ Pas de numérotation automatique des factures de consultation")
        
        # Vérifier les états financiers
        cursor.execute("SHOW TABLES LIKE 'financial_reports'")
        if not cursor.fetchone():
            problems.append("❌ Pas de table pour les états financiers")
        
        # Vérifier les modèles de factures
        cursor.execute("SHOW TABLES LIKE 'invoice_templates'")
        if not cursor.fetchone():
            problems.append("❌ Pas de modèles de factures personnalisables")
        
        # Vérifier la TVA et taxes
        cursor.execute("SHOW TABLES LIKE 'tax_settings'")
        if not cursor.fetchone():
            problems.append("❌ Pas de gestion de la TVA/taxes")
        
        if problems:
            for problem in problems:
                print(f"  {problem}")
        else:
            print("✅ Aucun problème majeur détecté")
        
        # 6. RECOMMANDATIONS
        print("\n💡 6. RECOMMANDATIONS")
        print("-" * 40)
        
        recommendations = [
            "📄 Ajouter numérotation automatique des factures",
            "🖨️ Créer des modèles de factures PDF",
            "📊 Implémenter des états financiers automatiques",
            "💳 Ajouter gestion de la TVA et taxes",
            "📋 Créer un système de relance automatique",
            "🔍 Ajouter des rapports de facturation détaillés",
            "💾 Implémenter l'archivage des factures",
            "🔐 Ajouter la signature électronique des factures"
        ]
        
        for rec in recommendations:
            print(f"  {rec}")
        
        # 7. RÉSUMÉ FINANCIER GLOBAL
        print("\n💰 7. RÉSUMÉ FINANCIER GLOBAL")
        print("-" * 40)
        
        # Calculer les totaux
        total_revenue = total_consultation_revenue
        total_pending = pending_consultation_amount
        
        if 'lab_tests' in existing_tables:
            total_revenue += total_lab_revenue
            total_pending += pending_lab_amount
        
        if 'hospitalisation_bills' in existing_tables and hosp_bills:
            total_revenue += total_hosp_revenue
            total_pending += pending_hosp_amount
        
        print(f"💰 Revenus totaux: {total_revenue:,.0f} XAF")
        print(f"💰 Montant en attente: {total_pending:,.0f} XAF")
        print(f"💰 Chiffre d'affaires potentiel: {total_revenue + total_pending:,.0f} XAF")
        
        if total_revenue + total_pending > 0:
            collection_rate = (total_revenue / (total_revenue + total_pending)) * 100
            print(f"📈 Taux de recouvrement: {collection_rate:.1f}%")
        
        cursor.close()
        conn.close()
        
        print("\n" + "=" * 60)
        print("🎯 ANALYSE DU SYSTÈME DE FACTURATION TERMINÉE")
        print("=" * 60)
        
        return {
            'total_revenue': total_revenue,
            'total_pending': total_pending,
            'problems': problems,
            'existing_tables': existing_tables
        }
        
    except mysql.connector.Error as e:
        print(f"❌ Erreur MySQL: {e}")
        return None
    except Exception as e:
        print(f"❌ Erreur inattendue: {e}")
        return None

if __name__ == "__main__":
    analyze_billing_system()
