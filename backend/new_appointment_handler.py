@app.route('/appointments', methods=['POST'])
@jwt_required()
def create_appointment():
    """Créer un nouveau rendez-vous"""
    current_user = get_jwt_identity()
    print('👤 Utilisateur:', current_user)
    
    # Valider le token et les permissions
    if not isinstance(current_user, dict) or current_user.get('role') not in ['secretary', 'admin']:
        print('❌ Accès non autorisé - current_user:', current_user)
        return jsonify({'message': 'Non autorisé'}), 403

    data = request.get_json()
    if not data:
        print('❌ Payload JSON manquant')
        return jsonify({'status': 'error', 'message': 'Données manquantes'}), 400

    # Valider les champs requis
    required_fields = ['patient_id', 'doctor_id', 'appointment_date', 'appointment_time']
    for field in required_fields:
        if not data.get(field):
            print(f'❌ Champ manquant: {field}')
            return jsonify({'status': 'error', 'message': f'Champ requis: {field}'}), 400

    try:
        # Valider et formater la date/heure
        from datetime import datetime
        appointment_datetime = f"{data['appointment_date']} {data['appointment_time']}"
        try:
            # Vérifier le format
            dt = datetime.strptime(appointment_datetime, '%Y-%m-%d %H:%M')
            if dt < datetime.now():
                return jsonify({'status': 'error', 'message': 'La date doit être future'}), 400
            appointment_datetime = dt.strftime('%Y-%m-%d %H:%M:00')
        except ValueError as ve:
            print(f'❌ Format date/heure invalide: {ve}')
            return jsonify({'status': 'error', 'message': 'Format de date invalide'}), 400

        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        try:
            # Vérifier les conflits
            cursor.execute('''
                SELECT id FROM medical_appointments
                WHERE doctor_id = %s
                AND DATE(appointment_datetime) = DATE(%s)
                AND TIME(appointment_datetime) = TIME(%s)
                AND status NOT IN ('cancelled', 'completed')
            ''', (int(data['doctor_id']), appointment_datetime, appointment_datetime))

            if cursor.fetchone():
                return jsonify({
                    'status': 'error', 
                    'message': 'Créneau déjà occupé'
                }), 409

            # Créer le rendez-vous
            cursor.execute('''
                INSERT INTO medical_appointments
                (patient_id, doctor_id, scheduled_by, appointment_datetime,
                 duration, type, priority, reason, notes, status)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            ''', (
                int(data['patient_id']),
                int(data['doctor_id']),
                int(current_user['id']),
                appointment_datetime,
                data.get('duration', 30),
                data.get('type', 'consultation'),
                data.get('priority', 'normal'),
                data.get('reason', ''),
                data.get('notes', ''),
                'scheduled'
            ))

            appointment_id = cursor.lastrowid
            conn.commit()

            print(f"✅ Rendez-vous #{appointment_id} créé pour {appointment_datetime}")
            return jsonify({
                'status': 'success',
                'message': 'Rendez-vous créé avec succès',
                'appointment_id': appointment_id
            })

        except Exception as e:
            conn.rollback()
            print('❌ Erreur SQL:', str(e))
            return jsonify({
                'status': 'error',
                'message': 'Erreur lors de la création',
                'debug': str(e)
            }), 500

        finally:
            cursor.close()
            conn.close()

    except Exception as e:
        print('❌ Erreur inattendue:', str(e))
        return jsonify({
            'status': 'error',
            'message': 'Erreur inattendue',
            'debug': str(e)
        }), 500