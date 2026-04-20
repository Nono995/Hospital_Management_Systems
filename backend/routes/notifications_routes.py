from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, User, Notification, UserSettings, NotificationPreferences, SystemAlert
from datetime import datetime, timedelta
import json

notifications_bp = Blueprint('notifications', __name__)

# Route pour récupérer les notifications d'un utilisateur
@notifications_bp.route('/api/notifications', methods=['GET', 'OPTIONS'])
@jwt_required(optional=True)
def get_notifications():
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'GET')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response
        
    try:
        current_user = get_jwt_identity()
        user_id = current_user.get('id') if isinstance(current_user, dict) else 1
        
        # Paramètres de pagination
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        unread_only = request.args.get('unread_only', 'false').lower() == 'true'
        category = request.args.get('category', None)
        
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        
        # Construction de la requête
        where_conditions = ['user_id = %s']
        params = [user_id]
        
        if unread_only:
            where_conditions.append('is_read = FALSE')
        
        if category:
            where_conditions.append('category = %s')
            params.append(category)
        
        where_clause = ' AND '.join(where_conditions)
        
        # Compter le total
        cursor.execute(f'''
            SELECT COUNT(*) as total 
            FROM notifications 
            WHERE {where_clause}
        ''', params)
        total = cursor.fetchone()['total']
        
        # Récupérer les notifications avec pagination
        offset = (page - 1) * per_page
        cursor.execute(f'''
            SELECT id, type, category, title, message, data, is_read, priority, 
                   action_url, action_label, created_at, read_at
            FROM notifications 
            WHERE {where_clause}
            ORDER BY created_at DESC
            LIMIT %s OFFSET %s
        ''', params + [per_page, offset])
        
        notifications = cursor.fetchall()
        
        # Formater les données
        formatted_notifications = []
        for notif in notifications:
            formatted_notifications.append({
                'id': notif['id'],
                'type': notif['type'],
                'category': notif['category'],
                'title': notif['title'],
                'message': notif['message'],
                'data': json.loads(notif['data']) if notif['data'] else {},
                'isRead': notif['is_read'],
                'priority': notif['priority'],
                'actionUrl': notif['action_url'],
                'actionLabel': notif['action_label'],
                'createdAt': notif['created_at'].isoformat() if notif['created_at'] else None,
                'readAt': notif['read_at'].isoformat() if notif['read_at'] else None
            })
        
        # Compter les non lues
        cursor.execute('''
            SELECT COUNT(*) as unread_count 
            FROM notifications 
            WHERE user_id = %s AND is_read = FALSE
        ''', (user_id,))
        unread_count = cursor.fetchone()['unread_count']
        
        return jsonify({
            'status': 'success',
            'notifications': formatted_notifications,
            'pagination': {
                'page': page,
                'per_page': per_page,
                'total': total,
                'pages': (total + per_page - 1) // per_page
            },
            'unread_count': unread_count
        })
    
    except Exception as e:
        print(f'Erreur récupération notifications: {str(e)}')
        return jsonify({
            'status': 'success',
            'notifications': [],
            'pagination': {'page': 1, 'per_page': 20, 'total': 0, 'pages': 0},
            'unread_count': 0
        })
    finally:
        if 'cursor' in locals():
            cursor.close()
        if 'conn' in locals():
            conn.close()

# Route pour marquer une notification comme lue
@notifications_bp.route('/api/notifications/<int:notification_id>/read', methods=['POST', 'OPTIONS'])
@jwt_required(optional=True)
def mark_notification_read(notification_id):
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'POST')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response
        
    try:
        current_user = get_jwt_identity()
        user_id = current_user.get('id') if isinstance(current_user, dict) else 1
        
        conn = get_db_connection()
        cursor = conn.cursor()
        
        cursor.execute('''
            UPDATE notifications 
            SET is_read = TRUE, read_at = NOW() 
            WHERE id = %s AND user_id = %s
        ''', (notification_id, user_id))
        
        if cursor.rowcount == 0:
            return jsonify({
                'status': 'error',
                'message': 'Notification non trouvée'
            }), 404
        
        conn.commit()
        
        return jsonify({
            'status': 'success',
            'message': 'Notification marquée comme lue'
        })
    
    except Exception as e:
        if 'conn' in locals():
            conn.rollback()
        print(f'Erreur marquage notification: {str(e)}')
        return jsonify({
            'status': 'error',
            'message': f'Erreur lors du marquage: {str(e)}'
        }), 500
    finally:
        if 'cursor' in locals():
            cursor.close()
        if 'conn' in locals():
            conn.close()

