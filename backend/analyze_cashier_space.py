#!/usr/bin/env python3
"""
Script d'analyse et correction de l'espace caissier
"""

import mysql.connector
from datetime import datetime, date

def analyze_cashier_space():
    """Analyse l'espace caissier et identifie les problèmes"""
    
    print("🔍 ANALYSE DE L'ESPACE CAISSIER")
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
        
        # 1. ANALYSE DES PAIEMENTS EN ATTENTE
        print("\n💰 1. PAIEMENTS EN ATTENTE")
        print("-" * 40)
        
        cursor.execute('''
            SELECT 
                v.id as visit_id,
                p.id as patient_id,
                p.patient_number,
                p.name as patient_name,
                s.name as service_name,
                s.price,
                v.status,
                v.created_at
            FROM visits v
            JOIN patients p ON v.patient_id = p.id
            JOIN services s ON v.service_id = s.id
            WHERE v.status = 'registered'
            ORDER BY v.created_at DESC
        ''')
        
        pending_payments = cursor.fetchall()
        print(f"✅ Paiements en attente trouvés: {len(pending_payments)}")
        
        if pending_payments:
            total_pending = sum(payment['price'] for payment in pending_payments)
            print(f"💰 Montant total en attente: {total_pending:,.0f} XAF")
            
            for i, payment in enumerate(pending_payments[:5], 1):
                print(f"  {i}. {payment['patient_name']} - {payment['service_name']} - {payment['price']:,.0f} XAF")
            
            if len(pending_payments) > 5:
                print(f"  ... et {len(pending_payments) - 5} autres paiements")
        
        # 2. ANALYSE DE L'HISTORIQUE DES PAIEMENTS
        print("\n📊 2. HISTORIQUE DES PAIEMENTS")
        print("-" * 40)
        
        cursor.execute('''
            SELECT 
                pay.id,
                pay.visit_id,
                pay.amount,
                pay.payer_name,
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
            ORDER BY pay.created_at DESC
            LIMIT 10
        ''')
        
        payment_history = cursor.fetchall()
        print(f"✅ Paiements dans l'historique: {len(payment_history)}")
        
        if payment_history:
            completed_payments = [p for p in payment_history if p['status'] == 'completed']
            total_completed = sum(p['amount'] for p in completed_payments)
            print(f"💰 Total des paiements validés: {total_completed:,.0f} XAF")
            
            for i, payment in enumerate(payment_history[:3], 1):
                date_str = payment['completed_at'].strftime('%d/%m/%Y') if payment['completed_at'] else 'N/A'
                print(f"  {i}. {payment['patient_name']} - {payment['amount']:,.0f} XAF - {payment['status']} - {date_str}")
        
        # 3. ANALYSE DES TESTS DE LABORATOIRE
        print("\n🧪 3. TESTS DE LABORATOIRE")
        print("-" * 40)
        
        # Vérifier si la table lab_tests existe
        cursor.execute("SHOW TABLES LIKE 'lab_tests'")
        lab_tests_table = cursor.fetchone()
        
        if lab_tests_table:
            cursor.execute('''
                SELECT 
                    lt.id,
                    lt.visit_id,
                    lt.test_type_id,
                    lt.status,
                    lt.price,
                    lt.is_paid,
                    p.name as patient_name,
                    p.patient_number,
                    ltt.name as test_type_name
                FROM lab_tests lt
                JOIN visits v ON lt.visit_id = v.id
                JOIN patients p ON v.patient_id = p.id
                LEFT JOIN lab_test_types ltt ON lt.test_type_id = ltt.id
                WHERE lt.is_paid = 0 OR lt.is_paid IS NULL
                ORDER BY lt.created_at DESC
                LIMIT 10
            ''')
            
            pending_lab_tests = cursor.fetchall()
            print(f"✅ Tests de laboratoire non payés: {len(pending_lab_tests)}")
            
            if pending_lab_tests:
                total_lab_pending = sum(test['price'] for test in pending_lab_tests if test['price'])
                print(f"💰 Montant total tests labo en attente: {total_lab_pending:,.0f} XAF")
                
                for i, test in enumerate(pending_lab_tests[:3], 1):
                    print(f"  {i}. {test['patient_name']} - {test['test_type_name']} - {test['price']:,.0f} XAF")
        else:
            print("⚠️ Table lab_tests non trouvée")
        
        # 4. ANALYSE DES HOSPITALISATIONS
        print("\n🏥 4. FACTURES D'HOSPITALISATION")
        print("-" * 40)
        
        # Vérifier si les tables d'hospitalisation existent
        cursor.execute("SHOW TABLES LIKE 'hospitalisations'")
        hosp_table = cursor.fetchone()
        
        if hosp_table:
            cursor.execute('''
                SELECT 
                    h.id,
                    h.patient_id,
                    h.status,
                    h.admission_date,
                    h.discharge_date,
                    p.name as patient_name,
                    p.patient_number,
                    s.name as service_name
                FROM hospitalisations h
                JOIN patients p ON h.patient_id = p.id
                LEFT JOIN services s ON h.service_id = s.id
                WHERE h.status = 'active'
                ORDER BY h.admission_date DESC
                LIMIT 5
            ''')
            
            active_hospitalisations = cursor.fetchall()
            print(f"✅ Hospitalisations actives: {len(active_hospitalisations)}")
            
            for i, hosp in enumerate(active_hospitalisations, 1):
                admission_date = hosp['admission_date'].strftime('%d/%m/%Y') if hosp['admission_date'] else 'N/A'
                print(f"  {i}. {hosp['patient_name']} - {hosp['service_name']} - Admis le {admission_date}")
        else:
            print("⚠️ Table hospitalisations non trouvée")
        
        # 5. PROBLÈMES IDENTIFIÉS
        print("\n🚨 5. PROBLÈMES IDENTIFIÉS")
        print("-" * 40)
        
        problems = []
        
        # Vérifier les APIs manquantes
        if not lab_tests_table:
            problems.append("❌ Table lab_tests manquante - Les paiements de tests labo ne fonctionneront pas")
        
        if not hosp_table:
            problems.append("❌ Table hospitalisations manquante - Les factures d'hospitalisation ne fonctionneront pas")
        
        # Vérifier les données de test
        if len(pending_payments) == 0:
            problems.append("⚠️ Aucun paiement en attente - L'interface sera vide")
        
        if len(payment_history) == 0:
            problems.append("⚠️ Aucun historique de paiement - La section historique sera vide")
        
        # Vérifier les utilisateurs caissiers
        cursor.execute("SELECT COUNT(*) as count FROM users WHERE role = 'cashier'")
        cashier_count = cursor.fetchone()['count']
        if cashier_count == 0:
            problems.append("❌ Aucun utilisateur caissier trouvé")
        else:
            print(f"✅ Utilisateurs caissiers: {cashier_count}")
        
        if problems:
            for problem in problems:
                print(f"  {problem}")
        else:
            print("✅ Aucun problème majeur détecté")
        
        # 6. RECOMMANDATIONS D'AMÉLIORATION
        print("\n💡 6. RECOMMANDATIONS D'AMÉLIORATION")
        print("-" * 40)
        
        recommendations = [
            "📊 Ajouter un dashboard avec statistiques financières",
            "🔍 Implémenter des filtres par date et type de paiement",
            "📱 Ajouter des notifications pour nouveaux paiements",
            "🖨️ Améliorer les reçus d'impression",
            "📈 Ajouter des rapports de caisse quotidiens",
            "🔐 Implémenter la validation par signature électronique",
            "💳 Ajouter support pour différents modes de paiement",
            "📋 Créer un système de réconciliation de caisse"
        ]
        
        for rec in recommendations:
            print(f"  {rec}")
        
        # 7. RÉSUMÉ FINAL
        print("\n📋 7. RÉSUMÉ FINAL")
        print("-" * 40)
        
        print(f"✅ Paiements en attente: {len(pending_payments)} ({sum(p['price'] for p in pending_payments):,.0f} XAF)")
        print(f"✅ Historique paiements: {len(payment_history)}")
        print(f"✅ Utilisateurs caissiers: {cashier_count}")
        
        if lab_tests_table:
            print(f"✅ Tests labo non payés: {len(pending_lab_tests)}")
        
        if hosp_table:
            print(f"✅ Hospitalisations actives: {len(active_hospitalisations)}")
        
        cursor.close()
        conn.close()
        
        print("\n" + "=" * 60)
        print("🎯 ANALYSE TERMINÉE")
        print("=" * 60)
        
        return {
            'pending_payments': len(pending_payments),
            'payment_history': len(payment_history),
            'cashier_count': cashier_count,
            'problems': problems,
            'has_lab_tests': bool(lab_tests_table),
            'has_hospitalisations': bool(hosp_table)
        }
        
    except mysql.connector.Error as e:
        print(f"❌ Erreur MySQL: {e}")
        return None
    except Exception as e:
        print(f"❌ Erreur inattendue: {e}")
        return None

if __name__ == "__main__":
    analyze_cashier_space()
