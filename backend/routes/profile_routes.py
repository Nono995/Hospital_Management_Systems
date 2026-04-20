from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from werkzeug.security import check_password_hash, generate_password_hash
from datetime import datetime
import json

profile_bp = Blueprint('profile', __name__)

# Route pour récupérer le profil utilisateur
@profile_bp.route('/api/profile', methods=['GET', 'OPTIONS'])
@jwt_required(optional=True)
def get_profile():
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'GET')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response
        
    try:
        current_user = get_jwt_identity()
        user_id = current_user.get('id') if isinstance(current_user, dict) else 1
        
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        
        # Récupérer les informations utilisateur
        cursor.execute('''
            SELECT u.id, u.name, u.email, u.role, u.created_at,
                   us.phone_number, us.specialization, us.license_number, 
                   us.department, us.avatar_url, us.signature, us.timezone,
                   us.language, us.theme
            FROM users u
            LEFT JOIN user_settings us ON u.id = us.user_id
            WHERE u.id = %s
        ''', (user_id,))
        
        user_data = cursor.fetchone()
        
        if not user_data:
            return jsonify({
                'status': 'error',
                'message': 'Utilisateur non trouvé'
            }), 404
        
        # Récupérer les statistiques d'activité
        cursor.execute('''
            SELECT 
                COUNT(CASE WHEN DATE(created_at) = CURDATE() THEN 1 END) as today_activities,
                COUNT(CASE WHEN DATE(created_at) >= DATE_SUB(CURDATE(), INTERVAL 7 DAY) THEN 1 END) as week_activities,
                COUNT(*) as total_activities
            FROM activity_logs 
            WHERE user_id = %s
        ''', (user_id,))
        
        activity_stats = cursor.fetchone()
        
        # Récupérer les sessions actives
        cursor.execute('''
            SELECT COUNT(*) as active_sessions
            FROM user_sessions 
            WHERE user_id = %s AND is_active = TRUE AND expires_at > NOW()
        ''', (user_id,))
        
        session_stats = cursor.fetchone()
        
        profile_data = {
            'id': user_data['id'],
            'name': user_data['name'],
            'email': user_data['email'],
            'role': user_data['role'],
            'phoneNumber': user_data['phone_number'],
            'specialization': user_data['specialization'],
            'licenseNumber': user_data['license_number'],
            'department': user_data['department'],
            'avatarUrl': user_data['avatar_url'],
            'signature': user_data['signature'],
            'timezone': user_data['timezone'] or 'Africa/Kinshasa',
            'language': user_data['language'] or 'fr',
            'theme': user_data['theme'] or 'light',
            'createdAt': user_data['created_at'].isoformat() if user_data['created_at'] else None,
            'stats': {
                'todayActivities': activity_stats['today_activities'] if activity_stats else 0,
                'weekActivities': activity_stats['week_activities'] if activity_stats else 0,
                'totalActivities': activity_stats['total_activities'] if activity_stats else 0,
                'activeSessions': session_stats['active_sessions'] if session_stats else 0
            }
        }
        
        return jsonify({
            'status': 'success',
            'profile': profile_data
        })
    
    except Exception as e:
        print(f'Erreur récupération profil: {str(e)}')
        return jsonify({
            'status': 'error',
            'message': f'Erreur lors de la récupération du profil: {str(e)}'
        }), 500
    finally:
        if 'cursor' in locals():
            cursor.close()
        if 'conn' in locals():
            conn.close()

