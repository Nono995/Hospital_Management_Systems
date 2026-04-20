
# Endpoints simplifiés pour chambres et lits
# À ajouter dans app.py

@app.route('/api/rooms/simple', methods=['GET'])
@jwt_required()
def get_rooms_simple():
    """Endpoint simplifié pour les chambres"""
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        # Requête simple sans JOIN complexe
        cursor.execute("""
            SELECT 
                id, 
                name, 
                service, 
                category,
                capacity,
                price_per_day as pricePerDay,
                status
            FROM rooms 
            ORDER BY service, name
        """)
        rooms = cursor.fetchall()
        
        # Ajouter les statistiques de lits pour chaque chambre
        for room in rooms:
            cursor.execute("""
                SELECT 
                    COUNT(*) as total_beds,
                    COUNT(CASE WHEN status = 'free' THEN 1 END) as free_beds,
                    COUNT(CASE WHEN status = 'occupied' THEN 1 END) as occupied_beds,
                    COUNT(CASE WHEN status = 'maintenance' THEN 1 END) as maintenance_beds
                FROM beds 
                WHERE room_id = %s
            """, (room['id'],))
            
            stats = cursor.fetchone()
            room.update(stats)
            
            # Calculer le taux d'occupation
            if room['total_beds'] > 0:
                room['occupancy_rate'] = (room['occupied_beds'] / room['total_beds']) * 100
            else:
                room['occupancy_rate'] = 0
            
            # Récupérer les patients actuels
            cursor.execute("""
                SELECT 
                    p.name as patient_name,
                    TIMESTAMPDIFF(YEAR, p.date_of_birth, CURDATE()) as patient_age,
                    b.bed_number,
                    DATEDIFF(NOW(), h.admission_date) as days_hospitalized,
                    u.name as doctor_name
                FROM hospitalisations h
                JOIN visits v ON h.visit_id = v.id
                JOIN patients p ON v.patient_id = p.id
                JOIN beds b ON h.bed_id = b.id
                JOIN users u ON h.doctor_id = u.id
                WHERE h.room_id = %s AND h.status = 'active'
                ORDER BY h.admission_date DESC
            """, (room['id'],))
            
            room['current_patients'] = cursor.fetchall()
        
        return jsonify({'rooms': rooms})
        
    except Exception as e:
        print(f'Erreur rooms simple: {str(e)}')
        return jsonify({'error': str(e)}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/api/beds/simple', methods=['GET'])
@jwt_required()
def get_beds_simple():
    """Endpoint simplifié pour les lits"""
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        # Requête simple pour les lits
        cursor.execute("""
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
        """)
        beds = cursor.fetchall()
        
        # Ajouter les informations patients pour les lits occupés
        for bed in beds:
            if bed['status'] == 'occupied':
                cursor.execute("""
                    SELECT 
                        p.name as patient_name,
                        TIMESTAMPDIFF(YEAR, p.date_of_birth, CURDATE()) as patient_age,
                        DATEDIFF(NOW(), h.admission_date) as days_hospitalized,
                        u.name as doctor_name
                    FROM hospitalisations h
                    JOIN visits v ON h.visit_id = v.id
                    JOIN patients p ON v.patient_id = p.id
                    JOIN users u ON h.doctor_id = u.id
                    WHERE h.bed_id = %s AND h.status = 'active'
                    ORDER BY h.admission_date DESC
                    LIMIT 1
                """, (bed['id'],))
                
                patient = cursor.fetchone()
                bed['current_patient'] = patient
            else:
                bed['current_patient'] = None
        
        return jsonify({'beds': beds})
        
    except Exception as e:
        print(f'Erreur beds simple: {str(e)}')
        return jsonify({'error': str(e)}), 500
    finally:
        cursor.close()
        conn.close()
