#!/usr/bin/env python3
"""
Corriger les erreurs serveur et créer un serveur minimal fonctionnel
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager, create_access_token, jwt_required, get_jwt_identity
from werkzeug.security import check_password_hash, generate_password_hash
import mysql.connector
from datetime import timedelta, date, datetime

app = Flask(__name__)

# Configuration
app.config['JWT_SECRET_KEY'] = 'your-secret-key-change-in-production'
app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(hours=24)

# Extensions
jwt = JWTManager(app)
CORS(app, origins=["http://localhost:3000"])

# Configuration de la base de données
DB_CONFIG = {
    'host': 'localhost',
    'user': 'root',
    'password': '',
    'database': 'hospital_db'
}

def get_db_connection():
    """Obtenir une connexion à la base de données"""
    try:
        conn = mysql.connector.connect(**DB_CONFIG)
        return conn
    except mysql.connector.Error as err:
        print(f"Erreur de connexion MySQL: {err}")
        raise

@app.route('/', methods=['GET'])
def home():
    """Route de test"""
    return jsonify({
        'status': 'success',
        'message': 'Serveur fonctionnel',
        'version': '2.0'
    })

@app.route('/auth/login', methods=['POST', 'OPTIONS'])
def login():
    """Route de connexion"""
    
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'POST')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'status': 'error', 'message': 'Aucune donnée reçue'}), 400
        
        email = data.get('email')
        password = data.get('password')
        
        if not email or not password:
            return jsonify({'status': 'error', 'message': 'Email et mot de passe requis'}), 400

        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        
        cursor.execute('SELECT * FROM users WHERE email = %s', (email,))
        user = cursor.fetchone()
        
        if not user or not check_password_hash(user['password_hash'], password):
            cursor.close()
            conn.close()
            return jsonify({'status': 'error', 'message': 'Identifiants incorrects'}), 401
        
        identity = {'id': user['id'], 'role': user['role']}
        token = create_access_token(identity=identity)
        
        cursor.close()
        conn.close()
        
        return jsonify({
            'status': 'success',
            'token': token,
            'user': {
                'id': user['id'],
                'name': user['name'],
                'role': user['role'],
                'email': user['email']
            }
        }), 200
        
    except Exception as e:
        print(f"Erreur login: {e}")
        return jsonify({'status': 'error', 'message': 'Erreur serveur'}), 500

@app.route('/appointments', methods=['GET'])
@jwt_required()
def get_appointments():
    """Récupérer les rendez-vous"""
    
    try:
        current_user = get_jwt_identity()
        date_param = request.args.get('date')
        doctor_id = request.args.get('doctor_id')
        
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        
        # Requête de base
        query = '''
            SELECT 
                ma.id,
                ma.appointment_date,
                ma.appointment_time,
                ma.duration,
                ma.type,
                ma.status,
                ma.priority,
                ma.reason,
                p.name as patient_name,
                p.phone as patient_phone,
                u.name as doctor_name
            FROM medical_appointments ma
            JOIN patients p ON ma.patient_id = p.id
            JOIN users u ON ma.doctor_id = u.id
            WHERE 1=1
        '''
        
        params = []
        
        # Filtrer par date si spécifiée
        if date_param:
            query += ' AND ma.appointment_date = %s'
            params.append(date_param)
        
        # Filtrer par médecin si spécifié
        if doctor_id:
            query += ' AND ma.doctor_id = %s'
            params.append(doctor_id)
        elif current_user['role'] == 'doctor':
            # Si c'est un médecin, ne montrer que ses rendez-vous
            query += ' AND ma.doctor_id = %s'
            params.append(current_user['id'])
        
        query += ' ORDER BY ma.appointment_date, ma.appointment_time'
        
        cursor.execute(query, params)
        appointments = cursor.fetchall()
        
        # Convertir les dates et heures en strings
        for appointment in appointments:
            if appointment['appointment_date']:
                appointment['appointment_date'] = appointment['appointment_date'].strftime('%Y-%m-%d')
            if appointment['appointment_time']:
                appointment['appointment_time'] = str(appointment['appointment_time'])
        
        cursor.close()
        conn.close()
        
        return jsonify({
            'status': 'success',
            'appointments': appointments
        })
        
    except Exception as e:
        print(f"Erreur get_appointments: {e}")
        return jsonify({
            'status': 'error',
            'message': 'Erreur lors de la récupération des rendez-vous'
        }), 500

@app.route('/appointment-notifications', methods=['GET'])
@jwt_required()
def get_notifications():
    """Récupérer les notifications"""
    
    try:
        current_user = get_jwt_identity()
        
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        
        cursor.execute('''
            SELECT 
                an.id,
                an.type,
                an.title,
                an.message,
                an.is_read,
                an.created_at
            FROM appointment_notifications an
            WHERE an.recipient_id = %s
            ORDER BY an.created_at DESC
            LIMIT 20
        ''', (current_user['id'],))
        
        notifications = cursor.fetchall()
        
        # Convertir les dates en strings
        for notification in notifications:
            if notification['created_at']:
                notification['created_at'] = notification['created_at'].strftime('%Y-%m-%d %H:%M:%S')
        
        cursor.close()
        conn.close()
        
        return jsonify({
            'status': 'success',
            'notifications': notifications
        })
        
    except Exception as e:
        print(f"Erreur get_notifications: {e}")
        return jsonify({
            'status': 'error',
            'message': 'Erreur lors de la récupération des notifications'
        }), 500

@app.route('/patients', methods=['GET'])
@jwt_required()
def get_patients():
    """Récupérer les patients"""
    
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        
        cursor.execute('''
            SELECT 
                id, 
                patient_number, 
                name, 
                phone, 
                email, 
                created_at
            FROM patients 
            ORDER BY created_at DESC 
            LIMIT 50
        ''')
        
        patients = cursor.fetchall()
        
        # Convertir les dates en strings
        for patient in patients:
            if patient['created_at']:
                patient['created_at'] = patient['created_at'].strftime('%Y-%m-%d %H:%M:%S')
        
        cursor.close()
        conn.close()
        
        return jsonify({
            'status': 'success',
            'patients': patients
        })
        
    except Exception as e:
        print(f"Erreur get_patients: {e}")
        return jsonify({
            'status': 'error',
            'message': 'Erreur lors de la récupération des patients'
        }), 500

@app.route('/users', methods=['GET'])
@jwt_required()
def get_users():
    """Récupérer les utilisateurs"""
    
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        
        cursor.execute('''
            SELECT id, name, email, role 
            FROM users 
            WHERE role IN ('doctor', 'secretary', 'nurse')
            ORDER BY role, name
        ''')
        
        users = cursor.fetchall()
        
        cursor.close()
        conn.close()
        
        return jsonify({
            'status': 'success',
            'users': users
        })
        
    except Exception as e:
        print(f"Erreur get_users: {e}")
        return jsonify({
            'status': 'error',
            'message': 'Erreur lors de la récupération des utilisateurs'
        }), 500

@app.errorhandler(404)
def not_found(error):
    """Gestionnaire d'erreur 404"""
    return jsonify({
        'status': 'error',
        'message': 'Endpoint non trouvé'
    }), 404

@app.errorhandler(500)
def internal_error(error):
    """Gestionnaire d'erreur 500"""
    return jsonify({
        'status': 'error',
        'message': 'Erreur serveur interne'
    }), 500

if __name__ == '__main__':
    print("🚀 Démarrage du serveur corrigé")
    print("📡 Serveur disponible sur: http://localhost:5000")
    print("🔧 Endpoints disponibles:")
    print("   - GET  / (test)")
    print("   - POST /auth/login (connexion)")
    print("   - GET  /appointments (rendez-vous)")
    print("   - GET  /appointment-notifications (notifications)")
    print("   - GET  /patients (patients)")
    print("   - GET  /users (utilisateurs)")
    print("\n🎯 Comptes de test:")
    print("   - docteur@hopital.com / admin123")
    print("   - laura@gmail.com / admin123")
    print("   - infirmiere@hopital.com / admin123")
    
    app.run(debug=True, host='0.0.0.0', port=5000)