# Route pour mettre à jour le profil utilisateur
@profile_bp.route('/api/profile', methods=['PUT', 'OPTIONS'])
@jwt_required(optional=True)
def update_profile():
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'PUT')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response
        
    try:
        current_user = get_jwt_identity()
        user_id = current_user.get('id') if isinstance(current_user, dict) else 1
        data = request.get_json()
        
        conn = get_db_connection()
        cursor = conn.cursor()
        
        # Mettre à jour les informations utilisateur de base
        if 'name' in data or 'email' in data:
            update_fields = []
            params = []
            
            if 'name' in data:
                update_fields.append('name = %s')
                params.append(data['name'])
            
            if 'email' in data:
                update_fields.append('email = %s')
                params.append(data['email'])
            
            params.append(user_id)
            
            cursor.execute(f'''
                UPDATE users 
                SET {', '.join(update_fields)}
                WHERE id = %s
            ''', params)
        
        # Mettre à jour ou insérer les paramètres utilisateur
        settings_fields = [
            'phone_number', 'specialization', 'license_number', 
            'department', 'avatar_url', 'signature', 'timezone', 
            'language', 'theme'
        ]
        
        settings_data = {field: data.get(field.replace('_', '')) for field in settings_fields if field.replace('_', '') in data}
        
        if settings_data:
            # Vérifier si les paramètres existent
            cursor.execute('SELECT id FROM user_settings WHERE user_id = %s', (user_id,))
            settings_exist = cursor.fetchone()
            
            if settings_exist:
                # Mettre à jour
                update_fields = [f'{field} = %s' for field in settings_data.keys()]
                params = list(settings_data.values()) + [user_id]
                
                cursor.execute(f'''
                    UPDATE user_settings 
                    SET {', '.join(update_fields)}, updated_at = NOW()
                    WHERE user_id = %s
                ''', params)
            else:
                # Insérer
                fields = ['user_id'] + list(settings_data.keys())
                placeholders = ', '.join(['%s'] * len(fields))
                params = [user_id] + list(settings_data.values())
                
                cursor.execute(f'''
                    INSERT INTO user_settings ({', '.join(fields)})
                    VALUES ({placeholders})
                ''', params)
        
        conn.commit()
        
        return jsonify({
            'status': 'success',
            'message': 'Profil mis à jour avec succès'
        })
    
    except Exception as e:
        if 'conn' in locals():
            conn.rollback()
        print(f'Erreur mise à jour profil: {str(e)}')
        return jsonify({
            'status': 'error',
            'message': f'Erreur lors de la mise à jour: {str(e)}'
        }), 500
    finally:
        if 'cursor' in locals():
            cursor.close()
        if 'conn' in locals():
            conn.close()

# Route pour changer le mot de passe
@profile_bp.route('/api/profile/change-password', methods=['POST', 'OPTIONS'])
@jwt_required(optional=True)
def change_password():
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'POST')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response
        
    try:
        current_user = get_jwt_identity()
        user_id = current_user.get('id') if isinstance(current_user, dict) else 1
        data = request.get_json()
        
        current_password = data.get('currentPassword')
        new_password = data.get('newPassword')
        
        if not current_password or not new_password:
            return jsonify({
                'status': 'error',
                'message': 'Mot de passe actuel et nouveau mot de passe requis'
            }), 400
        
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        
        # Vérifier le mot de passe actuel
        cursor.execute('SELECT password_hash FROM users WHERE id = %s', (user_id,))
        user = cursor.fetchone()
        
        if not user or not check_password_hash(user['password_hash'], current_password):
            return jsonify({
                'status': 'error',
                'message': 'Mot de passe actuel incorrect'
            }), 400
        
        # Mettre à jour le mot de passe
        new_password_hash = generate_password_hash(new_password)
        cursor.execute('''
            UPDATE users 
            SET password_hash = %s 
            WHERE id = %s
        ''', (new_password_hash, user_id))
        
        conn.commit()
        
        # Log de l'activité
        cursor.execute('''
            INSERT INTO activity_logs (user_id, action, description)
            VALUES (%s, %s, %s)
        ''', (user_id, 'password_change', 'Mot de passe modifié'))
        
        conn.commit()
        
        return jsonify({
            'status': 'success',
            'message': 'Mot de passe modifié avec succès'
        })
    
    except Exception as e:
        if 'conn' in locals():
            conn.rollback()
        print(f'Erreur changement mot de passe: {str(e)}')
        return jsonify({
            'status': 'error',
            'message': f'Erreur lors du changement de mot de passe: {str(e)}'
        }), 500
    finally:
        if 'cursor' in locals():
            cursor.close()
        if 'conn' in locals():
            conn.close()

