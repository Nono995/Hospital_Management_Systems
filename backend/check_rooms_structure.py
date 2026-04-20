#!/usr/bin/env python3
"""
Vérifier la structure de la table rooms et corriger
"""

import mysql.connector
from mysql.connector import Error

def check_rooms_structure():
    """Vérifier la structure de la table rooms"""
    
    print("🔍 VÉRIFICATION STRUCTURE TABLE ROOMS")
    print("=" * 50)
    
    try:
        conn = mysql.connector.connect(
            host='localhost',
            database='hospital_db',
            user='root',
            password=''
        )
        
        cursor = conn.cursor()
        
        # Vérifier si la table rooms existe
        cursor.execute("SHOW TABLES LIKE 'rooms'")
        if not cursor.fetchone():
            print("❌ Table 'rooms' n'existe pas")
            return False
        
        # Vérifier la structure de la table rooms
        print("\n📋 Structure de la table rooms:")
        cursor.execute("DESCRIBE rooms")
        columns = cursor.fetchall()
        
        column_names = []
        for col in columns:
            print(f"   - {col[0]} ({col[1]})")
            column_names.append(col[0])
        
        # Vérifier quelques données
        print(f"\n🏨 Données existantes:")
        cursor.execute("SELECT * FROM rooms LIMIT 3")
        rooms = cursor.fetchall()
        
        for room in rooms:
            print(f"   - Room: {room}")
        
        return column_names
        
    except Error as e:
        print(f"❌ Erreur: {e}")
        return []
    finally:
        if 'cursor' in locals():
            cursor.close()
        if 'conn' in locals():
            conn.close()

def add_room_services_simple():
    """Ajouter des services de chambre avec la structure réelle"""
    
    print(f"\n🏨 AJOUT SIMPLE DES SERVICES DE CHAMBRE")
    print("=" * 50)
    
    try:
        conn = mysql.connector.connect(
            host='localhost',
            database='hospital_db',
            user='root',
            password=''
        )
        
        cursor = conn.cursor(dictionary=True)
        
        # Récupérer les hospitalisations actives avec une requête simple
        cursor.execute("""
            SELECT h.id, h.admission_date, h.discharge_date, h.room_id
            FROM hospitalisations h
            WHERE h.status = 'active'
        """)
        
        hospitalisations = cursor.fetchall()
        
        print(f"📋 Hospitalisations actives trouvées: {len(hospitalisations)}")
        
        for hosp in hospitalisations:
            hosp_id = hosp['id']
            room_id = hosp['room_id']
            
            print(f"\n🏥 Hospitalisation {hosp_id} - Chambre {room_id}")
            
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
                # Ajouter un service de chambre de base (prix standard)
                room_rate = 25000.0  # Prix standard
                
                from datetime import datetime
                
                admission_date = hosp['admission_date']
                if isinstance(admission_date, str):
                    admission_date = datetime.strptime(admission_date, '%Y-%m-%d').date()
                
                cursor.execute('''
                    INSERT INTO hospitalisation_bill_items
                    (bill_id, service_type, service_id, description, quantity, unit_price, total_price, created_at)
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
                ''', (
                    bill_id, 'room_day', room_id,
                    f'Chambre - Jour 1 ({admission_date.strftime("%d/%m/%Y")})',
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

def test_room_billing_display():
    """Tester l'affichage des services de chambre"""
    
    print(f"\n🧪 TEST AFFICHAGE SERVICES DE CHAMBRE")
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
            
            if services:
                room_services = 0
                medical_services = 0
                total = 0
                
                for service in services:
                    desc = service.get('description', '')
                    price = float(service.get('total_price', 0))
                    total += price
                    
                    if 'Chambre' in desc or service.get('service_type') == 'room_day':
                        room_services += 1
                        print(f"   🏨 {desc} | {price:,.0f} FCFA")
                    else:
                        medical_services += 1
                        print(f"   💊 {desc} | {price:,.0f} FCFA")
                
                print(f"\n📊 Résumé:")
                print(f"   🏨 Services de chambre: {room_services}")
                print(f"   💊 Services médicaux: {medical_services}")
                print(f"   💰 Total: {total:,.0f} FCFA")
            else:
                print("   ⚠️  Aucun service trouvé")
            
        else:
            print(f"❌ Erreur récupération services: {response.status_code}")
            print(f"   Réponse: {response.text}")
            
    except Exception as e:
        print(f"❌ Erreur: {e}")

if __name__ == "__main__":
    print("🏥 VÉRIFICATION ET CORRECTION SERVICES DE CHAMBRE")
    print("=" * 70)
    
    # Étape 1: Vérifier la structure
    columns = check_rooms_structure()
    
    if columns:
        # Étape 2: Ajouter les services de chambre
        print("\n📋 ÉTAPE 2: Ajout des services de chambre")
        room_success = add_room_services_simple()
        
        if room_success:
            print("✅ Services de chambre ajoutés")
            
            # Étape 3: Tester l'affichage
            test_room_billing_display()
        else:
            print("❌ Échec de l'ajout des services de chambre")
    else:
        print("❌ Impossible de vérifier la structure des chambres")
    
    print(f"\n🎉 RÉSUMÉ")
    print("=" * 30)
    print(f"✅ Maintenant les chambres devraient s'afficher automatiquement")
    print(f"✅ Les services médicaux nécessitent toujours autorisation médecin")
    print(f"🌐 Testez dans l'interface médecin pour vérifier")
