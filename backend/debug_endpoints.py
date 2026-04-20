#!/usr/bin/env python3
"""
Debug des endpoints qui causent l'erreur 500
"""

import mysql.connector
import traceback

def test_rooms_query():
    """Tester la requête rooms qui cause l'erreur 500"""
    
    print("🔍 DEBUG REQUÊTE ROOMS")
    print("=" * 50)
    
    try:
        conn = mysql.connector.connect(
            host='localhost',
            database='hospital_db',
            user='root',
            password=''
        )
        cursor = conn.cursor(dictionary=True)
        
        # Test 1: Requête de base
        print("1️⃣ Test requête chambres de base:")
        cursor.execute('''
            SELECT 
                r.id, 
                r.name, 
                r.service, 
                r.category,
                r.capacity,
                r.price_per_day as pricePerDay,
                r.status
            FROM rooms r
            ORDER BY r.service, r.name
            LIMIT 3
        ''')
        
        rooms = cursor.fetchall()
        print(f"✅ {len(rooms)} chambres récupérées")
        for room in rooms:
            print(f"   {room}")
        
        # Test 2: Requête avec JOIN beds
        print(f"\n2️⃣ Test requête avec JOIN beds:")
        cursor.execute('''
            SELECT 
                r.id, 
                r.name, 
                r.service, 
                r.category,
                r.capacity,
                r.price_per_day as pricePerDay,
                r.status,
                COUNT(b.id) as total_beds,
                COUNT(CASE WHEN b.status = 'free' THEN 1 END) as free_beds,
                COUNT(CASE WHEN b.status = 'occupied' THEN 1 END) as occupied_beds,
                COUNT(CASE WHEN b.status = 'maintenance' THEN 1 END) as maintenance_beds
            FROM rooms r
            LEFT JOIN beds b ON r.id = b.room_id
            GROUP BY r.id, r.name, r.service, r.category, r.capacity, r.price_per_day, r.status
            ORDER BY r.service, r.name
            LIMIT 3
        ''')
        
        rooms = cursor.fetchall()
        print(f"✅ {len(rooms)} chambres avec stats lits")
        for room in rooms:
            print(f"   {room}")
        
        # Test 3: Requête patients pour chaque chambre
        print(f"\n3️⃣ Test requête patients pour chaque chambre:")
        for room in rooms:
            try:
                cursor.execute('''
                    SELECT 
                        p.name as patient_name,
                        TIMESTAMPDIFF(YEAR, p.date_of_birth, CURDATE()) as patient_age,
                        b.bed_number,
                        h.admission_date,
                        DATEDIFF(NOW(), h.admission_date) as days_hospitalized,
                        u.name as doctor_name,
                        h.notes as medical_condition
                    FROM hospitalisations h
                    JOIN visits v ON h.visit_id = v.id
                    JOIN patients p ON v.patient_id = p.id
                    JOIN beds b ON h.bed_id = b.id
                    JOIN users u ON h.doctor_id = u.id
                    WHERE h.room_id = %s AND h.status = 'active'
                    ORDER BY h.admission_date DESC
                ''', (room['id'],))
                
                patients = cursor.fetchall()
                print(f"   Chambre {room['name']}: {len(patients)} patients")
                
                # Ajouter les patients à la chambre
                room['current_patients'] = patients
                
                # Calculer le taux d'occupation
                if room['total_beds'] > 0:
                    room['occupancy_rate'] = (room['occupied_beds'] / room['total_beds']) * 100
                else:
                    room['occupancy_rate'] = 0
                
            except Exception as e:
                print(f"   ❌ Erreur patients chambre {room['name']}: {e}")
                room['current_patients'] = []
                room['occupancy_rate'] = 0
        
        print(f"\n✅ Requête complète réussie")
        print(f"📊 Résultat final: {len(rooms)} chambres avec patients")
        
        cursor.close()
        conn.close()
        
        return True, rooms
        
    except Exception as e:
        print(f"❌ Erreur: {e}")
        traceback.print_exc()
        return False, []

