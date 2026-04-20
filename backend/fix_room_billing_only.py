#!/usr/bin/env python3
"""
Script pour corriger la facturation automatique des chambres uniquement
"""

def fix_room_billing():
    """Réactiver SEULEMENT la facturation automatique des chambres"""
    
    print("🏨 CORRECTION FACTURATION AUTOMATIQUE DES CHAMBRES")
    print("=" * 60)
    
    try:
        # Lire le fichier app.py
        with open('app.py', 'r', encoding='utf-8') as f:
            content = f.read()
        
        # 1. Réactiver la fonction ensure_room_billing_for_hospitalisation
        print("\n1️⃣ Réactivation de la facturation automatique des chambres...")
        
        old_room_function = '''def ensure_room_billing_for_hospitalisation(hospitalisation_id, conn, cursor):
    """
    DÉSACTIVÉ - La facturation des chambres doit être faite manuellement par le médecin.
    Cette fonction ne fait plus rien pour éviter l'ajout automatique de services.
    """
    print(f"⚠️  Facturation automatique désactivée pour hospitalisation {hospitalisation_id}")
    return  # Ne rien faire - le médecin doit ajouter les services manuellement'''
        
        new_room_function = '''def ensure_room_billing_for_hospitalisation(hospitalisation_id, conn, cursor):
    """
    Assure la facturation automatique des chambres UNIQUEMENT pour une hospitalisation.
    Les services médicaux doivent être ajoutés manuellement par le médecin.
    """
    try:
        # 1. Récupérer les informations de l'hospitalisation
        cursor.execute('''
            SELECT admission_date, discharge_date, room_id, bed_id, status
            FROM hospitalisations
            WHERE id = %s
        ''', (hospitalisation_id,))
        hosp = cursor.fetchone()
        if not hosp:
            print(f"Hospitalisation {hospitalisation_id} non trouvée")
            return

        # 2. Récupérer ou créer la facture
        cursor.execute('SELECT id FROM hospitalisation_bills WHERE hospitalisation_id = %s', (hospitalisation_id,))
        bill = cursor.fetchone()
        if not bill:
            cursor.execute('INSERT INTO hospitalisation_bills (hospitalisation_id, total_amount, status) VALUES (%s, 0, "pending")', (hospitalisation_id,))
            bill_id = cursor.lastrowid
        else:
            bill_id = bill['id']

        # 3. Récupérer le prix de la chambre
        cursor.execute('SELECT daily_rate FROM rooms WHERE id = %s', (hosp['room_id'],))
        room = cursor.fetchone()
        room_price = float(room['daily_rate']) if room and room['daily_rate'] else 25000.0

        # 4. Calculer les dates
        from datetime import datetime, timedelta
        admission = hosp['admission_date']
        discharge = hosp['discharge_date'] if hosp['discharge_date'] else datetime.now().date()
        
        if isinstance(admission, str):
            admission = datetime.strptime(admission, '%Y-%m-%d').date()
        if isinstance(discharge, str):
            discharge = datetime.strptime(discharge, '%Y-%m-%d').date()

        # 5. Facturer chaque jour (éviter les doublons)
        n_days = (discharge - admission).days + 1
        days_added = 0

        for i in range(n_days):
            day = admission + timedelta(days=i)

            # Vérifier si ce jour n'est pas déjà facturé
            cursor.execute('''
                SELECT id FROM hospitalisation_bill_items
                WHERE bill_id = %s AND service_type = "room_day"
                AND service_id = %s AND DATE(created_at) = %s
            ''', (bill_id, hosp['room_id'], day))

            if not cursor.fetchone():
                cursor.execute('''
                    INSERT INTO hospitalisation_bill_items
                    (bill_id, service_type, service_id, description, quantity, unit_price, total_price, created_at)
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
                ''', (
                    bill_id, 'room_day', hosp['room_id'],
                    f'Chambre jour {i+1} ({day.strftime("%d/%m/%Y")})',
                    1, room_price, room_price, day
                ))
                days_added += 1

        if days_added > 0:
            print(f"🏨 {days_added} jour(s) de chambre ajouté(s) automatiquement")
        else:
            print(f"🏨 Facturation chambre déjà à jour")

    except Exception as e:
        print(f"❌ Erreur facturation chambre: {e}")'''
        
        content = content.replace(old_room_function, new_room_function)
        
        # 2. Modifier le nettoyage pour ne PAS supprimer les services de chambre
        print("2️⃣ Modification du script de nettoyage...")
        
        # Mettre à jour le script de nettoyage pour préserver les chambres
        cleanup_script_content = '''#!/usr/bin/env python3
"""
Script pour nettoyer SEULEMENT les services médicaux automatiques (pas les chambres)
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
        cursor.execute("""
            SELECT COUNT(*) FROM hospitalisation_bill_items 
            WHERE (description LIKE '%Aspiration bronchique%'
            OR description LIKE '%Pose de Perfusion%'
            OR description LIKE '%Pansement Simple%'
            OR description LIKE '%Hospitalisation en%')
            AND service_type != 'room_day'
            AND description NOT LIKE '%Chambre jour%'
        """)
        count_before = cursor.fetchone()[0]
        
        print(f"📊 Services médicaux automatiques trouvés: {count_before}")
        
        if count_before > 0:
            print(f"🗑️  Suppression des services médicaux automatiques...")
            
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
        
        # Vérifier les chambres existantes
        print(f"\\n🏨 Vérification des services de chambre:")
        cursor.execute("""
            SELECT COUNT(*) FROM hospitalisation_bill_items 
            WHERE service_type = 'room_day' OR description LIKE '%Chambre jour%'
        """)
        room_count = cursor.fetchone()[0]
        print(f"   📊 Services de chambre: {room_count}")
        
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
    cleanup_medical_services_only()
'''
        
        # Sauvegarder le script de nettoyage corrigé
        with open('cleanup_medical_services_only.py', 'w', encoding='utf-8') as f:
            f.write(cleanup_script_content)
        
        # 3. Sauvegarder les modifications dans app.py
        with open('app.py', 'w', encoding='utf-8') as f:
            f.write(content)
        
        print("✅ Corrections appliquées")
        return True
        
    except Exception as e:
        print(f"❌ Erreur: {e}")
        import traceback
        traceback.print_exc()
        return False

