#!/usr/bin/env python3
"""
APIs pour la gestion des rendez-vous médicaux
"""

# APIs à ajouter dans app.py

appointment_apis = '''

# ===== APIs GESTION DES RENDEZ-VOUS =====

@app.route('/appointments', methods=['GET'])
@jwt_required()
def get_appointments():
    """Récupérer les rendez-vous avec filtres"""
    current_user = get_jwt_identity()
    
    # Paramètres de filtrage
    doctor_id = request.args.get('doctor_id')
    date = request.args.get('date')
    status = request.args.get('status')
    patient_id = request.args.get('patient_id')
    
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        query = '''
            SELECT 
                ma.*,
                p.name as patient_name,
                p.phone as patient_phone,
                u.name as doctor_name,
                s.name as scheduled_by_name
            FROM medical_appointments ma
            JOIN patients p ON ma.patient_id = p.id
            JOIN users u ON ma.doctor_id = u.id
            LEFT JOIN users s ON ma.scheduled_by = s.id
            WHERE 1=1
        '''
        params = []
        
        # Filtres selon le rôle
        if current_user['role'] == 'doctor':
            query += ' AND ma.doctor_id = %s'
            params.append(current_user['id'])
        elif current_user['role'] == 'nurse':
            # Infirmière voit les rendez-vous à préparer
            query += ' AND ma.preparation_status IN ("pending", "in_progress")'
        
        # Filtres additionnels
        if doctor_id:
            query += ' AND ma.doctor_id = %s'
            params.append(doctor_id)
        
        if date:
            query += ' AND ma.appointment_date = %s'
            params.append(date)
        
        if status:
            query += ' AND ma.status = %s'
            params.append(status)
        
        if patient_id:
            query += ' AND ma.patient_id = %s'
            params.append(patient_id)
        
        query += ' ORDER BY ma.appointment_date, ma.appointment_time'
        
        cursor.execute(query, params)
        appointments = cursor.fetchall()
        
        return jsonify({
            'status': 'success',
            'appointments': appointments
        })
    except Exception as e:
        print(f'Erreur récupération rendez-vous: {e}')
        return jsonify({'status': 'error', 'message': 'Erreur serveur'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/appointments', methods=['POST'])
@jwt_required()
def create_appointment():
    """Créer un nouveau rendez-vous"""
    current_user = get_jwt_identity()
    data = request.get_json()
    
    # Vérifier les permissions
    if current_user['role'] not in ['secretary', 'admin']:
        return jsonify({'message': 'Non autorisé'}), 403
    
    required_fields = ['patient_id', 'doctor_id', 'appointment_date', 'appointment_time']
    for field in required_fields:
        if field not in data:
            return jsonify({'status': 'error', 'message': f'Champ requis: {field}'}), 400
    
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        # Vérifier les conflits d'horaires
        cursor.execute('''
            SELECT id FROM medical_appointments 
            WHERE doctor_id = %s 
            AND appointment_date = %s 
            AND appointment_time = %s
            AND status NOT IN ('cancelled', 'completed')
        ''', (data['doctor_id'], data['appointment_date'], data['appointment_time']))
        
        if cursor.fetchone():
            return jsonify({
                'status': 'error', 
                'message': 'Créneau déjà occupé'
            }), 400
        
        # Créer le rendez-vous
        cursor.execute('''
            INSERT INTO medical_appointments 
            (patient_id, doctor_id, scheduled_by, appointment_date, appointment_time, 
             duration, type, priority, reason, notes)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
        ''', (
            data['patient_id'],
            data['doctor_id'],
            current_user['id'],
            data['appointment_date'],
            data['appointment_time'],
            data.get('duration', 30),
            data.get('type', 'consultation'),
            data.get('priority', 'normal'),
            data.get('reason', ''),
            data.get('notes', '')
        ))
        
        appointment_id = cursor.lastrowid
        
        # Créer une notification pour le médecin
        cursor.execute('''
            INSERT INTO appointment_notifications 
            (appointment_id, recipient_id, type, title, message)
            VALUES (%s, %s, %s, %s, %s)
        ''', (
            appointment_id,
            data['doctor_id'],
            'appointment_created',
            'Nouveau rendez-vous',
            f'Nouveau rendez-vous programmé pour le {data["appointment_date"]} à {data["appointment_time"]}'
        ))
        
        conn.commit()
        
        return jsonify({
            'status': 'success',
            'message': 'Rendez-vous créé avec succès',
            'appointment_id': appointment_id
        })
        
    except Exception as e:
        conn.rollback()
        print(f'Erreur création rendez-vous: {e}')
        return jsonify({'status': 'error', 'message': 'Erreur lors de la création'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/appointments/<int:appointment_id>', methods=['PUT'])
@jwt_required()
def update_appointment(appointment_id):
    """Modifier un rendez-vous"""
    current_user = get_jwt_identity()
    data = request.get_json()
    
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        # Vérifier que le rendez-vous existe
        cursor.execute('SELECT * FROM medical_appointments WHERE id = %s', (appointment_id,))
        appointment = cursor.fetchone()
        
        if not appointment:
            return jsonify({'status': 'error', 'message': 'Rendez-vous introuvable'}), 404
        
        # Vérifier les permissions
        if current_user['role'] == 'doctor' and appointment['doctor_id'] != current_user['id']:
            return jsonify({'message': 'Non autorisé'}), 403
        elif current_user['role'] not in ['secretary', 'admin', 'doctor']:
            return jsonify({'message': 'Non autorisé'}), 403
        
        # Construire la requête de mise à jour
        update_fields = []
        params = []
        
        allowed_fields = ['appointment_date', 'appointment_time', 'duration', 'type', 'priority', 'reason', 'notes', 'status']
        for field in allowed_fields:
            if field in data:
                update_fields.append(f'{field} = %s')
                params.append(data[field])
        
        if not update_fields:
            return jsonify({'status': 'error', 'message': 'Aucune modification fournie'}), 400
        
        # Vérifier les conflits si changement d'horaire
        if 'appointment_date' in data or 'appointment_time' in data:
            new_date = data.get('appointment_date', appointment['appointment_date'])
            new_time = data.get('appointment_time', appointment['appointment_time'])
            
            cursor.execute('''
                SELECT id FROM medical_appointments 
                WHERE doctor_id = %s 
                AND appointment_date = %s 
                AND appointment_time = %s
                AND id != %s
                AND status NOT IN ('cancelled', 'completed')
            ''', (appointment['doctor_id'], new_date, new_time, appointment_id))
            
            if cursor.fetchone():
                return jsonify({
                    'status': 'error', 
                    'message': 'Nouveau créneau déjà occupé'
                }), 400
        
        # Mettre à jour
        params.append(appointment_id)
        query = f'UPDATE medical_appointments SET {", ".join(update_fields)} WHERE id = %s'
        cursor.execute(query, params)
        
        # Créer une notification si modification importante
        if 'appointment_date' in data or 'appointment_time' in data or 'status' in data:
            cursor.execute('''
                INSERT INTO appointment_notifications 
                (appointment_id, recipient_id, type, title, message)
                VALUES (%s, %s, %s, %s, %s)
            ''', (
                appointment_id,
                appointment['doctor_id'],
                'appointment_modified',
                'Rendez-vous modifié',
                'Un rendez-vous a été modifié'
            ))
        
        conn.commit()
        
        return jsonify({
            'status': 'success',
            'message': 'Rendez-vous mis à jour avec succès'
        })
        
    except Exception as e:
        conn.rollback()
        print(f'Erreur modification rendez-vous: {e}')
        return jsonify({'status': 'error', 'message': 'Erreur lors de la modification'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/appointments/<int:appointment_id>/cancel', methods=['POST'])
@jwt_required()
def cancel_appointment(appointment_id):
    """Annuler un rendez-vous"""
    current_user = get_jwt_identity()
    data = request.get_json()
    
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        # Vérifier que le rendez-vous existe
        cursor.execute('SELECT * FROM medical_appointments WHERE id = %s', (appointment_id,))
        appointment = cursor.fetchone()
        
        if not appointment:
            return jsonify({'status': 'error', 'message': 'Rendez-vous introuvable'}), 404
        
        # Vérifier les permissions
        if current_user['role'] not in ['secretary', 'admin', 'doctor']:
            return jsonify({'message': 'Non autorisé'}), 403
        
        # Annuler le rendez-vous
        cursor.execute('''
            UPDATE medical_appointments 
            SET status = 'cancelled', 
                cancelled_by = %s, 
                cancelled_at = NOW(),
                cancellation_reason = %s
            WHERE id = %s
        ''', (current_user['id'], data.get('reason', ''), appointment_id))
        
        # Créer une notification
        cursor.execute('''
            INSERT INTO appointment_notifications 
            (appointment_id, recipient_id, type, title, message)
            VALUES (%s, %s, %s, %s, %s)
        ''', (
            appointment_id,
            appointment['doctor_id'],
            'appointment_cancelled',
            'Rendez-vous annulé',
            f'Rendez-vous annulé. Raison: {data.get("reason", "Non spécifiée")}'
        ))
        
        conn.commit()
        
        return jsonify({
            'status': 'success',
            'message': 'Rendez-vous annulé avec succès'
        })
        
    except Exception as e:
        conn.rollback()
        print(f'Erreur annulation rendez-vous: {e}')
        return jsonify({'status': 'error', 'message': 'Erreur lors de l\'annulation'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/doctor-schedules/<int:doctor_id>', methods=['GET'])
@jwt_required()
def get_doctor_schedule(doctor_id):
    """Récupérer le planning d'un médecin"""
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute('''
            SELECT * FROM doctor_schedules 
            WHERE doctor_id = %s AND is_active = TRUE
            ORDER BY FIELD(day_of_week, 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday')
        ''', (doctor_id,))
        
        schedules = cursor.fetchall()
        
        return jsonify({
            'status': 'success',
            'schedules': schedules
        })
    except Exception as e:
        print(f'Erreur récupération planning: {e}')
        return jsonify({'status': 'error', 'message': 'Erreur serveur'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/notifications', methods=['GET'])
@jwt_required()
def get_notifications():
    """Récupérer les notifications de l'utilisateur"""
    current_user = get_jwt_identity()
    
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute('''
            SELECT * FROM appointment_notifications 
            WHERE recipient_id = %s 
            ORDER BY created_at DESC 
            LIMIT 20
        ''', (current_user['id'],))
        
        notifications = cursor.fetchall()
        
        return jsonify({
            'status': 'success',
            'notifications': notifications
        })
    except Exception as e:
        print(f'Erreur récupération notifications: {e}')
        return jsonify({'status': 'error', 'message': 'Erreur serveur'}), 500
    finally:
        cursor.close()
        conn.close()

'''

print("📅 APIs Rendez-vous prêtes à être intégrées dans app.py")
print("🔧 Fonctionnalités incluses:")
print("   - Création/modification/annulation de rendez-vous")
print("   - Gestion des conflits d'horaires")
print("   - Notifications automatiques")
print("   - Filtrage par rôle utilisateur")
print("   - Planning des médecins")
print("   - Système de permissions")
