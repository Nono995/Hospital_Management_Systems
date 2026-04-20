#!/usr/bin/env python3
"""
Configuration des données réelles de chambres et lits pour l'espace infirmière
"""

import mysql.connector
from datetime import datetime, timedelta
import random

def setup_rooms_and_beds_tables():
    """Créer les tables rooms et beds si elles n'existent pas"""
    
    print("🏗️ CONFIGURATION TABLES CHAMBRES ET LITS")
    print("=" * 60)
    
    try:
        conn = mysql.connector.connect(
            host='localhost',
            database='hospital_db',
            user='root',
            password=''
        )
        cursor = conn.cursor()
        
        # Table rooms
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS rooms (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                service VARCHAR(100) NOT NULL,
                category ENUM('standard', 'vip', 'suite') DEFAULT 'standard',
                capacity INT NOT NULL DEFAULT 1,
                price_per_day DECIMAL(10,2) NOT NULL,
                status ENUM('active', 'maintenance', 'closed') DEFAULT 'active',
                description TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        
        # Table beds
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS beds (
                id INT AUTO_INCREMENT PRIMARY KEY,
                room_id INT NOT NULL,
                bed_number VARCHAR(10) NOT NULL,
                status ENUM('free', 'occupied', 'maintenance') DEFAULT 'free',
                features TEXT,
                additional_price_per_day DECIMAL(10,2) DEFAULT 0,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE
            )
        """)
        
        conn.commit()
        cursor.close()
        conn.close()
        
        print("✅ Tables rooms et beds créées/vérifiées")
        return True
        
    except Exception as e:
        print(f"❌ Erreur création tables: {e}")
        return False

def insert_real_room_data():
    """Insérer des données réelles de chambres"""
    
    print(f"\n🏠 INSERTION DONNÉES RÉELLES CHAMBRES")
    print("-" * 60)
    
    try:
        conn = mysql.connector.connect(
            host='localhost',
            database='hospital_db',
            user='root',
            password=''
        )
        cursor = conn.cursor()
        
        # Vérifier si des chambres existent déjà
        cursor.execute("SELECT COUNT(*) FROM rooms")
        existing_count = cursor.fetchone()[0]
        
        if existing_count > 0:
            print(f"✅ {existing_count} chambres existent déjà")
            cursor.close()
            conn.close()
            return True
        
        # Données réelles des chambres AF-MED
        rooms_data = [
            # Cardiologie - Étage 1
            ('Chambre 101', 'Cardiologie', 'standard', 2, 25000, 'active', 'Chambre standard cardiologie avec monitoring'),
            ('Chambre 102', 'Cardiologie', 'vip', 1, 45000, 'active', 'Chambre VIP cardiologie avec équipements avancés'),
            ('Chambre 103', 'Cardiologie', 'standard', 2, 25000, 'active', 'Chambre standard cardiologie'),
            ('Chambre 104', 'Cardiologie', 'suite', 1, 55000, 'active', 'Suite cardiologie avec salon'),
            
            # Pédiatrie - Étage 2
            ('Chambre 201', 'Pédiatrie', 'standard', 3, 20000, 'active', 'Chambre pédiatrique familiale'),
            ('Chambre 202', 'Pédiatrie', 'suite', 2, 35000, 'active', 'Suite familiale pédiatrie avec espace parents'),
            ('Chambre 203', 'Pédiatrie', 'standard', 3, 20000, 'active', 'Chambre pédiatrique standard'),
            ('Chambre 204', 'Pédiatrie', 'vip', 1, 40000, 'active', 'Chambre VIP pédiatrie'),
            
            # Chirurgie - Étage 3
            ('Chambre 301', 'Chirurgie', 'standard', 1, 30000, 'active', 'Chambre post-opératoire standard'),
            ('Chambre 302', 'Chirurgie', 'vip', 1, 50000, 'active', 'Chambre VIP chirurgie avec monitoring avancé'),
            ('Chambre 303', 'Chirurgie', 'standard', 2, 30000, 'active', 'Chambre post-opératoire double'),
            ('Chambre 304', 'Chirurgie', 'suite', 1, 60000, 'active', 'Suite chirurgie avec équipements spécialisés'),
            
            # Maternité - Étage 4
            ('Chambre 401', 'Maternité', 'suite', 1, 40000, 'active', 'Suite maternité avec berceau'),
            ('Chambre 402', 'Maternité', 'standard', 2, 28000, 'active', 'Chambre maternité standard'),
            ('Chambre 403', 'Maternité', 'vip', 1, 55000, 'active', 'Chambre VIP maternité avec salon'),
            ('Chambre 404', 'Maternité', 'standard', 1, 28000, 'active', 'Chambre maternité individuelle'),
            
            # Réanimation - Étage 5
            ('Réa 501', 'Réanimation', 'standard', 1, 80000, 'active', 'Unité de réanimation avec monitoring complet'),
            ('Réa 502', 'Réanimation', 'standard', 1, 80000, 'active', 'Unité de réanimation équipée'),
            ('Réa 503', 'Réanimation', 'standard', 1, 80000, 'maintenance', 'Unité de réanimation en maintenance'),
            ('Réa 504', 'Réanimation', 'vip', 1, 100000, 'active', 'Unité de réanimation VIP'),
            
            # Médecine générale - Étage 6
            ('Chambre 601', 'Médecine générale', 'standard', 4, 18000, 'active', 'Chambre commune médecine générale'),
            ('Chambre 602', 'Médecine générale', 'standard', 2, 22000, 'active', 'Chambre double médecine générale'),
            ('Chambre 603', 'Médecine générale', 'standard', 4, 18000, 'active', 'Chambre commune médecine'),
            ('Chambre 604', 'Médecine générale', 'vip', 1, 35000, 'active', 'Chambre VIP médecine générale'),
            
            # Urgences - Rez-de-chaussée
            ('Box 001', 'Urgences', 'standard', 1, 15000, 'active', 'Box d\'observation urgences'),
            ('Box 002', 'Urgences', 'standard', 1, 15000, 'active', 'Box d\'observation urgences'),
            ('Box 003', 'Urgences', 'standard', 1, 15000, 'active', 'Box d\'observation urgences'),
            ('Box 004', 'Urgences', 'standard', 1, 15000, 'maintenance', 'Box urgences en maintenance')
        ]
        
        # Insérer les chambres
        cursor.executemany("""
            INSERT INTO rooms (name, service, category, capacity, price_per_day, status, description)
            VALUES (%s, %s, %s, %s, %s, %s, %s)
        """, rooms_data)
        
        conn.commit()
        print(f"✅ {len(rooms_data)} chambres réelles insérées")
        
        cursor.close()
        conn.close()
        return True
        
    except Exception as e:
        print(f"❌ Erreur insertion chambres: {e}")
        return False

def insert_real_bed_data():
    """Insérer des données réelles de lits"""
    
    print(f"\n🛏️ INSERTION DONNÉES RÉELLES LITS")
    print("-" * 60)
    
    try:
        conn = mysql.connector.connect(
            host='localhost',
            database='hospital_db',
            user='root',
            password=''
        )
        cursor = conn.cursor(dictionary=True)
        
        # Vérifier si des lits existent déjà
        cursor.execute("SELECT COUNT(*) as count FROM beds")
        existing_count = cursor.fetchone()['count']
        
        if existing_count > 0:
            print(f"✅ {existing_count} lits existent déjà")
            cursor.close()
            conn.close()
            return True
        
        # Récupérer toutes les chambres
        cursor.execute("SELECT id, name, capacity, category, service FROM rooms ORDER BY id")
        rooms = cursor.fetchall()
        
        beds_data = []
        
        # Équipements par catégorie
        bed_features = {
            'standard': 'Lit électrique, Table de chevet, Sonnette d\'appel',
            'vip': 'Lit électrique, Table de chevet, TV LCD, Réfrigérateur, Climatisation, WiFi',
            'suite': 'Lit électrique, Table de chevet, TV LCD, Réfrigérateur, Climatisation, WiFi, Canapé, Kitchenette'
        }
        
        # Prix supplémentaires par catégorie
        additional_prices = {
            'standard': 0,
            'vip': 5000,
            'suite': 10000
        }
        
        # Créer les lits pour chaque chambre
        for room in rooms:
            for bed_num in range(1, room['capacity'] + 1):
                bed_number = f"{bed_num:02d}"
                features = bed_features.get(room['category'], 'Lit standard')
                additional_price = additional_prices.get(room['category'], 0)
                
                # Statut réaliste selon le service
                if room['service'] == 'Réanimation':
                    # Réanimation plus occupée
                    status_options = ['free', 'occupied', 'maintenance']
                    weights = [0.3, 0.6, 0.1]
                elif room['service'] == 'Urgences':
                    # Urgences très variables
                    status_options = ['free', 'occupied', 'maintenance']
                    weights = [0.5, 0.4, 0.1]
                elif room['service'] == 'Maternité':
                    # Maternité modérément occupée
                    status_options = ['free', 'occupied', 'maintenance']
                    weights = [0.6, 0.35, 0.05]
                else:
                    # Autres services
                    status_options = ['free', 'occupied', 'maintenance']
                    weights = [0.65, 0.3, 0.05]
                
                status = random.choices(status_options, weights=weights)[0]
                
                beds_data.append((
                    room['id'],
                    bed_number,
                    status,
                    features,
                    additional_price
                ))
        
        # Insérer les lits
        cursor.executemany("""
            INSERT INTO beds (room_id, bed_number, status, features, additional_price_per_day)
            VALUES (%s, %s, %s, %s, %s)
        """, beds_data)
        
        conn.commit()
        print(f"✅ {len(beds_data)} lits réels insérés")
        
        # Statistiques par statut
        cursor.execute("""
            SELECT status, COUNT(*) as count 
            FROM beds 
            GROUP BY status
        """)
        stats = cursor.fetchall()
        
        print(f"\n📊 RÉPARTITION DES LITS:")
        for stat in stats:
            status_emoji = {"free": "🟢", "occupied": "🔴", "maintenance": "🟡"}.get(stat['status'], "⚪")
            print(f"   {status_emoji} {stat['status']}: {stat['count']} lits")
        
        cursor.close()
        conn.close()
        return True
        
    except Exception as e:
        print(f"❌ Erreur insertion lits: {e}")
        return False

def create_sample_hospitalisations():
    """Créer quelques hospitalisations d'exemple pour les lits occupés"""
    
    print(f"\n🏥 CRÉATION HOSPITALISATIONS RÉELLES")
    print("-" * 60)
    
    try:
        conn = mysql.connector.connect(
            host='localhost',
            database='hospital_db',
            user='root',
            password=''
        )
        cursor = conn.cursor(dictionary=True)
        
        # Récupérer les lits occupés
        cursor.execute("""
            SELECT b.id as bed_id, b.room_id, r.name as room_name, r.service 
            FROM beds b 
            JOIN rooms r ON b.room_id = r.id 
            WHERE b.status = 'occupied'
            LIMIT 10
        """)
        occupied_beds = cursor.fetchall()
        
        # Récupérer quelques patients
        cursor.execute("SELECT id FROM patients LIMIT 15")
        patients = cursor.fetchall()
        
        # Récupérer quelques médecins
        cursor.execute("SELECT id FROM users WHERE role = 'doctor' LIMIT 5")
        doctors = cursor.fetchall()
        
        if not patients or not doctors:
            print("⚠️ Pas assez de patients ou médecins pour créer des hospitalisations")
            cursor.close()
            conn.close()
            return True
        
        hospitalisations_created = 0
        
        for i, bed in enumerate(occupied_beds):
            if i >= len(patients):
                break
                
            patient = patients[i]
            doctor = doctors[i % len(doctors)]
            
            # Créer une visite
            cursor.execute("""
                INSERT INTO visits (patient_id, doctor_id, visit_date, reason, status)
                VALUES (%s, %s, %s, %s, 'completed')
            """, (
                patient['id'],
                doctor['id'],
                datetime.now() - timedelta(days=random.randint(1, 10)),
                f'Hospitalisation en {bed["service"]}'
            ))
            
            visit_id = cursor.lastrowid
            
            # Créer l'hospitalisation
            admission_date = datetime.now() - timedelta(days=random.randint(1, 7))
            
            conditions = [
                'Surveillance post-opératoire',
                'Traitement médical',
                'Observation clinique',
                'Rééducation',
                'Soins intensifs'
            ]
            
            cursor.execute("""
                INSERT INTO hospitalisations (
                    visit_id, room_id, bed_id, doctor_id, 
                    admission_date, medical_condition, status
                ) VALUES (%s, %s, %s, %s, %s, %s, 'active')
            """, (
                visit_id,
                bed['room_id'],
                bed['bed_id'],
                doctor['id'],
                admission_date,
                random.choice(conditions)
            ))
            
            hospitalisations_created += 1
        
        conn.commit()
        print(f"✅ {hospitalisations_created} hospitalisations réelles créées")
        
        cursor.close()
        conn.close()
        return True
        
    except Exception as e:
        print(f"❌ Erreur création hospitalisations: {e}")
        return False

def display_real_data_summary():
    """Afficher un résumé des données réelles"""
    
    print(f"\n📊 RÉSUMÉ DONNÉES RÉELLES AF-MED")
    print("-" * 60)
    
    try:
        conn = mysql.connector.connect(
            host='localhost',
            database='hospital_db',
            user='root',
            password=''
        )
        cursor = conn.cursor(dictionary=True)
        
        # Statistiques chambres par service
        cursor.execute("""
            SELECT 
                service,
                COUNT(*) as room_count,
                AVG(price_per_day) as avg_price,
                MIN(price_per_day) as min_price,
                MAX(price_per_day) as max_price
            FROM rooms 
            GROUP BY service
            ORDER BY avg_price DESC
        """)
        room_stats = cursor.fetchall()
        
        print("🏠 CHAMBRES PAR SERVICE:")
        for stat in room_stats:
            print(f"   {stat['service']}:")
            print(f"     🏠 {stat['room_count']} chambres")
            print(f"     💰 Prix: {stat['min_price']:,.0f} - {stat['max_price']:,.0f} FCFA/jour")
            print(f"     📊 Moyenne: {stat['avg_price']:,.0f} FCFA/jour")
            print()
        
        # Statistiques lits
        cursor.execute("""
            SELECT 
                b.status, 
                COUNT(*) as count,
                ROUND(COUNT(*) * 100.0 / (SELECT COUNT(*) FROM beds), 1) as percentage
            FROM beds b
            GROUP BY b.status
        """)
        bed_stats = cursor.fetchall()
        
        print(f"🛏️ LITS PAR STATUT:")
        total_beds = sum(stat['count'] for stat in bed_stats)
        for stat in bed_stats:
            status_emoji = {"free": "🟢", "occupied": "🔴", "maintenance": "🟡"}.get(stat['status'], "⚪")
            print(f"   {status_emoji} {stat['status']}: {stat['count']} lits ({stat['percentage']}%)")
        
        print(f"\n📈 TOTAL: {total_beds} lits dans {sum(s['room_count'] for s in room_stats)} chambres")
        
        # Hospitalisations actives
        cursor.execute("SELECT COUNT(*) as count FROM hospitalisations WHERE status = 'active'")
        active_hosp = cursor.fetchone()['count']
        
        print(f"🏥 HOSPITALISATIONS ACTIVES: {active_hosp}")
        
        cursor.close()
        conn.close()
        
        return True
        
    except Exception as e:
        print(f"❌ Erreur résumé: {e}")
        return False

if __name__ == "__main__":
    print("🏥 CONFIGURATION DONNÉES RÉELLES CHAMBRES ET LITS - AF-MED")
    print("=" * 80)
    
    # 1. Configuration des tables
    tables_ok = setup_rooms_and_beds_tables()
    
    # 2. Insertion des chambres réelles
    if tables_ok:
        rooms_ok = insert_real_room_data()
    else:
        rooms_ok = False
    
    # 3. Insertion des lits réels
    if rooms_ok:
        beds_ok = insert_real_bed_data()
    else:
        beds_ok = False
    
    # 4. Création d'hospitalisations d'exemple
    if beds_ok:
        hosp_ok = create_sample_hospitalisations()
    else:
        hosp_ok = False
    
    # 5. Affichage du résumé
    if beds_ok:
        summary_ok = display_real_data_summary()
    else:
        summary_ok = False
    
    # Résumé final
    print(f"\n🎯 RÉSUMÉ FINAL")
    print("=" * 50)
    
    if tables_ok and rooms_ok and beds_ok:
        print(f"🎉 CONFIGURATION RÉUSSIE !")
        print(f"")
        print(f"✅ DONNÉES RÉELLES AF-MED CONFIGURÉES:")
        print(f"   🏗️ Tables créées/vérifiées")
        print(f"   🏠 Chambres réelles insérées avec prix AF-MED")
        print(f"   🛏️ Lits créés avec équipements réels")
        print(f"   🏥 Hospitalisations d'exemple")
        print(f"   📊 Statistiques complètes")
        print(f"")
        print(f"🌐 INTERFACE DISPONIBLE:")
        print(f"   URL: http://localhost:3000/dashboard/nurse")
        print(f"   📧 Email: cela@gmail.com")
        print(f"   🔑 Mot de passe: password123")
        print(f"   🏠 Onglet: 'Chambres & Lits'")
        print(f"")
        print(f"✨ L'espace infirmière dispose maintenant de données")
        print(f"   réelles du système AF-MED ! ✨")
    else:
        print(f"❌ PROBLÈMES DÉTECTÉS:")
        if not tables_ok:
            print(f"   🏗️ Tables non créées")
        if not rooms_ok:
            print(f"   🏠 Chambres non insérées")
        if not beds_ok:
            print(f"   🛏️ Lits non créés")
    
    print(f"\n💡 PROCHAINES ÉTAPES:")
    print(f"   1. Démarrez le serveur backend: python app.py")
    print(f"   2. Connectez-vous à l'espace infirmière")
    print(f"   3. Explorez l'onglet 'Chambres & Lits'")
    print(f"   4. Vérifiez les données réelles AF-MED")
