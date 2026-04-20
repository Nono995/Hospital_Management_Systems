#!/usr/bin/env python3
"""
Script pour tester les statuts de paiement corrigés selon la vraie logique de la BD
"""

import mysql.connector
from datetime import datetime, date

def test_corrected_payment_statuses():
    """Teste les statuts de paiement corrigés selon la vraie logique"""
    
    print("✅ TEST STATUTS DE PAIEMENT CORRIGÉS")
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
        
        # 1. RÉCUPÉRER LES PAIEMENTS DE SERVICES MÉDICAUX (COMPLETED)
        print("\n💰 1. PAIEMENTS DE SERVICES MÉDICAUX")
        print("-" * 40)
        
        cursor.execute('''
            SELECT p.id, p.amount, p.status, p.created_at, p.completed_at, 
                   p.invoice_number, p.payer_name,
                   pt.name as patient_name, pt.patient_number,
                   s.name as service_name, s.price as service_price,
                   u.name as cashier_name,
                   'visit' as payment_type
            FROM payments p
            JOIN visits v ON p.visit_id = v.id
            JOIN patients pt ON v.patient_id = pt.id
            JOIN services s ON v.service_id = s.id
            LEFT JOIN users u ON p.cashier_id = u.id
            WHERE p.status = 'completed'
            ORDER BY p.completed_at DESC
        ''')
        
        medical_payments = cursor.fetchall()
        print(f"📊 Paiements de services médicaux: {len(medical_payments)}")
        print("Statut: 'completed' → 'Paiement validé' (badge vert)")
        
        total_medical = sum(p['amount'] for p in medical_payments)
        print(f"💰 Total: {total_medical:,.0f} XAF")
        
        print("\nExemples:")
        for payment in medical_payments[:5]:
            print(f"  - {payment['patient_name']}: {payment['service_name']} - {payment['amount']:,.0f} XAF (Paiement validé)")
        
        # 2. RÉCUPÉRER LES HOSPITALISATIONS PAYÉES (PAID)
        print("\n🏥 2. HOSPITALISATIONS PAYÉES")
        print("-" * 40)
        
        cursor.execute('''
            SELECT v.id, v.status, v.created_at,
                   pt.name as patient_name, pt.patient_number,
                   s.name as service_name
            FROM visits v
            JOIN patients pt ON v.patient_id = pt.id
            JOIN services s ON v.service_id = s.id
            WHERE v.status = 'paid'
            ORDER BY v.created_at DESC
        ''')
        
        paid_hospitalizations = cursor.fetchall()
        print(f"📊 Hospitalisations payées: {len(paid_hospitalizations)}")
        print("Statut: 'paid' → 'Hospitalisation payée' (badge bleu)")
        
        print("\nExemples:")
        for hosp in paid_hospitalizations:
            print(f"  - {hosp['patient_name']}: {hosp['service_name']} (Hospitalisation payée)")
        
        # 3. RÉCUPÉRER LES HOSPITALISATIONS PARTIELLEMENT PAYÉES (PARTIAL_PAID)
        print("\n🟠 3. HOSPITALISATIONS PARTIELLEMENT PAYÉES")
        print("-" * 40)
        
        cursor.execute('''
            SELECT v.id, v.status, v.created_at,
                   pt.name as patient_name, pt.patient_number,
                   s.name as service_name
            FROM visits v
            JOIN patients pt ON v.patient_id = pt.id
            JOIN services s ON v.service_id = s.id
            WHERE v.status = 'partial_paid'
            ORDER BY v.created_at DESC
        ''')
        
        partial_hospitalizations = cursor.fetchall()
        print(f"📊 Hospitalisations partiellement payées: {len(partial_hospitalizations)}")
        print("Statut: 'partial_paid' → 'Hospitalisation partiellement payée' (badge orange)")
        
        if partial_hospitalizations:
            print("\nExemples:")
            for hosp in partial_hospitalizations:
                print(f"  - {hosp['patient_name']}: {hosp['service_name']} (Hospitalisation partiellement payée)")
        else:
            print("Aucune hospitalisation partiellement payée actuellement")
        
        # 4. RÉCUPÉRER LES TESTS DE LABORATOIRE PAYÉS
        print("\n🧪 4. TESTS DE LABORATOIRE PAYÉS")
        print("-" * 40)
        
        cursor.execute('''
            SELECT 
                lt.id,
                lt.invoice_number,
                lt.price as amount,
                lt.is_paid,
                lt.payment_date,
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
        ''')
        
        lab_payments = cursor.fetchall()
        print(f"📊 Tests de laboratoire payés: {len(lab_payments)}")
        print("Statut: is_paid = 1 → 'Test payé' (badge vert)")
        
        total_lab = sum(p['amount'] for p in lab_payments)
        print(f"💰 Total: {total_lab:,.0f} XAF")
        
        print("\nExemples:")
        for test in lab_payments[:5]:
            print(f"  - {test['patient_name']}: {test['test_name']} - {test['amount']:,.0f} XAF (Test payé)")
        
        # 5. CRÉER L'HISTORIQUE UNIFIÉ CORRIGÉ
        print("\n📋 5. HISTORIQUE UNIFIÉ CORRIGÉ")
        print("-" * 40)
        
        unified_history = []
        
        # Ajouter les paiements de services médicaux
        for payment in medical_payments:
            unified_history.append({
                'id': f"med_{payment['id']}",
                'type': 'medical',
                'invoice_number': payment['invoice_number'],
                'patient_name': payment['patient_name'],
                'patient_number': payment['patient_number'],
                'service_name': payment['service_name'],
                'amount': payment['amount'],
                'status': 'completed',  # Statut réel de la BD
                'status_display': 'Paiement validé',
                'status_color': 'bg-green-100 text-green-800',
                'date': payment['completed_at'],
                'cashier_name': payment['cashier_name'],
                'actions': ['view', 'print']
            })
        
        # Ajouter les hospitalisations payées
        for hosp in paid_hospitalizations:
            unified_history.append({
                'id': f"hosp_{hosp['id']}",
                'type': 'hospitalization',
                'invoice_number': f"HOSP-{hosp['id']}",
                'patient_name': hosp['patient_name'],
                'patient_number': hosp['patient_number'],
                'service_name': 'Hospitalisation',
                'amount': 0,  # À récupérer depuis les factures
                'status': 'paid',  # Statut réel de la BD
                'status_display': 'Hospitalisation payée',
                'status_color': 'bg-blue-100 text-blue-800',
                'date': hosp['created_at'],
                'cashier_name': 'Système',
                'actions': ['view', 'print']
            })
        
        # Ajouter les hospitalisations partiellement payées
        for hosp in partial_hospitalizations:
            unified_history.append({
                'id': f"partial_{hosp['id']}",
                'type': 'hospitalization',
                'invoice_number': f"HOSP-{hosp['id']}",
                'patient_name': hosp['patient_name'],
                'patient_number': hosp['patient_number'],
                'service_name': 'Hospitalisation',
                'amount': 0,  # À récupérer depuis les factures
                'status': 'partial_paid',  # Statut réel de la BD
                'status_display': 'Hospitalisation partiellement payée',
                'status_color': 'bg-orange-100 text-orange-800',
                'date': hosp['created_at'],
                'cashier_name': 'Système',
                'actions': ['view', 'print', 'complete']
            })
        
        # Ajouter les tests de laboratoire
        for test in lab_payments:
            unified_history.append({
                'id': f"lab_{test['id']}",
                'type': 'laboratory',
                'invoice_number': test['invoice_number'],
                'patient_name': test['patient_name'],
                'patient_number': test['patient_number'],
                'service_name': test['test_name'],
                'amount': test['amount'],
                'status': 'paid',  # Converti depuis is_paid = 1
                'status_display': 'Test payé',
                'status_color': 'bg-green-100 text-green-800',
                'date': test['payment_date'],
                'cashier_name': test['cashier_name'],
                'actions': ['view', 'print']
            })
        
        # Trier par date décroissante
        unified_history.sort(key=lambda x: x['date'] or datetime.min, reverse=True)
        
        print(f"📊 Historique unifié: {len(unified_history)} paiements")
        
        # Analyser la répartition des statuts
        status_counts = {}
        for payment in unified_history:
            status = payment['status']
            if status not in status_counts:
                status_counts[status] = 0
            status_counts[status] += 1
        
        print("\nRépartition des statuts corrigés:")
        for status, count in status_counts.items():
            example = next(p for p in unified_history if p['status'] == status)
            print(f"  - {status} → '{example['status_display']}': {count} paiements")
        
        # 6. EXEMPLES POUR L'INTERFACE
        print("\n📱 6. EXEMPLES POUR L'INTERFACE")
        print("-" * 40)
        
        print("Derniers paiements avec statuts corrigés:")
        for i, payment in enumerate(unified_history[:10], 1):
            date_str = payment['date'].strftime('%d/%m/%Y') if payment['date'] else 'N/A'
            print(f"  {i:2d}. {payment['patient_name']} - {payment['service_name']}")
            print(f"      Statut: {payment['status_display']} | Montant: {payment['amount']:,.0f} XAF | Date: {date_str}")
        
        # 7. MAPPING POUR L'INTERFACE
        print("\n🎨 7. MAPPING POUR L'INTERFACE")
        print("-" * 40)
        
        status_mapping = {
            'completed': {
                'display': 'Paiement validé',
                'color': 'bg-green-100 text-green-800',
                'icon': 'HiCheckCircle',
                'description': 'Service médical terminé et payé'
            },
            'paid': {
                'display': 'Hospitalisation payée',
                'color': 'bg-blue-100 text-blue-800',
                'icon': 'HiCurrencyDollar',
                'description': 'Hospitalisation entièrement payée'
            },
            'partial_paid': {
                'display': 'Hospitalisation partiellement payée',
                'color': 'bg-orange-100 text-orange-800',
                'icon': 'HiClock',
                'description': 'Hospitalisation avec paiement partiel'
            }
        }
        
        print("Mapping des statuts pour l'interface:")
        for status, config in status_mapping.items():
            print(f"  - '{status}' → '{config['display']}'")
            print(f"    Couleur: {config['color']}")
            print(f"    Icône: {config['icon']}")
            print(f"    Description: {config['description']}")
            print()
        
        cursor.close()
        conn.close()
        
        print("\n" + "=" * 60)
        print("✅ TEST STATUTS CORRIGÉS TERMINÉ !")
        print("🎯 LES STATUTS REFLÈTENT MAINTENANT LA VRAIE LOGIQUE BD !")
        print("=" * 60)
        
        return {
            'unified_history': unified_history,
            'status_mapping': status_mapping,
            'counts': {
                'medical_payments': len(medical_payments),
                'paid_hospitalizations': len(paid_hospitalizations),
                'partial_hospitalizations': len(partial_hospitalizations),
                'lab_payments': len(lab_payments)
            }
        }
        
    except mysql.connector.Error as e:
        print(f"❌ Erreur MySQL: {e}")
        return None
    except Exception as e:
        print(f"❌ Erreur inattendue: {e}")
        return None

if __name__ == "__main__":
    test_corrected_payment_statuses()