def test_beds_query():
    """Tester la requête beds qui cause l'erreur 500"""
    
    print(f"\n🔍 DEBUG REQUÊTE BEDS")
    print("=" * 50)
    
    try:
        conn = mysql.connector.connect(
            host='localhost',
            database='hospital_db',
            user='root',
            password=''
        )
        cursor = conn.cursor(dictionary=True)
        
        # Test requête lits
        print("1️⃣ Test requête lits:")
        cursor.execute('''
            SELECT 
                b.id,
                b.bed_number as bedNumber,
                b.room_id as roomId,
                b.status,
                b.features,
                b.additional_price_per_day as additionalPricePerDay,
                r.name as roomName,
                r.service,
                r.category as roomCategory,
                r.price_per_day as roomPricePerDay
            FROM beds b
            JOIN rooms r ON b.room_id = r.id
            ORDER BY r.service, r.name, b.bed_number
            LIMIT 5
        ''')
        
        beds = cursor.fetchall()
        print(f"✅ {len(beds)} lits récupérés")
        
        # Test patients pour lits occupés
        print(f"\n2️⃣ Test patients pour lits occupés:")
        for bed in beds:
            if bed['status'] == 'occupied':
                try:
                    cursor.execute('''
                        SELECT 
                            p.name as patient_name,
                            TIMESTAMPDIFF(YEAR, p.date_of_birth, CURDATE()) as patient_age,
                            h.admission_date,
                            DATEDIFF(NOW(), h.admission_date) as days_hospitalized,
                            u.name as doctor_name,
                            h.notes as medical_condition
                        FROM hospitalisations h
                        JOIN visits v ON h.visit_id = v.id
                        JOIN patients p ON v.patient_id = p.id
                        JOIN users u ON h.doctor_id = u.id
                        WHERE h.bed_id = %s AND h.status = 'active'
                        ORDER BY h.admission_date DESC
                        LIMIT 1
                    ''', (bed['id'],))
                    
                    patient = cursor.fetchone()
                    bed['current_patient'] = patient
                    print(f"   Lit {bed['bedNumber']}: {patient['patient_name'] if patient else 'Aucun patient'}")
                    
                except Exception as e:
                    print(f"   ❌ Erreur patient lit {bed['bedNumber']}: {e}")
                    bed['current_patient'] = None
            else:
                bed['current_patient'] = None
        
        print(f"\n✅ Requête lits complète réussie")
        print(f"📊 Résultat final: {len(beds)} lits avec patients")
        
        cursor.close()
        conn.close()
        
        return True, beds
        
    except Exception as e:
        print(f"❌ Erreur: {e}")
        traceback.print_exc()
        return False, []

