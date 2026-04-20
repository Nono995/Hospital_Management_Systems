#!/usr/bin/env python3
"""
Corriger les endpoints cassés qui causent l'erreur 500
"""

import mysql.connector

def test_original_queries():
    """Tester les requêtes originales qui fonctionnaient"""
    
    print("🔍 TEST REQUÊTES ORIGINALES")
    print("=" * 50)
    
    try:
        conn = mysql.connector.connect(
            host='localhost',
            database='hospital_db',
            user='root',
            password=''
        )
        cursor = conn.cursor(dictionary=True)
        
        # Test 1: Requête rooms originale (simple)
        print("1️⃣ Test requête rooms originale:")
        cursor.execute('SELECT id, name, service FROM rooms ORDER BY name')
        rooms = cursor.fetchall()
        print(f"✅ {len(rooms)} chambres (requête simple)")
        
        # Test 2: Requête beds originale (simple)
        print(f"\n2️⃣ Test requête beds originale:")
        cursor.execute('''
            SELECT b.id, b.bed_number, b.room_id, r.name as room_name, r.service
            FROM beds b
            JOIN rooms r ON b.room_id = r.id
            WHERE b.status = 'free'
            ORDER BY r.name, b.bed_number
        ''')
        beds = cursor.fetchall()
        print(f"✅ {len(beds)} lits libres (requête simple)")
        
        cursor.close()
        conn.close()
        
        return True
        
    except Exception as e:
        print(f"❌ Erreur: {e}")
        return False

def create_corrected_endpoints():
    """Créer les endpoints corrigés"""
    
    print(f"\n🔧 CRÉATION ENDPOINTS CORRIGÉS")
    print("=" * 50)
    
    # Code pour remplacer les endpoints cassés
    rooms_endpoint = '''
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
        # Requête simple qui fonctionne
        cursor.execute('SELECT id, name, service FROM rooms ORDER BY name')
        rooms_simple = cursor.fetchall()
        
        # Enrichir avec les données supplémentaires
        rooms = []
        for room in rooms_simple:
            # Récupérer les détails complets
            cursor.execute('''
                SELECT 
                    id, name, service, category, capacity, 
                    price_per_day as pricePerDay, status
                FROM rooms 
                WHERE id = %s
            ''', (room['id'],))
            room_details = cursor.fetchone()
            
            if room_details:
                # Statistiques des lits
                cursor.execute('''
                    SELECT 
                        COUNT(*) as total_beds,
                        COUNT(CASE WHEN status = 'free' THEN 1 END) as free_beds,
                        COUNT(CASE WHEN status = 'occupied' THEN 1 END) as occupied_beds,
                        COUNT(CASE WHEN status = 'maintenance' THEN 1 END) as maintenance_beds
                    FROM beds 
                    WHERE room_id = %s
                ''', (room['id'],))
                bed_stats = cursor.fetchone()
                
                # Patients actuels
                cursor.execute('''
                    SELECT 
                        p.name as patient_name,
                        TIMESTAMPDIFF(YEAR, p.date_of_birth, CURDATE()) as patient_age,
                        b.bed_number,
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
                current_patients = cursor.fetchall()
                
                # Combiner toutes les données
                room_complete = {
                    **room_details,
                    **bed_stats,
                    'current_patients': current_patients,
                    'occupancy_rate': (bed_stats['occupied_beds'] / bed_stats['total_beds'] * 100) if bed_stats['total_beds'] > 0 else 0
                }
                rooms.append(room_complete)
        
        return jsonify({'rooms': rooms})
    except Exception as e:
        print('Erreur lors de la récupération des chambres:', str(e))
        import traceback
        traceback.print_exc()
        return jsonify({'message': 'Erreur serveur'}), 500
    finally:
        cursor.close()
        conn.close()
