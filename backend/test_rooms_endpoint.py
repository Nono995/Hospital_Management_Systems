#!/usr/bin/env python3
"""
Test direct de l'endpoint rooms
"""

import mysql.connector

def test_rooms_query():
    """Tester la requête rooms directement"""
    
    print("🧪 TEST DIRECT REQUÊTE ROOMS")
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
        print("1️⃣ Test requête de base:")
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
        
        # Test 3: Requête patients pour une chambre
        print(f"\n3️⃣ Test requête patients pour chambre 1:")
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
            WHERE h.room_id = 1 AND h.status = 'active'
            ORDER BY h.admission_date DESC
        ''')
        
        patients = cursor.fetchall()
        print(f"✅ {len(patients)} patients dans chambre 1")
        for patient in patients:
            print(f"   {patient}")
        
        cursor.close()
        conn.close()
        
        return True
        
    except Exception as e:
        print(f"❌ Erreur: {e}")
        return False

if __name__ == "__main__":
    test_rooms_query()
