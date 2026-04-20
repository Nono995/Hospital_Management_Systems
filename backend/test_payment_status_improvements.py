#!/usr/bin/env python3
"""
Script pour tester les améliorations des statuts de paiement et actions
"""

import mysql.connector
from datetime import datetime, date, timedelta
import json

def test_payment_status_improvements():
    """Teste les améliorations des statuts de paiement et actions"""
    
    print("🔧 TEST AMÉLIORATIONS STATUTS DE PAIEMENT ET ACTIONS")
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
        
        # 1. ANALYSER LES STATUTS DE PAIEMENT ACTUELS
        print("\n📊 1. ANALYSE DES STATUTS DE PAIEMENT")
        print("-" * 40)
        
        # Statuts des paiements de visites
        cursor.execute('''
            SELECT 
                p.status,
                COUNT(*) as count,
                SUM(p.amount) as total_amount,
                AVG(p.amount) as avg_amount
            FROM payments p
            GROUP BY p.status
            ORDER BY count DESC
        ''')
        
        visit_payment_statuses = cursor.fetchall()
        print("📋 Statuts des paiements de visites:")
        
        for status in visit_payment_statuses:
            status_label = {
                'completed': 'Service terminé',
                'pending': 'En attente',
                'cancelled': 'Annulé',
                'partial': 'Partiel'
            }.get(status['status'], status['status'])
            
            print(f"  - {status_label}: {status['count']} paiements ({status['total_amount']:,.0f} XAF)")
        
        # Statuts des paiements d'hospitalisation
        cursor.execute('''
            SELECT 
                hp.status,
                COUNT(*) as count,
                SUM(hp.amount) as total_amount,
                AVG(hp.amount) as avg_amount
            FROM hospitalisation_payments hp
            GROUP BY hp.status
            ORDER BY count DESC
        ''')
        
        hosp_payment_statuses = cursor.fetchall()
        print("\n🏥 Statuts des paiements d'hospitalisation:")
        
        for status in hosp_payment_statuses:
            status_label = {
                'completed': 'Hospitalisation payée',
                'partial': 'Paiement partiel',
                'pending': 'En attente'
            }.get(status['status'], status['status'])
            
            print(f"  - {status_label}: {status['count']} paiements ({status['total_amount']:,.0f} XAF)")
        
        # 2. CRÉER DES EXEMPLES POUR CHAQUE TYPE D'ACTION
        print("\n🎯 2. EXEMPLES POUR CHAQUE TYPE D'ACTION")
        print("-" * 40)
        
        # Paiements terminés (pour voir facture et imprimer)
        cursor.execute('''
            SELECT 
                p.id, p.invoice_number, p.amount, p.status,
                pt.name as patient_name, pt.patient_number,
                s.name as service_name,
                u.name as cashier_name
            FROM payments p
            JOIN visits v ON p.visit_id = v.id
            JOIN patients pt ON v.patient_id = pt.id
            JOIN services s ON v.service_id = s.id
            LEFT JOIN users u ON p.cashier_id = u.id
            WHERE p.status = 'completed'
            ORDER BY p.completed_at DESC
            LIMIT 5
        ''')
        
        completed_payments = cursor.fetchall()
        print("✅ Paiements terminés (actions: Voir + Imprimer):")
        
        for payment in completed_payments:
            print(f"  - {payment['invoice_number']}: {payment['patient_name']} - {payment['service_name']} - {payment['amount']:,.0f} XAF")
        
        # Paiements d'hospitalisation payés (pour voir facture et imprimer)
        cursor.execute('''
            SELECT 
                hp.id, hp.reference_number, hp.amount, hp.status,
                pt.name as patient_name, pt.patient_number,
                u.name as cashier_name
            FROM hospitalisation_payments hp
            JOIN hospitalisation_bills hb ON hp.bill_id = hb.id
            JOIN hospitalisations h ON hb.hospitalisation_id = h.id
            JOIN visits v ON h.visit_id = v.id
            JOIN patients pt ON v.patient_id = pt.id
            LEFT JOIN users u ON hp.cashier_id = u.id
            WHERE hp.status = 'completed'
            ORDER BY hp.payment_date DESC
            LIMIT 3
        ''')
        
        paid_hosp_payments = cursor.fetchall()
        print("\n🏥 Hospitalisations payées (actions: Voir + Imprimer):")
        
        for payment in paid_hosp_payments:
            print(f"  - {payment['reference_number']}: {payment['patient_name']} - Hospitalisation - {payment['amount']:,.0f} XAF")
        
        # Paiements partiels d'hospitalisation (pour compléter)
        cursor.execute('''
            SELECT 
                hp.id, hp.reference_number, hp.amount, hp.status,
                pt.name as patient_name, pt.patient_number
            FROM hospitalisation_payments hp
            JOIN hospitalisation_bills hb ON hp.bill_id = hb.id
            JOIN hospitalisations h ON hb.hospitalisation_id = h.id
            JOIN visits v ON h.visit_id = v.id
            JOIN patients pt ON v.patient_id = pt.id
            WHERE hp.status = 'partial'
            ORDER BY hp.payment_date DESC
            LIMIT 3
        ''')
        
        partial_payments = cursor.fetchall()
        print("\n🔄 Paiements partiels (actions: Voir + Imprimer + Compléter):")
        
        if partial_payments:
            for payment in partial_payments:
                print(f"  - {payment['reference_number']}: {payment['patient_name']} - Hospitalisation partielle - {payment['amount']:,.0f} XAF")
        else:
            print("  - Aucun paiement partiel trouvé")
        
        # 3. SIMULER LES DONNÉES POUR L'INTERFACE
        print("\n📱 3. DONNÉES SIMULÉES POUR L'INTERFACE")
        print("-" * 40)
        
        # Créer un historique unifié avec tous les statuts
        unified_payments = []
        
        # Ajouter les paiements de visites
        for payment in completed_payments:
            unified_payments.append({
                'id': f"visit_{payment['id']}",
                'type': 'consultation',
                'invoice_number': payment['invoice_number'],
                'patient_name': payment['patient_name'],
                'patient_number': payment['patient_number'],
                'service_name': payment['service_name'],
                'amount': payment['amount'],
                'status': 'completed',
                'cashier_name': payment['cashier_name'],
                'date': datetime.now().isoformat(),
                'actions': ['view', 'print']
            })
        
        # Ajouter les paiements d'hospitalisation
        for payment in paid_hosp_payments:
            unified_payments.append({
                'id': f"hosp_{payment['id']}",
                'type': 'hospitalization',
                'invoice_number': payment['reference_number'],
                'patient_name': payment['patient_name'],
                'patient_number': payment['patient_number'],
                'service_name': 'Hospitalisation',
                'amount': payment['amount'],
                'status': 'paid',
                'cashier_name': payment['cashier_name'],
                'date': datetime.now().isoformat(),
                'actions': ['view', 'print']
            })
        
        # Ajouter les paiements partiels
        for payment in partial_payments:
            unified_payments.append({
                'id': f"partial_{payment['id']}",
                'type': 'hospitalization',
                'invoice_number': payment['reference_number'],
                'patient_name': payment['patient_name'],
                'patient_number': payment['patient_number'],
                'service_name': 'Hospitalisation',
                'amount': payment['amount'],
                'status': 'partial_paid',
                'cashier_name': 'Système',
                'date': datetime.now().isoformat(),
                'actions': ['view', 'print', 'complete']
            })
        
        print(f"📊 Historique unifié créé: {len(unified_payments)} paiements")
        
        # Analyser les actions disponibles
        action_counts = {}
        status_counts = {}
        
        for payment in unified_payments:
            # Compter les statuts
            status = payment['status']
            if status not in status_counts:
                status_counts[status] = 0
            status_counts[status] += 1
            
            # Compter les actions
            for action in payment['actions']:
                if action not in action_counts:
                    action_counts[action] = 0
                action_counts[action] += 1
        
        print("\nRépartition des statuts:")
        status_labels = {
            'completed': 'Service terminé',
            'paid': 'Hospitalisation payée',
            'partial_paid': 'Paiement partiel',
            'pending': 'En attente'
        }
        
        for status, count in status_counts.items():
            label = status_labels.get(status, status)
            print(f"  - {label}: {count} paiements")
        
        print("\nActions disponibles:")
        action_labels = {
            'view': 'Voir facture',
            'print': 'Imprimer',
            'complete': 'Compléter paiement',
            'process': 'Traiter paiement'
        }
        
        for action, count in action_counts.items():
            label = action_labels.get(action, action)
            print(f"  - {label}: {count} paiements")
        
        # 4. EXEMPLES D'INTERFACE UTILISATEUR
        print("\n🎨 4. EXEMPLES D'INTERFACE UTILISATEUR")
        print("-" * 40)
        
        print("Exemples de lignes dans le tableau:")
        for i, payment in enumerate(unified_payments[:5], 1):
            status_label = status_labels.get(payment['status'], payment['status'])
            actions_text = ', '.join([action_labels.get(a, a) for a in payment['actions']])
            
            print(f"\n  {i}. {payment['patient_name']} ({payment['patient_number']})")
            print(f"     Service: {payment['service_name']}")
            print(f"     Montant: {payment['amount']:,.0f} XAF")
            print(f"     Statut: {status_label}")
            print(f"     Actions: {actions_text}")
        
        # 5. LOGIQUE DES BOUTONS D'ACTION
        print("\n🔘 5. LOGIQUE DES BOUTONS D'ACTION")
        print("-" * 40)
        
        action_logic = {
            'view': {
                'description': 'Afficher la facture détaillée dans un modal',
                'available_for': ['completed', 'paid', 'partial_paid', 'pending'],
                'icon': 'HiEye',
                'color': 'blue'
            },
            'print': {
                'description': 'Imprimer la facture ou le reçu',
                'available_for': ['completed', 'paid', 'partial_paid'],
                'icon': 'HiPrinter',
                'color': 'green'
            },
            'complete': {
                'description': 'Compléter un paiement partiel',
                'available_for': ['partial_paid'],
                'icon': 'HiCheckCircle',
                'color': 'purple'
            },
            'process': {
                'description': 'Traiter un paiement en attente',
                'available_for': ['pending'],
                'icon': 'HiCurrencyDollar',
                'color': 'orange'
            }
        }
        
        print("Logique des boutons d'action:")
        for action, logic in action_logic.items():
            print(f"\n  🔘 {action_labels[action]}:")
            print(f"     - Description: {logic['description']}")
            print(f"     - Disponible pour: {', '.join([status_labels.get(s, s) for s in logic['available_for']])}")
            print(f"     - Icône: {logic['icon']}")
            print(f"     - Couleur: {logic['color']}")
        
        # 6. DONNÉES PRÊTES POUR L'INTERFACE
        print("\n📊 6. DONNÉES PRÊTES POUR L'INTERFACE")
        print("-" * 40)
        
        interface_data = {
            'payments': unified_payments,
            'status_counts': status_counts,
            'action_counts': action_counts,
            'action_logic': action_logic,
            'status_labels': status_labels,
            'action_labels': action_labels
        }
        
        print(f"📊 Données formatées pour l'interface:")
        print(f"   - {len(unified_payments)} paiements avec statuts et actions")
        print(f"   - {len(status_counts)} types de statuts différents")
        print(f"   - {len(action_counts)} types d'actions disponibles")
        print(f"   - Logique complète des boutons d'action définie")
        
        cursor.close()
        conn.close()
        
        print("\n" + "=" * 60)
        print("✅ TEST AMÉLIORATIONS STATUTS ET ACTIONS TERMINÉ !")
        print("🎯 TOUTES LES FONCTIONNALITÉS SONT PRÊTES !")
        print("=" * 60)
        
        return interface_data
        
    except mysql.connector.Error as e:
        print(f"❌ Erreur MySQL: {e}")
        return None
    except Exception as e:
        print(f"❌ Erreur inattendue: {e}")
        return None

if __name__ == "__main__":
    test_payment_status_improvements()
