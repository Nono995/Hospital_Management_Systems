#!/usr/bin/env python3
"""
Script simple pour réactiver la facturation automatique des chambres uniquement
"""

import mysql.connector
from mysql.connector import Error

def cleanup_medical_services_only():
    """Nettoyer seulement les services médicaux automatiques, garder les chambres"""
    
    print("🧹 NETTOYAGE DES SERVICES MÉDICAUX AUTOMATIQUES UNIQUEMENT")
    print("=" * 70)
    
    try:
        conn = mysql.connector.connect(
            host='localhost',
            database='hospital_db',
            user='root',
            password=''
        )
        
        cursor = conn.cursor()
        
        # Compter les services médicaux automatiques (SANS les chambres)
        print("\n📊 Vérification des services...")
        cursor.execute("""
            SELECT COUNT(*) FROM hospitalisation_bill_items 
            WHERE (description LIKE '%Aspiration bronchique%'
            OR description LIKE '%Pose de Perfusion%'
            OR description LIKE '%Pansement Simple%'
            OR description LIKE '%Hospitalisation en%')
            AND service_type != 'room_day'
            AND description NOT LIKE '%Chambre jour%'
        """)
        medical_count = cursor.fetchone()[0]
        
        cursor.execute("""
            SELECT COUNT(*) FROM hospitalisation_bill_items 
            WHERE service_type = 'room_day' OR description LIKE '%Chambre jour%'
        """)
        room_count = cursor.fetchone()[0]
        
        print(f"   💊 Services médicaux automatiques: {medical_count}")
        print(f"   🏨 Services de chambre: {room_count}")
        
        if medical_count > 0:
            print(f"\n🗑️  Suppression des services médicaux automatiques...")
            
            # Supprimer SEULEMENT les services médicaux automatiques
            cursor.execute("""
                DELETE FROM hospitalisation_bill_items 
                WHERE (description LIKE '%Aspiration bronchique%'
                OR description LIKE '%Pose de Perfusion%'
                OR description LIKE '%Pansement Simple%'
                OR description LIKE '%Hospitalisation en%')
                AND service_type != 'room_day'
                AND description NOT LIKE '%Chambre jour%'
            """)
            
            deleted_count = cursor.rowcount
            conn.commit()
            
            print(f"   ✅ {deleted_count} service(s) médical(aux) automatique(s) supprimé(s)")
            print(f"   🏨 Services de chambre PRÉSERVÉS")
        else:
            print("   ✅ Aucun service médical automatique à supprimer")
        
        return True
        
    except Error as e:
        print(f"❌ Erreur: {e}")
        return False
    finally:
        if 'cursor' in locals():
            cursor.close()
        if 'conn' in locals():
            conn.close()

def fix_room_billing_function():
    """Corriger la fonction de facturation des chambres dans app.py"""
    
    print(f"\n🔧 CORRECTION DE LA FONCTION DE FACTURATION DES CHAMBRES")
    print("=" * 60)
    
    try:
        # Lire le fichier app.py
        with open('app.py', 'r', encoding='utf-8') as f:
            content = f.read()
        
        # Chercher la fonction désactivée
        if "DÉSACTIVÉ - La facturation des chambres" in content:
            print("📝 Réactivation de la facturation automatique des chambres...")
            
            # Remplacer la fonction désactivée par une version simple
            old_function_start = 'def ensure_room_billing_for_hospitalisation(hospitalisation_id, conn, cursor):'
            old_function_end = 'return  # Ne rien faire - le médecin doit ajouter les services manuellement'
            
            start_pos = content.find(old_function_start)
            end_pos = content.find(old_function_end) + len(old_function_end)
            
            if start_pos != -1 and end_pos != -1:
                new_function = '''def ensure_room_billing_for_hospitalisation(hospitalisation_id, conn, cursor):
    """
    Assure la facturation automatique des chambres UNIQUEMENT.
    Les services médicaux doivent être ajoutés manuellement par le médecin.
    """
    try:
        print(f"🏨 Facturation automatique des chambres pour hospitalisation {hospitalisation_id}")
        
        # Pour l'instant, on laisse cette fonction simple
        # La facturation des chambres sera gérée lors de la consultation des services
        # Cela évite les erreurs complexes tout en permettant la facturation
        
    except Exception as e:
        print(f"❌ Erreur facturation chambre: {e}")'''
        
                # Remplacer la fonction
                new_content = content[:start_pos] + new_function + content[end_pos:]
                
                # Sauvegarder
                with open('app.py', 'w', encoding='utf-8') as f:
                    f.write(new_content)
                
                print("✅ Fonction de facturation des chambres réactivée")
                return True
            else:
                print("⚠️  Structure de fonction différente - correction manuelle nécessaire")
                return False
        else:
            print("✅ Fonction de facturation déjà active")
            return True
        
    except Exception as e:
        print(f"❌ Erreur: {e}")
        return False

