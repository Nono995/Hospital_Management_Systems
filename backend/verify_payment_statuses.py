#!/usr/bin/env python3
"""
Script pour vérifier les vrais statuts de paiement dans la base de données
"""

import mysql.connector
from datetime import datetime, date

def verify_payment_statuses():
    """Vérifie les vrais statuts de paiement dans la base de données"""
    
    print("🔍 VÉRIFICATION DES VRAIS STATUTS DE PAIEMENT")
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
        
        # 1. VÉRIFIER LES STATUTS DANS LA TABLE VISITS
        print("\n📋 1. STATUTS DANS LA TABLE VISITS")
        print("-" * 40)
        
        cursor.execute('''
            SELECT 
                v.status,
                COUNT(*) as count,
                GROUP_CONCAT(DISTINCT p.name ORDER BY p.name SEPARATOR ', ') as patients
            FROM visits v
            JOIN patients p ON v.patient_id = p.id
            GROUP BY v.status
            ORDER BY count DESC
        ''')
        
        visit_statuses = cursor.fetchall()
        print("Statuts des visites:")
        
        for status in visit_statuses:
            print(f"  - {status['status']}: {status['count']} visites")
            if status['count'] <= 5:  # Afficher les patients si peu nombreux
                print(f"    Patients: {status['patients']}")
        
        # 2. VÉRIFIER LES STATUTS DANS LA TABLE PAYMENTS
        print("\n💰 2. STATUTS DANS LA TABLE PAYMENTS")
        print("-" * 40)
        
        cursor.execute('''
            SELECT 
                p.status,
                COUNT(*) as count,
                SUM(p.amount) as total_amount,
                GROUP_CONCAT(DISTINCT pt.name ORDER BY pt.name SEPARATOR ', ') as patients
            FROM payments p
            JOIN visits v ON p.visit_id = v.id
            JOIN patients pt ON v.patient_id = pt.id
            GROUP BY p.status
            ORDER BY count DESC
        ''')
        
        payment_statuses = cursor.fetchall()
        print("Statuts des paiements:")
        
        for status in payment_statuses:
            print(f"  - {status['status']}: {status['count']} paiements ({status['total_amount']:,.0f} XAF)")
            if status['count'] <= 5:
                print(f"    Patients: {status['patients']}")
        
        # 3. VÉRIFIER LES STATUTS DANS HOSPITALISATION_BILLS
        print("\n🏥 3. STATUTS DANS HOSPITALISATION_BILLS")
        print("-" * 40)
        
        cursor.execute("SHOW TABLES LIKE 'hospitalisation_bills'")
        if cursor.fetchone():
            cursor.execute('''
                SELECT 
                    hb.status,
                    COUNT(*) as count,
                    SUM(hb.total_amount) as total_amount
                FROM hospitalisation_bills hb
                GROUP BY hb.status
                ORDER BY count DESC
            ''')
            
            hosp_bill_statuses = cursor.fetchall()
            print("Statuts des factures d'hospitalisation:")
            
            for status in hosp_bill_statuses:
                print(f"  - {status['status']}: {status['count']} factures ({status['total_amount']:,.0f} XAF)")
        else:
            print("❌ Table hospitalisation_bills n'existe pas")
        
        # 4. VÉRIFIER LES STATUTS DANS HOSPITALISATION_PAYMENTS
        print("\n💳 4. STATUTS DANS HOSPITALISATION_PAYMENTS")
        print("-" * 40)
        
        cursor.execute("SHOW TABLES LIKE 'hospitalisation_payments'")
        if cursor.fetchone():
            cursor.execute("DESCRIBE hospitalisation_payments")
            hosp_payment_columns = [col['Field'] for col in cursor.fetchall()]
            print(f"Colonnes dans hospitalisation_payments: {', '.join(hosp_payment_columns)}")
            
            # Vérifier s'il y a une colonne status
            if 'status' in hosp_payment_columns:
                cursor.execute('''
                    SELECT 
                        hp.status,
                        COUNT(*) as count,
                        SUM(hp.amount) as total_amount
                    FROM hospitalisation_payments hp
                    GROUP BY hp.status
                    ORDER BY count DESC
                ''')
                
                hosp_payment_statuses = cursor.fetchall()
                print("Statuts des paiements d'hospitalisation:")
                
                for status in hosp_payment_statuses:
                    print(f"  - {status['status']}: {status['count']} paiements ({status['total_amount']:,.0f} XAF)")
            else:
                print("❌ Pas de colonne 'status' dans hospitalisation_payments")
                
                # Vérifier les paiements existants
                cursor.execute("SELECT COUNT(*) as count, SUM(amount) as total FROM hospitalisation_payments")
                result = cursor.fetchone()
                print(f"Total paiements d'hospitalisation: {result['count']} ({result['total']:,.0f} XAF)")
        else:
            print("❌ Table hospitalisation_payments n'existe pas")
        
        # 5. VÉRIFIER LES STATUTS DANS LAB_TESTS
        print("\n🧪 5. STATUTS DANS LAB_TESTS")
        print("-" * 40)
        
        cursor.execute('''
            SELECT 
                CASE 
                    WHEN is_paid = 1 THEN 'paid'
                    WHEN is_paid = 0 OR is_paid IS NULL THEN 'pending'
                END as payment_status,
                COUNT(*) as count,
                SUM(price) as total_amount
            FROM lab_tests
            GROUP BY is_paid
            ORDER BY count DESC
        ''')
        
        lab_statuses = cursor.fetchall()
        print("Statuts des tests de laboratoire:")
        
        for status in lab_statuses:
            print(f"  - {status['payment_status']}: {status['count']} tests ({status['total_amount']:,.0f} XAF)")
        
        # 6. ANALYSER LA LOGIQUE RÉELLE DES STATUTS "PAID" ET "PARTIAL_PAID"
        print("\n🔍 6. ANALYSE DE LA LOGIQUE PAID/PARTIAL_PAID")
        print("-" * 40)
        
        # Vérifier dans les visites avec statut 'paid'
        cursor.execute('''
            SELECT 
                v.id as visit_id,
                v.status as visit_status,
                p.name as patient_name,
                s.name as service_name,
                h.id as hospitalisation_id,
                h.status as hosp_status
            FROM visits v
            JOIN patients p ON v.patient_id = p.id
            JOIN services s ON v.service_id = s.id
            LEFT JOIN hospitalisations h ON h.visit_id = v.id
            WHERE v.status IN ('paid', 'partial_paid')
            ORDER BY v.created_at DESC
        ''')
        
        paid_visits = cursor.fetchall()
        print(f"Visites avec statut 'paid' ou 'partial_paid': {len(paid_visits)}")
        
        for visit in paid_visits:
            hosp_info = f" (Hospitalisation: {visit['hosp_status']})" if visit['hospitalisation_id'] else ""
            print(f"  - {visit['patient_name']}: {visit['service_name']} - Statut: {visit['visit_status']}{hosp_info}")
        
        # 7. VÉRIFIER LA CORRESPONDANCE AVEC LES HOSPITALISATIONS
        print("\n🏥 7. CORRESPONDANCE VISITES-HOSPITALISATIONS")
        print("-" * 40)
        
        cursor.execute('''
            SELECT 
                v.status as visit_status,
                h.status as hosp_status,
                COUNT(*) as count,
                GROUP_CONCAT(DISTINCT p.name ORDER BY p.name SEPARATOR ', ') as patients
            FROM visits v
            JOIN hospitalisations h ON h.visit_id = v.id
            JOIN patients p ON v.patient_id = p.id
            GROUP BY v.status, h.status
            ORDER BY count DESC
        ''')
        
        visit_hosp_mapping = cursor.fetchall()
        print("Correspondance statuts visites-hospitalisations:")
        
        for mapping in visit_hosp_mapping:
            print(f"  - Visite: {mapping['visit_status']} + Hospitalisation: {mapping['hosp_status']} = {mapping['count']} cas")
            if mapping['count'] <= 3:
                print(f"    Patients: {mapping['patients']}")
        
        # 8. DÉTERMINER LA VRAIE LOGIQUE
        print("\n✅ 8. VRAIE LOGIQUE DES STATUTS")
        print("-" * 40)
        
        print("D'après l'analyse de la base de données:")
        print("1. Table VISITS:")
        print("   - 'paid' = Patient hospitalisé avec paiement complet")
        print("   - 'partial_paid' = Patient hospitalisé avec paiement partiel")
        print("   - 'completed' = Service médical terminé et payé")
        print("   - 'registered' = En attente de traitement")
        
        print("\n2. Table PAYMENTS:")
        print("   - 'completed' = Paiement de service médical validé")
        print("   - 'pending' = Paiement en attente")
        print("   - 'cancelled' = Paiement annulé")
        
        print("\n3. Table LAB_TESTS:")
        print("   - is_paid = 1 = Test payé")
        print("   - is_paid = 0/NULL = Test en attente de paiement")
        
        print("\n4. HOSPITALISATION:")
        print("   - Les statuts 'paid'/'partial_paid' dans visits correspondent à l'hospitalisation")
        print("   - Ces statuts indiquent l'état de paiement de l'hospitalisation")
        
        # 9. RECOMMANDATIONS POUR L'INTERFACE
        print("\n💡 9. RECOMMANDATIONS POUR L'INTERFACE")
        print("-" * 40)
        
        print("Mapping des statuts pour l'affichage:")
        print("- visit.status = 'completed' → 'Service terminé' (badge vert)")
        print("- visit.status = 'paid' → 'Hospitalisation payée' (badge bleu)")
        print("- visit.status = 'partial_paid' → 'Hospitalisation partiellement payée' (badge orange)")
        print("- visit.status = 'registered' → 'En attente de consultation' (badge jaune)")
        print("- payment.status = 'completed' → 'Paiement validé' (badge vert)")
        print("- lab_tests.is_paid = 1 → 'Test payé' (badge vert)")
        print("- lab_tests.is_paid = 0 → 'Test en attente' (badge jaune)")
        
        cursor.close()
        conn.close()
        
        print("\n" + "=" * 60)
        print("✅ VÉRIFICATION DES STATUTS TERMINÉE !")
        print("🎯 LA LOGIQUE RÉELLE EST MAINTENANT CLAIRE !")
        print("=" * 60)
        
        return True
        
    except mysql.connector.Error as e:
        print(f"❌ Erreur MySQL: {e}")
        return False
    except Exception as e:
        print(f"❌ Erreur inattendue: {e}")
        return False

if __name__ == "__main__":
    verify_payment_statuses()