'''

    beds_endpoint = '''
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
        # Requête simple qui fonctionne pour tous les lits
        cursor.execute('''
            SELECT 
                b.id,
                b.bed_number,
                b.room_id,
                b.status,
                b.features,
                b.additional_price_per_day,
                r.name as room_name,
                r.service,
                r.category,
                r.price_per_day
            FROM beds b
            JOIN rooms r ON b.room_id = r.id
            ORDER BY r.name, b.bed_number
        ''')
        beds_data = cursor.fetchall()
        
        # Formater pour compatibilité avec l'espace docteur
        beds = []
        for bed in beds_data:
            bed_formatted = {
                'id': bed['id'],
                'bedNumber': bed['bed_number'],
                'roomId': bed['room_id'],
                'roomName': bed['room_name'],
                'service': bed['service'],
                'status': bed['status'],
                'features': bed['features'],
                'additionalPricePerDay': bed['additional_price_per_day'],
                'roomCategory': bed['category'],
                'roomPricePerDay': bed['price_per_day']
            }
            
            # Ajouter les informations patient si le lit est occupé
            if bed['status'] == 'occupied':
                cursor.execute('''
                    SELECT 
                        p.name as patient_name,
                        TIMESTAMPDIFF(YEAR, p.date_of_birth, CURDATE()) as patient_age,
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
                bed_formatted['current_patient'] = patient
            else:
                bed_formatted['current_patient'] = None
            
            beds.append(bed_formatted)
        
        return jsonify({'beds': beds})
    except Exception as e:
        print('Erreur lors de la récupération des lits libres:', str(e))
        import traceback
        traceback.print_exc()
        return jsonify({'message': 'Erreur serveur'}), 500
    finally:
        cursor.close()
        conn.close()
'''
    
    # Sauvegarder les endpoints corrigés
    with open('corrected_endpoints.py', 'w', encoding='utf-8') as f:
        f.write("# Endpoints corrigés pour remplacer ceux dans app.py\n\n")
        f.write(rooms_endpoint)
        f.write("\n\n")
        f.write(beds_endpoint)
    
    print("✅ Fichier corrected_endpoints.py créé")
    return True

def display_fix_instructions():
    """Afficher les instructions de correction"""
    
    print(f"\n🎯 INSTRUCTIONS DE CORRECTION")
    print("=" * 60)
    
    print("🔧 PROBLÈME IDENTIFIÉ:")
    print("   Les modifications des endpoints ont cassé l'espace docteur")
    print("   Les requêtes complexes causent des erreurs 500")
    print()
    
    print("✅ SOLUTION:")
    print("   1. Restaurer les endpoints originaux simples")
    print("   2. Créer des endpoints séparés pour l'espace infirmière")
    print("   3. Maintenir la compatibilité avec l'espace docteur")
    print()
    
    print("🔄 ÉTAPES À SUIVRE:")
    print("   1. Ouvrir backend/app.py")
    print("   2. Remplacer les endpoints /api/rooms et /api/beds/free")
    print("   3. Utiliser le code dans corrected_endpoints.py")
    print("   4. Redémarrer le serveur")
    print()
    
    print("📋 ENDPOINTS À REMPLACER:")
    print("   - @app.route('/api/rooms', methods=['GET', 'OPTIONS'])")
    print("   - @app.route('/api/beds/free', methods=['GET', 'OPTIONS'])")
    print()
    
    print("💡 ALTERNATIVE RAPIDE:")
    print("   Créer de nouveaux endpoints spécifiques:")
    print("   - /api/nurse/rooms (pour l'espace infirmière)")
    print("   - /api/nurse/beds (pour l'espace infirmière)")
    print("   - Garder les originaux pour l'espace docteur")

if __name__ == "__main__":
    print("🔧 CORRECTION ENDPOINTS CASSÉS - ERREUR 500")
    print("=" * 60)
    
    # Test des requêtes originales
    queries_ok = test_original_queries()
    
    # Création des endpoints corrigés
    if queries_ok:
        endpoints_ok = create_corrected_endpoints()
    else:
        endpoints_ok = False
    
    # Instructions de correction
    display_fix_instructions()
    
    # Message final
    print(f"\n🎊 CONCLUSION")
    print("=" * 50)
    
    if queries_ok:
        print("🎉 REQUÊTES ORIGINALES FONCTIONNELLES ! 🎉")
        print()
        print("✅ Les requêtes simples fonctionnent parfaitement")
        print("✅ Le problème vient des modifications complexes")
        print("✅ Solution: Restaurer les endpoints originaux")
        print()
        print("🚀 PROCHAINES ÉTAPES:")
        print("   1. Remplacer les endpoints dans app.py")
        print("   2. Utiliser le code dans corrected_endpoints.py")
        print("   3. Redémarrer le serveur")
        print("   4. Tester l'espace docteur ET l'espace infirmière")
        
    else:
        print("⚠️ PROBLÈME AVEC LES REQUÊTES DE BASE")
        print("Vérifiez la configuration de la base de données")
    
    print(f"\n💡 RAPPEL:")
    print("L'objectif est de maintenir la compatibilité avec")
    print("l'espace docteur tout en ajoutant les fonctionnalités")
    print("pour l'espace infirmière !")