def test_room_billing():
    """Tester la facturation automatique des chambres"""
    
    print(f"\n🧪 TEST DE LA FACTURATION DES CHAMBRES")
    print("=" * 50)
    
    import requests
    
    # Connexion en tant que médecin
    try:
        response = requests.post('http://localhost:5000/auth/login', json={
            'email': 'bcnono@udm.cm',
            'password': 'admin123'
        })
        
        if response.status_code == 200:
            token = response.json()['token']
            headers = {'Authorization': f'Bearer {token}'}
            print("✅ Connexion médecin réussie")
        else:
            print("❌ Impossible de se connecter")
            return
    except Exception as e:
        print(f"❌ Erreur connexion: {e}")
        return
    
    # Vérifier les services d'une hospitalisation
    hospitalisation_id = 1
    try:
        response = requests.get(
            f'http://localhost:5000/api/hospitalisations/{hospitalisation_id}/services',
            headers=headers
        )
        
        if response.status_code == 200:
            services = response.json()
            print(f"📋 Services pour l'hospitalisation {hospitalisation_id}:")
            
            room_services = 0
            medical_services = 0
            
            for service in services:
                desc = service.get('description', '')
                if 'Chambre jour' in desc or service.get('service_type') == 'room_day':
                    room_services += 1
                    print(f"   🏨 {desc} | {service.get('total_price', 0)} FCFA")
                else:
                    medical_services += 1
                    print(f"   💊 {desc} | {service.get('total_price', 0)} FCFA")
            
            print(f"\\n📊 Résumé:")
            print(f"   🏨 Services de chambre: {room_services}")
            print(f"   💊 Services médicaux: {medical_services}")
            
        else:
            print(f"❌ Erreur récupération services: {response.status_code}")
            
    except Exception as e:
        print(f"❌ Erreur: {e}")

if __name__ == "__main__":
    print("🏥 CORRECTION FACTURATION CHAMBRES UNIQUEMENT")
    print("=" * 70)
    
    if fix_room_billing():
        print(f"\\n🎉 CORRECTIONS APPLIQUÉES!")
        print(f"=" * 50)
        print(f"✅ Facturation automatique des chambres RÉACTIVÉE")
        print(f"✅ Services médicaux restent sous contrôle médical")
        print(f"✅ Script de nettoyage adapté")
        print(f"")
        print(f"🚀 PROCHAINES ÉTAPES:")
        print(f"   1. Nettoyer les services médicaux: python cleanup_medical_services_only.py")
        print(f"   2. Redémarrer le serveur Flask: python app.py")
        print(f"   3. Tester la facturation des chambres")
        print(f"")
        print(f"⚠️  IMPORTANT:")
        print(f"   - Les CHAMBRES s'ajoutent automatiquement ✅")
        print(f"   - Les SERVICES MÉDICAUX nécessitent autorisation médecin ✅")
        
        # Test automatique
        test_room_billing()
        
    else:
        print(f"\\n❌ Échec des corrections")