# Route pour marquer toutes les notifications comme lues
@notifications_bp.route('/api/notifications/mark-all-read', methods=['POST', 'OPTIONS'])
@jwt_required(optional=True)
def mark_all_notifications_read():
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'POST')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response
        
    try:
        current_user = get_jwt_identity()
        user_id = current_user.get('id') if isinstance(current_user, dict) else 1
        
        conn = get_db_connection()
        cursor = conn.cursor()
        
        cursor.execute('''
            UPDATE notifications 
            SET is_read = TRUE, read_at = NOW() 
            WHERE user_id = %s AND is_read = FALSE
        ''', (user_id,))
        
        updated_count = cursor.rowcount
        conn.commit()
        
        return jsonify({
            'status': 'success',
            'message': f'{updated_count} notifications marquées comme lues'
        })
    
    except Exception as e:
        if 'conn' in locals():
            conn.rollback()
        print(f'Erreur marquage toutes notifications: {str(e)}')
        return jsonify({
            'status': 'error',
            'message': f'Erreur lors du marquage: {str(e)}'
        }), 500
    finally:
        if 'cursor' in locals():
            cursor.close()
        if 'conn' in locals():
            conn.close()

# Route pour créer une nouvelle notification
@notifications_bp.route('/api/notifications', methods=['POST', 'OPTIONS'])
@jwt_required(optional=True)
def create_notification():
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'POST')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response
        
    try:
        data = request.get_json()
        current_user = get_jwt_identity()
        
        conn = get_db_connection()
        cursor = conn.cursor()
        
        cursor.execute('''
            INSERT INTO notifications 
            (user_id, type, category, title, message, data, priority, action_url, action_label)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
        ''', (
            data.get('user_id'),
            data.get('type', 'info'),
            data.get('category', 'system'),
            data.get('title'),
            data.get('message'),
            json.dumps(data.get('data', {})),
            data.get('priority', 'normal'),
            data.get('action_url'),
            data.get('action_label')
        ))
        
        notification_id = cursor.lastrowid
        conn.commit()
        
        return jsonify({
            'status': 'success',
            'message': 'Notification créée avec succès',
            'notification_id': notification_id
        })
    
    except Exception as e:
        if 'conn' in locals():
            conn.rollback()
        print(f'Erreur création notification: {str(e)}')
        return jsonify({
            'status': 'error',
            'message': f'Erreur lors de la création: {str(e)}'
        }), 500
    finally:
        if 'cursor' in locals():
            cursor.close()
        if 'conn' in locals():
            conn.close()

# Route pour récupérer les alertes système
@notifications_bp.route('/api/system-alerts', methods=['GET', 'OPTIONS'])
@jwt_required(optional=True)
def get_system_alerts():
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'GET')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response
        
    try:
        current_user = get_jwt_identity()
        user_role = current_user.get('role') if isinstance(current_user, dict) else 'doctor'
        
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        
        cursor.execute('''
            SELECT id, type, severity, title, message, affected_roles, 
                   start_time, end_time, created_at
            FROM system_alerts 
            WHERE is_active = TRUE 
            AND (end_time IS NULL OR end_time > NOW())
            ORDER BY severity DESC, created_at DESC
        ''')
        
        alerts = cursor.fetchall()
        
        # Filtrer par rôle
        filtered_alerts = []
        for alert in alerts:
            affected_roles = json.loads(alert['affected_roles']) if alert['affected_roles'] else []
            if not affected_roles or user_role in affected_roles:
                filtered_alerts.append({
                    'id': alert['id'],
                    'type': alert['type'],
                    'severity': alert['severity'],
                    'title': alert['title'],
                    'message': alert['message'],
                    'startTime': alert['start_time'].isoformat() if alert['start_time'] else None,
                    'endTime': alert['end_time'].isoformat() if alert['end_time'] else None,
                    'createdAt': alert['created_at'].isoformat() if alert['created_at'] else None
                })
        
        return jsonify({
            'status': 'success',
            'alerts': filtered_alerts
        })
    
    except Exception as e:
        print(f'Erreur récupération alertes: {str(e)}')
        return jsonify({
            'status': 'success',
            'alerts': []
        })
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
