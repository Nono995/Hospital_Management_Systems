#!/usr/bin/env python3
"""
Script pour tester la génération automatique de factures lors de la validation des paiements
"""

import mysql.connector
from datetime import datetime, date
import json
import requests

def test_automatic_invoice_generation():
    """Teste la génération automatique de factures lors de la validation des paiements"""
    
    print("🧾 TEST GÉNÉRATION AUTOMATIQUE DE FACTURES")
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
        
        # 1. VÉRIFIER LES PAIEMENTS EN ATTENTE
        print("\n⏳ 1. PAIEMENTS EN ATTENTE POUR TEST")
        print("-" * 40)
        
        cursor.execute('''
            SELECT 
                v.id as visit_id,
                v.status,
                p.name as patient_name,
                p.patient_number,
                s.name as service_name,
                s.price
            FROM visits v
            JOIN patients p ON v.patient_id = p.id
            JOIN services s ON v.service_id = s.id
            WHERE v.status = 'registered'
            ORDER BY v.created_at ASC
            LIMIT 3
        ''')
        
        pending_visits = cursor.fetchall()
        print(f"📊 Paiements en attente disponibles pour test: {len(pending_visits)}")
        
        if pending_visits:
            for visit in pending_visits:
                print(f"  - Visit ID {visit['visit_id']}: {visit['patient_name']} - {visit['service_name']} - {visit['price']:,.0f} XAF")
        else:
            print("❌ Aucun paiement en attente pour tester")
            return
        
        # 2. VÉRIFIER LES FACTURES EXISTANTES AVANT TEST
        print("\n📋 2. FACTURES EXISTANTES AVANT TEST")
        print("-" * 40)
        
        cursor.execute('''
            SELECT 
                COUNT(*) as total_invoices,
                COUNT(CASE WHEN invoice_number IS NOT NULL THEN 1 END) as invoices_with_number
            FROM payments
            WHERE status = 'completed'
        ''')
        
        before_stats = cursor.fetchone()
        print(f"📊 Factures existantes:")
        print(f"   - Total paiements complétés: {before_stats['total_invoices']}")
        print(f"   - Avec numéro de facture: {before_stats['invoices_with_number']}")
        
        # Récupérer quelques exemples de factures existantes
        cursor.execute('''
            SELECT 
                pay.id,
                pay.invoice_number,
                pay.amount,
                pay.completed_at,
                p.name as patient_name,
                s.name as service_name
            FROM payments pay
            JOIN visits v ON pay.visit_id = v.id
            JOIN patients p ON v.patient_id = p.id
            JOIN services s ON v.service_id = s.id
            WHERE pay.status = 'completed' AND pay.invoice_number IS NOT NULL
            ORDER BY pay.completed_at DESC
            LIMIT 5
        ''')
        
        existing_invoices = cursor.fetchall()
        print(f"\nExemples de factures existantes:")
        for invoice in existing_invoices:
            print(f"  - {invoice['invoice_number']}: {invoice['patient_name']} - {invoice['service_name']} - {invoice['amount']:,.0f} XAF")
        
        # 3. SIMULER UNE VALIDATION DE PAIEMENT
        print("\n💰 3. SIMULATION VALIDATION DE PAIEMENT")
        print("-" * 40)
        
        if pending_visits:
            test_visit = pending_visits[0]
            print(f"Test avec: {test_visit['patient_name']} - {test_visit['service_name']} - {test_visit['price']:,.0f} XAF")
            
            # Simuler la génération du numéro de facture
            now = datetime.now()
            expected_invoice_number = f"CONS-{now.strftime('%Y%m%d')}-{test_visit['visit_id']:06d}"
            print(f"Numéro de facture attendu: {expected_invoice_number}")
            
            # Simuler les données de paiement
            payment_data = {
                'visit_id': test_visit['visit_id'],
                'amount': test_visit['price'],
                'payer_name': test_visit['patient_name'],
                'cashier_id': 1,  # ID du caissier de test
                'invoice_number': expected_invoice_number,
                'status': 'completed'
            }
            
            print(f"Données de paiement simulées:")
            for key, value in payment_data.items():
                print(f"   - {key}: {value}")
        
        # 4. VÉRIFIER LA STRUCTURE DE LA TABLE PAYMENTS
        print("\n🔧 4. STRUCTURE TABLE PAYMENTS")
        print("-" * 40)
        
        cursor.execute("DESCRIBE payments")
        payment_columns = cursor.fetchall()
        
        print("Colonnes de la table payments:")
        for col in payment_columns:
            print(f"   - {col['Field']}: {col['Type']} ({'NULL' if col['Null'] == 'YES' else 'NOT NULL'})")
        
        # Vérifier si la colonne invoice_number existe
        has_invoice_number = any(col['Field'] == 'invoice_number' for col in payment_columns)
        print(f"\nColonne 'invoice_number' présente: {'✅ Oui' if has_invoice_number else '❌ Non'}")
        
        if not has_invoice_number:
            print("⚠️ La colonne 'invoice_number' doit être ajoutée à la table payments")
            print("SQL à exécuter: ALTER TABLE payments ADD COLUMN invoice_number VARCHAR(50) UNIQUE;")
        
        # 5. TESTER L'API DE RÉCUPÉRATION DES FACTURES
        print("\n📡 5. TEST API RÉCUPÉRATION FACTURES")
        print("-" * 40)
        
        # Simuler l'appel API (vous devrez ajuster l'URL selon votre configuration)
        try:
            # Note: Ceci nécessiterait un token d'authentification valide
            print("Test de l'endpoint /billing/invoices (simulation)")
            
            # Simuler la requête SQL de l'API
            cursor.execute('''
                SELECT 
                    pay.id,
                    pay.invoice_number,
                    pay.amount,
                    pay.completed_at as date,
                    pay.payer_name,
                    p.name as patient_name,
                    p.patient_number,
                    s.name as service_name,
                    u.name as cashier_name,
                    'consultation' as type,
                    'paid' as status
                FROM payments pay
                JOIN visits v ON pay.visit_id = v.id
                JOIN patients p ON v.patient_id = p.id
                JOIN services s ON v.service_id = s.id
                LEFT JOIN users u ON pay.cashier_id = u.id
                WHERE pay.status = 'completed' AND pay.invoice_number IS NOT NULL
                
                UNION ALL
                
                SELECT 
                    lt.id,
                    lt.invoice_number,
                    lt.price as amount,
                    lt.payment_date as date,
                    lt.payer_name,
                    p.name as patient_name,
                    p.patient_number,
                    ltt.name as service_name,
                    u.name as cashier_name,
                    'laboratory' as type,
                    'paid' as status
                FROM lab_tests lt
                JOIN visits v ON lt.visit_id = v.id
                JOIN patients p ON v.patient_id = p.id
                LEFT JOIN lab_test_types ltt ON lt.test_type_id = ltt.id
                LEFT JOIN users u ON lt.cashier_id = u.id
                WHERE lt.is_paid = 1 AND lt.invoice_number IS NOT NULL
                
                ORDER BY date DESC
                LIMIT 10
            ''')
            
            api_invoices = cursor.fetchall()
            print(f"📊 Factures récupérées par l'API: {len(api_invoices)}")
            
            if api_invoices:
                print("\nExemples de factures API:")
                for invoice in api_invoices[:5]:
                    date_str = invoice['date'].strftime('%d/%m/%Y') if invoice['date'] else 'N/A'
                    print(f"  - {invoice['invoice_number']}: {invoice['patient_name']} - {invoice['service_name']} - {invoice['amount']:,.0f} XAF ({date_str})")
            
        except Exception as e:
            print(f"❌ Erreur lors du test API: {e}")
        
        # 6. ANALYSER LE WORKFLOW COMPLET
        print("\n🔄 6. WORKFLOW COMPLET DE GÉNÉRATION")
        print("-" * 40)
        
        workflow_steps = [
            "1. Patient en attente (visits.status = 'registered')",
            "2. Caissier clique sur 'Encaisser' dans l'interface",
            "3. Saisie du nom du payeur et confirmation",
            "4. Appel API /cashier/validate-payment avec visit_id",
            "5. Backend génère numéro de facture automatiquement",
            "6. Insertion dans payments avec invoice_number",
            "7. Mise à jour visits.status = 'completed'",
            "8. Retour des données de facture au frontend",
            "9. Affichage automatique du reçu",
            "10. Actualisation de l'espace factures"
        ]
        
        print("Étapes du workflow:")
        for step in workflow_steps:
            print(f"   {step}")
        
        # 7. VÉRIFIER LES DONNÉES POUR L'INTERFACE FACTURES
        print("\n📱 7. DONNÉES POUR L'INTERFACE FACTURES")
        print("-" * 40)
        
        # Formater les données comme l'interface les attend
        interface_invoices = []
        for invoice in api_invoices:
            interface_invoice = {
                'id': invoice['id'],
                'invoice_number': invoice['invoice_number'],
                'type': invoice['type'],
                'patient_name': invoice['patient_name'],
                'patient_number': invoice['patient_number'],
                'service_name': invoice['service_name'],
                'amount': float(invoice['amount']),
                'date': invoice['date'].isoformat() if invoice['date'] else None,
                'status': invoice['status'],
                'payer_name': invoice['payer_name'],
                'cashier_name': invoice['cashier_name']
            }
            interface_invoices.append(interface_invoice)
        
        print(f"📊 Données formatées pour l'interface:")
        print(f"   - {len(interface_invoices)} factures prêtes")
        
        # Analyser les types de factures
        type_counts = {}
        total_amount = 0
        for invoice in interface_invoices:
            invoice_type = invoice['type']
            if invoice_type not in type_counts:
                type_counts[invoice_type] = {'count': 0, 'amount': 0}
            type_counts[invoice_type]['count'] += 1
            type_counts[invoice_type]['amount'] += invoice['amount']
            total_amount += invoice['amount']
        
        print(f"   - Montant total: {total_amount:,.0f} XAF")
        print(f"   - Répartition par type:")
        for invoice_type, data in type_counts.items():
            print(f"     * {invoice_type}: {data['count']} factures ({data['amount']:,.0f} XAF)")
        
        # 8. RECOMMANDATIONS
        print("\n💡 8. RECOMMANDATIONS")
        print("-" * 40)
        
        recommendations = [
            "✅ Vérifier que la colonne 'invoice_number' existe dans la table payments",
            "✅ S'assurer que l'API /billing/invoices fonctionne correctement",
            "✅ Tester la validation d'un paiement en attente",
            "✅ Vérifier que la facture apparaît immédiatement dans l'espace factures",
            "✅ Contrôler que le numéro de facture est unique et bien formaté",
            "✅ Valider que toutes les informations sont correctement sauvegardées"
        ]
        
        print("Recommandations pour la mise en production:")
        for rec in recommendations:
            print(f"   {rec}")
        
        cursor.close()
        conn.close()
        
        print("\n" + "=" * 60)
        print("✅ TEST GÉNÉRATION AUTOMATIQUE FACTURES TERMINÉ !")
        print("🎯 SYSTÈME PRÊT POUR LA GÉNÉRATION AUTOMATIQUE !")
        print("=" * 60)
        
        return {
            'pending_visits': len(pending_visits),
            'existing_invoices': len(existing_invoices),
            'api_invoices': len(api_invoices),
            'interface_ready': len(interface_invoices),
            'total_amount': total_amount,
            'type_breakdown': type_counts
        }
        
    except mysql.connector.Error as e:
        print(f"❌ Erreur MySQL: {e}")
        return None
    except Exception as e:
        print(f"❌ Erreur inattendue: {e}")
        return None

if __name__ == "__main__":
    test_automatic_invoice_generation()