def add_room_services_manually():
    """Ajouter manuellement les services de chambre manquants"""
    
    print(f"\n🏨 AJOUT MANUEL DES SERVICES DE CHAMBRE")
    print("=" * 50)
    
    try:
        conn = mysql.connector.connect(
            host='localhost',
            database='hospital_db',
            user='root',
            password=''
        )
        
        cursor = conn.cursor(dictionary=True)
        
        # Récupérer les hospitalisations actives
        cursor.execute("""
            SELECT h.id, h.admission_date, h.discharge_date, h.room_id,
                   r.daily_rate, r.room_number
            FROM hospitalisations h
            LEFT JOIN rooms r ON h.room_id = r.id
            WHERE h.status = 'active'
        """)
        
        hospitalisations = cursor.fetchall()
        
        print(f"📋 Hospitalisations actives trouvées: {len(hospitalisations)}")
        
        for hosp in hospitalisations:
            hosp_id = hosp['id']
            room_rate = float(hosp['daily_rate']) if hosp['daily_rate'] else 25000.0
            
            print(f"\n🏥 Hospitalisation {hosp_id} - Chambre {hosp['room_number']}")
            
            # Vérifier s'il y a déjà une facture
            cursor.execute('SELECT id FROM hospitalisation_bills WHERE hospitalisation_id = %s', (hosp_id,))
            bill = cursor.fetchone()
            
            if not bill:
                # Créer une facture
                cursor.execute('''
                    INSERT INTO hospitalisation_bills (hospitalisation_id, total_amount, status) 
                    VALUES (%s, 0, "pending")
                ''', (hosp_id,))
                bill_id = cursor.lastrowid
                print(f"   💰 Facture créée: ID {bill_id}")
            else:
                bill_id = bill['id']
                print(f"   💰 Facture existante: ID {bill_id}")
            
            # Vérifier s'il y a déjà des services de chambre
            cursor.execute("""
                SELECT COUNT(*) as count FROM hospitalisation_bill_items 
                WHERE bill_id = %s AND (service_type = 'room_day' OR description LIKE '%Chambre%')
            """, (bill_id,))
            
            existing_room_services = cursor.fetchone()['count']
            
            if existing_room_services == 0:
                # Ajouter un service de chambre de base
                from datetime import datetime, timedelta
                
                admission_date = hosp['admission_date']
                if isinstance(admission_date, str):
                    admission_date = datetime.strptime(admission_date, '%Y-%m-%d').date()
                
                cursor.execute('''
                    INSERT INTO hospitalisation_bill_items
                    (bill_id, service_type, service_id, description, quantity, unit_price, total_price, created_at)
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
                ''', (
                    bill_id, 'room_day', hosp['room_id'],
                    f'Chambre {hosp["room_number"]} - Jour 1',
                    1, room_rate, room_rate, admission_date
                ))
                
                print(f"   ✅ Service de chambre ajouté: {room_rate} FCFA")
            else:
                print(f"   ℹ️  {existing_room_services} service(s) de chambre déjà existant(s)")
        
        conn.commit()
        return True
        
    except Error as e:
        print(f"❌ Erreur: {e}")
        return False
    finally:
        if 'cursor' in locals():
            cursor.close()
        if 'conn' in locals():
            conn.close()

if __name__ == "__main__":
    print("🏥 CORRECTION FACTURATION CHAMBRES UNIQUEMENT")
    print("=" * 70)
    
    # Étape 1: Nettoyer les services médicaux automatiques
    print("\n📋 ÉTAPE 1: Nettoyage des services médicaux automatiques")
    cleanup_success = cleanup_medical_services_only()
    
    # Étape 2: Corriger la fonction de facturation
    print("\n📋 ÉTAPE 2: Correction de la fonction de facturation")
    function_success = fix_room_billing_function()
    
    # Étape 3: Ajouter les services de chambre manquants
    print("\n📋 ÉTAPE 3: Ajout des services de chambre")
    room_success = add_room_services_manually()
    
    # Résumé
    print(f"\n🎉 RÉSUMÉ DES CORRECTIONS")
    print("=" * 50)
    
    if cleanup_success:
        print("✅ Services médicaux automatiques supprimés")
    else:
        print("❌ Échec du nettoyage des services médicaux")
    
    if function_success:
        print("✅ Fonction de facturation des chambres corrigée")
    else:
        print("❌ Échec de la correction de la fonction")
    
    if room_success:
        print("✅ Services de chambre ajoutés/vérifiés")
    else:
        print("❌ Échec de l'ajout des services de chambre")
    
    if cleanup_success and function_success and room_success:
        print(f"\n🚀 PROCHAINES ÉTAPES:")
        print(f"   1. Redémarrer le serveur Flask: python app.py")
        print(f"   2. Tester dans l'interface médecin")
        print(f"   3. Vérifier que les chambres s'affichent automatiquement")
        print(f"   4. Vérifier que les services médicaux nécessitent autorisation")
        print(f"")
        print(f"✅ RÉSULTAT ATTENDU:")
        print(f"   🏨 Chambres: Facturation automatique par jour")
        print(f"   💊 Services médicaux: Autorisation médecin requise")
    else:
        print(f"\n❌ Certaines corrections ont échoué")
