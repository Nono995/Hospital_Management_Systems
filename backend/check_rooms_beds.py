#!/usr/bin/env python3
"""
Vérifier spécifiquement les tables rooms et beds
"""

import mysql.connector

def check_rooms_beds():
    """Vérifier les tables rooms et beds"""
    
    print("🔍 VÉRIFICATION TABLES ROOMS ET BEDS")
    print("=" * 50)
    
    try:
        conn = mysql.connector.connect(
            host='localhost',
            database='hospital_db',
            user='root',
            password=''
        )
        cursor = conn.cursor(dictionary=True)
        
        # Vérifier si les tables existent
        cursor.execute("SHOW TABLES LIKE 'rooms'")
        rooms_exists = cursor.fetchone()
        
        cursor.execute("SHOW TABLES LIKE 'beds'")
        beds_exists = cursor.fetchone()
        
        print(f"🏠 Table rooms existe: {'✅ Oui' if rooms_exists else '❌ Non'}")
        print(f"🛏️ Table beds existe: {'✅ Oui' if beds_exists else '❌ Non'}")
        
        if rooms_exists:
            print(f"\n🏠 STRUCTURE TABLE ROOMS:")
            cursor.execute("DESCRIBE rooms")
            rooms_columns = cursor.fetchall()
            
            for col in rooms_columns:
                print(f"   {col['Field']} - {col['Type']}")
            
            # Compter les entrées
            cursor.execute("SELECT COUNT(*) as count FROM rooms")
            count = cursor.fetchone()['count']
            print(f"\n📊 Nombre de chambres: {count}")
            
            if count > 0:
                cursor.execute("SELECT * FROM rooms LIMIT 2")
                rooms = cursor.fetchall()
                print(f"\n📋 EXEMPLES:")
                for room in rooms:
                    print(f"   {room}")
        
        if beds_exists:
            print(f"\n🛏️ STRUCTURE TABLE BEDS:")
            cursor.execute("DESCRIBE beds")
            beds_columns = cursor.fetchall()
            
            for col in beds_columns:
                print(f"   {col['Field']} - {col['Type']}")
            
            # Compter les entrées
            cursor.execute("SELECT COUNT(*) as count FROM beds")
            count = cursor.fetchone()['count']
            print(f"\n📊 Nombre de lits: {count}")
            
            if count > 0:
                cursor.execute("SELECT * FROM beds LIMIT 2")
                beds = cursor.fetchall()
                print(f"\n📋 EXEMPLES:")
                for bed in beds:
                    print(f"   {bed}")
        
        # Test de la requête problématique
        if rooms_exists and beds_exists:
            print(f"\n🧪 TEST REQUÊTE PROBLÉMATIQUE:")
            try:
                cursor.execute('''
                    SELECT 
                        r.id, 
                        r.name, 
                        r.service, 
                        r.category,
                        r.capacity,
                        r.price_per_day as pricePerDay,
                        r.status,
                        r.description,
                        COUNT(b.id) as total_beds,
                        COUNT(CASE WHEN b.status = 'free' THEN 1 END) as free_beds,
                        COUNT(CASE WHEN b.status = 'occupied' THEN 1 END) as occupied_beds,
                        COUNT(CASE WHEN b.status = 'maintenance' THEN 1 END) as maintenance_beds
                    FROM rooms r
                    LEFT JOIN beds b ON r.id = b.room_id
                    GROUP BY r.id, r.name, r.service, r.category, r.capacity, r.price_per_day, r.status, r.description
                    ORDER BY r.service, r.name
                    LIMIT 1
                ''')
                
                result = cursor.fetchone()
                print(f"✅ Requête réussie: {result}")
                
            except Exception as e:
                print(f"❌ Erreur requête: {e}")
                
                # Test requête simplifiée
                print(f"\n🔧 TEST REQUÊTE SIMPLIFIÉE:")
                try:
                    cursor.execute("SELECT id, name, service FROM rooms LIMIT 1")
                    result = cursor.fetchone()
                    print(f"✅ Requête simple réussie: {result}")
                except Exception as e2:
                    print(f"❌ Erreur requête simple: {e2}")
        
        cursor.close()
        conn.close()
        
        return rooms_exists and beds_exists
        
    except Exception as e:
        print(f"❌ Erreur connexion: {e}")
        return False

if __name__ == "__main__":
    check_rooms_beds()