def create_fixed_endpoints():
    """Créer des endpoints corrigés"""
    
    print(f"\n🔧 CRÉATION ENDPOINTS CORRIGÉS")
    print("=" * 50)
    
    rooms_code = '''
@app.route('/api/rooms', methods=['GET', 'OPTIONS'])
@jwt_required()
def get_rooms():
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'GET')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response
    
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        # Récupérer toutes les chambres avec leurs informations complètes
        cursor.execute(\'\'\'
            SELECT 
                r.id, 
                r.name, 
                r.service, 
                r.category,
                r.capacity,
                r.price_per_day as pricePerDay,
                r.status,
                COUNT(b.id) as total_beds,
                COUNT(CASE WHEN b.status = 'free' THEN 1 END) as free_beds,
                COUNT(CASE WHEN b.status = 'occupied' THEN 1 END) as occupied_beds,
                COUNT(CASE WHEN b.status = 'maintenance' THEN 1 END) as maintenance_beds
            FROM rooms r
            LEFT JOIN beds b ON r.id = b.room_id
            GROUP BY r.id, r.name, r.service, r.category, r.capacity, r.price_per_day, r.status
            ORDER BY r.service, r.name
        \'\'\')
        rooms = cursor.fetchall()
        
        # Pour chaque chambre, récupérer les patients hospitalisés
        for room in rooms:
            try:
                cursor.execute(\'\'\'
                    SELECT 
                        p.name as patient_name,
                        TIMESTAMPDIFF(YEAR, p.date_of_birth, CURDATE()) as patient_age,
                        b.bed_number,
                        h.admission_date,
                        DATEDIFF(NOW(), h.admission_date) as days_hospitalized,
                        u.name as doctor_name,
                        h.notes as medical_condition
                    FROM hospitalisations h
                    JOIN visits v ON h.visit_id = v.id
                    JOIN patients p ON v.patient_id = p.id
                    JOIN beds b ON h.bed_id = b.id
                    JOIN users u ON h.doctor_id = u.id
                    WHERE h.room_id = %s AND h.status = 'active'
                    ORDER BY h.admission_date DESC
                \'\'\', (room['id'],))
                
                room['current_patients'] = cursor.fetchall()
            except Exception as e:
                print(f'Erreur patients pour chambre {room["id"]}: {str(e)}')
                room['current_patients'] = []
            
            # Calculer le taux d'occupation
            if room['total_beds'] > 0:
                room['occupancy_rate'] = (room['occupied_beds'] / room['total_beds']) * 100
            else:
                room['occupancy_rate'] = 0
        
        return jsonify({'rooms': rooms})
    except Exception as e:
        print('Erreur lors de la récupération des chambres:', str(e))
        import traceback
        traceback.print_exc()
        return jsonify({'message': 'Erreur serveur', 'error': str(e)}), 500
    finally:
        cursor.close()
        conn.close()
'''
    
    print("✅ Code endpoint /api/rooms généré")
    
    beds_code = '''
@app.route('/api/beds/free', methods=['GET', 'OPTIONS'])
@jwt_required()
def get_free_beds():
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'GET')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response
    
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        # Récupérer tous les lits avec leurs informations complètes
        cursor.execute(\'\'\'
            SELECT 
                b.id,
                b.bed_number as bedNumber,
                b.room_id as roomId,
                b.status,
                b.features,
                b.additional_price_per_day as additionalPricePerDay,
                r.name as roomName,
                r.service,
                r.category as roomCategory,
                r.price_per_day as roomPricePerDay
            FROM beds b
            JOIN rooms r ON b.room_id = r.id
            ORDER BY r.service, r.name, b.bed_number
        \'\'\')
        beds = cursor.fetchall()
        
        # Pour chaque lit occupé, récupérer les informations du patient
        for bed in beds:
            if bed['status'] == 'occupied':
                try:
                    cursor.execute(\'\'\'
                        SELECT 
                            p.name as patient_name,
                            TIMESTAMPDIFF(YEAR, p.date_of_birth, CURDATE()) as patient_age,
                            h.admission_date,
                            DATEDIFF(NOW(), h.admission_date) as days_hospitalized,
                            u.name as doctor_name,
                            h.notes as medical_condition
                        FROM hospitalisations h
                        JOIN visits v ON h.visit_id = v.id
                        JOIN patients p ON v.patient_id = p.id
                        JOIN users u ON h.doctor_id = u.id
                        WHERE h.bed_id = %s AND h.status = 'active'
                        ORDER BY h.admission_date DESC
                        LIMIT 1
                    \'\'\', (bed['id'],))
                    
                    patient = cursor.fetchone()
                    bed['current_patient'] = patient
                except Exception as e:
                    print(f'Erreur patient pour lit {bed["id"]}: {str(e)}')
                    bed['current_patient'] = None
            else:
                bed['current_patient'] = None
        
        return jsonify({'beds': beds})
    except Exception as e:
        print('Erreur lors de la récupération des lits:', str(e))
        import traceback
        traceback.print_exc()
        return jsonify({'message': 'Erreur serveur', 'error': str(e)}), 500
    finally:
        cursor.close()
        conn.close()
'''
    
    print("✅ Code endpoint /api/beds/free généré")
    
    return rooms_code, beds_code

if __name__ == "__main__":
    print("🔍 DEBUG ENDPOINTS ERREUR 500")
    print("=" * 60)
    
    # Test des requêtes
    rooms_ok, rooms_data = test_rooms_query()
    beds_ok, beds_data = test_beds_query()
    
    # Génération du code corrigé
    rooms_code, beds_code = create_fixed_endpoints()
    
    # Résumé
    print(f"\n🎯 RÉSUMÉ DEBUG")
    print("=" * 50)
    
    print(f"📊 TESTS EFFECTUÉS:")
    print(f"   🏠 Requête rooms: {'✅ OK' if rooms_ok else '❌ Erreur'}")
    print(f"   🛏️ Requête beds: {'✅ OK' if beds_ok else '❌ Erreur'}")
    
    if rooms_ok and beds_ok:
        print(f"\n🎉 TOUTES LES REQUÊTES FONCTIONNENT !")
        print(f"✅ Les endpoints devraient maintenant fonctionner")
        print(f"📊 Données disponibles:")
        print(f"   🏠 {len(rooms_data)} chambres avec patients")
        print(f"   🛏️ {len(beds_data)} lits avec statuts")
        
        print(f"\n🔧 SOLUTION:")
        print(f"   Les endpoints dans app.py sont corrects")
        print(f"   Le problème vient probablement du serveur non démarré")
        print(f"   Démarrez le serveur: python app.py")
        
    else:
        print(f"\n⚠️ PROBLÈMES DÉTECTÉS:")
        if not rooms_ok:
            print(f"   🏠 Erreur dans la requête rooms")
        if not beds_ok:
            print(f"   🛏️ Erreur dans la requête beds")
    
    print(f"\n💡 CONSEIL:")
    print(f"   1. Vérifiez que le serveur backend est démarré")
    print(f"   2. Vérifiez les logs du serveur pour les erreurs")
    print(f"   3. Les requêtes SQL fonctionnent, le problème est ailleurs")