# Route pour récupérer les paramètres de notification
@profile_bp.route('/api/profile/notification-settings', methods=['GET', 'OPTIONS'])
@jwt_required(optional=True)
def get_notification_settings():
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'GET')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response
        
    try:
        current_user = get_jwt_identity()
        user_id = current_user.get('id') if isinstance(current_user, dict) else 1
        
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        
        # Récupérer les paramètres généraux
        cursor.execute('''
            SELECT email_notifications, push_notifications, sound_notifications
            FROM user_settings 
            WHERE user_id = %s
        ''', (user_id,))
        
        general_settings = cursor.fetchone()
        
        # Récupérer les préférences par catégorie
        cursor.execute('''
            SELECT category, email_enabled, push_enabled, sound_enabled, 
                   priority_threshold, quiet_hours_start, quiet_hours_end
            FROM notification_preferences 
            WHERE user_id = %s
        ''', (user_id,))
        
        category_preferences = cursor.fetchall()
        
        settings = {
            'general': {
                'emailNotifications': general_settings['email_notifications'] if general_settings else True,
                'pushNotifications': general_settings['push_notifications'] if general_settings else True,
                'soundNotifications': general_settings['sound_notifications'] if general_settings else True
            },
            'categories': {}
        }
        
        for pref in category_preferences:
            settings['categories'][pref['category']] = {
                'emailEnabled': pref['email_enabled'],
                'pushEnabled': pref['push_enabled'],
                'soundEnabled': pref['sound_enabled'],
                'priorityThreshold': pref['priority_threshold'],
                'quietHoursStart': str(pref['quiet_hours_start']) if pref['quiet_hours_start'] else '22:00:00',
                'quietHoursEnd': str(pref['quiet_hours_end']) if pref['quiet_hours_end'] else '07:00:00'
            }
        
        return jsonify({
            'status': 'success',
            'settings': settings
        })
    
    except Exception as e:
        print(f'Erreur récupération paramètres notifications: {str(e)}')
        return jsonify({
            'status': 'error',
            'message': f'Erreur lors de la récupération: {str(e)}'
        }), 500
    finally:
        if 'cursor' in locals():
            cursor.close()
        if 'conn' in locals():
            conn.close()

# Route pour mettre à jour les paramètres de notification
@profile_bp.route('/api/profile/notification-settings', methods=['PUT', 'OPTIONS'])
@jwt_required(optional=True)
def update_notification_settings():
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'PUT')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response
        
    try:
        current_user = get_jwt_identity()
        user_id = current_user.get('id') if isinstance(current_user, dict) else 1
        data = request.get_json()
        
        conn = get_db_connection()
        cursor = conn.cursor()
        
        # Mettre à jour les paramètres généraux
        if 'general' in data:
            general = data['general']
            cursor.execute('''
                INSERT INTO user_settings (user_id, email_notifications, push_notifications, sound_notifications)
                VALUES (%s, %s, %s, %s)
                ON DUPLICATE KEY UPDATE
                email_notifications = VALUES(email_notifications),
                push_notifications = VALUES(push_notifications),
                sound_notifications = VALUES(sound_notifications),
                updated_at = NOW()
            ''', (
                user_id,
                general.get('emailNotifications', True),
                general.get('pushNotifications', True),
                general.get('soundNotifications', True)
            ))
        
        # Mettre à jour les préférences par catégorie
        if 'categories' in data:
            for category, settings in data['categories'].items():
                cursor.execute('''
                    INSERT INTO notification_preferences 
                    (user_id, category, email_enabled, push_enabled, sound_enabled, priority_threshold, quiet_hours_start, quiet_hours_end)
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
                    ON DUPLICATE KEY UPDATE
                    email_enabled = VALUES(email_enabled),
                    push_enabled = VALUES(push_enabled),
                    sound_enabled = VALUES(sound_enabled),
                    priority_threshold = VALUES(priority_threshold),
                    quiet_hours_start = VALUES(quiet_hours_start),
                    quiet_hours_end = VALUES(quiet_hours_end),
                    updated_at = NOW()
                ''', (
                    user_id,
                    category,
                    settings.get('emailEnabled', True),
                    settings.get('pushEnabled', True),
                    settings.get('soundEnabled', True),
                    settings.get('priorityThreshold', 'normal'),
                    settings.get('quietHoursStart', '22:00:00'),
                    settings.get('quietHoursEnd', '07:00:00')
                ))
        
        conn.commit()
        
        return jsonify({
            'status': 'success',
            'message': 'Paramètres de notification mis à jour avec succès'
        })
    
    except Exception as e:
        if 'conn' in locals():
            conn.rollback()
        print(f'Erreur mise à jour paramètres notifications: {str(e)}')
        return jsonify({
            'status': 'error',
            'message': f'Erreur lors de la mise à jour: {str(e)}'
        }), 500
    finally:
        if 'cursor' in locals():
            cursor.close()
        if 'conn' in locals():
            conn.close()

# Fonction utilitaire pour importer get_db_connection
def get_db_connection():
    import mysql.connector
    return mysql.connector.connect(
        host='localhost',
        user='root',
        password='',
        database='hospital_db',
        charset='utf8mb4'
    )
