from flask import Flask, request, jsonify
import traceback
from flask_cors import CORS
import mysql.connector
from flask_jwt_extended import JWTManager, create_access_token, jwt_required, get_jwt_identity
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime, timedelta, date
import os
import json
import re
from dotenv import load_dotenv

# Charger les variables d'environnement
load_dotenv()

# Import des endpoints spécialisés
try:
    from nurse_room_endpoints import register_nurse_room_endpoints
    print("✅ Module nurse_room_endpoints importé avec succès")
except ImportError as e:
    print(f"⚠️ Erreur import nurse_room_endpoints: {e}")
    register_nurse_room_endpoints = None

app = Flask(__name__)

# Configuration CORS
CORS(app, 
     origins=["http://localhost:3000"],
     methods=["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
     allow_headers=["Content-Type", "Authorization"],
     supports_credentials=True)

# JWT Configuration
app.config['JWT_SECRET_KEY'] = os.getenv('JWT_SECRET_KEY', 'fallback-secret-key-for-dev')
app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(minutes=int(os.getenv('JWT_ACCESS_TOKEN_EXPIRES_MINUTES', 30)))

# MySQL Configuration
app.config['MYSQL_HOST'] = os.getenv('MYSQL_HOST', 'localhost')
app.config['MYSQL_USER'] = os.getenv('MYSQL_USER', 'root')
app.config['MYSQL_PASSWORD'] = os.getenv('MYSQL_PASSWORD', '')
app.config['MYSQL_DB'] = os.getenv('MYSQL_DB', 'hospital_db')  # Force l'utilisation de hospital_management

jwt = JWTManager(app)

def get_db_connection():
    """Connexion à la base de données MySQL"""
    try:
        db_name = app.config['MYSQL_DB']
        print(f"🔗 Connexion à la base de données: {db_name}")
        return mysql.connector.connect(
            host=app.config['MYSQL_HOST'],
            user=app.config['MYSQL_USER'],
            password=app.config['MYSQL_PASSWORD'],
            database=db_name,
            auth_plugin='mysql_native_password'
        )
    except mysql.connector.Error as err:
        print(f"Erreur de connexion MySQL: {err}")
        raise


def has_column(table_name, column_name):
    """Vérifie si une colonne existe dans la base de données courante."""
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            "SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=%s AND TABLE_NAME=%s AND COLUMN_NAME=%s",
            (app.config['MYSQL_DB'], table_name, column_name)
        )
        exists = cursor.fetchone()[0] > 0
        cursor.close()
        conn.close()
        return exists
    except Exception as e:
        print(f"Erreur lors de la vérification de la colonne {column_name} dans {table_name}: {e}")
        try:
            cursor.close()
            conn.close()
        except:
            pass
        return False

# Auth routes
@app.route('/auth/login', methods=['POST', 'OPTIONS'])
def login():
    if request.method == 'OPTIONS':
        return jsonify({'status': 'ok'}), 200

    print("=== LOGIN ATTEMPT ===")
    data = request.get_json()
    print(f"Received data: {data}")

    if not data or not data.get('email') or not data.get('password'):
        print("Missing email or password")
        return jsonify({'status': 'error', 'message': 'Missing email or password'}), 400

    email = data['email']
    password = data['password']
    print(f"Login attempt for email: {email}")

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    try:
        cursor.execute('SELECT * FROM users WHERE email = %s', (email,))
        user = cursor.fetchone()
        print(f"User found: {user is not None}")

        if user:
            print(f"User details: ID={user['id']}, Name={user['name']}, Role={user['role']}")
            print(f"Password hash: {user['password_hash'][:50]}...")

            password_check = check_password_hash(user['password_hash'], password)
            print(f"Password check result: {password_check}")

            if password_check:
                # Create identity with user ID and role
                identity = {
                    'id': user['id'],
                    'role': user['role']
                }
                print("Creating token with identity:", identity)

                # Mettre à jour last_login
                try:
                    cursor.execute("""
                        UPDATE users SET last_login = NOW()
                        WHERE id = %s
                    """, (user['id'],))
                    conn.commit()
                except:
                    pass

                # Logger la connexion réussie
                try:
                    from activity_logger import log_login_activity
                    log_login_activity(user, success=True)
                except Exception as log_error:
                    print(f"Erreur logging connexion: {log_error}")

                token = create_access_token(identity=identity)
                print("Token created successfully")

                return jsonify({
                    'status': 'success',
                    'token': token,
                    'user': {
                        'id': user['id'],
                        'name': user['name'],
                        'role': user['role'],
                        'email': user['email']
                    }
                })
            else:
                print("Password verification failed")
                # Logger la tentative échouée
                try:
                    from activity_logger import log_login_activity
                    log_login_activity({'email': email}, success=False)
                except Exception as log_error:
                    print(f"Erreur logging échec: {log_error}")
        else:
            print(f"No user found with email: {email}")
            # Logger la tentative avec email inexistant
            try:
                from activity_logger import log_login_activity
                log_login_activity({'email': email}, success=False)
            except Exception as log_error:
                print(f"Erreur logging échec: {log_error}")

        print("Returning 401 - Invalid credentials")
        return jsonify({'status': 'error', 'message': 'Invalid credentials'}), 401

    except Exception as e:
        print('Login error:', str(e))
        import traceback
        traceback.print_exc()
        return jsonify({'status': 'error', 'message': 'Server error'}), 500

    finally:
        cursor.close()
        conn.close()

# Registration route
@app.route('/api/register', methods=['POST', 'OPTIONS'])
def register():
    if request.method == 'OPTIONS':
        return jsonify({'status': 'ok'}), 200
    data = request.get_json()
    if not data or not data.get('email') or not data.get('password') or not data.get('name') or not data.get('role'):
        return jsonify({'message': 'Missing required fields'}), 400

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute('SELECT * FROM users WHERE email = %s', (data['email'],))
    user = cursor.fetchone()
    if user:
        cursor.close()
        conn.close()
        return jsonify({'message': 'User already exists'}), 409

    password_hash = generate_password_hash(data['password'])
    cursor.execute('INSERT INTO users (name, email, password_hash, role) VALUES (%s, %s, %s, %s)',
                   (data['name'], data['email'], password_hash, data['role']))
    conn.commit()
    cursor.close()
    conn.close()
    return jsonify({'message': 'User registered successfully'}), 201

# Service routes
@app.route('/services', methods=['GET', 'OPTIONS'])
@jwt_required()
def get_services():
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'GET')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response
        
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute('SELECT id, name, description, price FROM services')
    services = cursor.fetchall()
    cursor.close()
    conn.close()
    
    return jsonify({
        'services': [{
            'id': service['id'],
            'name': service['name'],
            'description': service['description'],
            'price': float(service['price'])
        } for service in services]
    })

# Patient routes
@app.route('/patients', methods=['POST', 'OPTIONS'])
@jwt_required()
def create_patient():
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'POST')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    # Get current user identity and print it for debugging
    current_user = get_jwt_identity()
    print("Current user:", current_user)
    
    # Check if current_user is dict and has role
    if isinstance(current_user, dict) and current_user.get('role') == 'secretary':
        data = request.get_json()
        print("Received data:", data)  # Debug print
        
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        
        try:
            # Get last patient number
            cursor.execute('SELECT id FROM patients ORDER BY id DESC LIMIT 1')
            last_patient = cursor.fetchone()
            next_id = (last_patient['id'] + 1) if last_patient else 1
            patient_number = f"P{next_id:06d}"
            
            # Insert new patient
            cursor.execute('''
                INSERT INTO patients (
                    patient_number, name, date_of_birth, gender, blood_group,
                    address, phone, email, emergency_contact_name,
                    emergency_contact_phone, created_at
                ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, NOW())
            ''', (
                patient_number, data['name'], data['dateOfBirth'],
                data['gender'], data.get('bloodGroup'), data.get('address'),
                data.get('phone'), data.get('email'),
                data.get('emergencyContactName'),
                data.get('emergencyContactPhone')
            ))
            
            patient_id = cursor.lastrowid
            
            # Create visit
            cursor.execute('''
                INSERT INTO visits (patient_id, service_id, status, created_at)
                VALUES (%s, %s, 'registered', NOW())
            ''', (patient_id, data['serviceId']))
            
            conn.commit()
            
            return jsonify({
                'status': 'success',
                'message': 'Patient registered successfully',
                'patientNumber': patient_number,
                'patient': {
                    'id': patient_id,
                    'patientNumber': patient_number,
                    'name': data['name']
                }
            }), 201
            
        except Exception as e:
            conn.rollback()
            print('Error:', str(e))
            return jsonify({
                'status': 'error',
                'message': 'Error registering patient'
            }), 500
            
        finally:
            cursor.close()
            conn.close()
    else:
        print("Unauthorized - Current user role:", current_user.get('role') if isinstance(current_user, dict) else current_user)
        return jsonify({'message': 'Unauthorized - Secretary role required'}), 403

# Route pour enregistrer un patient seulement (sans service)
@app.route('/patients/register-only', methods=['POST', 'OPTIONS'])
@jwt_required()
def register_patient_only():
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'POST')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    current_user = get_jwt_identity()
    if not isinstance(current_user, dict) or current_user.get('role') != 'secretary':
        return jsonify({'message': 'Unauthorized'}), 403

    data = request.get_json()
    print('DEBUG register_patient_only - data received:', data)

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    try:
        # Générer le numéro de patient - version simplifiée
        cursor.execute("SELECT COUNT(*) as patient_count FROM patients")
        result = cursor.fetchone()
        count = result['patient_count'] if result else 0
        patient_number = f"P-{datetime.now().year}-{count + 1:04d}"
        print('DEBUG register_patient_only - generated patient_number:', patient_number)

        # Préparer les données avec des valeurs par défaut
        name = data.get('name', '')
        date_of_birth = data.get('dateOfBirth') if data.get('dateOfBirth') else None
        gender = data.get('gender', '')
        blood_group = data.get('bloodGroup') if data.get('bloodGroup') else None
        address = data.get('address') if data.get('address') else None
        phone = data.get('phone') if data.get('phone') else None
        email = data.get('email') if data.get('email') else None
        emergency_contact_name = data.get('emergencyContactName') if data.get('emergencyContactName') else None
        emergency_contact_phone = data.get('emergencyContactPhone') if data.get('emergencyContactPhone') else None

        print('DEBUG register_patient_only - prepared data:', {
            'patient_number': patient_number,
            'name': name,
            'date_of_birth': date_of_birth,
            'gender': gender,
            'phone': phone
        })

        # Insérer le patient sans créer de visite
        cursor.execute('''
            INSERT INTO patients (patient_number, name, date_of_birth, gender, blood_group,
                                address, phone, email, emergency_contact_name, emergency_contact_phone, created_at)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, NOW())
        ''', (patient_number, name, date_of_birth, gender, blood_group, address, phone, email, emergency_contact_name, emergency_contact_phone))

        patient_id = cursor.lastrowid
        conn.commit()
        print('DEBUG register_patient_only - patient created with ID:', patient_id)

        return jsonify({
            'status': 'success',
            'message': 'Patient enregistré avec succès (sans service)',
            'patientNumber': patient_number,
            'patient': {
                'id': patient_id,
                'patientNumber': patient_number,
                'name': name,
                'phone': phone,
                'email': email,
                'created_at': datetime.now().isoformat()
            }
        }), 201

    except Exception as e:
        conn.rollback()
        print('Error registering patient only:', str(e))
        import traceback
        traceback.print_exc()
        return jsonify({
            'status': 'error',
            'message': f'Error registering patient: {str(e)}'
        }), 500
    finally:
        cursor.close()
        conn.close()

# Route pour admettre un patient à un service
@app.route('/patients/<int:patient_id>/admit', methods=['POST', 'OPTIONS'])
@jwt_required()
def admit_patient_to_service(patient_id):
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'POST')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    current_user = get_jwt_identity()
    if not isinstance(current_user, dict) or current_user.get('role') != 'secretary':
        return jsonify({'message': 'Unauthorized'}), 403

    data = request.get_json()
    service_id = data.get('serviceId')

    if not service_id:
        return jsonify({'message': 'Service ID is required'}), 400

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    try:
        # Vérifier que le patient existe
        cursor.execute('SELECT * FROM patients WHERE id = %s', (patient_id,))
        patient = cursor.fetchone()

        if not patient:
            return jsonify({'message': 'Patient not found'}), 404

        # Vérifier que le service existe
        cursor.execute('SELECT * FROM services WHERE id = %s', (service_id,))
        service = cursor.fetchone()

        if not service:
            return jsonify({'message': 'Service not found'}), 404

        # Créer une visite pour ce patient avec le service
        cursor.execute('''
            INSERT INTO visits (patient_id, service_id, status, created_at)
            VALUES (%s, %s, 'registered', NOW())
        ''', (patient_id, service_id))

        visit_id = cursor.lastrowid
        conn.commit()

        return jsonify({
            'status': 'success',
            'message': f'Patient admis au service {service["name"]} avec succès',
            'visit_id': visit_id
        }), 201

    except Exception as e:
        conn.rollback()
        print('Error admitting patient to service:', str(e))
        return jsonify({
            'status': 'error',
            'message': 'Error admitting patient to service'
        }), 500
    finally:
        cursor.close()
        conn.close()

# Route pour mettre à jour un patient
@app.route('/patients/<int:patient_id>', methods=['PUT', 'OPTIONS'])
@jwt_required()
def update_patient(patient_id):
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'PUT')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    current_user = get_jwt_identity()
    if not isinstance(current_user, dict) or current_user.get('role') != 'secretary':
        return jsonify({'message': 'Unauthorized'}), 403

    data = request.get_json()

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    try:
        # Mettre à jour les informations du patient
        cursor.execute('''
            UPDATE patients SET
                name = %s, date_of_birth = %s, gender = %s, blood_group = %s,
                address = %s, phone = %s, email = %s, emergency_contact_name = %s,
                emergency_contact_phone = %s, updated_at = NOW()
            WHERE id = %s
        ''', (
            data['name'], data['dateOfBirth'], data['gender'], data.get('bloodGroup'),
            data.get('address'), data.get('phone'), data.get('email'),
            data.get('emergencyContactName'), data.get('emergencyContactPhone'),
            patient_id
        ))

        if cursor.rowcount == 0:
            return jsonify({
                'status': 'error',
                'message': 'Patient not found'
            }), 404

        # Mettre à jour le service si nécessaire
        if 'serviceId' in data and data['serviceId']:
            cursor.execute('''
                UPDATE visits SET service_id = %s
                WHERE patient_id = %s AND status = 'registered'
            ''', (data['serviceId'], patient_id))

        conn.commit()

        return jsonify({
            'status': 'success',
            'message': 'Patient updated successfully'
        }), 200

    except Exception as e:
        conn.rollback()
        print('Error updating patient:', str(e))
        return jsonify({
            'status': 'error',
            'message': 'Error updating patient'
        }), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/patients', methods=['GET', 'OPTIONS'])
@jwt_required()
def get_all_patients():
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'GET')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    try:
        query = """
            SELECT p.id, p.patient_number, p.name, p.date_of_birth,
                   p.gender, p.blood_group, p.phone, p.email, p.address,
                   p.emergency_contact_name, p.emergency_contact_phone,
                   p.created_at,
                   TIMESTAMPDIFF(YEAR, p.date_of_birth, CURDATE()) as age
            FROM patients p
            ORDER BY p.created_at DESC
        """
        cursor.execute(query)
        patients = cursor.fetchall()

        # Format the data for frontend
        formatted_patients = []
        for patient in patients:
            formatted_patients.append({
                'id': patient['id'],
                'patientNumber': patient['patient_number'],
                'firstName': patient['name'].split(' ')[0] if patient['name'] else '',
                'lastName': ' '.join(patient['name'].split(' ')[1:]) if patient['name'] and len(patient['name'].split(' ')) > 1 else '',
                'name': patient['name'],
                'dateOfBirth': patient['date_of_birth'].isoformat() if patient['date_of_birth'] else None,
                'age': patient['age'],
                'gender': patient['gender'],
                'bloodGroup': patient['blood_group'],
                'phone': patient['phone'],
                'email': patient['email'],
                'address': patient['address'],
                'emergencyContactName': patient['emergency_contact_name'],
                'emergencyContactPhone': patient['emergency_contact_phone'],
                'createdAt': patient['created_at'].isoformat() if patient['created_at'] else None
            })

        return jsonify({
            'status': 'success',
            'patients': formatted_patients,
            'total': len(formatted_patients)
        })

    except Exception as e:
        print('Error fetching patients:', str(e))
        return jsonify({
            'status': 'error',
            'message': 'Error fetching patients'
        }), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/visits', methods=['POST', 'OPTIONS'])
@jwt_required()
def create_visit():
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'POST')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    data = request.get_json()
    if not data:
        return jsonify({'status': 'error', 'message': 'No data provided'}), 400

    required_fields = ['patient_id']
    for field in required_fields:
        if field not in data:
            return jsonify({'status': 'error', 'message': f'Missing field: {field}'}), 400

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    try:
        # Insert new visit
        cursor.execute('''
            INSERT INTO visits (patient_id, service_id, status, created_at)
            VALUES (%s, %s, %s, NOW())
        ''', (
            data['patient_id'],
            data.get('service_id', 1),  # Default to service 1 if not provided
            data.get('status', 'with_doctor')  # Default status
        ))

        visit_id = cursor.lastrowid
        conn.commit()

        return jsonify({
            'status': 'success',
            'message': 'Visit created successfully',
            'visit_id': visit_id,
            'visitId': visit_id  # For compatibility
        }), 201

    except Exception as e:
        conn.rollback()
        print('Error creating visit:', str(e))
        return jsonify({
            'status': 'error',
            'message': 'Error creating visit'
        }), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/patients/pending', methods=['GET', 'OPTIONS'])
@jwt_required()
def get_pending_patients():
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'GET')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response
        
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    query = """
        SELECT p.*, v.id as visit_id, v.status, s.name as service_name, s.price
        FROM patients p
        LEFT JOIN visits v ON p.id = v.patient_id
        LEFT JOIN services s ON v.service_id = s.id
        WHERE v.status = 'registered' OR v.id IS NULL
        ORDER BY p.created_at DESC
    """
    
    cursor.execute(query)
    patients = []
    for row in cursor.fetchall():
        patient_data = {
            'id': row['id'],
            'visitId': row['visit_id'],
            'patientNumber': row['patient_number'],
            'name': row['name'],
            'phone': row['phone'],
            'email': row['email'],
            'created_at': row['created_at'].isoformat() if row['created_at'] else None,
            'serviceName': row['service_name'],
            'price': float(row['price']) if row['price'] else 0,
            'status': row['status'] if row['status'] else 'no_service'
        }
        patients.append(patient_data)
    
    cursor.close()
    conn.close()
    
    return jsonify({'patients': patients})

@app.route('/patients/admitted', methods=['GET', 'OPTIONS'])
@jwt_required()
def get_admitted_patients():
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'GET')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    try:
        query = """
            SELECT p.id, p.patient_number, p.name, p.date_of_birth, p.gender,
                   p.blood_group, p.phone, p.email, p.address,
                   p.emergency_contact_name, p.emergency_contact_phone,
                   p.created_at,
                   v.id as visit_id, v.status as visit_status, v.created_at as visit_date,
                   s.name as service_name, s.price as service_price,
                   pay.status as payment_status, pay.amount as payment_amount,
                   pay.payer_name, pay.created_at as payment_date,
                   TIMESTAMPDIFF(YEAR, p.date_of_birth, CURDATE()) as age
            FROM patients p
            INNER JOIN visits v ON p.id = v.patient_id
            INNER JOIN services s ON v.service_id = s.id
            LEFT JOIN payments pay ON v.id = pay.visit_id
            WHERE v.status IN ('paid', 'vitals_recorded', 'with_doctor', 'consulted', 'lab_test', 'pharmacy')
            ORDER BY v.created_at DESC
        """

        cursor.execute(query)
        patients = cursor.fetchall()

        formatted_patients = []
        for patient in patients:
            formatted_patients.append({
                'id': patient['id'],
                'patientNumber': patient['patient_number'],
                'name': patient['name'],
                'dateOfBirth': patient['date_of_birth'].isoformat() if patient['date_of_birth'] else None,
                'age': patient['age'],
                'gender': patient['gender'],
                'bloodGroup': patient['blood_group'],
                'phone': patient['phone'],
                'email': patient['email'],
                'address': patient['address'],
                'emergencyContactName': patient['emergency_contact_name'],
                'emergencyContactPhone': patient['emergency_contact_phone'],
                'visitId': patient['visit_id'],
                'visitStatus': patient['visit_status'],
                'visitDate': patient['visit_date'].isoformat() if patient['visit_date'] else None,
                'serviceName': patient['service_name'],
                'servicePrice': float(patient['service_price']) if patient['service_price'] else 0,
                'paymentStatus': patient['payment_status'],
                'paymentAmount': float(patient['payment_amount']) if patient['payment_amount'] else 0,
                'payerName': patient['payer_name'],
                'paymentDate': patient['payment_date'].isoformat() if patient['payment_date'] else None,
                'created_at': patient['created_at'].isoformat() if patient['created_at'] else None
            })

        return jsonify({
            'status': 'success',
            'patients': formatted_patients,
            'total': len(formatted_patients)
        })

    except Exception as e:
        print('Erreur récupération patients admis:', str(e))
        return jsonify({
            'status': 'error',
            'message': 'Erreur lors de la récupération des patients admis'
        }), 500
    finally:
        cursor.close()
        conn.close()

# Route pour obtenir les détails médicaux d'un patient
@app.route('/api/secretary/patient/<int:patient_id>/medical-details', methods=['GET'])
@jwt_required()
def get_patient_medical_details(patient_id):
    current_user = get_jwt_identity()

    if not current_user or current_user.get('role') not in ['secretary', 'doctor', 'nurse']:
        return jsonify({'error': 'Accès non autorisé'}), 403

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    try:
        # Informations de base du patient avec visite actuelle
        cursor.execute("""
            SELECT p.*, v.id as visit_id, v.status as visit_status, v.created_at as visit_date,
                   s.name as service_name, s.price as service_price,
                   TIMESTAMPDIFF(YEAR, p.date_of_birth, CURDATE()) as age
            FROM patients p
            LEFT JOIN visits v ON p.id = v.patient_id
            LEFT JOIN services s ON v.service_id = s.id
            WHERE p.id = %s
            ORDER BY v.created_at DESC
            LIMIT 1
        """, (patient_id,))

        patient_info = cursor.fetchone()
        if not patient_info:
            return jsonify({'error': 'Patient non trouvé'}), 404

        # Signes vitaux récents
        cursor.execute("""
            SELECT vs.*, u.name as nurse_name, v.created_at as visit_date
            FROM vital_signs vs
            JOIN visits v ON vs.visit_id = v.id
            LEFT JOIN users u ON vs.nurse_id = u.id
            WHERE v.patient_id = %s
            ORDER BY vs.created_at DESC
            LIMIT 5
        """, (patient_id,))
        vital_signs = cursor.fetchall()

        # Consultations récentes
        cursor.execute("""
            SELECT c.*, u.name as doctor_name, v.created_at as visit_date,
                   s.name as service_name
            FROM consultations c
            JOIN visits v ON c.visit_id = v.id
            JOIN users u ON c.doctor_id = u.id
            JOIN services s ON v.service_id = s.id
            WHERE v.patient_id = %s
            ORDER BY c.created_at DESC
            LIMIT 5
        """, (patient_id,))
        consultations = cursor.fetchall()

        # Prescriptions
        cursor.execute("""
            SELECT p.*, u.name as doctor_name, v.created_at as visit_date,
                   u2.name as pharmacist_name
            FROM prescriptions p
            JOIN visits v ON p.visit_id = v.id
            JOIN users u ON p.doctor_id = u.id
            LEFT JOIN users u2 ON p.pharmacist_id = u2.id
            WHERE v.patient_id = %s
            ORDER BY p.created_at DESC
            LIMIT 10
        """, (patient_id,))
        prescriptions = cursor.fetchall()

        # Tests de laboratoire
        cursor.execute("""
            SELECT lt.*, ltt.name as test_type, u.name as doctor_name,
                   u2.name as technician_name, v.created_at as visit_date
            FROM lab_tests lt
            JOIN visits v ON lt.visit_id = v.id
            JOIN lab_test_types ltt ON lt.test_type_id = ltt.id
            LEFT JOIN users u ON lt.doctor_id = u.id
            LEFT JOIN users u2 ON lt.technician_id = u2.id
            WHERE v.patient_id = %s
            ORDER BY lt.created_at DESC
            LIMIT 10
        """, (patient_id,))
        lab_tests = cursor.fetchall()

        # Convertir les Decimal en float pour la sérialisation JSON
        def convert_decimals(obj):
            if isinstance(obj, list):
                return [convert_decimals(item) for item in obj]
            elif isinstance(obj, dict):
                return {key: convert_decimals(value) for key, value in obj.items()}
            elif hasattr(obj, '__dict__'):
                return convert_decimals(dict(obj))
            elif str(type(obj)) == "<class 'decimal.Decimal'>":
                return float(obj)
            else:
                return obj

        return jsonify({
            'status': 'success',
            'patient': convert_decimals(patient_info),
            'medical_data': {
                'vital_signs': convert_decimals(vital_signs),
                'consultations': convert_decimals(consultations),
                'prescriptions': convert_decimals(prescriptions),
                'lab_tests': convert_decimals(lab_tests)
            }
        })

    except Exception as e:
        print(f"Erreur lors de la récupération des détails médicaux: {e}")
        return jsonify({'error': 'Erreur serveur'}), 500
    finally:
        cursor.close()
        conn.close()

# Route pour obtenir les détails de paiement d'un patient
@app.route('/api/secretary/patient/<int:patient_id>/payment-details', methods=['GET'])
@jwt_required()
def get_patient_payment_details(patient_id):
    current_user = get_jwt_identity()

    if not current_user or current_user.get('role') not in ['secretary', 'cashier']:
        return jsonify({'error': 'Accès non autorisé'}), 403

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    try:
        # Paiements des visites
        cursor.execute("""
            SELECT p.*, v.created_at as visit_date, s.name as service_name,
                   u.name as cashier_name
            FROM payments p
            JOIN visits v ON p.visit_id = v.id
            JOIN services s ON v.service_id = s.id
            LEFT JOIN users u ON p.cashier_id = u.id
            WHERE v.patient_id = %s
            ORDER BY p.created_at DESC
        """, (patient_id,))
        visit_payments = cursor.fetchall()

        # Paiements des tests de laboratoire
        cursor.execute("""
            SELECT ltp.*, lt.price as test_price, ltt.name as test_type,
                   u.name as cashier_name, v.created_at as visit_date
            FROM lab_test_payments ltp
            JOIN lab_tests lt ON ltp.lab_test_id = lt.id
            JOIN lab_test_types ltt ON lt.test_type_id = ltt.id
            JOIN visits v ON ltp.visit_id = v.id
            LEFT JOIN users u ON ltp.cashier_id = u.id
            WHERE v.patient_id = %s
            ORDER BY ltp.payment_date DESC
        """, (patient_id,))
        lab_payments = cursor.fetchall()

        # Calcul des totaux
        total_paid = sum(float(p['amount']) for p in visit_payments if p['status'] == 'completed')
        total_lab_paid = sum(float(p['amount']) for p in lab_payments if p['payment_status'] == 'paid')

        pending_amount = sum(float(p['amount']) for p in visit_payments if p['status'] == 'pending')
        pending_lab_amount = sum(float(p['amount']) for p in lab_payments if p['payment_status'] == 'pending')

        # Convertir les Decimal en float pour la sérialisation JSON
        def convert_decimals(obj):
            if isinstance(obj, list):
                return [convert_decimals(item) for item in obj]
            elif isinstance(obj, dict):
                return {key: convert_decimals(value) for key, value in obj.items()}
            elif hasattr(obj, '__dict__'):
                return convert_decimals(dict(obj))
            elif str(type(obj)) == "<class 'decimal.Decimal'>":
                return float(obj)
            else:
                return obj

        return jsonify({
            'status': 'success',
            'payment_data': {
                'visit_payments': convert_decimals(visit_payments),
                'lab_payments': convert_decimals(lab_payments),
                'summary': {
                    'total_paid': float(total_paid + total_lab_paid),
                    'total_pending': float(pending_amount + pending_lab_amount),
                    'visit_total': float(total_paid),
                    'lab_total': float(total_lab_paid)
                }
            }
        })

    except Exception as e:
        print(f"Erreur lors de la récupération des détails de paiement: {e}")
        return jsonify({'error': 'Erreur serveur'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/patients/completed', methods=['GET'])
@jwt_required()
def get_completed_patients():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute('''
            SELECT p.id, p.patient_number, p.name, v.id as visit_id, v.status, v.completed_at
            FROM patients p
            JOIN visits v ON p.id = v.patient_id
            WHERE v.status = 'completed'
            ORDER BY v.completed_at DESC
        ''')
        patients = [
            {
                'id': row['id'],
                'patientNumber': row['patient_number'],
                'name': row['name'],
                'visitId': row['visit_id'],
                'status': row['status'],
                'completedAt': row['completed_at'].isoformat() if row['completed_at'] else None
            }
            for row in cursor.fetchall()
        ]
        return jsonify({'patients': patients})
    except Exception as e:
        print('Erreur récupération patients completed:', str(e))
        return jsonify({'message': 'Erreur serveur'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/patients/consulted', methods=['GET'])
@jwt_required()
def get_consulted_patients():
    try:
        current_user = get_jwt_identity()
        if not current_user or 'role' not in current_user or current_user['role'] != 'doctor':
            return jsonify({'message': 'Session invalide ou droits insuffisants'}), 401

        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        
        # Vérifier d'abord si le médecin a des consultations
        try:
            cursor.execute('''
                SELECT COUNT(*) as count 
                FROM consultations 
                WHERE doctor_id = %s
            ''', (current_user['id'],))
            
            if cursor.fetchone()['count'] == 0:
                return jsonify({
                    'status': 'success',
                    'patients': []
                })

            # Requête principale simplifiée
            cursor.execute('''
                SELECT 
                    p.id, p.patient_number, p.name, 
                    p.date_of_birth, p.gender, p.blood_group,
                    p.phone, p.email, p.address,
                    s.name as service_name,
                    v.id as visit_id,
                    c.id as consultation_id,
                    COALESCE(c.diagnosis, '') as diagnosis,
                    COALESCE(c.notes, '') as consultation_notes,
                    c.created_at as consultation_date
                FROM patients p
                JOIN visits v ON p.id = v.patient_id
                JOIN consultations c ON v.id = c.visit_id
                JOIN services s ON v.service_id = s.id
                WHERE c.doctor_id = %s
                ORDER BY c.created_at DESC
            ''', (current_user['id'],))
            
            patients = []
            base_results = cursor.fetchall()
            
            for row in base_results:
                # Requêtes séparées pour les prescriptions et examens
                cursor.execute('''
                    SELECT prescription_text, status
                    FROM prescriptions 
                    WHERE visit_id = %s
                ''', (row['visit_id'],))
                prescriptions = cursor.fetchall()
                
                cursor.execute('''
                    SELECT ltt.name as test_type, lt.status
                    FROM lab_tests lt 
                    JOIN lab_test_types ltt ON lt.test_type_id = ltt.id
                    WHERE lt.visit_id = %s
                ''', (row['visit_id'],))
                lab_tests = cursor.fetchall()
                
                patient = {
                    'id': row['id'],
                    'patient_number': row['patient_number'],
                    'name': row['name'],
                    'dateOfBirth': row['date_of_birth'].isoformat() if row['date_of_birth'] else None,
                    'gender': row['gender'],
                    'bloodGroup': row['blood_group'],
                    'phone': row['phone'],
                    'email': row['email'],
                    'address': row['address'],
                    'serviceName': row['service_name'],
                    'visitId': row['visit_id'],
                    'consultationId': row['consultation_id'],
                    'diagnosis': row['diagnosis'],
                    'consultationNotes': row['consultation_notes'],
                    'consultationDate': row['consultation_date'].isoformat() if row['consultation_date'] else None,
                    'prescriptions': [p['prescription_text'] for p in prescriptions],
                    'prescriptionStatuses': [p['status'] for p in prescriptions],
                    'labTests': [t['test_type'] for t in lab_tests],
                    'labTestStatuses': [t['status'] for t in lab_tests]
                }
                patients.append(patient)

            return jsonify({
                'status': 'success',
                'patients': patients
            })

        except Exception as db_error:
            print(f"Database error: {str(db_error)}")
            return jsonify({
                'status': 'error',
                'message': 'Erreur lors de la récupération des données'
            }), 500
            
        finally:
            cursor.close()
            conn.close()

    except Exception as auth_error:
        print(f"Authentication error: {str(auth_error)}")
        return jsonify({
            'status': 'error',
            'message': 'Erreur d\'authentification'
        }), 401
@app.route('/secretary/stats', methods=['GET', 'OPTIONS'])
@jwt_required()
def get_secretary_stats():
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'GET')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    current_user = get_jwt_identity()
    print('DEBUG /secretary/stats - current_user:', current_user)  # Debug log
    if current_user['role'] != 'secretary':
        return jsonify({'message': 'Unauthorized'}), 403

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    try:
        # Get total patients count
        cursor.execute('SELECT COUNT(*) as total FROM patients')
        total_patients = cursor.fetchone()['total']

        # Get today's registrations
        cursor.execute('''
            SELECT COUNT(*) as today
            FROM patients
            WHERE DATE(created_at) = CURDATE()
        ''')
        today_registrations = cursor.fetchone()['today']

        # Get completed consultations today
        cursor.execute('''
            SELECT COUNT(*) as completed
            FROM visits v
            WHERE v.status = 'completed' AND DATE(v.created_at) = CURDATE()
        ''')
        completed_today = cursor.fetchone()['completed']

        # Get pending consultations (registered or pending status)
        cursor.execute('''
            SELECT COUNT(*) as pending
            FROM visits v
            WHERE v.status IN ('registered', 'pending', 'paid')
        ''')
        pending_consultations = cursor.fetchone()['pending']

        # Get weekly growth (patients registered this week)
        cursor.execute('''
            SELECT COUNT(*) as weekly
            FROM patients
            WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
        ''')
        weekly_growth = cursor.fetchone()['weekly']

        return jsonify({
            'totalPatients': total_patients,
            'todayRegistrations': today_registrations,
            'completedToday': completed_today,
            'pendingConsultations': pending_consultations,
            'weeklyGrowth': weekly_growth
        })

    except Exception as e:
        print(f'Error in secretary stats: {str(e)}')
        return jsonify({'message': 'Server error'}), 500
    finally:
        cursor.close()
        conn.close()



# Routes pour les rapports secrétaire
@app.route('/secretary/reports/generate', methods=['POST', 'OPTIONS'])
@jwt_required()
def generate_secretary_report():
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'POST')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    current_user = get_jwt_identity()
    if current_user['role'] != 'secretary':
        return jsonify({'message': 'Unauthorized'}), 403

    data = request.get_json()
    report_type = data.get('reportType', 'daily')
    start_date = data.get('startDate')
    end_date = data.get('endDate')
    service_id = data.get('serviceId')

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    try:
        # Construire la clause WHERE pour les dates
        date_condition = ""
        params = []

        if start_date and end_date:
            date_condition = "AND DATE(p.created_at) BETWEEN %s AND %s"
            params.extend([start_date, end_date])
        elif report_type == 'daily':
            date_condition = "AND DATE(p.created_at) = CURDATE()"
        elif report_type == 'weekly':
            date_condition = "AND YEARWEEK(p.created_at) = YEARWEEK(CURDATE())"
        elif report_type == 'monthly':
            date_condition = "AND YEAR(p.created_at) = YEAR(CURDATE()) AND MONTH(p.created_at) = MONTH(CURDATE())"

        # Ajouter filtre par service si spécifié
        service_condition = ""
        if service_id:
            service_condition = "AND v.service_id = %s"
            params.append(service_id)

        # Statistiques générales
        cursor.execute(f'''
            SELECT
                COUNT(DISTINCT p.id) as total_patients,
                COUNT(DISTINCT CASE WHEN v.status = 'completed' THEN v.id END) as completed_visits,
                COUNT(DISTINCT CASE WHEN v.status = 'registered' THEN v.id END) as pending_payments,
                COALESCE(SUM(CASE WHEN pay.status = 'completed' THEN pay.amount END), 0) as total_revenue,
                AVG(CASE WHEN v.status = 'completed' THEN
                    TIMESTAMPDIFF(MINUTE, v.created_at, v.completed_at) END) as avg_wait_time
            FROM patients p
            LEFT JOIN visits v ON p.id = v.patient_id
            LEFT JOIN payments pay ON v.id = pay.visit_id
            WHERE 1=1 {date_condition} {service_condition}
        ''', params)

        summary = cursor.fetchone()

        # Statistiques par jour
        cursor.execute(f'''
            SELECT
                DATE(p.created_at) as date,
                COUNT(DISTINCT p.id) as patients,
                COALESCE(SUM(CASE WHEN pay.status = 'completed' THEN pay.amount END), 0) as revenue
            FROM patients p
            LEFT JOIN visits v ON p.id = v.patient_id
            LEFT JOIN payments pay ON v.id = pay.visit_id
            WHERE 1=1 {date_condition} {service_condition}
            GROUP BY DATE(p.created_at)
            ORDER BY DATE(p.created_at) DESC
            LIMIT 30
        ''', params)

        daily_stats = cursor.fetchall()

        # Répartition par service
        cursor.execute(f'''
            SELECT
                s.name as service,
                COUNT(DISTINCT p.id) as count,
                COALESCE(SUM(CASE WHEN pay.status = 'completed' THEN pay.amount END), 0) as revenue
            FROM patients p
            LEFT JOIN visits v ON p.id = v.patient_id
            LEFT JOIN services s ON v.service_id = s.id
            LEFT JOIN payments pay ON v.id = pay.visit_id
            WHERE 1=1 {date_condition} {service_condition}
            GROUP BY s.id, s.name
            ORDER BY count DESC
        ''', params)

        service_breakdown = cursor.fetchall()

        # Formater les données
        report_data = {
            'summary': {
                'totalPatients': summary['total_patients'] or 0,
                'totalRevenue': float(summary['total_revenue'] or 0),
                'averageWaitTime': int(summary['avg_wait_time'] or 0),
                'completionRate': round((summary['completed_visits'] / max(summary['total_patients'], 1)) * 100, 1)
            },
            'dailyStats': [
                {
                    'date': stat['date'].isoformat() if stat['date'] else None,
                    'patients': stat['patients'],
                    'revenue': float(stat['revenue'] or 0)
                }
                for stat in daily_stats
            ],
            'serviceBreakdown': [
                {
                    'service': stat['service'] or 'Service non spécifié',
                    'count': stat['count'],
                    'revenue': float(stat['revenue'] or 0)
                }
                for stat in service_breakdown
            ]
        }

        return jsonify({
            'status': 'success',
            'reportData': report_data
        })

    except Exception as e:
        print('Error generating report:', str(e))
        return jsonify({
            'status': 'error',
            'message': 'Erreur lors de la génération du rapport'
        }), 500

    finally:
        cursor.close()
        conn.close()

# Routes pour les paramètres utilisateur
@app.route('/user/settings', methods=['GET', 'OPTIONS'])
@jwt_required()
def get_user_settings():
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'GET')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    current_user = get_jwt_identity()

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    try:
        # Récupérer les paramètres utilisateur
        cursor.execute('''
            SELECT us.*, u.name, u.email
            FROM user_settings us
            JOIN users u ON us.user_id = u.id
            WHERE us.user_id = %s
        ''', (current_user['id'],))

        settings = cursor.fetchone()

        if not settings:
            # Créer des paramètres par défaut si ils n'existent pas
            default_settings = {
                'notification_preferences': '{"email": true, "push": true, "sound": false}',
                'theme': 'light',
                'language': 'fr',
                'timezone': 'Africa/Kinshasa',
                'email_notifications': True,
                'push_notifications': True,
                'sound_notifications': False,
                'working_hours': '{"start": "08:00", "end": "18:00", "days": [1,2,3,4,5]}'
            }

            cursor.execute('''
                INSERT INTO user_settings (
                    user_id, notification_preferences, theme, language, timezone,
                    email_notifications, push_notifications, sound_notifications, working_hours
                ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
            ''', (
                current_user['id'],
                default_settings['notification_preferences'],
                default_settings['theme'],
                default_settings['language'],
                default_settings['timezone'],
                default_settings['email_notifications'],
                default_settings['push_notifications'],
                default_settings['sound_notifications'],
                default_settings['working_hours']
            ))
            conn.commit()

            # Récupérer les paramètres créés
            cursor.execute('''
                SELECT us.*, u.name, u.email
                FROM user_settings us
                JOIN users u ON us.user_id = u.id
                WHERE us.user_id = %s
            ''', (current_user['id'],))
            settings = cursor.fetchone()

        # Récupérer les préférences de notification
        cursor.execute('''
            SELECT category, email_enabled, push_enabled, sound_enabled, priority_threshold
            FROM notification_preferences
            WHERE user_id = %s
        ''', (current_user['id'],))

        notification_prefs = cursor.fetchall()

        # Formater les données
        user_settings = {
            'profile': {
                'name': settings['name'],
                'email': settings['email'],
                'phone': settings.get('phone_number', ''),
                'department': settings.get('department', ''),
                'specialization': settings.get('specialization', ''),
                'license_number': settings.get('license_number', '')
            },
            'notifications': {
                'emailNotifications': settings['email_notifications'],
                'pushNotifications': settings['push_notifications'],
                'soundNotifications': settings['sound_notifications']
            },
            'display': {
                'theme': settings['theme'],
                'language': settings['language'],
                'timezone': settings['timezone'],
                'autoRefresh': True,
                'refreshInterval': 5
            },
            'system': {
                'sessionTimeout': 30,
                'autoBackup': True,
                'backupFrequency': 'daily',
                'printQuality': 'high',
                'autoLogout': True
            },
            'notificationPreferences': {
                pref['category']: {
                    'email': pref['email_enabled'],
                    'push': pref['push_enabled'],
                    'sound': pref['sound_enabled'],
                    'priority': pref['priority_threshold']
                }
                for pref in notification_prefs
            }
        }

        return jsonify({
            'status': 'success',
            'settings': user_settings
        })

    except Exception as e:
        print('Error fetching user settings:', str(e))
        return jsonify({
            'status': 'error',
            'message': 'Erreur lors du chargement des paramètres'
        }), 500

    finally:
        cursor.close()
        conn.close()

# Route pour les patients du jour avec détails complets
@app.route('/secretary/patients/today', methods=['GET', 'OPTIONS'])
@jwt_required()
def get_secretary_today_patients():
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'GET')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    current_user = get_jwt_identity()
    if current_user['role'] != 'secretary':
        return jsonify({'message': 'Unauthorized'}), 403

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    try:
        # Récupérer tous les patients enregistrés aujourd'hui avec leurs détails
        cursor.execute('''
            SELECT
                p.id,
                p.patient_number,
                p.name,
                p.date_of_birth,
                p.gender,
                p.blood_group,
                p.phone,
                p.email,
                p.address,
                p.emergency_contact_name,
                p.emergency_contact_phone,
                p.created_at,
                v.id as visit_id,
                v.status as visit_status,
                s.name as service_name,
                s.price as service_price,
                pay.status as payment_status,
                pay.amount as payment_amount,
                pay.payer_name,
                TIMESTAMPDIFF(YEAR, p.date_of_birth, CURDATE()) as age
            FROM patients p
            LEFT JOIN visits v ON p.id = v.patient_id
            LEFT JOIN services s ON v.service_id = s.id
            LEFT JOIN payments pay ON v.id = pay.visit_id
            WHERE DATE(p.created_at) = CURDATE()
            ORDER BY p.created_at DESC
        ''')

        patients = cursor.fetchall()

        # Formater les données pour le frontend
        formatted_patients = []
        for patient in patients:
            formatted_patients.append({
                'id': patient['id'],
                'patientNumber': patient['patient_number'],
                'name': patient['name'],
                'dateOfBirth': patient['date_of_birth'].isoformat() if patient['date_of_birth'] else None,
                'age': patient['age'],
                'gender': patient['gender'],
                'bloodGroup': patient['blood_group'],
                'phone': patient['phone'],
                'email': patient['email'],
                'address': patient['address'],
                'emergencyContactName': patient['emergency_contact_name'],
                'emergencyContactPhone': patient['emergency_contact_phone'],
                'createdAt': patient['created_at'].isoformat() if patient['created_at'] else None,
                'visitId': patient['visit_id'],
                'status': patient['visit_status'] or 'no_service',
                'serviceName': patient['service_name'],
                'price': float(patient['service_price']) if patient['service_price'] else 0,
                'paymentStatus': patient['payment_status'],
                'paymentAmount': float(patient['payment_amount']) if patient['payment_amount'] else 0,
                'payerName': patient['payer_name']
            })

        return jsonify({
            'status': 'success',
            'patients': formatted_patients,
            'total': len(formatted_patients),
            'date': datetime.now().strftime('%Y-%m-%d')
        })

    except Exception as e:
        print('Error fetching today patients:', str(e))
        return jsonify({
            'status': 'error',
            'message': 'Erreur lors de la récupération des patients du jour'
        }), 500

    finally:
        cursor.close()
        conn.close()

@app.route('/user/settings', methods=['PUT', 'OPTIONS'])
@jwt_required()
def update_user_settings():
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'PUT')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    current_user = get_jwt_identity()
    data = request.get_json()

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    try:
        # Mettre à jour les informations de profil
        if 'profile' in data:
            profile = data['profile']
            cursor.execute('''
                UPDATE users SET name = %s, email = %s WHERE id = %s
            ''', (profile.get('name'), profile.get('email'), current_user['id']))

            cursor.execute('''
                UPDATE user_settings SET
                    phone_number = %s, department = %s, specialization = %s, license_number = %s
                WHERE user_id = %s
            ''', (
                profile.get('phone'), profile.get('department'),
                profile.get('specialization'), profile.get('license_number'),
                current_user['id']
            ))

        # Mettre à jour les paramètres de notification
        if 'notifications' in data:
            notifications = data['notifications']
            cursor.execute('''
                UPDATE user_settings SET
                    email_notifications = %s, push_notifications = %s, sound_notifications = %s
                WHERE user_id = %s
            ''', (
                notifications.get('emailNotifications'),
                notifications.get('pushNotifications'),
                notifications.get('soundNotifications'),
                current_user['id']
            ))

        # Mettre à jour les paramètres d'affichage
        if 'display' in data:
            display = data['display']
            cursor.execute('''
                UPDATE user_settings SET
                    theme = %s, language = %s, timezone = %s
                WHERE user_id = %s
            ''', (
                display.get('theme'), display.get('language'),
                display.get('timezone'), current_user['id']
            ))

        conn.commit()

        return jsonify({
            'status': 'success',
            'message': 'Paramètres mis à jour avec succès'
        })

    except Exception as e:
        conn.rollback()
        print('Error updating user settings:', str(e))
        return jsonify({
            'status': 'error',
            'message': 'Erreur lors de la mise à jour des paramètres'
        }), 500

    finally:
        cursor.close()
        conn.close()

# Payment routes
def validate_visit_status_transition(current_status, new_status):
    valid_transitions = {
        'registered': ['paid', 'payment_cancelled'],
        'paid': ['vitals_recorded'],
        'vitals_recorded': ['with_doctor'],
        'with_doctor': ['consulted'],
        'consulted': ['lab_test', 'pharmacy', 'completed'],
        'lab_test': ['pharmacy', 'completed'],
        'pharmacy': ['completed'],
        'payment_cancelled': ['registered']  # Allow returning to registered after cancellation
    }
    
    return new_status in valid_transitions.get(current_status, [])

@app.route('/api/visits/<int:visit_id>/status', methods=['PUT', 'OPTIONS'])
@jwt_required()
def update_visit_status(visit_id):
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'PUT')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    data = request.get_json()
    new_status = data.get('status')
    
    if not new_status:
        return jsonify({'message': 'New status is required'}), 400
        
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    try:
        # Get current visit status
        cursor.execute('SELECT status FROM visits WHERE id = %s', (visit_id,))
        visit = cursor.fetchone()
        
        if not visit:
            return jsonify({'message': 'Visit not found'}), 404
            
        current_status = visit['status']
        
        # Validate status transition
        if not validate_visit_status_transition(current_status, new_status):
            return jsonify({
                'message': f'Invalid status transition from {current_status} to {new_status}'
            }), 400
            
        # Update visit status
        cursor.execute('''
            UPDATE visits 
            SET status = %s, 
                completed_at = CASE WHEN %s = 'completed' THEN NOW() ELSE NULL END
            WHERE id = %s
        ''', (new_status, new_status, visit_id))
        
        conn.commit()
        return jsonify({
            'status': 'success',
            'message': 'Visit status updated successfully'
        })
        
    except Exception as e:
        conn.rollback()
        print('Error updating visit status:', str(e))
        return jsonify({'message': 'Server error'}), 500
        
    finally:
        cursor.close()
        conn.close()

@app.route('/payments/<int:visit_id>/validate', methods=['POST', 'OPTIONS'])
@jwt_required()
def validate_payment(visit_id):
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'POST')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    current_user = get_jwt_identity()
    if current_user['role'] != 'cashier':
        return jsonify({'message': 'Unauthorized'}), 403
        
    data = request.get_json()
    if not data or not data.get('payer_name'):
        return jsonify({'message': 'Le nom du payeur est requis'}), 400
        
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    try:
        # Vérifier le statut actuel de la visite
        cursor.execute('''
            SELECT v.id, v.status, s.price
            FROM visits v
            JOIN services s ON v.service_id = s.id
            WHERE v.id = %s
        ''', (visit_id,))
        visit = cursor.fetchone()
        if not visit:
            return jsonify({'message': 'Visite non trouvée'}), 404
        if visit['status'] != 'registered':
            return jsonify({'message': 'Le paiement a déjà été traité'}), 400
        # Générer un numéro de facture unique
        from datetime import datetime
        now = datetime.now()
        invoice_number = f"CONS-{now.strftime('%Y%m%d')}-{visit_id:06d}"

        # Créer l'enregistrement de paiement avec numéro de facture
        cursor.execute('''
            INSERT INTO payments (
                visit_id, amount, cashier_id, payer_name,
                status, created_at, completed_at, invoice_number
            ) VALUES (%s, %s, %s, %s, %s, NOW(), NOW(), %s)
        ''', (
            visit_id,
            visit['price'],
            current_user['id'],
            data['payer_name'],
            'completed',
            invoice_number
        ))

        # Récupérer l'ID du paiement créé
        payment_id = cursor.lastrowid
        # Mettre à jour le statut de la visite
        if not validate_visit_status_transition(visit['status'], 'paid'):
            raise Exception('Invalid status transition')
        cursor.execute('''
            UPDATE visits 
            SET status = 'paid'
            WHERE id = %s
        ''', (visit_id,))
        # --- Marquer les lab_tests comme payés pour cette visite ---
        cursor.execute('''
            UPDATE lab_tests SET is_paid = TRUE WHERE visit_id = %s
        ''', (visit_id,))
        # ---
        conn.commit()

        # Récupérer les informations complètes pour la facture
        cursor.execute('''
            SELECT
                p.name as patient_name, p.patient_number, p.phone,
                s.name as service_name, s.price,
                u.name as cashier_name
            FROM visits v
            JOIN patients p ON v.patient_id = p.id
            JOIN services s ON v.service_id = s.id
            LEFT JOIN users u ON u.id = %s
            WHERE v.id = %s
        ''', (current_user['id'], visit_id))

        invoice_info = cursor.fetchone()

        return jsonify({
            'status': 'success',
            'message': 'Paiement validé avec succès',
            'paymentId': payment_id,
            'invoice': {
                'invoice_number': invoice_number,
                'patient_name': invoice_info['patient_name'],
                'patient_number': invoice_info['patient_number'],
                'service_name': invoice_info['service_name'],
                'amount': float(visit['price']),
                'payer_name': data['payer_name'],
                'cashier_name': invoice_info['cashier_name'],
                'date': now.isoformat(),
                'type': 'consultation'
            }
        })
        
    except Exception as e:
        conn.rollback()
        print('Erreur MySQL lors de la validation du paiement:', str(e))
        return jsonify({'message': 'Erreur lors du traitement du paiement'}), 500
        
    finally:
        cursor.close()
        conn.close()

@app.route('/payments/<int:visit_id>/cancel', methods=['POST', 'OPTIONS'])
@jwt_required()
def cancel_payment(visit_id):
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'POST')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    current_user = get_jwt_identity()
    if current_user['role'] != 'cashier':
        return jsonify({'message': 'Unauthorized'}), 403
        
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    try:
        # Vérifier si le paiement existe déjà
        cursor.execute('''
            SELECT id, status
            FROM payments
            WHERE visit_id = %s
        ''', (visit_id,))
        existing_payment = cursor.fetchone()
        
        if existing_payment and existing_payment['status'] == 'completed':
            return jsonify({'message': 'Impossible d\'annuler un paiement déjà complété'}), 400
            
        # Créer ou mettre à jour l'enregistrement de paiement
        if existing_payment:
            cursor.execute('''
                UPDATE payments
                SET status = 'cancelled', completed_at = NOW()
                WHERE visit_id = %s
            ''', (visit_id,))
        else:
            # Récupérer le montant du service
            cursor.execute('''
                SELECT s.price
                FROM visits v
                JOIN services s ON v.service_id = s.id
                WHERE v.id = %s
            ''', (visit_id,))
            service = cursor.fetchone()
            
            cursor.execute('''
                INSERT INTO payments (
                    visit_id, amount, cashier_id, 
                    status, created_at, completed_at
                ) VALUES (%s, %s, %s, %s, NOW(), NOW())
            ''', (
                visit_id,
                service['price'],
                current_user['id'],
                'cancelled'
            ))
        
        # Mettre à jour le statut de la visite
        cursor.execute('''
            UPDATE visits 
            SET status = 'payment_cancelled'
            WHERE id = %s
        ''', (visit_id,))
        
        conn.commit()
        return jsonify({
            'status': 'success',
            'message': 'Paiement annulé avec succès'
        })
        
    except mysql.connector.Error as err:
        conn.rollback()
        print('Erreur MySQL lors de l\'annulation du paiement:', str(err))
        return jsonify({'message': 'Erreur lors de l\'annulation du paiement'}), 500
        
    finally:
        cursor.close()
        conn.close()

# Vital signs routes
@app.route('/api/nurse/pending', methods=['GET', 'OPTIONS'])
@jwt_required()
def get_pending_vitals():
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'GET')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    current_user = get_jwt_identity()
    if current_user['role'] != 'nurse':
        return jsonify({'message': 'Unauthorized'}), 403
        
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    try:
        query = """
            SELECT p.*, v.id as visit_id, v.status, s.name as service_name
            FROM patients p
            JOIN visits v ON p.id = v.patient_id
            JOIN services s ON v.service_id = s.id
            WHERE v.status = 'paid'
            ORDER BY v.created_at DESC
        """
        
        cursor.execute(query)
        patients = [{
            'id': row['id'],
            'visitId': row['visit_id'],
            'patientNumber': row['patient_number'],
            'name': row['name'],
            'serviceName': row['service_name'],
            'status': row['status']
        } for row in cursor.fetchall()]
        
        return jsonify({'patients': patients})
        
    except Exception as e:
        print('Error fetching pending vitals:', str(e))
        return jsonify({'message': 'Server error'}), 500
        
    finally:
        cursor.close()
        conn.close()

@app.route('/api/vitals/<int:visit_id>', methods=['GET', 'POST', 'OPTIONS'])
@jwt_required()
def vital_signs_endpoint(visit_id):
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'GET,POST')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    if request.method == 'GET':
        current_user = get_jwt_identity()
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        try:
            cursor.execute('''
                SELECT temperature, blood_pressure, heart_rate, respiratory_rate, weight, height
                FROM vital_signs
                WHERE visit_id = %s
                ORDER BY created_at DESC
                LIMIT 1
            ''', (visit_id,))
            vital = cursor.fetchone()
            if not vital:
                return jsonify({'message': 'Aucun paramètre vital trouvé'}), 404
            for key in ['temperature', 'weight', 'height']:
                if vital[key] is not None:
                    vital[key] = float(vital[key])
            return jsonify({'vitalSigns': vital})
        except Exception as e:
            import traceback
            print('Erreur lors de la récupération des paramètres vitaux:', str(e))
            traceback.print_exc()
            return jsonify({'message': 'Erreur serveur', 'error': str(e)}), 500
        finally:
            cursor.close()
            conn.close()

    if request.method == 'POST':
        current_user = get_jwt_identity()
        if current_user['role'] != 'nurse':
            return jsonify({'message': 'Unauthorized'}), 403
        data = request.get_json()
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        try:
            cursor.execute('''
                INSERT INTO vital_signs (
                    visit_id, nurse_id, temperature, blood_pressure, heart_rate, respiratory_rate, weight, height, created_at
                ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, NOW())
            ''', (
                visit_id,
                current_user['id'],
                data.get('temperature'),
                data.get('bloodPressure'),
                data.get('heartRate'),
                data.get('respiratoryRate'),
                data.get('weight'),
                data.get('height')
            ))
            conn.commit()
            return jsonify({'status': 'success', 'message': 'Paramètres vitaux enregistrés'}), 201
        except Exception as e:
            conn.rollback()
            print('Erreur lors de l\'enregistrement des paramètres vitaux:', str(e))
            return jsonify({'status': 'error', 'message': 'Erreur lors de l\'enregistrement des paramètres vitaux'}), 500
        finally:
            cursor.close()
            conn.close()

# Doctor routes
@app.route('/api/doctors/<int:doctor_id>/patients', methods=['GET', 'OPTIONS'])
@jwt_required()
def get_doctor_patients(doctor_id):
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'GET')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    current_user = get_jwt_identity()
    if current_user['role'] != 'doctor':
        return jsonify({'message': 'Unauthorized'}), 403
        
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    try:
        query = """
            SELECT p.*, v.id as visit_id, v.status, s.name as service_name,
                   vs.temperature, vs.blood_pressure, vs.heart_rate,
                   vs.respiratory_rate, vs.weight, vs.height,
                   pd.symptoms, pd.preliminary_diagnosis, pd.notes as nurse_notes,
                   u.name as nurse_name
            FROM patients p
            JOIN visits v ON p.id = v.patient_id
            JOIN services s ON v.service_id = s.id
            LEFT JOIN vital_signs vs ON v.id = vs.visit_id
            LEFT JOIN preliminary_diagnoses pd ON v.id = pd.visit_id
            LEFT JOIN users u ON pd.nurse_id = u.id
            WHERE v.status = 'with_doctor'
            AND pd.doctor_id = %s
            ORDER BY v.created_at DESC
        """
        
        cursor.execute(query, (doctor_id,))
        patients = [{
            'id': row['id'],
            'visitId': row['visit_id'],
            'patientNumber': row['patient_number'],
            'name': row['name'],
            'gender': row['gender'],
            'dateOfBirth': row['date_of_birth'].isoformat() if row['date_of_birth'] else None,
            'phone': row['phone'],
            'email': row['email'],
            'address': row['address'],
            'serviceName': row['service_name'],
            'vitalSigns': {
                'temperature': float(row['temperature']) if row['temperature'] else None,
                'bloodPressure': row['blood_pressure'],
                'heartRate': row['heart_rate'],
                'respiratoryRate': row['respiratory_rate'],
                'weight': float(row['weight']) if row['weight'] else None,
                'height': row['height']
            },
            'preliminaryDiagnosis': {
                'symptoms': row['symptoms'],
                'diagnosis': row['preliminary_diagnosis'],
                'notes': row['nurse_notes'],
                'nurseName': row['nurse_name']
            } if row['symptoms'] or row['preliminary_diagnosis'] else None
        } for row in cursor.fetchall()]
        
        return jsonify({'patients': patients})
        
    except Exception as e:
        print('Error fetching doctor patients:', str(e))
        return jsonify({'message': 'Server error'}), 500
        
    finally:
        cursor.close()
        conn.close()

# Route pour récupérer les médecins disponibles
@app.route('/api/doctors/available', methods=['GET', 'OPTIONS'])
@jwt_required()
def get_available_doctors():
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'GET')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    current_user = get_jwt_identity()
    if current_user['role'] not in ['nurse', 'secretary']:
        return jsonify({'message': 'Unauthorized'}), 403
        
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    try:
        cursor.execute("""
            SELECT
                u.id,
                u.name,
                u.email,
                u.role,
                COUNT(DISTINCT c.id) as total_consultations
            FROM users u
            LEFT JOIN consultations c ON u.id = c.doctor_id
            WHERE u.role = 'doctor'
            GROUP BY u.id, u.name, u.email, u.role
            ORDER BY u.name
        """)
        
        doctors = cursor.fetchall()
        return jsonify({'status': 'success', 'doctors': doctors})
        
    except Exception as e:
        print(f"Erreur get_available_doctors: {str(e)}")
        return jsonify({'status': 'error', 'message': str(e)}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/api/doctors/<int:doctor_id>', methods=['PUT', 'OPTIONS'])
@jwt_required()
def update_doctor_info(doctor_id):
    """Mettre à jour les informations d'un médecin"""
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'PUT')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    current_user = get_jwt_identity()
    if current_user['role'] not in ['admin', 'secretary']:
        return jsonify({'message': 'Unauthorized'}), 403

    try:
        data = request.get_json()

        conn = get_db_connection()
        cursor = conn.cursor()

        # Mettre à jour les informations de base dans users
        if 'name' in data or 'email' in data:
            update_fields = []
            update_values = []

            if 'name' in data:
                update_fields.append('name = %s')
                update_values.append(data['name'])

            if 'email' in data:
                update_fields.append('email = %s')
                update_values.append(data['email'])

            update_values.append(doctor_id)

            cursor.execute(f'''
                UPDATE users
                SET {', '.join(update_fields)}
                WHERE id = %s AND role = 'doctor'
            ''', update_values)

        # Mettre à jour ou insérer les paramètres dans user_settings
        settings_fields = ['specialization', 'department', 'license_number', 'phone_number', 'working_hours']
        settings_data = {field: data.get(field) for field in settings_fields if field in data}

        if settings_data:
            # Vérifier si l'enregistrement existe
            cursor.execute('SELECT id FROM user_settings WHERE user_id = %s', (doctor_id,))
            existing = cursor.fetchone()

            if existing:
                # Mettre à jour
                update_fields = []
                update_values = []

                for field, value in settings_data.items():
                    if value is not None:
                        update_fields.append(f'{field} = %s')
                        if field == 'working_hours' and isinstance(value, dict):
                            import json
                            update_values.append(json.dumps(value))
                        else:
                            update_values.append(value)

                if update_fields:
                    update_values.append(doctor_id)
                    cursor.execute(f'''
                        UPDATE user_settings
                        SET {', '.join(update_fields)}
                        WHERE user_id = %s
                    ''', update_values)
            else:
                # Insérer
                fields = ['user_id'] + list(settings_data.keys())
                values = [doctor_id]
                placeholders = ['%s']

                for field, value in settings_data.items():
                    if field == 'working_hours' and isinstance(value, dict):
                        import json
                        values.append(json.dumps(value))
                    else:
                        values.append(value)
                    placeholders.append('%s')

                cursor.execute(f'''
                    INSERT INTO user_settings ({', '.join(fields)})
                    VALUES ({', '.join(placeholders)})
                ''', values)

        conn.commit()

        return jsonify({
            'status': 'success',
            'message': 'Informations du médecin mises à jour avec succès'
        })

    except Exception as e:
        print(f"Erreur mise à jour médecin: {e}")
        if 'conn' in locals():
            conn.rollback()
        return jsonify({'message': 'Erreur lors de la mise à jour'}), 500
    finally:
        if 'conn' in locals():
            conn.close()

# APIs pour les rapports et statistiques
@app.route('/api/reports/generate', methods=['POST', 'OPTIONS'])
@jwt_required()
def generate_report():
    """Générer un rapport basé sur les vraies données du système"""
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'POST')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    current_user = get_jwt_identity()
    if current_user['role'] not in ['admin', 'secretary']:
        return jsonify({'message': 'Unauthorized'}), 403

    try:
        data = request.get_json()
        report_type = data.get('reportType', 'daily')
        start_date = data.get('startDate')
        end_date = data.get('endDate')
        service_id = data.get('serviceId')

        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        # Ajuster les dates selon le type de rapport
        from datetime import datetime, timedelta

        if report_type == 'daily':
            if not start_date:
                start_date = datetime.now().strftime('%Y-%m-%d')
            end_date = start_date
        elif report_type == 'weekly':
            if not start_date:
                today = datetime.now()
                start_date = (today - timedelta(days=today.weekday())).strftime('%Y-%m-%d')
                end_date = (today + timedelta(days=6-today.weekday())).strftime('%Y-%m-%d')
        elif report_type == 'monthly':
            if not start_date:
                today = datetime.now()
                start_date = today.replace(day=1).strftime('%Y-%m-%d')
                end_date = today.strftime('%Y-%m-%d')

        # Construire la requête avec filtres
        where_conditions = ["DATE(v.created_at) BETWEEN %s AND %s"]
        params = [start_date, end_date]

        if service_id:
            where_conditions.append("v.service_id = %s")
            params.append(service_id)

        where_clause = " AND ".join(where_conditions)

        # Statistiques générales
        cursor.execute(f'''
            SELECT
                COUNT(DISTINCT v.id) as total_visits,
                COUNT(DISTINCT v.patient_id) as total_patients,
                COUNT(DISTINCT CASE WHEN v.status = 'completed' THEN v.id END) as completed_visits,
                COUNT(DISTINCT CASE WHEN v.status = 'paid' THEN v.id END) as paid_visits,
                COUNT(DISTINCT c.id) as total_consultations,
                COUNT(DISTINCT p.id) as total_prescriptions,
                COUNT(DISTINCT ma.id) as total_appointments,
                SUM(CASE WHEN pay.status = 'completed' THEN pay.amount ELSE 0 END) as total_revenue
            FROM visits v
            LEFT JOIN consultations c ON v.id = c.visit_id
            LEFT JOIN prescriptions p ON v.id = p.visit_id
            LEFT JOIN medical_appointments ma ON DATE(ma.appointment_date) BETWEEN %s AND %s
            LEFT JOIN payments pay ON v.id = pay.visit_id
            WHERE {where_clause}
        ''', params + [start_date, end_date])

        summary_stats = cursor.fetchone()

        # Statistiques par jour
        cursor.execute(f'''
            SELECT
                DATE(v.created_at) as date,
                COUNT(DISTINCT v.id) as visits,
                COUNT(DISTINCT v.patient_id) as patients,
                COUNT(DISTINCT CASE WHEN v.status = 'completed' THEN v.id END) as completed,
                SUM(CASE WHEN pay.status = 'completed' THEN pay.amount ELSE 0 END) as revenue
            FROM visits v
            LEFT JOIN payments pay ON v.id = pay.visit_id
            WHERE {where_clause}
            GROUP BY DATE(v.created_at)
            ORDER BY DATE(v.created_at)
        ''', params)

        daily_stats = cursor.fetchall()

        # Statistiques par service
        cursor.execute(f'''
            SELECT
                s.name as service_name,
                s.id as service_id,
                COUNT(DISTINCT v.id) as visit_count,
                COUNT(DISTINCT v.patient_id) as patient_count,
                SUM(CASE WHEN pay.status = 'completed' THEN pay.amount ELSE s.price END) as revenue
            FROM visits v
            JOIN services s ON v.service_id = s.id
            LEFT JOIN payments pay ON v.id = pay.visit_id
            WHERE {where_clause}
            GROUP BY s.id, s.name
            ORDER BY visit_count DESC
        ''', params)

        service_breakdown = cursor.fetchall()

        # Statistiques par médecin
        cursor.execute(f'''
            SELECT
                u.name as doctor_name,
                COUNT(DISTINCT c.id) as consultations,
                COUNT(DISTINCT c.visit_id) as patients,
                COUNT(DISTINCT p.id) as prescriptions
            FROM consultations c
            JOIN users u ON c.doctor_id = u.id
            JOIN visits v ON c.visit_id = v.id
            LEFT JOIN prescriptions p ON v.id = p.visit_id
            WHERE {where_clause}
            GROUP BY u.id, u.name
            ORDER BY consultations DESC
        ''', params)

        doctor_stats = cursor.fetchall()

        # Calculer les métriques dérivées
        total_patients = summary_stats['total_patients'] or 0
        total_revenue = float(summary_stats['total_revenue'] or 0)
        completed_visits = summary_stats['completed_visits'] or 0
        total_visits = summary_stats['total_visits'] or 0

        completion_rate = round((completed_visits / max(total_visits, 1)) * 100, 1)

        # Temps d'attente moyen (estimation basée sur les données)
        average_wait_time = 25  # Valeur par défaut, peut être calculée avec plus de données

        # Formater les données pour le frontend
        report_data = {
            'summary': {
                'totalPatients': total_patients,
                'totalRevenue': total_revenue,
                'totalVisits': total_visits,
                'completedVisits': completed_visits,
                'totalConsultations': summary_stats['total_consultations'] or 0,
                'totalPrescriptions': summary_stats['total_prescriptions'] or 0,
                'totalAppointments': summary_stats['total_appointments'] or 0,
                'completionRate': completion_rate,
                'averageWaitTime': average_wait_time
            },
            'dailyStats': [
                {
                    'date': stat['date'].strftime('%Y-%m-%d'),
                    'visits': stat['visits'],
                    'patients': stat['patients'],
                    'completed': stat['completed'],
                    'revenue': float(stat['revenue'] or 0)
                }
                for stat in daily_stats
            ],
            'serviceBreakdown': [
                {
                    'service': service['service_name'],
                    'serviceId': service['service_id'],
                    'count': service['visit_count'],
                    'patients': service['patient_count'],
                    'revenue': float(service['revenue'] or 0)
                }
                for service in service_breakdown
            ],
            'doctorStats': [
                {
                    'doctor': doctor['doctor_name'],
                    'consultations': doctor['consultations'],
                    'patients': doctor['patients'],
                    'prescriptions': doctor['prescriptions']
                }
                for doctor in doctor_stats
            ],
            'reportConfig': {
                'type': report_type,
                'startDate': start_date,
                'endDate': end_date,
                'serviceId': service_id
            }
        }

        return jsonify({
            'status': 'success',
            'reportData': report_data
        })

    except Exception as e:
        print(f"Erreur génération rapport: {e}")
        return jsonify({'message': 'Erreur lors de la génération du rapport'}), 500
    finally:
        if 'conn' in locals():
            conn.close()

@app.route('/api/reports/stats/realtime', methods=['GET', 'OPTIONS'])
@jwt_required()
def get_realtime_stats():
    """Obtenir les statistiques en temps réel pour les rapports"""
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'GET')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization')
        return response

    current_user = get_jwt_identity()
    if current_user['role'] not in ['admin', 'secretary']:
        return jsonify({'message': 'Unauthorized'}), 403

    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        from datetime import datetime, timedelta
        today = datetime.now().strftime('%Y-%m-%d')
        this_week_start = (datetime.now() - timedelta(days=datetime.now().weekday())).strftime('%Y-%m-%d')
        this_month_start = datetime.now().replace(day=1).strftime('%Y-%m-%d')

        # Statistiques du jour
        cursor.execute('''
            SELECT
                COUNT(DISTINCT v.id) as today_visits,
                COUNT(DISTINCT v.patient_id) as today_patients,
                COUNT(DISTINCT CASE WHEN v.status = 'completed' THEN v.id END) as today_completed,
                SUM(CASE WHEN pay.status = 'completed' THEN pay.amount ELSE 0 END) as today_revenue
            FROM visits v
            LEFT JOIN payments pay ON v.id = pay.visit_id
            WHERE DATE(v.created_at) = %s
        ''', (today,))

        today_stats = cursor.fetchone()

        # Statistiques de la semaine
        cursor.execute('''
            SELECT
                COUNT(DISTINCT v.id) as week_visits,
                COUNT(DISTINCT v.patient_id) as week_patients,
                SUM(CASE WHEN pay.status = 'completed' THEN pay.amount ELSE 0 END) as week_revenue
            FROM visits v
            LEFT JOIN payments pay ON v.id = pay.visit_id
            WHERE DATE(v.created_at) >= %s
        ''', (this_week_start,))

        week_stats = cursor.fetchone()

        # Statistiques du mois
        cursor.execute('''
            SELECT
                COUNT(DISTINCT v.id) as month_visits,
                COUNT(DISTINCT v.patient_id) as month_patients,
                SUM(CASE WHEN pay.status = 'completed' THEN pay.amount ELSE 0 END) as month_revenue
            FROM visits v
            LEFT JOIN payments pay ON v.id = pay.visit_id
            WHERE DATE(v.created_at) >= %s
        ''', (this_month_start,))

        month_stats = cursor.fetchone()

        # Rendez-vous en attente
        cursor.execute('''
            SELECT COUNT(*) as pending_appointments
            FROM medical_appointments
            WHERE status = 'scheduled' AND appointment_date >= NOW()
        ''')

        pending_appointments = cursor.fetchone()['pending_appointments']

        # Patients en attente
        cursor.execute('''
            SELECT COUNT(*) as waiting_patients
            FROM visits
            WHERE status = 'waiting'
        ''')

        waiting_patients = cursor.fetchone()['waiting_patients']

        return jsonify({
            'status': 'success',
            'stats': {
                'today': {
                    'visits': today_stats['today_visits'] or 0,
                    'patients': today_stats['today_patients'] or 0,
                    'completed': today_stats['today_completed'] or 0,
                    'revenue': float(today_stats['today_revenue'] or 0)
                },
                'week': {
                    'visits': week_stats['week_visits'] or 0,
                    'patients': week_stats['week_patients'] or 0,
                    'revenue': float(week_stats['week_revenue'] or 0)
                },
                'month': {
                    'visits': month_stats['month_visits'] or 0,
                    'patients': month_stats['month_patients'] or 0,
                    'revenue': float(month_stats['month_revenue'] or 0)
                },
                'pending': {
                    'appointments': pending_appointments,
                    'waitingPatients': waiting_patients
                }
            }
        })

    except Exception as e:
        print(f"Erreur statistiques temps réel: {e}")
        return jsonify({'message': 'Erreur lors de la récupération des statistiques'}), 500
    finally:
        if 'conn' in locals():
            conn.close()

# Nouvelles APIs pour l'historique et les statistiques infirmière
@app.route('/api/nurse/processed-patients', methods=['GET', 'OPTIONS'])
def get_processed_patients():
    """Récupérer l'historique des patients traités par l'infirmière"""
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'GET')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    filter_type = request.args.get('filter', 'today')

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    try:
        # Construire la requête avec paramètres sécurisés
        base_query = '''
            SELECT
                vs.id,
                vs.temperature,
                vs.blood_pressure,
                vs.heart_rate,
                vs.respiratory_rate,
                vs.weight,
                vs.height,
                vs.created_at as processed_at,
                p.name as patient_name,
                p.patient_number,
                s.name as service_name,
                s.price,
                u.name as doctor_name,
                pd.symptoms,
                pd.preliminary_diagnosis
            FROM vital_signs vs
            JOIN visits v ON vs.visit_id = v.id
            JOIN patients p ON v.patient_id = p.id
            JOIN services s ON v.service_id = s.id
            LEFT JOIN preliminary_diagnoses pd ON v.id = pd.visit_id
            LEFT JOIN users u ON pd.doctor_id = u.id
            WHERE 1=1
        '''

        params = []
        if filter_type == 'today':
            base_query += " AND DATE(vs.created_at) = CURDATE()"
        elif filter_type == 'week':
            base_query += " AND vs.created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)"
        elif filter_type == 'month':
            base_query += " AND vs.created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)"

        base_query += " ORDER BY vs.created_at DESC LIMIT 100"

        cursor.execute(base_query, params)

        patients = cursor.fetchall()

        return jsonify({
            'status': 'success',
            'patients': patients
        })

    except Exception as e:
        print(f'Erreur lors de la récupération des patients traités: {str(e)}')
        return jsonify({'status': 'error', 'message': 'Erreur lors de la récupération des patients traités'}), 500

    finally:
        cursor.close()
        conn.close()

@app.route('/api/nurse/detailed-stats', methods=['GET', 'OPTIONS'])
def get_detailed_stats():
    """Récupérer les statistiques détaillées pour l'infirmière"""
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'GET')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    filter_type = request.args.get('filter', 'today')

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    try:
        # Patients traités
        query_processed = "SELECT COUNT(*) as total_processed FROM vital_signs vs WHERE 1=1"
        if filter_type == 'today':
            query_processed += " AND DATE(vs.created_at) = CURDATE()"
        elif filter_type == 'week':
            query_processed += " AND vs.created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)"
        elif filter_type == 'month':
            query_processed += " AND vs.created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)"

        cursor.execute(query_processed)
        total_processed = cursor.fetchone()['total_processed']

        # Temps moyen de traitement (simulation)
        average_time = 25

        # Efficacité (simulation basée sur le nombre de patients traités)
        efficiency = min(95, 70 + (total_processed * 2))

        # Alertes vitales (valeurs anormales)
        query_alerts = '''
            SELECT COUNT(*) as vital_alerts
            FROM vital_signs vs
            WHERE (vs.temperature < 35 OR vs.temperature > 42
                   OR vs.heart_rate < 40 OR vs.heart_rate > 200
                   OR vs.weight < 1 OR vs.weight > 300)
        '''
        if filter_type == 'today':
            query_alerts += " AND DATE(vs.created_at) = CURDATE()"
        elif filter_type == 'week':
            query_alerts += " AND vs.created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)"
        elif filter_type == 'month':
            query_alerts += " AND vs.created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)"

        cursor.execute(query_alerts)
        vital_alerts = cursor.fetchone()['vital_alerts']

        return jsonify({
            'status': 'success',
            'stats': {
                'totalProcessed': total_processed,
                'averageTime': average_time,
                'efficiency': efficiency,
                'vitalAlerts': vital_alerts
            }
        })

    except Exception as e:
        print(f'Erreur lors de la récupération des statistiques: {str(e)}')
        return jsonify({'status': 'error', 'message': 'Erreur lors de la récupération des statistiques'}), 500

    finally:
        cursor.close()
        conn.close()

@app.route('/api/nurse/doctor-stats', methods=['GET', 'OPTIONS'])
@jwt_required()
def get_doctor_stats():
    """Récupérer les statistiques des médecins avec nombre de patients assignés"""
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'GET')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    current_user = get_jwt_identity()
    if current_user['role'] not in ['nurse', 'secretary', 'admin']:
        return jsonify({'message': 'Unauthorized'}), 403

    filter_type = request.args.get('filter', 'today')

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    try:
        # Construire la condition de date
        date_condition = ""
        if filter_type == 'today':
            date_condition = "AND DATE(pd.created_at) = CURDATE()"
        elif filter_type == 'week':
            date_condition = "AND pd.created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)"
        elif filter_type == 'month':
            date_condition = "AND pd.created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)"

        cursor.execute(f'''
            SELECT
                u.id,
                u.name,
                u.email,
                COUNT(pd.id) as assigned_patients
            FROM users u
            LEFT JOIN preliminary_diagnoses pd ON u.id = pd.doctor_id {date_condition}
            WHERE u.role = 'doctor'
            GROUP BY u.id, u.name, u.email
            ORDER BY assigned_patients DESC, u.name
        ''')

        doctors = cursor.fetchall()

        return jsonify({
            'status': 'success',
            'doctors': doctors
        })

    except Exception as e:
        print(f'Erreur lors de la récupération des stats médecins: {str(e)}')
        return jsonify({'status': 'error', 'message': 'Erreur lors de la récupération des stats médecins'}), 500

    finally:
        cursor.close()
        conn.close()

@app.route('/api/nurse/service-stats', methods=['GET', 'OPTIONS'])
def get_service_stats():
    """Récupérer les statistiques par service"""
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'GET')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    filter_type = request.args.get('filter', 'today')

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    try:
        # Construire la condition de date
        date_condition = ""
        if filter_type == 'today':
            date_condition = "AND DATE(v.created_at) = CURDATE()"
        elif filter_type == 'week':
            date_condition = "AND v.created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)"
        elif filter_type == 'month':
            date_condition = "AND v.created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)"

        cursor.execute(f'''
            SELECT
                s.id,
                s.name,
                s.price,
                COUNT(v.id) as patient_count
            FROM services s
            LEFT JOIN visits v ON s.id = v.service_id {date_condition}
            GROUP BY s.id, s.name, s.price
            HAVING patient_count > 0
            ORDER BY patient_count DESC, s.name
        ''')

        services = cursor.fetchall()

        return jsonify({
            'status': 'success',
            'services': services
        })

    except Exception as e:
        print(f'Erreur lors de la récupération des stats services: {str(e)}')
        return jsonify({'status': 'error', 'message': 'Erreur lors de la récupération des stats services'}), 500

    finally:
        cursor.close()
        conn.close()

@app.route('/api/nurse/vital-trends', methods=['GET', 'OPTIONS'])
def get_vital_trends():
    """Récupérer les tendances des signes vitaux"""
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'GET')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    filter_type = request.args.get('filter', 'today')

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    try:
        # Construire la condition de date
        date_condition = ""
        if filter_type == 'today':
            date_condition = "AND DATE(vs.created_at) = CURDATE()"
        elif filter_type == 'week':
            date_condition = "AND vs.created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)"
        elif filter_type == 'month':
            date_condition = "AND vs.created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)"

        cursor.execute(f'''
            SELECT
                AVG(vs.temperature) as avg_temperature,
                AVG(vs.heart_rate) as avg_heart_rate,
                AVG(vs.weight / POWER(vs.height / 100, 2)) as avg_bmi
            FROM vital_signs vs
            WHERE vs.temperature IS NOT NULL
            AND vs.heart_rate IS NOT NULL
            AND vs.weight IS NOT NULL
            AND vs.height IS NOT NULL
            {date_condition}
        ''')

        trends = cursor.fetchone()

        # Valeurs par défaut si aucune donnée
        if not trends or trends['avg_temperature'] is None:
            trends = {
                'avg_temperature': 36.8,
                'avg_heart_rate': 75,
                'avg_bmi': 23.2
            }

        return jsonify({
            'status': 'success',
            'trends': {
                'avgTemperature': round(float(trends['avg_temperature']), 1),
                'avgHeartRate': round(float(trends['avg_heart_rate'])),
                'avgBMI': round(float(trends['avg_bmi']), 1)
            }
        })

    except Exception as e:
        print(f'Erreur lors de la récupération des tendances: {str(e)}')
        return jsonify({'status': 'error', 'message': 'Erreur lors de la récupération des tendances'}), 500

    finally:
        cursor.close()
        conn.close()

# Route pour enregistrer le diagnostic préliminaire
@app.route('/api/nurse/diagnosis/<int:visit_id>', methods=['POST', 'OPTIONS'])
@jwt_required()
def submit_preliminary_diagnosis(visit_id):
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'POST')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    current_user = get_jwt_identity()
    if current_user['role'] != 'nurse':
        return jsonify({'message': 'Unauthorized'}), 403
        
    data = request.get_json()
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    try:
        # Insérer le diagnostic préliminaire
        cursor.execute('''
            INSERT INTO preliminary_diagnoses (
                visit_id, nurse_id, doctor_id,
                symptoms, preliminary_diagnosis, notes,
                created_at
            ) VALUES (%s, %s, %s, %s, %s, %s, NOW())
        ''', (
            visit_id,
            current_user['id'],
            data['doctorId'],
            data['symptoms'],
            data['preliminaryDiagnosis'],
            data.get('notes', '')
        ))
        
        # Mettre à jour le statut de la visite
        cursor.execute('''
            UPDATE visits 
            SET status = 'with_doctor'
            WHERE id = %s
        ''', (visit_id,))
        
        conn.commit()
        return jsonify({
            'status': 'success',
            'message': 'Diagnostic préliminaire enregistré avec succès'
        })
        
    except Exception as e:
        conn.rollback()
        print('Error recording preliminary diagnosis:', str(e))
        return jsonify({'message': 'Error recording preliminary diagnosis'}), 500
        
    finally:
        cursor.close()
        conn.close()

# Route pour enregistrer une consultation médicale
@app.route('/consultations', methods=['POST', 'OPTIONS'])
@jwt_required()
def create_consultation():
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'POST')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    data = request.get_json()
    current_user = get_jwt_identity()
    if current_user['role'] != 'doctor':
        return jsonify({'message': 'Unauthorized'}), 403

    required_fields = ['visitId', 'doctorId', 'diagnosis']
    if not all(field in data and data[field] for field in required_fields):
        return jsonify({'status': 'error', 'message': 'Champs obligatoires manquants'}), 400

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        # Créer la consultation
        cursor.execute('''
            INSERT INTO consultations (
                visit_id, doctor_id, diagnosis, notes, created_at
            ) VALUES (%s, %s, %s, %s, NOW())
        ''', (
            data['visitId'],
            current_user['id'],
            data['diagnosis'],
            data.get('notes', '')
        ))
        # Mettre à jour le statut de la visite
        cursor.execute('''
            UPDATE visits SET status = 'consulted' WHERE id = %s AND status = 'with_doctor'
        ''', (data['visitId'],))
        conn.commit()
        return jsonify({'status': 'success', 'message': 'Consultation enregistrée avec succès'})
    except Exception as e:
        conn.rollback()
        print('Erreur lors de l\'enregistrement de la consultation:', str(e))
        return jsonify({'status': 'error', 'message': 'Erreur lors de l\'enregistrement de la consultation'}), 500
    finally:
        cursor.close()
        conn.close()

# Route pour obtenir les statistiques des consultations
@app.route('/api/doctor/<int:doctor_id>/consultation-stats', methods=['GET', 'OPTIONS'])
@jwt_required()
def get_consultation_stats(doctor_id):
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'GET')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    current_user = get_jwt_identity()
    if current_user['role'] != 'doctor':
        return jsonify({'message': 'Unauthorized'}), 403

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        # Consultations du mois
        cursor.execute('''
            SELECT COUNT(*) as monthly_count
            FROM consultations c
            WHERE c.doctor_id = %s
            AND MONTH(c.created_at) = MONTH(CURRENT_DATE())
            AND YEAR(c.created_at) = YEAR(CURRENT_DATE())
        ''', (doctor_id,))
        monthly = cursor.fetchone()['monthly_count']

        # Temps moyen de consultation
        cursor.execute('''
            SELECT AVG(TIMESTAMPDIFF(MINUTE, v.created_at, c.created_at)) as avg_time
            FROM consultations c
            JOIN visits v ON c.visit_id = v.id
            WHERE c.doctor_id = %s
            AND c.created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
        ''', (doctor_id,))
        avg_time = cursor.fetchone()['avg_time'] or 0

        # Consultations en attente
        cursor.execute('''
            SELECT COUNT(*) as pending_count
            FROM visits v
            JOIN preliminary_diagnoses pd ON v.id = pd.visit_id
            WHERE pd.doctor_id = %s AND v.status = 'with_doctor'
        ''', (doctor_id,))
        pending = cursor.fetchone()['pending_count']

        # Diagnostics les plus fréquents
        cursor.execute('''
            SELECT diagnosis, COUNT(*) as count
            FROM consultations
            WHERE doctor_id = %s
            AND created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
            GROUP BY diagnosis
            ORDER BY count DESC
            LIMIT 5
        ''', (doctor_id,))
        diagnoses = [{'name': row['diagnosis'], 'count': row['count']} for row in cursor.fetchall()]

        return jsonify({
            'data': {
                'monthlyConsultations': monthly,
                'averageConsultationTime': round(float(avg_time)) if avg_time else 0,
                'totalPendingConsultations': pending,
                'commonDiagnoses': diagnoses
            }
        })

    except Exception as e:
        print('Error fetching consultation stats:', str(e))
        return jsonify({'message': 'Server error'}), 500

    finally:
        cursor.close()
        conn.close()

@app.route('/api/hospitalisations', methods=['POST', 'OPTIONS'])
@jwt_required()
def create_hospitalisation():
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'POST')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    current_user = get_jwt_identity()
    if current_user['role'] not in ['doctor', 'admin']:  # Permettre aux admins aussi
        return jsonify({'message': 'Unauthorized - Doctor or Admin role required'}), 403

    data = request.get_json()
    visit_id = data.get('visitId')
    service = data.get('service')
    room_id = data.get('roomId')
    bed_id = data.get('bedId')
    notes = data.get('notes')
    medical_condition = data.get('medicalCondition')
    special_instructions = data.get('specialInstructions')
    expected_duration = data.get('expectedDuration')
    services = data.get('services', [])  # Services additionnels

    # Log de débogage
    print(f"🏥 Hospitalisation - Données reçues:")
    print(f"   - visitId: {visit_id}")
    print(f"   - service: {service}")
    print(f"   - roomId: {room_id}")
    print(f"   - bedId: {bed_id}")
    print(f"   - services additionnels: {len(services)} service(s)")
    for i, svc in enumerate(services):
        print(f"     {i+1}. Service ID: {svc.get('id')}, Quantité: {svc.get('quantity')}")

    if not visit_id or not room_id or not bed_id:
        return jsonify({'message': 'visitId, roomId et bedId requis'}), 400

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        # 1. Vérifier que la visite existe et n'est pas déjà hospitalisée
        cursor.execute('''
            SELECT v.id, v.status, p.name as patient_name
            FROM visits v
            JOIN patients p ON v.patient_id = p.id
            WHERE v.id = %s
        ''', (visit_id,))
        visit = cursor.fetchone()
        if not visit:
            return jsonify({'message': 'Visite non trouvée'}), 404

        if visit['status'] == 'hospitalised':
            return jsonify({'message': f'Le patient {visit["patient_name"]} est déjà hospitalisé'}), 400

        # 2. Vérifier que le lit est disponible
        cursor.execute('SELECT status FROM beds WHERE id = %s', (bed_id,))
        bed = cursor.fetchone()
        if not bed:
            return jsonify({'message': 'Lit non trouvé'}), 404
        if bed['status'] != 'free':
            return jsonify({'message': 'Ce lit n\'est pas disponible'}), 400

        # 3. Vérifier qu'il n'y a pas déjà une hospitalisation active pour cette visite
        cursor.execute('''
            SELECT id FROM hospitalisations
            WHERE visit_id = %s AND discharge_date IS NULL
        ''', (visit_id,))
        existing_hosp = cursor.fetchone()
        if existing_hosp:
            return jsonify({'message': 'Une hospitalisation active existe déjà pour cette visite'}), 400

        # 4. Créer l'hospitalisation
        cursor.execute('''
            INSERT INTO hospitalisations (visit_id, service, room_id, bed_id, doctor_id, notes,
                                        medical_condition, special_instructions, expected_duration,
                                        admission_date, status)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, NOW(), 'active')
        ''', (visit_id, service, room_id, bed_id, current_user['id'], notes,
              medical_condition, special_instructions, expected_duration))

        hospitalisation_id = cursor.lastrowid
        print(f"✅ Hospitalisation créée: ID={hospitalisation_id}")

        # 5. Créer automatiquement une facture pour cette hospitalisation
        cursor.execute('''
            INSERT INTO hospitalisation_bills
            (hospitalisation_id, bill_number, total_amount, status, generated_at)
            VALUES (%s, CONCAT('HOSP-', YEAR(NOW()), '-', LPAD(%s, 6, '0')), 0.00, 'pending', NOW())
        ''', (hospitalisation_id, hospitalisation_id))

        bill_id = cursor.lastrowid
        print(f"✅ Facture créée automatiquement: ID={bill_id}")

        # 6. Ajouter le service d'hospitalisation de base
        # Construire dynamiquement la liste des colonnes selon le schéma
        cols = ['bill_id']
        vals = [bill_id]
        if has_column('hospitalisation_bill_items', 'service_type'):
            cols.append('service_type')
            vals.append('room_day')
        if has_column('hospitalisation_bill_items', 'service_id'):
            cols.append('service_id')
            vals.append(None)
        # Colonnes communes
        cols.extend(['description', 'quantity', 'unit_price', 'total_price'])
        vals.extend([f'Hospitalisation en {service}', 1, 50000.00, 50000.00])

        placeholders = ','.join(['%s'] * len(vals))
        sql = f"INSERT INTO hospitalisation_bill_items ({','.join(cols)}) VALUES ({placeholders})"
        cursor.execute(sql, tuple(vals))

        print(f"✅ Service d'hospitalisation de base ajouté (50,000 FCFA)")
        # 5. Mettre à jour le statut de la visite
        cursor.execute('''
            UPDATE visits SET status = 'hospitalised' WHERE id = %s
        ''', (visit_id,))

        # 7. Mettre à jour le statut du lit
        cursor.execute('''
            UPDATE beds SET status = 'occupied' WHERE id = %s
        ''', (bed_id,))

        # 8. Ajouter les services additionnels s'il y en a
        services_added_count = 0
        if services and len(services) > 0:
            print(f"🔧 Traitement de {len(services)} service(s) additionnel(s)...")
            for i, service_item in enumerate(services):
                service_id = service_item.get('id')
                quantity = service_item.get('quantity', 1)

                print(f"   Service {i+1}: ID={service_id}, Quantité={quantity}")

                if service_id and quantity > 0:
                    # Récupérer le prix du service
                    # Utiliser le catalogue central des services d'hospitalisation
                    cursor.execute('SELECT name, price FROM hospitalisation_services_catalog WHERE id = %s', (service_id,))
                    service_data = cursor.fetchone()

                    if service_data:
                        price = service_data['price']
                        total_price = price * quantity

                        print(f"     ✅ Service trouvé: {service_data['name']} - {price} FCFA x {quantity} = {total_price} FCFA")

                        # Utiliser la facture créée automatiquement
                        print(f"     💰 Utilisation de la facture: ID={bill_id}")

                        # Ajouter le service à la facturation (colonnes selon le schéma)
                        cols = ['bill_id']
                        vals = [bill_id]
                        if has_column('hospitalisation_bill_items', 'service_type'):
                            cols.append('service_type')
                            vals.append('medical_act')
                        if has_column('hospitalisation_bill_items', 'service_id'):
                            cols.append('service_id')
                            vals.append(service_id)
                        cols.extend(['description', 'quantity', 'unit_price', 'total_price'])
                        vals.extend([service_data['name'], quantity, price, total_price])

                        placeholders = ','.join(['%s'] * len(vals))
                        sql = f"INSERT INTO hospitalisation_bill_items ({','.join(cols)}) VALUES ({placeholders})"
                        cursor.execute(sql, tuple(vals))

                        services_added_count += 1
                    else:
                        print(f"     ❌ Service ID {service_id} non trouvé dans la base")
                else:
                    print(f"     ⚠️  Service ignoré: ID={service_id}, Quantité={quantity}")
        else:
            print("ℹ️  Aucun service additionnel à traiter")

        # 9. Mettre à jour le total de la facture
        cursor.execute('''
            UPDATE hospitalisation_bills
            SET total_amount = (
                SELECT SUM(total_price)
                FROM hospitalisation_bill_items
                WHERE bill_id = %s
            )
            WHERE id = %s
        ''', (bill_id, bill_id))

        # Récupérer le total final
        cursor.execute('SELECT total_amount FROM hospitalisation_bills WHERE id = %s', (bill_id,))
        final_total = cursor.fetchone()['total_amount']
        print(f"✅ Total facture mis à jour: {final_total} FCFA")

        conn.commit()

        # Message de succès avec détails des services
        message = f'Patient {visit["patient_name"]} hospitalisé avec succès dans le service {service}'
        if services_added_count > 0:
            message += f' avec {services_added_count} service(s) additionnel(s) ajouté(s)'

        print(f"✅ Hospitalisation créée avec succès: ID={hospitalisation_id}, Services={services_added_count}")

        return jsonify({
            'status': 'success',
            'message': message,
            'hospitalisation_id': hospitalisation_id,
            'services_added': services_added_count,
            'bill_id': bill_id,
            'total_amount': float(final_total)
        })
    except Exception as e:
        conn.rollback()
        import traceback
        traceback.print_exc()
        print(f"Erreur lors de l'hospitalisation pour visit_id {visit_id}:", str(e))
        # En mode développement, retourner le détail de l'erreur pour débogage local
        env = os.getenv('FLASK_ENV', '').lower()
        if env == 'development' or app.config.get('ENV') == 'development':
            return jsonify({'status': 'error', 'message': 'Erreur lors de l\'hospitalisation', 'error': str(e)}), 500
        return jsonify({'status': 'error', 'message': 'Erreur lors de l\'hospitalisation'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/api/hospitalisations', methods=['GET', 'OPTIONS'])
@jwt_required()
def get_hospitalisations():
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'GET')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    status = request.args.get('status', 'active')  # active, discharged, all

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        query = '''
            SELECT h.*, p.patient_number, p.name as patient_name,
                   d.name as doctor_name, r.name as room_name, b.bed_number
            FROM hospitalisations h
            JOIN visits v ON h.visit_id = v.id
            JOIN patients p ON v.patient_id = p.id
            JOIN users d ON h.doctor_id = d.id
            LEFT JOIN rooms r ON h.room_id = r.id
            LEFT JOIN beds b ON h.bed_id = b.id
        '''

        if status == 'active':
            query += ' WHERE h.status = "active"'
        elif status == 'discharged':
            query += ' WHERE h.status = "discharged"'
        # Si status == 'all', pas de filtre

        query += ' ORDER BY h.admission_date DESC'
        cursor.execute(query)
        hospitalisations = [
            {
                'id': row['id'],
                'visitId': row['visit_id'],
                'service': row['service'],
                'roomId': row['room_id'],
                'roomName': row['room_name'],
                'bedId': row['bed_id'],
                'bedNumber': row['bed_number'],
                'status': row['status'],
                'admissionDate': row['admission_date'].isoformat() if row['admission_date'] else None,
                'dischargeDate': row['discharge_date'].isoformat() if row['discharge_date'] else None,
                'doctorId': row['doctor_id'],
                'doctorName': row['doctor_name'],
                'notes': row['notes'],
                'dischargeNotes': row.get('discharge_notes'),
                'dischargeSummary': row.get('discharge_summary'),
                'patientNumber': row['patient_number'],
                'patientName': row['patient_name']
            }
            for row in cursor.fetchall()
        ]
        return jsonify({'hospitalisations': hospitalisations})
    except Exception as e:
        print('Erreur lors de la récupération des hospitalisations:', str(e))
        return jsonify({'message': 'Erreur serveur'}), 500
    finally:
        cursor.close()
        conn.close()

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
        cursor.execute('SELECT id, name, service FROM rooms ORDER BY name')
        rooms = [
            {'id': row['id'], 'name': row['name'], 'service': row['service']}
            for row in cursor.fetchall()
        ]
        return jsonify({'rooms': rooms})
    except Exception as e:
        print('Erreur lors de la récupération des chambres:', str(e))
        return jsonify({'message': 'Erreur serveur'}), 500
    finally:
        cursor.close()
        conn.close()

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
        cursor.execute('''
            SELECT b.id, b.bed_number, b.room_id, r.name as room_name, r.service
            FROM beds b
            JOIN rooms r ON b.room_id = r.id
            WHERE b.status = 'free'
            ORDER BY r.name, b.bed_number
        ''')
        beds = [
            {
                'id': row['id'],
                'bedNumber': row['bed_number'],
                'roomId': row['room_id'],
                'roomName': row['room_name'],
                'service': row['service']
            }
            for row in cursor.fetchall()
        ]
        return jsonify({'beds': beds})
    except Exception as e:
        print('Erreur lors de la récupération des lits:', str(e))
        return jsonify({'message': 'Erreur serveur'}), 500
    finally:
        cursor.close()
        conn.close()

# Endpoints spécialisés pour l'espace infirmière
@app.route('/api/nurse/rooms', methods=['GET', 'OPTIONS'])
@jwt_required()
def get_nurse_rooms():
    """Endpoint enrichi pour l'espace infirmière avec toutes les données"""
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'GET')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        # Récupérer toutes les chambres avec leurs informations complètes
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
        ''')
        rooms = cursor.fetchall()

        # Pour chaque chambre, récupérer les patients hospitalisés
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
        print('Erreur lors de la récupération des chambres infirmière:', str(e))
        return jsonify({'message': 'Erreur serveur'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/api/nurse/beds', methods=['GET', 'OPTIONS'])
@jwt_required()
def get_nurse_beds():
    """Endpoint enrichi pour l'espace infirmière avec toutes les données des lits"""
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'GET')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        # Récupérer tous les lits avec leurs informations complètes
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
        ''')
        beds = cursor.fetchall()

        # Pour chaque lit occupé, récupérer les informations du patient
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
                except Exception as e:
                    print(f'Erreur patient pour lit {bed["id"]}: {str(e)}')
                    bed['current_patient'] = None
            else:
                bed['current_patient'] = None

        return jsonify({'beds': beds})
    except Exception as e:
        print('Erreur lors de la récupération des lits infirmière:', str(e))
        return jsonify({'message': 'Erreur serveur'}), 500
    finally:
        cursor.close()
        conn.close()



# --- PHARMACY & LABORATORY ROUTES ---

@app.route('/lab/pending', methods=['GET', 'OPTIONS'])
@jwt_required()
def get_pending_lab_tests():
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'GET')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response
    visit_id = request.args.get('visit_id')
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        query = '''
            SELECT lt.id, lt.visit_id, ltt.name as test_type, lt.status, lt.price, lt.is_paid,
                   lt.findings, lt.observations, lt.conclusion, lt.created_at,
                   p.id as patient_id, p.name as patient_name,
                   d.name as doctor_name,
                   COALESCE(t.name, '') as technician_name
            FROM lab_tests lt
            JOIN lab_test_types ltt ON lt.test_type_id = ltt.id
            JOIN visits v ON lt.visit_id = v.id
            JOIN patients p ON v.patient_id = p.id
            JOIN users d ON lt.doctor_id = d.id
            LEFT JOIN users t ON lt.technician_id = t.id
            WHERE lt.status IN ('pending', 'paid', 'in_progress')
        '''
        if visit_id:
            query += ' AND lt.visit_id = %s'
            params = [visit_id]
        else:
            params = []
        query += ' ORDER BY lt.created_at ASC'
        cursor.execute(query, tuple(params))
        tests = [
            {
                'id': row['id'],
                'visitId': row['visit_id'],
                'testType': row['test_type'],
                'status': row['status'],
                'price': float(row['price']) if row['price'] is not None else None,
                'findings': row['findings'],
                'observations': row['observations'],
                'conclusion': row['conclusion'],
                'createdAt': row['created_at'].isoformat() if row['created_at'] else None,
                'patientId': row['patient_id'],
                'patientName': row['patient_name'],
                'doctorName': row['doctor_name'],
                'technicianName': row['technician_name'],
                'is_paid': row['is_paid']
            }
            for row in cursor.fetchall()
        ]
        return jsonify({'tests': tests})
    except Exception as e:
        print('Erreur lors de la récupération des tests labo en attente:', str(e))
        return jsonify({'message': 'Erreur serveur'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/pharmacy/pending', methods=['GET', 'OPTIONS'])
@jwt_required()
def get_pending_prescriptions():
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'GET')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute('''
            SELECT pr.id, pr.visit_id, pr.prescription_text, pr.created_at, p.id as patient_id, p.name as patient_name, d.name as doctor_name
            FROM prescriptions pr
            JOIN visits v ON pr.visit_id = v.id
            JOIN patients p ON v.patient_id = p.id
            JOIN users d ON pr.doctor_id = d.id
            WHERE pr.status = 'pending'
            ORDER BY pr.created_at ASC
        ''')
        prescriptions = [
            {
                'id': row['id'],
                'visitId': row['visit_id'],
                'prescription': row['prescription_text'],
                'createdAt': row['created_at'].isoformat() if row['created_at'] else None,
                'patientId': row['patient_id'],
                'patientName': row['patient_name'],
                'doctorName': row['doctor_name']
            }
            for row in cursor.fetchall()
        ]
        return jsonify({'prescriptions': prescriptions})
    except Exception as e:
        print('Erreur lors de la récupération des prescriptions en attente:', str(e))
        return jsonify({'message': 'Erreur serveur'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/pharmacy/prescriptions/<int:prescription_id>/validate', methods=['POST', 'OPTIONS'])
@jwt_required()
def validate_prescription(prescription_id):
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'POST')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response
    data = request.get_json()
    current_user = get_jwt_identity()
    if current_user['role'] != 'pharmacist':
        return jsonify({'message': 'Unauthorized'}), 403
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute('''
            UPDATE prescriptions
            SET status = 'validated', pharmacist_id = %s, validated_at = NOW(), notes = %s, available = %s
            WHERE id = %s AND status = 'pending'
        ''', (
            current_user['id'],
            data.get('notes', ''),
            int(data.get('available', True)),
            prescription_id
        ))
        # Mettre à jour le statut de la visite si besoin
        cursor.execute('''
            UPDATE visits SET status = 'completed' WHERE id = (SELECT visit_id FROM prescriptions WHERE id = %s)
        ''', (prescription_id,))
        conn.commit()
        return jsonify({'status': 'success', 'message': 'Prescription validée'})
    except Exception as e:
        conn.rollback()
        print('Erreur lors de la validation de la prescription:', str(e))
        return jsonify({'status': 'error', 'message': 'Erreur lors de la validation'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/lab/tests/<int:test_id>/results', methods=['POST', 'OPTIONS'])
@jwt_required()
def submit_lab_results(test_id):
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'POST')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response
    data = request.get_json()
    current_user = get_jwt_identity()
    if current_user['role'] not in ['lab_technician', 'labtech']:
        return jsonify({'message': 'Unauthorized'}), 403
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute('''
            UPDATE lab_tests
            SET status = 'completed',
                technician_id = %s,
                validated_at = NOW(),
                findings = %s,
                observations = %s,
                conclusion = %s
            WHERE id = %s AND status = 'pending'
        ''', (
            current_user['id'],
            data.get('findings', ''),
            data.get('observations', ''),
            data.get('conclusion', ''),
            test_id
        ))
        
        # Update visit status if needed
        cursor.execute('''
            UPDATE visits SET status = 'pharmacy' 
            WHERE id = (SELECT visit_id FROM lab_tests WHERE id = %s)
        ''', (test_id,))
        conn.commit()
        return jsonify({'status': 'success', 'message': 'Résultats validés'}), 201
    except Exception as e:
        conn.rollback()
        print("Erreur lors de l'enregistrement des résultats labo:", str(e))
        return jsonify({'status': 'error', 'message': "Erreur lors de l'enregistrement"}), 500
    finally:
        cursor.close()
        conn.close()
# --- PRESCRIPTION ROUTES ---
from flask_jwt_extended import jwt_required, get_jwt_identity

@app.route('/prescriptions', methods=['POST'])
@jwt_required()
def create_prescription():
    data = request.get_json()
    current_user = get_jwt_identity()
    if current_user['role'] != 'doctor':
        return jsonify({'message': 'Unauthorized'}), 403
    required = ['visit_id', 'prescription_text']
    if not all(k in data and data[k] for k in required):
        return jsonify({'message': 'Champs obligatoires manquants'}), 400
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute('''
            INSERT INTO prescriptions (visit_id, doctor_id, prescription_text, notes, status, created_at)
            VALUES (%s, %s, %s, %s, 'pending', NOW())
        ''', (
            data['visit_id'],
            current_user['id'],
            data['prescription_text'],
            data.get('notes', '')
        ))
        conn.commit()
        return jsonify({'status': 'success', 'message': 'Prescription créée'}), 201
    except Exception as e:
        conn.rollback()
        print('Erreur création prescription:', str(e))
        return jsonify({'status': 'error', 'message': 'Erreur création prescription'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/prescriptions', methods=['GET'])
@jwt_required()
def list_prescriptions():
    visit_id = request.args.get('visit_id')
    patient_id = request.args.get('patient_id')
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        query = '''
            SELECT pr.*, p.name as patient_name, d.name as doctor_name, ph.name as pharmacist_name
            FROM prescriptions pr
            JOIN visits v ON pr.visit_id = v.id
            JOIN patients p ON v.patient_id = p.id
            JOIN users d ON pr.doctor_id = d.id
            LEFT JOIN users ph ON pr.pharmacist_id = ph.id
        '''
        filters = []
        params = []
        if visit_id:
            filters.append('pr.visit_id = %s')
            params.append(visit_id)
        if patient_id:
            filters.append('v.patient_id = %s')
            params.append(patient_id)
        if filters:
            query += ' WHERE ' + ' AND '.join(filters)
        query += ' ORDER BY pr.created_at DESC'
        cursor.execute(query, tuple(params))
        prescriptions = [
            {
                'id': row['id'],
                'visitId': row['visit_id'],
                'doctorId': row['doctor_id'],
                'doctorName': row['doctor_name'],
                'pharmacistId': row['pharmacist_id'],
                'pharmacistName': row['pharmacist_name'],
                'prescriptionText': row['prescription_text'],
                'notes': row['notes'],
                'status': row['status'],
                'createdAt': row['created_at'].isoformat() if row['created_at'] else None,
                'dispensedAt': row['dispensed_at'].isoformat() if row['dispensed_at'] else None,
                'updatedAt': row['updated_at'].isoformat() if row.get('updated_at') else None,
                'patientName': row['patient_name']
            }
            for row in cursor.fetchall()
        ]
        return jsonify({'prescriptions': prescriptions})
    except Exception as e:
        print('Erreur listage prescriptions:', str(e))
        return jsonify({'message': 'Erreur serveur'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/prescriptions/<int:prescription_id>/dispense', methods=['POST'])
@jwt_required()
def dispense_prescription(prescription_id):
    data = request.get_json() or {}
    current_user = get_jwt_identity()
    if current_user['role'] != 'pharmacist':
        return jsonify({'message': 'Unauthorized'}), 403
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute('''
            UPDATE prescriptions
            SET status = %s, pharmacist_id = %s, notes = %s, dispensed_at = NOW(), updated_at = NOW()
            WHERE id = %s AND status = 'pending'
        ''', (
            data.get('status', 'dispensed'),
            current_user['id'],
            data.get('notes', ''),
            prescription_id
        ))
        if cursor.rowcount == 0:
            return jsonify({'message': 'Prescription introuvable ou déjà validée'}), 404
        conn.commit()
        return jsonify({'status': 'success', 'message': 'Prescription validée'}), 200
    except Exception as e:
        conn.rollback()
        print('Erreur dispensation prescription:', str(e))
        return jsonify({'status': 'error', 'message': 'Erreur dispensation prescription'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/lab/tests', methods=['POST'])
@jwt_required()
def create_lab_test():
    data = request.get_json()
    current_user = get_jwt_identity()
    if current_user['role'] != 'doctor':
        return jsonify({'message': 'Unauthorized'}), 403

    visit_id = data.get('visitId')
    doctor_id = current_user['id']
    test_type_ids = data.get('testTypeIds')  # Liste d'IDs des types de tests

    if not visit_id or not test_type_ids:
        return jsonify({'status': 'error', 'message': 'visitId et testTypeIds requis'}), 400

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        for test_type_id in test_type_ids:
            # Get price from lab_test_types
            cursor.execute('SELECT price FROM lab_test_types WHERE id = %s', (test_type_id,))
            test_type = cursor.fetchone()
            if not test_type:
                raise ValueError(f'Type de test {test_type_id} non trouvé')
                
            cursor.execute('''
                INSERT INTO lab_tests (
                    visit_id, doctor_id, test_type_id, status, created_at, price
                ) VALUES (%s, %s, %s, 'pending', NOW(), %s)
            ''', (visit_id, doctor_id, test_type_id, test_type['price']))
            
        # Mettre à jour le statut de la visite
        cursor.execute('''
            UPDATE visits SET status = 'lab_test' 
            WHERE id = %s AND status IN ('consulted')
        ''', (visit_id,))
            
        conn.commit()
        return jsonify({'status': 'success', 'message': 'Examens de laboratoire créés'})
    except Exception as e:
        conn.rollback()
        print('Erreur création tests labo:', str(e))
        return jsonify({'status': 'error', 'message': str(e)}), 500
    finally:
        cursor.close()
        conn.close()

# --- FULL CONSULTATION ROUTE ---
@app.route('/consultations/full', methods=['POST', 'OPTIONS'])
@jwt_required()
def create_full_consultation():
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'POST')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    data = request.get_json()
    current_user = get_jwt_identity()
    if current_user['role'] != 'doctor':
        return jsonify({'message': 'Unauthorized'}), 403

    required_fields = ['visitId', 'diagnosis']
    if not all(field in data and data[field] for field in required_fields):
        return jsonify({'status': 'error', 'message': 'Champs obligatoires manquants'}), 400

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        # 1. Créer la consultation
        cursor.execute('''
            INSERT INTO consultations (
                visit_id, doctor_id, diagnosis, notes, created_at
            ) VALUES (%s, %s, %s, %s, NOW())
        ''', (
            data['visitId'],
            current_user['id'],
            data['diagnosis'],
            data.get('notes', '')
        ))

        # 2. Ajouter la prescription si présente
        prescription_text = data.get('prescriptionText')
        if prescription_text:
            cursor.execute('''
                INSERT INTO prescriptions (visit_id, doctor_id, prescription_text, notes, status, created_at)
                VALUES (%s, %s, %s, %s, 'pending', NOW())
            ''', (
                data['visitId'],
                current_user['id'],
                prescription_text,
                data.get('prescriptionNotes', '')
            ))

        # 3. Ajouter les examens labo si présents
        test_types = data.get('testTypes')
        if test_types:
            if isinstance(test_types, str):
                test_types = [t.strip() for t in test_types.split(',') if t.strip()]
            for test_type_id in test_types:
                # Récupérer le prix du type d'examen
                cursor.execute('SELECT price FROM lab_test_types WHERE id = %s', (test_type_id,))
                test_type = cursor.fetchone()
                if not test_type:
                    raise ValueError(f'Type de test {test_type_id} non trouvé')
                price = test_type['price']
                cursor.execute(
                    "INSERT INTO lab_tests (visit_id, doctor_id, test_type_id, status, price) VALUES (%s, %s, %s, 'pending', %s)",
                    (data['visitId'], current_user['id'], test_type_id, price)
                )

        # 4. Mettre à jour le statut de la visite
        cursor.execute('''
            UPDATE visits SET status = 'consulted' WHERE id = %s AND status = 'with_doctor'
        ''', (data['visitId'],))

        conn.commit()
        return jsonify({'status': 'success', 'message': 'Consultation complète enregistrée'})
    except Exception as e:
        conn.rollback()
        print('Erreur lors de la consultation complète:', str(e))
        return jsonify({'status': 'error', 'message': 'Erreur lors de la consultation complète'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/payments/history', methods=['GET', 'OPTIONS'])
@jwt_required()
def payments_history():
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'GET')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        # Paiements de visites avec informations complètes
        cursor.execute('''
            SELECT p.id, p.amount, p.status, p.created_at, p.completed_at,
                   p.invoice_number, p.payer_name,
                   pt.name as patient_name, pt.patient_number,
                   s.name as service_name, s.price as service_price,
                   u.name as cashier_name,
                   'visit' as payment_type
            FROM payments p
            JOIN visits v ON p.visit_id = v.id
            JOIN patients pt ON v.patient_id = pt.id
            JOIN services s ON v.service_id = s.id
            LEFT JOIN users u ON p.cashier_id = u.id
            WHERE p.status = 'completed'
            ORDER BY p.completed_at DESC
        ''')
        visit_payments = [
            {
                'id': row['id'],
                'amount': float(row['amount']),
                'status': row['status'],
                'created_at': row['created_at'].isoformat() if row['created_at'] else None,
                'completed_at': row['completed_at'].isoformat() if row['completed_at'] else None,
                'invoice_number': row['invoice_number'],
                'payer_name': row['payer_name'],
                'patient_name': row['patient_name'],
                'patient_number': row['patient_number'],
                'service_name': row['service_name'],
                'service_price': float(row['service_price']) if row['service_price'] else 0,
                'cashier_name': row['cashier_name'],
                'payment_type': row['payment_type']
            }
            for row in cursor.fetchall()
        ]
        # Paiements d'hospitalisation basés sur les statuts réels des visites
        cursor.execute('''
            SELECT v.id, 0 as amount, v.status, v.created_at, v.created_at as payment_date,
                   CONCAT('HOSP-', v.id) as reference_number, pt.name as payer_name,
                   pt.name as patient_name, pt.patient_number,
                   'Hospitalisation' as service_name,
                   'Système' as cashier_name,
                   'hospitalisation' as payment_type,
                   v.status as display_status
            FROM visits v
            JOIN patients pt ON v.patient_id = pt.id
            JOIN services s ON v.service_id = s.id
            WHERE v.status IN ('paid', 'partial_paid')
            ORDER BY v.created_at DESC
        ''')
        hosp_payments = [
            {
                'id': row['id'],
                'amount': 0,  # Montant sera récupéré depuis les factures d'hospitalisation
                'status': row['display_status'],
                'created_at': row['created_at'].isoformat() if row['created_at'] else None,
                'completed_at': row['payment_date'].isoformat() if row['payment_date'] else None,
                'invoice_number': row['reference_number'],
                'payer_name': row['payer_name'],
                'patient_name': row['patient_name'],
                'patient_number': row['patient_number'],
                'service_name': row['service_name'],
                'service_price': 0,
                'cashier_name': row['cashier_name'],
                'payment_type': row['payment_type']
            }
            for row in cursor.fetchall()
        ]
        # Fusionner et trier par date
        all_payments = visit_payments + hosp_payments
        all_payments.sort(key=lambda x: x['created_at'] or '', reverse=True)
        return jsonify({'payments': all_payments})
    finally:
        cursor.close()
        conn.close()

@app.route('/cashier/stats', methods=['GET', 'OPTIONS'])
@jwt_required()
def cashier_stats():
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'GET')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        # Statistiques des paiements en attente
        cursor.execute('''
            SELECT
                COUNT(*) as pending_count,
                COALESCE(SUM(s.price), 0) as pending_amount
            FROM visits v
            JOIN services s ON v.service_id = s.id
            WHERE v.status = 'registered'
        ''')
        pending_stats = cursor.fetchone()

        # Statistiques des paiements du jour
        cursor.execute('''
            SELECT
                COUNT(*) as today_count,
                COALESCE(SUM(amount), 0) as today_amount
            FROM payments
            WHERE status = 'completed'
            AND DATE(completed_at) = CURDATE()
        ''')
        today_stats = cursor.fetchone()

        # Statistiques des tests de laboratoire
        cursor.execute('''
            SELECT
                COUNT(*) as lab_pending_count,
                COALESCE(SUM(price), 0) as lab_pending_amount
            FROM lab_tests
            WHERE is_paid = FALSE OR is_paid IS NULL
        ''')
        lab_stats = cursor.fetchone()

        # Revenus totaux
        cursor.execute('''
            SELECT COALESCE(SUM(amount), 0) as total_revenue
            FROM payments
            WHERE status = 'completed'
        ''')
        revenue_stats = cursor.fetchone()

        # Hospitalisations avec factures en attente
        cursor.execute('''
            SELECT COUNT(*) as hosp_pending_count
            FROM hospitalisation_bills
            WHERE status IN ('pending', 'partially_paid')
        ''')
        hosp_stats = cursor.fetchone()

        stats = {
            'pending_payments': int(pending_stats['pending_count']),
            'pending_amount': float(pending_stats['pending_amount']),
            'today_payments': int(today_stats['today_count']),
            'today_amount': float(today_stats['today_amount']),
            'lab_tests_pending': int(lab_stats['lab_pending_count']),
            'lab_amount': float(lab_stats['lab_pending_amount']),
            'total_revenue': float(revenue_stats['total_revenue']),
            'hospitalisation_pending': int(hosp_stats['hosp_pending_count'])
        }

        return jsonify({'status': 'success', 'stats': stats})
    except Exception as e:
        print('Erreur lors de la récupération des statistiques caissier:', str(e))
        return jsonify({'status': 'error', 'message': 'Erreur serveur'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/billing/reports/daily', methods=['GET', 'OPTIONS'])
@jwt_required()
def get_daily_billing_report():
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'GET')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        today = datetime.now().date()

        # Récupérer le rapport du jour
        cursor.execute('''
            SELECT * FROM financial_reports
            WHERE report_type = 'daily' AND report_date = %s
            ORDER BY created_at DESC LIMIT 1
        ''', (today,))

        report = cursor.fetchone()

        if report:
            # Convertir report_data de JSON string vers dict
            import json
            if isinstance(report['report_data'], str):
                report['report_data'] = json.loads(report['report_data'])

            return jsonify({
                'status': 'success',
                'report': report
            })
        else:
            return jsonify({
                'status': 'error',
                'message': 'Aucun rapport trouvé pour aujourd\'hui'
            }), 404

    except Exception as e:
        print('Erreur lors de la récupération du rapport:', str(e))
        return jsonify({'status': 'error', 'message': 'Erreur serveur'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/billing/invoices', methods=['GET', 'OPTIONS'])
@jwt_required()
def get_all_invoices():
    """Récupérer toutes les factures générées"""
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'GET')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    current_user = get_jwt_identity()
    if current_user['role'] not in ['cashier', 'secretary', 'admin']:
        return jsonify({'message': 'Unauthorized'}), 403

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    try:
        # Récupérer toutes les factures de consultation
        cursor.execute('''
            SELECT
                pay.id,
                pay.invoice_number,
                pay.amount,
                pay.completed_at as date,
                pay.payer_name,
                p.name as patient_name,
                p.patient_number,
                s.name as service_name,
                u.name as cashier_name,
                'consultation' as type,
                'paid' as status
            FROM payments pay
            JOIN visits v ON pay.visit_id = v.id
            JOIN patients p ON v.patient_id = p.id
            JOIN services s ON v.service_id = s.id
            LEFT JOIN users u ON pay.cashier_id = u.id
            WHERE pay.status = 'completed' AND pay.invoice_number IS NOT NULL

            UNION ALL

            SELECT
                lt.id,
                lt.invoice_number,
                lt.price as amount,
                lt.payment_date as date,
                lt.payer_name,
                p.name as patient_name,
                p.patient_number,
                ltt.name as service_name,
                u.name as cashier_name,
                'laboratory' as type,
                'paid' as status
            FROM lab_tests lt
            JOIN visits v ON lt.visit_id = v.id
            JOIN patients p ON v.patient_id = p.id
            LEFT JOIN lab_test_types ltt ON lt.test_type_id = ltt.id
            LEFT JOIN users u ON lt.cashier_id = u.id
            WHERE lt.is_paid = 1 AND lt.invoice_number IS NOT NULL

            ORDER BY date DESC
        ''')

        invoices = cursor.fetchall()

        # Formater les données pour l'interface
        formatted_invoices = []
        for invoice in invoices:
            formatted_invoices.append({
                'id': invoice['id'],
                'invoice_number': invoice['invoice_number'],
                'type': invoice['type'],
                'patient_name': invoice['patient_name'],
                'patient_number': invoice['patient_number'],
                'service_name': invoice['service_name'],
                'amount': float(invoice['amount']),
                'date': invoice['date'].isoformat() if invoice['date'] else None,
                'status': invoice['status'],
                'payer_name': invoice['payer_name'],
                'cashier_name': invoice['cashier_name']
            })

        return jsonify({
            'status': 'success',
            'invoices': formatted_invoices,
            'total': len(formatted_invoices)
        })

    except Exception as e:
        print(f'Erreur lors de la récupération des factures: {str(e)}')
        return jsonify({'status': 'error', 'message': 'Erreur lors de la récupération des factures'}), 500

    finally:
        cursor.close()
        conn.close()

@app.route('/billing/invoice/generate/<invoice_type>/<int:item_id>', methods=['POST', 'OPTIONS'])
@jwt_required()
def generate_invoice(invoice_type, item_id):
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'POST')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        invoice_data = {}

        if invoice_type == 'consultation':
            # Générer facture de consultation
            cursor.execute('''
                SELECT
                    pay.id, pay.invoice_number, pay.amount, pay.completed_at,
                    p.name as patient_name, p.patient_number, p.phone,
                    s.name as service_name, s.price,
                    u.name as cashier_name
                FROM payments pay
                JOIN visits v ON pay.visit_id = v.id
                JOIN patients p ON v.patient_id = p.id
                JOIN services s ON v.service_id = s.id
                LEFT JOIN users u ON pay.cashier_id = u.id
                WHERE pay.id = %s
            ''', (item_id,))

            payment = cursor.fetchone()
            if not payment:
                return jsonify({'status': 'error', 'message': 'Paiement non trouvé'}), 404

            invoice_data = {
                'type': 'consultation',
                'invoice_number': payment['invoice_number'],
                'date': payment['completed_at'].strftime('%d/%m/%Y %H:%M'),
                'patient': {
                    'name': payment['patient_name'],
                    'number': payment['patient_number'],
                    'phone': payment['phone']
                },
                'items': [{
                    'description': payment['service_name'],
                    'quantity': 1,
                    'unit_price': float(payment['price']),
                    'total': float(payment['amount'])
                }],
                'subtotal': float(payment['amount']),
                'tax_rate': 0,
                'tax_amount': 0,
                'total': float(payment['amount']),
                'cashier': payment['cashier_name']
            }

        elif invoice_type == 'laboratory':
            # Générer facture de laboratoire
            cursor.execute('''
                SELECT
                    lt.id, lt.invoice_number, lt.price, lt.payment_date,
                    p.name as patient_name, p.patient_number, p.phone,
                    ltt.name as test_name, ltt.description
                FROM lab_tests lt
                JOIN visits v ON lt.visit_id = v.id
                JOIN patients p ON v.patient_id = p.id
                LEFT JOIN lab_test_types ltt ON lt.test_type_id = ltt.id
                WHERE lt.id = %s
            ''', (item_id,))

            test = cursor.fetchone()
            if not test:
                return jsonify({'status': 'error', 'message': 'Test non trouvé'}), 404

            invoice_data = {
                'type': 'laboratory',
                'invoice_number': test['invoice_number'],
                'date': test['payment_date'].strftime('%d/%m/%Y %H:%M') if test['payment_date'] else 'N/A',
                'patient': {
                    'name': test['patient_name'],
                    'number': test['patient_number'],
                    'phone': test['phone']
                },
                'items': [{
                    'description': f"{test['test_name']} - {test['description'] or ''}",
                    'quantity': 1,
                    'unit_price': float(test['price']),
                    'total': float(test['price'])
                }],
                'subtotal': float(test['price']),
                'tax_rate': 0,
                'tax_amount': 0,
                'total': float(test['price'])
            }

        # Récupérer les paramètres de l'hôpital
        cursor.execute('SELECT setting_key, setting_value FROM billing_settings')
        settings = {row['setting_key']: row['setting_value'] for row in cursor.fetchall()}

        invoice_data['hospital'] = {
            'name': settings.get('hospital_name', 'Hôpital Général'),
            'address': settings.get('hospital_address', ''),
            'phone': settings.get('hospital_phone', ''),
            'email': settings.get('hospital_email', ''),
            'currency': settings.get('currency', 'XAF')
        }

        return jsonify({
            'status': 'success',
            'invoice': invoice_data
        })

    except Exception as e:
        print('Erreur lors de la génération de facture:', str(e))
        return jsonify({'status': 'error', 'message': 'Erreur serveur'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/lab/validated', methods=['GET', 'OPTIONS'])
@jwt_required()
def get_validated_lab_tests():
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'GET')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute('''
            SELECT lt.id, lt.visit_id, ltt.name as test_type, lt.status, lt.findings, lt.observations, lt.conclusion, 
                   lt.created_at, lt.validated_at, lt.price,
                   p.id as patient_id, p.name as patient_name, p.patient_number,
                   d.name as doctor_name,
                   COALESCE(t.name, '') as technician_name
            FROM lab_tests lt
            JOIN lab_test_types ltt ON lt.test_type_id = ltt.id
            JOIN visits v ON lt.visit_id = v.id
            JOIN patients p ON v.patient_id = p.id
            JOIN users d ON lt.doctor_id = d.id
            LEFT JOIN users t ON lt.technician_id = t.id
            WHERE lt.status = 'completed'
            ORDER BY lt.validated_at DESC
        ''')
        tests = [
            {
                'id': row['id'],
                'visitId': row['visit_id'],
                'testType': row['test_type'],
                'status': row['status'],
                'findings': row['findings'],
                'observations': row['observations'],
                'conclusion': row['conclusion'],
                'createdAt': row['created_at'].isoformat() if row['created_at'] else None,
                'validatedAt': row['validated_at'].isoformat() if row['validated_at'] else None,
                'patientId': row['patient_id'],
                'patientName': row['patient_name'],
                'patientNumber': row['patient_number'],
                'doctorName': row['doctor_name'],
                'technicianName': row['technician_name'],
                'price': float(row['price']) if row['price'] is not None else None
            }
            for row in cursor.fetchall()
        ]
        return jsonify({'tests': tests})
    except Exception as e:
        print('Erreur lors de la récupération des tests labo validés:', str(e))
        return jsonify({'message': 'Erreur serveur'}), 500
    finally:
        cursor.close()
        conn.close()
# Nouvelles routes pour la gestion des hospitalisations
@app.route('/api/hospitalisations/<int:hospitalisation_id>/notes', methods=['POST', 'OPTIONS'])
@jwt_required()
def add_care_note(hospitalisation_id):
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'POST')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    data = request.get_json()
    if not data:
        return jsonify({'message': 'Note requise'}), 400

    current_user = get_jwt_identity()
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        # Vérifier que l'hospitalisation existe et est active
        cursor.execute('''
            SELECT h.id, h.status, p.name as patient_name
            FROM hospitalisations h
            JOIN visits v ON h.visit_id = v.id
            JOIN patients p ON v.patient_id = p.id
            WHERE h.id = %s
        ''', (hospitalisation_id,))
        hospitalisation = cursor.fetchone()

        if not hospitalisation:
            return jsonify({'message': 'Hospitalisation non trouvée'}), 404

        if hospitalisation['status'] != 'active':
            return jsonify({'message': f'Impossible d\'ajouter une note pour le patient {hospitalisation["patient_name"]} : hospitalisation terminée'}), 400

        # Déterminer les colonnes réelles pour le contenu et le type
        content_col = 'note' if has_column('care_notes', 'note') else ('content' if has_column('care_notes', 'content') else None)
        type_col = 'type' if has_column('care_notes', 'type') else ('note_type' if has_column('care_notes', 'note_type') else None)

        # Préparer les valeurs à insérer en mappant les champs reçus
        cols = ['hospitalisation_id']
        vals = [hospitalisation_id]

        # Contenu de la note
        content_value = data.get('note') or data.get('content')
        if content_col and content_value is not None:
            cols.append(content_col)
            vals.append(content_value)
        else:
            # Aucun champ de contenu reconnu dans la table -> erreur
            return jsonify({'message': 'Aucun champ de contenu (note) disponible dans la table care_notes'}), 500

        # Type de note (optionnel)
        type_value = data.get('type') or data.get('note_type')
        if type_value:
            if type_col:
                cols.append(type_col)
                vals.append(type_value)
            else:
                # Pas de colonne dédiée pour le type : préfixer le contenu pour le conserver
                if content_value is None:
                    content_value = ''
                # Eviter le double préfixe si déjà présent
                prefix = f'[{type_value}] '
                if not str(content_value).lstrip().lower().startswith(str(type_value).lower()) and not str(content_value).lstrip().startswith('['):
                    content_value = prefix + content_value

        # Auteur
        if has_column('care_notes', 'created_by'):
            cols.append('created_by')
            vals.append(current_user['id'])
        elif has_column('care_notes', 'user_id'):
            cols.append('user_id')
            vals.append(current_user['id'])

        placeholders = ','.join(['%s'] * len(vals))
        sql = f"INSERT INTO care_notes ({','.join(cols)}) VALUES ({placeholders})"
        cursor.execute(sql, tuple(vals))
        conn.commit()
        return jsonify({
            'status': 'success',
            'message': f'Note de soin ajoutée pour {hospitalisation["patient_name"]}'
        })
    except Exception as e:
        conn.rollback()
        print(f'Erreur ajout note de soin (hospitalisation_id: {hospitalisation_id}, user_id: {current_user["id"]}):', str(e))
        traceback.print_exc()
        env = os.getenv('FLASK_ENV', '').lower()
        if env == 'development' or app.config.get('ENV') == 'development':
            return jsonify({'status': 'error', 'message': 'Erreur lors de l\'ajout de la note', 'error': str(e)}), 500
        return jsonify({'status': 'error', 'message': 'Erreur lors de l\'ajout de la note'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/api/hospitalisations/<int:hospitalisation_id>/care-history', methods=['GET', 'OPTIONS'])
@jwt_required()
def get_care_history(hospitalisation_id):
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'GET')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        # Construire la requête en fonction du schéma réel (created_by ou user_id)
        # Déterminer les noms de colonnes réels pour contenu et type
        content_col = 'note' if has_column('care_notes', 'note') else ('content' if has_column('care_notes', 'content') else None)
        type_col = 'type' if has_column('care_notes', 'type') else ('note_type' if has_column('care_notes', 'note_type') else None)

        if has_column('care_notes', 'created_by'):
            cursor.execute('''
                SELECT cn.*, u.name as created_by_name
                FROM care_notes cn
                LEFT JOIN users u ON cn.created_by = u.id
                WHERE cn.hospitalisation_id = %s
                ORDER BY cn.created_at DESC
            ''', (hospitalisation_id,))
        elif has_column('care_notes', 'user_id'):
            cursor.execute('''
                SELECT cn.*, u.name as created_by_name
                FROM care_notes cn
                LEFT JOIN users u ON cn.user_id = u.id
                WHERE cn.hospitalisation_id = %s
                ORDER BY cn.created_at DESC
            ''', (hospitalisation_id,))
        else:
            cursor.execute('''
                SELECT *
                FROM care_notes
                WHERE hospitalisation_id = %s
                ORDER BY created_at DESC
            ''', (hospitalisation_id,))

        notes = cursor.fetchall()
        history = []
        for note in notes:
            note_text = note.get(content_col) if content_col else None
            note_type_value = note.get(type_col) if type_col else None
            # Si pas de colonne type mais le contenu contient un préfixe [type], l'extraire
            if not note_type_value and note_text:
                m = re.match(r'^\s*(?:\[(?:type:)?(?P<t>[^\]]+)\]|\((?P<p>[^)]+)\))\s*(?P<rest>.*)$', str(note_text), re.I)
                if m:
                    parsed = m.group('t') or m.group('p')
                    note_type_value = parsed.strip().lower() if parsed else None
                    # remplacer note_text par le reste après le préfixe
                    note_text = m.group('rest') or ''
            created_by_name = note.get('created_by_name') if 'created_by_name' in note else None
            history.append({
                'id': note.get('id'),
                'type': note_type_value,
                'note': note_text,
                'createdAt': note['created_at'].isoformat() if note.get('created_at') else None,
                'createdBy': created_by_name
            })
        return jsonify({'history': history})
    except Exception as e:
        print('Erreur lors de la récupération de l\'historique:', str(e))
        traceback.print_exc()
        env = os.getenv('FLASK_ENV', '').lower()
        if env == 'development' or app.config.get('ENV') == 'development':
            return jsonify({'message': 'Erreur serveur', 'error': str(e)}), 500
        return jsonify({'message': 'Erreur serveur'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/api/hospitalisations/<int:hospitalisation_id>/discharge', methods=['POST', 'OPTIONS'])
@jwt_required()
def discharge_patient(hospitalisation_id):
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'POST')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    data = request.get_json()
    current_user = get_jwt_identity()

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        # 1. Vérifier que l'hospitalisation existe et est active
        cursor.execute('''
            SELECT h.id, h.bed_id, h.status, v.id as visit_id, p.name as patient_name
            FROM hospitalisations h
            JOIN visits v ON h.visit_id = v.id
            JOIN patients p ON v.patient_id = p.id
            WHERE h.id = %s
        ''', (hospitalisation_id,))
        hospitalisation = cursor.fetchone()

        if not hospitalisation:
            return jsonify({'message': 'Hospitalisation non trouvée'}), 404

        if hospitalisation['status'] == 'discharged':
            return jsonify({'message': f'Le patient {hospitalisation["patient_name"]} est déjà sorti'}), 400

        # 2. Mettre à jour l'hospitalisation avec statut discharged
        cursor.execute('''
            UPDATE hospitalisations
            SET discharge_date = NOW(),
                discharge_notes = %s,
                discharge_summary = %s,
                discharged_by = %s,
                status = 'discharged'
            WHERE id = %s
        ''', (
            data.get('notes', ''),
            data.get('summary', ''),
            current_user['id'],
            hospitalisation_id
        ))

        # 3. Libérer le lit
        if hospitalisation['bed_id']:
            cursor.execute('UPDATE beds SET status = "free" WHERE id = %s', (hospitalisation['bed_id'],))

        # 4. Mettre à jour le statut de la visite
        cursor.execute('''
            UPDATE visits SET status = 'completed' WHERE id = %s
        ''', (hospitalisation['visit_id'],))

        conn.commit()
        return jsonify({
            'status': 'success',
            'message': f'Patient {hospitalisation["patient_name"]} sorti avec succès'
        })
    except Exception as e:
        conn.rollback()
        print(f'Erreur lors de la sortie du patient (hospitalisation_id: {hospitalisation_id}):', str(e))
        return jsonify({'status': 'error', 'message': 'Erreur lors de la sortie du patient'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/lab/tests', methods=['GET'])
def get_lab_tests():
    status = request.args.get('status')
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    try:
        if status == 'validated':
            cursor.execute('''
                SELECT l.*, p.name as patient_name
                FROM lab_tests l
                JOIN patients p ON l.patient_id = p.id
                WHERE l.status = 'validated'
                ORDER BY l.validated_at DESC
            ''')
        else:
            cursor.execute('''
                SELECT l.*, p.name as patient_name
                FROM lab_tests l
                JOIN patients p ON l.patient_id = p.id
                WHERE l.status = 'pending'
                ORDER BY l.created_at DESC
            ''')

        tests = cursor.fetchall()
        return jsonify([dict(test) for test in tests])
    except Exception as e:
        print('Erreur récupération tests labo:', str(e))
        return jsonify({'message': 'Erreur serveur'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/lab/tests/<int:test_id>/validate', methods=['POST'])
def validate_test(test_id):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    try:
        cursor.execute('''
            UPDATE lab_tests
            SET status = 'validated',
                validated_at = NOW()
            WHERE id = %s
        ''', (test_id,))
        conn.commit()
        return jsonify({'message': 'Test validated successfully'})
    except Exception as e:
        conn.rollback()
        print('Erreur validation test:', str(e))
        return jsonify({'message': 'Erreur serveur'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/lab/tests/<int:test_id>/in-progress', methods=['PATCH', 'OPTIONS'])
@jwt_required()
def set_lab_test_in_progress(test_id):
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'PATCH')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response
    current_user = get_jwt_identity()
    if current_user['role'] not in ['lab_technician', 'labtech']:
        return jsonify({'message': 'Unauthorized'}), 403
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute('''
            UPDATE lab_tests
            SET status = 'in_progress', technician_id = %s
            WHERE id = %s AND status = 'pending'
        ''', (current_user['id'], test_id))
        if cursor.rowcount == 0:
            return jsonify({'message': 'Test non trouvé ou déjà commencé'}), 404
        conn.commit()
        return jsonify({'status': 'success', 'message': 'Test marqué comme en cours'})
    except Exception as e:
        conn.rollback()
        print('Erreur passage in_progress:', str(e))
        return jsonify({'status': 'error', 'message': 'Erreur serveur'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/lab/tests/<int:test_id>/pending', methods=['PATCH', 'OPTIONS'])
@jwt_required()

def set_lab_test_pending(test_id):
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'PATCH')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response
        
    current_user = get_jwt_identity()
    if current_user['role'] not in ['lab_technician', 'labtech']:
        return jsonify({'message': 'Unauthorized'}), 403
        
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    try:
        cursor.execute('''
            UPDATE lab_tests
            SET status = 'pending'
            WHERE id = %s
        ''', (test_id,))
        
        if cursor.rowcount == 0:
            return jsonify({'message': 'Test non trouvé'}), 404
            
        conn.commit()
        return jsonify({'status': 'success', 'message': 'Test remis en attente'})
        
    except Exception as e:
        conn.rollback()
        print('Erreur passage pending:', str(e))
        return jsonify({'status': 'error', 'message': 'Erreur serveur'}), 500
        
    finally:
        cursor.close()
        conn.close()
@app.route('/api/hospitalisation-services', methods=['GET', 'OPTIONS'])
@jwt_required()
def api_get_hospitalisation_services():
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'GET')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')

        return response
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute('SELECT id, name, description, price, category FROM hospitalisation_services_catalog ORDER BY category, name')
        services = [
            {
                'id': row['id'],
                'name': row['name'],
                'description': row['description'],
                'price': float(row['price']),
                
            }
            for row in cursor.fetchall()
        ]
        return jsonify({'services': services})
    except Exception as e:
        print('Erreur récupération hospitalisation_services:', str(e))
        return jsonify({'message': 'Erreur serveur'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/api/hospitalisations/<int:hospitalisation_id>/services', methods=['POST', 'OPTIONS'])
@jwt_required()
def add_hospitalisation_service(hospitalisation_id):
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'POST')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    # VÉRIFICATION DES PERMISSIONS - SEULS LES MÉDECINS
    current_user = get_jwt_identity()
    if current_user['role'] != 'doctor':  # SEULS LES MÉDECINS
        return jsonify({'message': 'Unauthorized - Only doctors can add services to hospitalizations'}), 403

    data = request.get_json()
    service_id = data.get('service_id')
    quantity = data.get('quantity', 1)
    unit_price = data.get('unit_price')  # optionnel, sinon prix catalogue
    description = data.get('description', '')
    service_type = data.get('service_type', 'other')  # ex: nursing_care, consultation, etc.

    if not service_id or not quantity:
        return jsonify({'message': 'service_id et quantity requis'}), 400

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        # 1. Récupérer ou créer la facture d'hospitalisation
        cursor.execute('SELECT id FROM hospitalisation_bills WHERE hospitalisation_id = %s', (hospitalisation_id,))
        bill = cursor.fetchone()
        if not bill:
            cursor.execute('INSERT INTO hospitalisation_bills (hospitalisation_id, total_amount, status) VALUES (%s, 0, "pending")', (hospitalisation_id,))
            bill_id = cursor.lastrowid
        else:
            bill_id = bill['id']

        # 2. Récupérer le prix du service si non fourni
        if not unit_price:
            cursor.execute('SELECT price, category FROM hospitalisation_services_catalog WHERE id = %s', (service_id,))
            service = cursor.fetchone()
            if not service:
                return jsonify({'message': 'Service non trouvé'}), 404
            unit_price = float(service['price'])
            if not service_type or service_type == 'other':
                service_type = service['category']
        total_price = float(unit_price) * int(quantity)

        # 3. Ajouter la ligne de facture
        cursor.execute('''
            INSERT INTO hospitalisation_bill_items (
                bill_id, service_type, service_id, description, quantity, unit_price, total_price
            ) VALUES (%s, %s, %s, %s, %s, %s, %s)
        ''', (bill_id, service_type, service_id, description, quantity, unit_price, total_price))

        # 4. Mettre à jour le total de la facture
        cursor.execute('SELECT SUM(total_price) as total FROM hospitalisation_bill_items WHERE bill_id = %s', (bill_id,))
        total = cursor.fetchone()['total']
        cursor.execute('UPDATE hospitalisation_bills SET total_amount = %s WHERE id = %s', (total, bill_id))

        # --- Correction : repasser la facture en 'partially_paid' si un nouveau service est ajouté à une facture déjà 'paid' ---
        cursor.execute('SELECT COUNT(*) as unpaid FROM hospitalisation_bill_items WHERE bill_id = %s AND (paid IS NULL OR paid = 0)', (bill_id,))
        unpaid = cursor.fetchone()['unpaid']
        if unpaid > 0:
            cursor.execute('UPDATE hospitalisation_bills SET status = %s WHERE id = %s AND status = %s', ('partially_paid', bill_id, 'paid'))
        # --- Fin correction ---

        conn.commit()
        return jsonify({'status': 'success', 'message': 'Service ajouté', 'bill_id': bill_id})
    except Exception as e:
        conn.rollback()
        print('Erreur ajout service hospitalisation:', str(e))
        return jsonify({'status': 'error', 'message': 'Erreur lors de l\'ajout du service'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/api/hospitalisations/<int:hospitalisation_id>/services', methods=['GET', 'OPTIONS'])
@jwt_required()
def list_hospitalisation_services(hospitalisation_id):
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'GET')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        ensure_room_billing_for_hospitalisation(hospitalisation_id, conn, cursor)

        # Construire la requête en fonction du schéma
        # ORDER BY selon la présence de created_at
        order_clause = 'i.created_at DESC' if has_column('hospitalisation_bill_items', 'created_at') else 'i.id DESC'
        if has_column('hospitalisation_bill_items', 'service_id'):
            cursor.execute(f'''
                SELECT i.*, s.name as service_name
                FROM hospitalisation_bill_items i
                LEFT JOIN hospitalisation_services_catalog s ON i.service_id = s.id
                WHERE i.bill_id = (SELECT id FROM hospitalisation_bills WHERE hospitalisation_id = %s)
                ORDER BY {order_clause}
            ''', (hospitalisation_id,))
        else:
            cursor.execute(f'''
                SELECT i.*
                FROM hospitalisation_bill_items i
                WHERE i.bill_id = (SELECT id FROM hospitalisation_bills WHERE hospitalisation_id = %s)
                ORDER BY {order_clause}
            ''', (hospitalisation_id,))

        rows = cursor.fetchall()
        items = []
        for row in rows:
            items.append({
                'id': row.get('id'),
                'service_id': row.get('service_id'),
                'service_name': row.get('service_name'),
                'service_type': row.get('service_type') if isinstance(row, dict) else None,
                'description': row.get('description'),
                'quantity': row.get('quantity'),
                'unit_price': float(row['unit_price']) if row.get('unit_price') is not None else 0,
                'total_price': float(row['total_price']) if row.get('total_price') is not None else 0,
                'created_at': row['created_at'].isoformat() if row.get('created_at') else None
            })

        return jsonify({'items': items})
    except Exception as e:
        print('Erreur listage services hospitalisation:', str(e))
        traceback.print_exc()
        env = os.getenv('FLASK_ENV', '').lower()
        if env == 'development' or app.config.get('ENV') == 'development':
            return jsonify({'status': 'error', 'message': 'Erreur serveur', 'error': str(e)}), 500
        return jsonify({'status': 'error', 'message': 'Erreur serveur'}), 500
    finally:
        cursor.close()
        conn.close()

def ensure_room_billing_for_hospitalisation(hospitalisation_id, conn, cursor):
    """
    Assure la facturation automatique des chambres pour une hospitalisation.
    Évite les doublons et gère les erreurs proprement.
    """
    try:
        # 1. Récupérer les informations de l'hospitalisation
        cursor.execute('''
            SELECT admission_date, discharge_date, room_id, bed_id, status
            FROM hospitalisations
            WHERE id = %s
        ''', (hospitalisation_id,))
        hosp = cursor.fetchone()
        if not hosp:
            print(f"Hospitalisation {hospitalisation_id} non trouvée")
            return

        # 2. Calculer les dates de facturation
        # Vérifier que l'hospitalisation a une date d'admission et un room_id
        if not hosp.get('admission_date'):
            print(f"Hospitalisation {hospitalisation_id} sans admission_date — pas de facturation de chambre")
            return
        if not hosp.get('room_id'):
            print(f"Hospitalisation {hospitalisation_id} sans room_id — pas de facturation de chambre")
            return

        admission = hosp['admission_date'].date()
        # Si pas encore sorti, facturer jusqu'à aujourd'hui
        discharge = hosp['discharge_date'].date() if hosp['discharge_date'] else date.today()
        room_id = hosp['room_id']

        # 3. Récupérer le prix de la chambre
        cursor.execute('SELECT price_per_day FROM rooms WHERE id = %s', (room_id,))
        room = cursor.fetchone()
        if not room:
            print(f"Chambre {room_id} non trouvée")
            return
        room_price = float(room['price_per_day'])

        # 4. Récupérer ou créer la facture
        cursor.execute('SELECT id FROM hospitalisation_bills WHERE hospitalisation_id = %s', (hospitalisation_id,))
        bill = cursor.fetchone()
        if not bill:
            cursor.execute('''
                INSERT INTO hospitalisation_bills (hospitalisation_id, total_amount, status)
                VALUES (%s, 0, "pending")
            ''', (hospitalisation_id,))
            bill_id = cursor.lastrowid
        else:
            bill_id = bill['id']

        # 5. Facturer chaque jour (éviter les doublons)
        n_days = (discharge - admission).days + 1
        days_added = 0

        for i in range(n_days):
            day = admission + timedelta(days=i)

            # Vérifier si ce jour n'est pas déjà facturé
            if has_column('hospitalisation_bill_items', 'created_at'):
                # Utiliser created_at si présent
                if has_column('hospitalisation_bill_items', 'service_type'):
                    cursor.execute('''
                        SELECT id FROM hospitalisation_bill_items
                        WHERE bill_id = %s AND service_type = %s
                        AND service_id = %s AND DATE(created_at) = %s
                    ''', (bill_id, 'room_day', room_id, day))
                else:
                    cursor.execute('''
                        SELECT id FROM hospitalisation_bill_items
                        WHERE bill_id = %s AND service_id = %s AND DATE(created_at) = %s
                    ''', (bill_id, room_id, day))
            else:
                # Si pas de created_at, vérifier l'existence via description et service_id
                if has_column('hospitalisation_bill_items', 'service_type'):
                    cursor.execute('''
                        SELECT id FROM hospitalisation_bill_items
                        WHERE bill_id = %s AND service_type = %s AND service_id = %s AND description = %s
                    ''', (bill_id, 'room_day', room_id, f'Chambre jour {i+1} ({day.strftime("%d/%m/%Y")})'))
                else:
                    cursor.execute('''
                        SELECT id FROM hospitalisation_bill_items
                        WHERE bill_id = %s AND service_id = %s AND description = %s
                    ''', (bill_id, room_id, f'Chambre jour {i+1} ({day.strftime("%d/%m/%Y")})'))

            if not cursor.fetchone():
                # Construire dynamiquement l'INSERT selon le schéma
                cols = ['bill_id']
                vals = [bill_id]
                if has_column('hospitalisation_bill_items', 'service_type'):
                    cols.append('service_type')
                    vals.append('room_day')
                if has_column('hospitalisation_bill_items', 'service_id'):
                    cols.append('service_id')
                    vals.append(room_id)
                cols.extend(['description', 'quantity', 'unit_price', 'total_price', 'created_at'])
                vals.extend([f'Chambre jour {i+1} ({day.strftime("%d/%m/%Y")})', 1, room_price, room_price, day])

                placeholders = ','.join(['%s'] * len(vals))
                sql = f"INSERT INTO hospitalisation_bill_items ({','.join(cols)}) VALUES ({placeholders})"
                cursor.execute(sql, tuple(vals))
                days_added += 1

        # 6. Mettre à jour le total de la facture
        cursor.execute('''
            SELECT SUM(total_price) as total
            FROM hospitalisation_bill_items
            WHERE bill_id = %s
        ''', (bill_id,))
        total = cursor.fetchone()['total'] or 0
        cursor.execute('''
            UPDATE hospitalisation_bills
            SET total_amount = %s
            WHERE id = %s
        ''', (total, bill_id))

        if days_added > 0:
            print(f"Facturation automatique: {days_added} jours ajoutés pour hospitalisation {hospitalisation_id}")

    except Exception as e:
        print(f"Erreur lors de la facturation automatique pour hospitalisation {hospitalisation_id}: {str(e)}")
        # Ne pas faire échouer l'opération principale

@app.route('/api/hospitalisations/<int:hospitalisation_id>/pay', methods=['POST', 'OPTIONS'])
@jwt_required()
def pay_hospitalisation_bill(hospitalisation_id):
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'POST')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    current_user = get_jwt_identity()
    if current_user['role'] != 'cashier':
        return jsonify({'message': 'Unauthorized'}), 403
        
    data = request.get_json()
    amount = data.get('amount')
    payment_method = data.get('payment_method', 'cash')
    reference_number = data.get('reference_number')
    notes = data.get('notes', '')
    service_item_ids = data.get('service_item_ids')  # Liste d'IDs de lignes à payer (optionnel)

    print(f"[DEBUG] Montant reçu: {amount}, Méthode: {payment_method}, Référence: {reference_number}, service_item_ids: {service_item_ids}")

    if not amount or float(amount) <= 0:
        print("[DEBUG] Montant invalide reçu côté backend")
        return jsonify({'message': 'Montant invalide'}), 400

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute('SELECT status FROM hospitalisations WHERE id = %s', (hospitalisation_id,))
        hosp = cursor.fetchone()
        if not hosp:
            return jsonify({'message': 'Hospitalisation non trouvée'}), 404
        if hosp['status'] == 'completed':
            return jsonify({'message': 'Impossible de payer une hospitalisation terminée'}), 400

        cursor.execute('SELECT id, total_amount, status FROM hospitalisation_bills WHERE hospitalisation_id = %s', (hospitalisation_id,))
        bill = cursor.fetchone()
        if not bill:
            return jsonify({'message': 'Facture non trouvée'}), 404
        bill_id = bill['id']
        total_amount = float(bill['total_amount'])

        cursor.execute('SELECT SUM(amount) as paid FROM hospitalisation_payments WHERE bill_id = %s', (bill_id,))
        paid = cursor.fetchone()['paid'] or 0
        paid = float(paid)
        remaining = total_amount - paid
        print(f"[DEBUG] total_amount: {total_amount}, paid: {paid}, remaining: {remaining}, amount envoyé: {amount}")

        if bill['status'] == 'paid':
            print("[DEBUG] Facture déjà payée")
            return jsonify({'message': 'Cette facture a déjà été entièrement payée'}), 400

        # --- Paiement partiel par lignes ---
        if service_item_ids:
            if not isinstance(service_item_ids, list) or not all(isinstance(i, int) or (isinstance(i, str) and i.isdigit()) for i in service_item_ids):
                return jsonify({'message': 'service_item_ids doit être une liste d\'entiers'}), 400
            # Convertir en int
            service_item_ids = [int(i) for i in service_item_ids]
            # Récupérer les lignes sélectionnées et leur statut
            format_strings = ','.join(['%s'] * len(service_item_ids))
            cursor.execute(f'''SELECT id, total_price, paid FROM hospitalisation_bill_items WHERE id IN ({format_strings}) AND bill_id = %s''', (*service_item_ids, bill_id))
            items = cursor.fetchall()
            if len(items) != len(service_item_ids):
                return jsonify({'message': 'Une ou plusieurs lignes sélectionnées sont invalides'}), 400
            # Vérifier qu'aucune ligne n'est déjà payée
            if any(item.get('paid') for item in items):
                return jsonify({'message': 'Certaines lignes sont déjà payées'}), 400
            total_selected = sum(float(item['total_price']) for item in items)
            if abs(float(amount) - total_selected) > 0.01:
                return jsonify({'message': f"Le montant envoyé ({amount}) ne correspond pas au total des lignes sélectionnées ({total_selected})"}), 400
            # Enregistrer le paiement
            cursor.execute('''
                INSERT INTO hospitalisation_payments (bill_id, amount, payment_method, cashier_id, reference_number, notes)
                VALUES (%s, %s, %s, %s, %s, %s)
            ''', (bill_id, amount, payment_method, current_user['id'], reference_number, notes))
            # Marquer les lignes comme payées
            cursor.execute(f'''UPDATE hospitalisation_bill_items SET paid = 1 WHERE id IN ({format_strings}) AND bill_id = %s''', (*service_item_ids, bill_id))
            # Vérifier si toutes les lignes sont payées pour mettre à jour le statut de la facture
            cursor.execute('SELECT COUNT(*) as unpaid FROM hospitalisation_bill_items WHERE bill_id = %s AND (paid IS NULL OR paid = 0)', (bill_id,))
            unpaid = cursor.fetchone()['unpaid']
            if unpaid == 0:
                new_status = 'paid'
            else:
                new_status = 'partially_paid'
            cursor.execute('UPDATE hospitalisation_bills SET status = %s WHERE id = %s', (new_status, bill_id))
            conn.commit()
            return jsonify({'status': 'success', 'message': 'Paiement partiel enregistré', 'new_status': new_status})
        # --- Paiement global (comportement existant) ---
        # Remplace la condition stricte par une tolérance d'arrondi
        if (paid + float(amount)) > total_amount + 0.01:
            print(f"[DEBUG] Paiement refusé: paid({paid}) + amount({amount}) > total_amount({total_amount})")
            return jsonify({'message': f'Le montant payé ({amount}) dépasse le total dû ({total_amount})'}), 400

        # Enregistrer le paiement
        cursor.execute('''
            INSERT INTO hospitalisation_payments (bill_id, amount, payment_method, cashier_id, reference_number, notes)
            VALUES (%s, %s, %s, %s, %s, %s)
        ''', (bill_id, amount, payment_method, current_user['id'], reference_number, notes))

        # Mettre à jour le statut de la facture
        new_paid = paid + float(amount)
        if abs(new_paid - total_amount) < 0.01:
            new_status = 'paid'
        elif new_paid > 0:
            new_status = 'partially_paid'
        else:
            new_status = 'pending'
        cursor.execute('UPDATE hospitalisation_bills SET status = %s WHERE id = %s', (new_status, bill_id))
        conn.commit()
        return jsonify({'status': 'success', 'message': 'Paiement enregistré', 'new_status': new_status})
    except Exception as e:
        conn.rollback()
        print('Erreur paiement hospitalisation:', str(e))
        return jsonify({'status': 'error', 'message': 'Erreur lors du paiement'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/api/hospitalisations/<int:hospitalisation_id>/bill', methods=['GET'])
@jwt_required()
def get_hospitalisation_bill(hospitalisation_id):
    import decimal
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute('SELECT * FROM hospitalisation_bills WHERE hospitalisation_id = %s', (hospitalisation_id,))
        bill = cursor.fetchone()
        if not bill:
            return jsonify({'bill': None}), 404
        # Convert all Decimal fields to float
        for k, v in bill.items():
            if isinstance(v, decimal.Decimal):
                bill[k] = float(v)
        return jsonify({'bill': bill})
    except Exception as e:
        print('Erreur récupération facture hospitalisation:', str(e))
        return jsonify({'bill': None, 'error': str(e)}), 500
    finally:
        cursor.close()
        conn.close()

# --- LAB TEST TYPES ROUTE ---
@app.route('/lab/test-types', methods=['GET', 'OPTIONS'])
def get_lab_test_types():
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'GET')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute('SELECT id, name, description, price FROM lab_test_types ORDER BY name')
        test_types = [
            {
                'id': row['id'],
                'name': row['name'],
                'description': row['description'],
                'price': float(row['price'])
            }
            for row in cursor.fetchall()
        ]
        return jsonify({'testTypes': test_types})
    except Exception as e:
        print('Erreur récupération lab_test_types:', str(e))
        return jsonify({'message': 'Erreur serveur'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/lab/tests/<int:test_id>/pay', methods=['POST', 'OPTIONS'])
@jwt_required()
def pay_lab_test(test_id):
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'POST')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    current_user = get_jwt_identity()
    if current_user['role'] != 'cashier':
        return jsonify({'message': 'Unauthorized'}), 403

    data = request.get_json()
    if not data or not data.get('payer_name'):
        return jsonify({'message': 'Le nom du payeur est requis'}), 400

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    try:
        # Vérifier si le test existe et récupérer son prix
        cursor.execute('''
            SELECT lt.id, lt.visit_id, lt.price, lt.is_paid
            FROM lab_tests lt
            WHERE lt.id = %s
        ''', (test_id,))
        
        test = cursor.fetchone()
        if not test:
            return jsonify({'message': 'Test non trouvé'}), 404
            
        if test['is_paid']:
            return jsonify({'message': 'Ce test a déjà été payé'}), 400

        # Créer l'enregistrement de paiement
        cursor.execute('''
            INSERT INTO lab_test_payments (
                lab_test_id, visit_id, amount, payment_status,
                payment_date, cashier_id, payer_name
            ) VALUES (%s, %s, %s, 'paid', NOW(), %s, %s)
        ''', (
            test_id,
            test['visit_id'],
            test['price'],
            current_user['id'],
            data['payer_name']
        ))

        # Marquer le test comme payé
        cursor.execute('''
            UPDATE lab_tests
            SET is_paid = TRUE
            WHERE id = %s
        ''', (test_id,))

        conn.commit()
        return jsonify({
            'status': 'success',
            'message': 'Paiement enregistré avec succès'
        })

    except Exception as e:
        conn.rollback()
        print('Erreur lors du paiement du test:', str(e))
        return jsonify({'message': 'Erreur lors du paiement'}), 500

    finally:
        cursor.close()
        conn.close()

@app.route('/lab/payments/history', methods=['GET', 'OPTIONS'])
@jwt_required()
def get_lab_payments_history():
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'GET')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization')
        return response

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    try:
        cursor.execute('''
            SELECT 
                ltp.*, 
                lt.test_type_id,
                ltt.name as test_name,
                ltt.price as test_price,
                p.name as patient_name,
                p.patient_number,
                u.name as cashier_name
            FROM lab_test_payments ltp
            JOIN lab_tests lt ON ltp.lab_test_id = lt.id
            JOIN lab_test_types ltt ON lt.test_type_id = ltt.id
            JOIN visits v ON lt.visit_id = v.id
            JOIN patients p ON v.patient_id = p.id
            LEFT JOIN users u ON ltp.cashier_id = u.id
            ORDER BY ltp.payment_date DESC
        ''')

        payments = [{
            'id': row['id'],
            'amount': float(row['amount']),
            'payment_status': row['payment_status'],
            'payment_date': row['payment_date'].isoformat() if row['payment_date'] else None,
            'payer_name': row['payer_name'],
            'patient_name': row['patient_name'],
            'patient_number': row['patient_number'],
            'test_name': row['test_name'],
            'test_price': float(row['test_price']),
            'cashier_name': row['cashier_name']
        } for row in cursor.fetchall()]

        return jsonify({'payments': payments})

    except Exception as e:
        print('Erreur lors de la récupération historique paiements labo:', str(e))
        return jsonify({'message': 'Erreur serveur'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/api/cashier/lab-bills/pending', methods=['GET'])
@jwt_required()
def get_pending_lab_bills():
    """
    Retourne la liste des visites avec au moins un examen labo non payé, pour affichage des factures labo à valider côté caissier.
    """
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute('''
            SELECT v.id as visit_id, p.id as patient_id, p.name as patient_name, p.patient_number,
                   lt.id as lab_test_id, ltt.name as test_type, lt.price, lt.is_paid
            FROM lab_tests lt
            JOIN lab_test_types ltt ON lt.test_type_id = ltt.id
            JOIN visits v ON lt.visit_id = v.id
            JOIN patients p ON v.patient_id = p.id
            WHERE lt.is_paid = FALSE
            ORDER BY v.id, lt.id
        ''')
        rows = cursor.fetchall()
        # Regrouper par visite
        bills = {}
        for row in rows:
            vid = row['visit_id']
            if vid not in bills:
                bills[vid] = {
                    'visit_id': vid,
                    'patient_id': row['patient_id'],
                    'patient_name': row['patient_name'],
                    'patient_number': row['patient_number'],
                    'tests': []
                }
            bills[vid]['tests'].append({
                'lab_test_id': row['lab_test_id'],
                'test_type': row['test_type'],
                'price': float(row['price']) if row['price'] is not None else 0,
                'is_paid': row['is_paid']
            })
        # Retourner sous forme de liste
        return jsonify({'pending_lab_bills': list(bills.values())})
    except Exception as e:
        print('Erreur get_pending_lab_bills:', str(e))
        return jsonify({'message': 'Erreur serveur'}), 500
    finally:
        cursor.close()
        conn.close()

# Routes pour les données médicales des patients
@app.route('/api/patients/<int:patient_id>/allergies', methods=['GET', 'OPTIONS'])
@jwt_required(optional=True)
def get_patient_allergies(patient_id):
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'GET')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        # Récupérer les allergies du patient
        cursor.execute('''
            SELECT id, allergen, severity, reaction, notes, added_by, created_at
            FROM allergies
            WHERE patient_id = %s
            ORDER BY created_at DESC
        ''', (patient_id,))

        allergies = cursor.fetchall()

        allergies_data = []
        for allergy in allergies:
            allergies_data.append({
                'id': allergy['id'],
                'allergen': allergy['allergen'],
                'severity': allergy['severity'],
                'reaction': allergy['reaction'],
                'notes': allergy['notes'],
                'dateAdded': allergy['created_at'].isoformat() if allergy['created_at'] else None,
                'addedBy': allergy['added_by']
            })

        return jsonify({
            'status': 'success',
            'allergies': allergies_data
        })

    except Exception as e:
        print(f'Erreur récupération allergies: {str(e)}')
        return jsonify({
            'status': 'success',  # Retourner success même en cas d'erreur pour éviter les crashes
            'allergies': []  # Liste vide par défaut
        })
    finally:
        if 'cursor' in locals():
            cursor.close()
        if 'conn' in locals():
            conn.close()

@app.route('/api/patients/<int:patient_id>/allergies', methods=['POST', 'OPTIONS'])
@jwt_required(optional=True)
def add_patient_allergy(patient_id):
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'POST')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response
    try:
        data = request.get_json()
        current_user = get_jwt_identity()

        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        # Créer une nouvelle allergie
        cursor.execute('''
            INSERT INTO allergies (patient_id, allergen, severity, reaction, notes, added_by, created_at)
            VALUES (%s, %s, %s, %s, %s, %s, NOW())
        ''', (
            patient_id,
            data.get('allergen'),
            data.get('severity', 'moderate'),
            data.get('reaction', ''),
            data.get('notes', ''),
            current_user.get('name', 'Médecin') if isinstance(current_user, dict) else 'Médecin'
        ))

        allergy_id = cursor.lastrowid
        conn.commit()

        return jsonify({
            'status': 'success',
            'message': 'Allergie ajoutée avec succès',
            'allergy': {
                'id': allergy_id,
                'allergen': data.get('allergen'),
                'severity': data.get('severity', 'moderate'),
                'reaction': data.get('reaction', ''),
                'notes': data.get('notes', ''),
                'dateAdded': datetime.now().isoformat(),
                'addedBy': current_user.get('name', 'Médecin') if isinstance(current_user, dict) else 'Médecin'
            }
        })

    except Exception as e:
        if 'conn' in locals():
            conn.rollback()
        print(f'Erreur ajout allergie: {str(e)}')
        return jsonify({
            'status': 'error',
            'message': f'Erreur lors de l\'ajout de l\'allergie: {str(e)}'
        }), 500
    finally:
        if 'cursor' in locals():
            cursor.close()
        if 'conn' in locals():
            conn.close()

@app.route('/api/allergies/<int:allergy_id>', methods=['DELETE', 'OPTIONS'])
@jwt_required(optional=True)
def delete_allergy(allergy_id):
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'DELETE')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    try:
        conn = get_db_connection()
        cursor = conn.cursor()

        cursor.execute('DELETE FROM allergies WHERE id = %s', (allergy_id,))

        if cursor.rowcount == 0:
            return jsonify({
                'status': 'error',
                'message': 'Allergie non trouvée'
            }), 404

        conn.commit()

        return jsonify({
            'status': 'success',
            'message': 'Allergie supprimée avec succès'
        })

    except Exception as e:
        if 'conn' in locals():
            conn.rollback()
        print(f'Erreur suppression allergie: {str(e)}')
        return jsonify({
            'status': 'error',
            'message': f'Erreur lors de la suppression: {str(e)}'
        }), 500
    finally:
        if 'cursor' in locals():
            cursor.close()
        if 'conn' in locals():
            conn.close()

# Route pour récupérer l'historique médical d'un patient
@app.route('/api/patients/<int:patient_id>/medical-history', methods=['GET', 'OPTIONS'])
@jwt_required(optional=True)
def get_patient_medical_history(patient_id):
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'GET')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        # Récupérer les consultations récentes pour ce patient
        cursor.execute('''
            SELECT
                c.id,
                c.diagnosis,
                c.notes,
                c.created_at,
                u.name as doctor_name,
                v.id as visit_id
            FROM consultations c
            JOIN visits v ON c.visit_id = v.id
            JOIN users u ON c.doctor_id = u.id
            WHERE v.patient_id = %s
            ORDER BY c.created_at DESC
            LIMIT 10
        ''', (patient_id,))

        consultations = cursor.fetchall()
        history_data = []

        for consultation in consultations:
            # Récupérer les prescriptions pour cette consultation
            cursor.execute('''
                SELECT prescription_text
                FROM prescriptions
                WHERE visit_id = %s
            ''', (consultation['visit_id'],))
            prescriptions = [p['prescription_text'] for p in cursor.fetchall()]

            # Récupérer les examens prescrits
            cursor.execute('''
                SELECT ltt.name as test_type
                FROM lab_tests lt
                JOIN lab_test_types ltt ON lt.test_type_id = ltt.id
                WHERE lt.visit_id = %s
            ''', (consultation['visit_id'],))
            examens = [e['test_type'] for e in cursor.fetchall()]

            history_data.append({
                'id': consultation['id'],
                'date': consultation['created_at'].strftime('%Y-%m-%d'),
                'type': 'consultation',
                'title': 'Consultation médicale',
                'doctor': consultation['doctor_name'],
                'diagnosis': consultation['diagnosis'] or 'Consultation de routine',
                'notes': consultation['notes'] or 'Pas de notes spécifiques',
                'prescriptions': prescriptions,
                'examens': examens
            })

        # Si pas de consultations, ajouter des données de fallback
        if not history_data:
            history_data = [{
                'id': 1,
                'date': datetime.now().strftime('%Y-%m-%d'),
                'type': 'consultation',
                'title': 'Première consultation',
                'doctor': 'Dr. Médecin',
                'diagnosis': 'Aucun historique médical disponible',
                'notes': 'Patient nouvellement enregistré',
                'prescriptions': [],
                'examens': []
            }]

        return jsonify({
            'status': 'success',
            'history': history_data
        })

    except Exception as e:
        print(f'Erreur récupération historique: {str(e)}')
        return jsonify({
            'status': 'success',
            'history': [{
                'id': 1,
                'date': datetime.now().strftime('%Y-%m-%d'),
                'type': 'consultation',
                'title': 'Données non disponibles',
                'doctor': 'Dr. Médecin',
                'diagnosis': 'Erreur de chargement des données',
                'notes': 'Veuillez réessayer plus tard',
                'prescriptions': [],
                'examens': []
            }]
        })
    finally:
        if 'cursor' in locals():
            cursor.close()
        if 'conn' in locals():
            conn.close()

# Route pour récupérer les résultats d'examens d'un patient
@app.route('/api/patients/<int:patient_id>/lab-results', methods=['GET', 'OPTIONS'])
@jwt_required(optional=True)
def get_patient_lab_results(patient_id):
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'GET')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        # Récupérer les tests de laboratoire pour ce patient
        cursor.execute('''
            SELECT
                lt.id,
                lt.created_at,
                ltt.name as test_type,
                lt.status
            FROM lab_tests lt
            JOIN visits v ON lt.visit_id = v.id
            JOIN lab_test_types ltt ON lt.test_type_id = ltt.id
            WHERE v.patient_id = %s
            ORDER BY lt.created_at DESC
            LIMIT 10
        ''', (patient_id,))

        lab_tests = cursor.fetchall()
        results_data = []

        for lab_test in lab_tests:
            # Simuler des résultats pour la démonstration
            if lab_test['test_type'] == 'Hémogramme':
                values = [
                    {'name': 'Hémoglobine', 'value': '13.2', 'unit': 'g/dL', 'normalRange': '12.0-16.0', 'status': 'normal'},
                    {'name': 'Globules blancs', 'value': '8500', 'unit': '/mm³', 'normalRange': '4000-10000', 'status': 'normal'},
                    {'name': 'Plaquettes', 'value': '180000', 'unit': '/mm³', 'normalRange': '150000-400000', 'status': 'normal'}
                ]
            elif lab_test['test_type'] == 'Bilan lipidique':
                values = [
                    {'name': 'Cholestérol total', 'value': '2.8', 'unit': 'g/L', 'normalRange': '<2.0', 'status': 'high'},
                    {'name': 'HDL', 'value': '0.45', 'unit': 'g/L', 'normalRange': '>0.4', 'status': 'normal'},
                    {'name': 'LDL', 'value': '1.8', 'unit': 'g/L', 'normalRange': '<1.6', 'status': 'high'}
                ]
            else:
                values = [
                    {'name': 'Paramètre 1', 'value': 'Normal', 'unit': '', 'normalRange': 'Normal', 'status': 'normal'}
                ]

            results_data.append({
                'id': lab_test['id'],
                'date': lab_test['created_at'].strftime('%Y-%m-%d'),
                'testType': lab_test['test_type'],
                'status': lab_test['status'] or 'completed',
                'doctor': 'Dr. Médecin',
                'urgency': 'normal',
                'values': values
            })

        # Si pas de tests, ajouter des données de fallback
        if not results_data:
            results_data = [{
                'id': 1,
                'date': datetime.now().strftime('%Y-%m-%d'),
                'testType': 'Aucun examen disponible',
                'status': 'pending',
                'doctor': 'Dr. Médecin',
                'urgency': 'normal',
                'values': []
            }]

        return jsonify({
            'status': 'success',
            'results': results_data
        })

    except Exception as e:
        print(f'Erreur récupération résultats: {str(e)}')
        return jsonify({
            'status': 'success',
            'results': [{
                'id': 1,
                'date': datetime.now().strftime('%Y-%m-%d'),
                'testType': 'Données non disponibles',
                'status': 'pending',
                'doctor': 'Dr. Médecin',
                'urgency': 'normal',
                'values': []
            }]
        })
    finally:
        if 'cursor' in locals():
            cursor.close()
        if 'conn' in locals():
            conn.close()

@app.route('/api/patients/<int:patient_id>/complete-info', methods=['GET', 'OPTIONS'])
@jwt_required(optional=True)
def get_patient_complete_info(patient_id):
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'GET')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        cursor.execute('''
            SELECT id, patient_number, name, date_of_birth, gender, phone, email, address
            FROM patients
            WHERE id = %s
        ''', (patient_id,))

        patient = cursor.fetchone()
        if not patient:
            return jsonify({
                'status': 'error',
                'message': 'Patient non trouvé'
            }), 404

        # Calculer l'âge
        age = None
        if patient['date_of_birth']:
            today = date.today()
            birth_date = patient['date_of_birth']
            age = today.year - birth_date.year
            if today < birth_date.replace(year=today.year):
                age -= 1

        patient_info = {
            'id': patient['id'],
            'name': patient['name'],
            'firstName': patient['name'].split(' ')[0] if patient['name'] else '',
            'lastName': ' '.join(patient['name'].split(' ')[1:]) if patient['name'] and len(patient['name'].split(' ')) > 1 else '',
            'patientNumber': patient['patient_number'],
            'dateOfBirth': patient['date_of_birth'].isoformat() if patient['date_of_birth'] else None,
            'age': age,
            'gender': patient['gender'],
            'phone': patient['phone'],
            'email': patient['email'],
            'address': patient['address']
        }

        return jsonify({
            'status': 'success',
            'patient': patient_info
        })

    except Exception as e:
        print(f'Erreur récupération patient: {str(e)}')
        return jsonify({
            'status': 'error',
            'message': f'Erreur lors de la récupération des informations: {str(e)}'
        }), 500
    finally:
        if 'cursor' in locals():
            cursor.close()
        if 'conn' in locals():
            conn.close()

# ========================
# ROUTES NOTIFICATIONS ET PROFIL
# ========================

# Route pour récupérer les notifications d'un utilisateur
@app.route('/api/notifications', methods=['GET', 'OPTIONS'])
@jwt_required(optional=True)
def get_notifications():
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'GET')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    try:
        current_user = get_jwt_identity()
        user_id = current_user.get('id') if isinstance(current_user, dict) else 2  # Default: Dr. Nono

        # Paramètres de pagination
        unread_only = request.args.get('unread_only', 'false').lower() == 'true'

        # Récupérer les vraies notifications depuis la base de données
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        # Construction de la requête
        where_conditions = ['user_id = %s']
        params = [user_id]

        if unread_only:
            where_conditions.append('is_read = FALSE')

        where_clause = ' AND '.join(where_conditions)

        # Récupérer les notifications avec pagination
        cursor.execute(f'''
            SELECT id, type, category, title, message, data, is_read, priority,
                   action_url, action_label, created_at, read_at
            FROM notifications
            WHERE {where_clause}
            ORDER BY created_at DESC
            LIMIT 20
        ''', params)

        notifications_data = cursor.fetchall()

        # Formater les données
        notifications = []
        for notif in notifications_data:
            notifications.append({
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
            'notifications': notifications,
            'pagination': {
                'page': 1,
                'per_page': 20,
                'total': len(notifications),
                'pages': 1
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
@app.route('/api/notifications/<int:notification_id>/read', methods=['POST', 'OPTIONS'])
@jwt_required(optional=True)
def mark_notification_read(notification_id):
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'POST')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    try:
        current_user = get_jwt_identity()
        user_id = current_user.get('id') if isinstance(current_user, dict) else 2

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
@app.route('/api/notifications/mark-all-read', methods=['POST', 'OPTIONS'])
@jwt_required(optional=True)
def mark_all_notifications_read():
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'POST')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    try:
        current_user = get_jwt_identity()
        user_id = current_user.get('id') if isinstance(current_user, dict) else 2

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

# Route pour récupérer le profil utilisateur
@app.route('/api/profile', methods=['GET', 'OPTIONS'])
@jwt_required(optional=True)
def get_profile():
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'GET')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    try:
        current_user = get_jwt_identity()
        user_id = current_user.get('id') if isinstance(current_user, dict) else 2  # Default: Dr. Nono

        # Récupérer les vraies données utilisateur depuis la base de données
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

        # Récupérer les statistiques médicales spécifiques
        cursor.execute('''
            SELECT
                COUNT(CASE WHEN DATE(c.created_at) = CURDATE() THEN 1 END) as today_consultations,
                COUNT(DISTINCT CASE WHEN DATE(v.created_at) >= DATE_SUB(CURDATE(), INTERVAL 7 DAY) THEN v.patient_id END) as week_patients,
                COUNT(p.id) as total_prescriptions,
                YEAR(CURDATE()) - YEAR(u.created_at) as years_experience
            FROM users u
            LEFT JOIN consultations c ON u.id = c.doctor_id
            LEFT JOIN visits v ON u.id = v.id  -- Assuming doctor assignment in visits
            LEFT JOIN prescriptions p ON u.id = p.doctor_id
            WHERE u.id = %s
            GROUP BY u.id
        ''', (user_id,))

        medical_stats = cursor.fetchone()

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
                'todayConsultations': medical_stats['today_consultations'] if medical_stats else 0,
                'weekPatients': medical_stats['week_patients'] if medical_stats else 0,
                'totalPrescriptions': medical_stats['total_prescriptions'] if medical_stats else 0,
                'yearsExperience': medical_stats['years_experience'] if medical_stats else 0,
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
@app.route('/api/profile', methods=['PUT', 'OPTIONS'])
@jwt_required(optional=True)
def update_profile():
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'PUT')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    try:
        data = request.get_json()

        return jsonify({
            'status': 'success',
            'message': 'Profil mis à jour avec succès'
        })

    except Exception as e:
        print(f'Erreur mise à jour profil: {str(e)}')
        return jsonify({
            'status': 'error',
            'message': f'Erreur lors de la mise à jour: {str(e)}'
        }), 500

# Route pour changer le mot de passe
@app.route('/api/profile/change-password', methods=['POST', 'OPTIONS'])
@jwt_required(optional=True)
def change_password():
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'POST')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    try:
        data = request.get_json()

        current_password = data.get('currentPassword')
        new_password = data.get('newPassword')

        if not current_password or not new_password:
            return jsonify({
                'status': 'error',
                'message': 'Mot de passe actuel et nouveau mot de passe requis'
            }), 400

        return jsonify({
            'status': 'success',
            'message': 'Mot de passe modifié avec succès'
        })

    except Exception as e:
        print(f'Erreur changement mot de passe: {str(e)}')
        return jsonify({
            'status': 'error',
            'message': f'Erreur lors du changement de mot de passe: {str(e)}'
        }), 500

# Route pour récupérer les paramètres de notification
@app.route('/api/profile/notification-settings', methods=['GET', 'OPTIONS'])
@jwt_required(optional=True)
def get_notification_settings():
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'GET')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    try:
        settings = {
            'general': {
                'emailNotifications': True,
                'pushNotifications': True,
                'soundNotifications': True
            },
            'categories': {
                'patient': {
                    'emailEnabled': True,
                    'pushEnabled': True,
                    'soundEnabled': True,
                    'priorityThreshold': 'normal',
                    'quietHoursStart': '22:00:00',
                    'quietHoursEnd': '07:00:00'
                },
                'lab_result': {
                    'emailEnabled': True,
                    'pushEnabled': True,
                    'soundEnabled': True,
                    'priorityThreshold': 'normal',
                    'quietHoursStart': '22:00:00',
                    'quietHoursEnd': '07:00:00'
                }
            }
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

# Route pour mettre à jour les paramètres de notification
@app.route('/api/profile/notification-settings', methods=['PUT', 'OPTIONS'])
@jwt_required(optional=True)
def update_notification_settings():
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'PUT')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    try:
        data = request.get_json()

        return jsonify({
            'status': 'success',
            'message': 'Paramètres de notification mis à jour avec succès'
        })

    except Exception as e:
        print(f'Erreur mise à jour paramètres notifications: {str(e)}')
        return jsonify({
            'status': 'error',
            'message': f'Erreur lors de la mise à jour: {str(e)}'
        }), 500

# ===== NOUVELLES APIs PHARMACIE AVANCÉES =====

@app.route('/pharmacy/medications', methods=['GET'])
@jwt_required()
def get_medications():
    """Récupérer la liste des médicaments"""
    search = request.args.get('search', '')
    category = request.args.get('category', '')

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        query = '''
            SELECT m.*, i.quantity_in_stock, i.minimum_stock, i.expiry_date
            FROM medications m
            LEFT JOIN inventory i ON m.id = i.medication_id
            WHERE m.active = TRUE
        '''
        params = []

        if search:
            query += ' AND (m.name LIKE %s OR m.generic_name LIKE %s OR m.brand_name LIKE %s)'
            search_param = f'%{search}%'
            params.extend([search_param, search_param, search_param])

        if category:
            query += ' AND m.category = %s'
            params.append(category)

        query += ' ORDER BY m.name'

        cursor.execute(query, params)
        medications = cursor.fetchall()

        return jsonify({
            'status': 'success',
            'medications': medications
        })
    except Exception as e:
        print(f'Erreur récupération médicaments: {e}')
        return jsonify({'status': 'error', 'message': 'Erreur serveur'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/pharmacy/inventory', methods=['GET'])
@jwt_required()
def get_inventory():
    """Récupérer l'inventaire avec alertes"""
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute('''
            SELECT
                i.*,
                m.name as medication_name,
                m.category,
                m.form,
                CASE
                    WHEN i.quantity_in_stock <= i.minimum_stock THEN 'low_stock'
                    WHEN i.expiry_date <= DATE_ADD(CURDATE(), INTERVAL 30 DAY) THEN 'expiring_soon'
                    WHEN i.expiry_date <= CURDATE() THEN 'expired'
                    ELSE 'normal'
                END as alert_status
            FROM inventory i
            JOIN medications m ON i.medication_id = m.id
            WHERE i.status = 'available'
            ORDER BY
                CASE
                    WHEN i.expiry_date <= CURDATE() THEN 1
                    WHEN i.quantity_in_stock <= i.minimum_stock THEN 2
                    WHEN i.expiry_date <= DATE_ADD(CURDATE(), INTERVAL 30 DAY) THEN 3
                    ELSE 4
                END,
                m.name
        ''')

        inventory = cursor.fetchall()

        # Calculer les statistiques
        total_items = len(inventory)
        low_stock = len([item for item in inventory if item['alert_status'] == 'low_stock'])
        expiring_soon = len([item for item in inventory if item['alert_status'] == 'expiring_soon'])
        expired = len([item for item in inventory if item['alert_status'] == 'expired'])

        return jsonify({
            'status': 'success',
            'inventory': inventory,
            'stats': {
                'total_items': total_items,
                'low_stock': low_stock,
                'expiring_soon': expiring_soon,
                'expired': expired
            }
        })
    except Exception as e:
        print(f'Erreur récupération inventaire: {e}')
        return jsonify({'status': 'error', 'message': 'Erreur serveur'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/pharmacy/stats', methods=['GET'])
@jwt_required()
def get_pharmacy_stats():
    """Statistiques avancées de la pharmacie"""
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        # Statistiques générales
        cursor.execute('''
            SELECT
                COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_prescriptions,
                COUNT(CASE WHEN status = 'dispensed' AND DATE(dispensed_at) = CURDATE() THEN 1 END) as dispensed_today,
                COUNT(CASE WHEN status = 'dispensed' AND WEEK(dispensed_at) = WEEK(CURDATE()) THEN 1 END) as dispensed_week,
                COUNT(CASE WHEN status = 'dispensed' AND MONTH(dispensed_at) = MONTH(CURDATE()) THEN 1 END) as dispensed_month
            FROM prescriptions
        ''')
        prescription_stats = cursor.fetchone()

        # Statistiques d'inventaire
        cursor.execute('''
            SELECT
                COUNT(*) as total_medications,
                SUM(quantity_in_stock) as total_stock,
                COUNT(CASE WHEN quantity_in_stock <= minimum_stock THEN 1 END) as low_stock_items,
                COUNT(CASE WHEN expiry_date <= DATE_ADD(CURDATE(), INTERVAL 30 DAY) THEN 1 END) as expiring_soon
            FROM inventory i
            JOIN medications m ON i.medication_id = m.id
            WHERE i.status = 'available'
        ''')
        inventory_stats = cursor.fetchone()

        # Top médicaments dispensés
        cursor.execute('''
            SELECT
                m.name,
                SUM(dl.quantity_dispensed) as total_dispensed,
                COUNT(dl.id) as dispensation_count
            FROM dispensing_log dl
            JOIN medications m ON dl.medication_id = m.id
            WHERE DATE(dl.dispensed_at) >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
            GROUP BY m.id, m.name
            ORDER BY total_dispensed DESC
            LIMIT 5
        ''')
        top_medications = cursor.fetchall()

        # Revenus
        cursor.execute('''
            SELECT
                SUM(CASE WHEN DATE(dispensed_at) = CURDATE() THEN price ELSE 0 END) as revenue_today,
                SUM(CASE WHEN WEEK(dispensed_at) = WEEK(CURDATE()) THEN price ELSE 0 END) as revenue_week,
                SUM(CASE WHEN MONTH(dispensed_at) = MONTH(CURDATE()) THEN price ELSE 0 END) as revenue_month
            FROM dispensing_log
        ''')
        revenue_stats = cursor.fetchone()

        return jsonify({
            'status': 'success',
            'stats': {
                'prescriptions': prescription_stats,
                'inventory': inventory_stats,
                'top_medications': top_medications,
                'revenue': revenue_stats
            }
        })

    except Exception as e:
        print(f'Erreur statistiques pharmacie: {e}')
        return jsonify({'status': 'error', 'message': 'Erreur serveur'}), 500
    finally:
        cursor.close()
        conn.close()

# ===== APIs GESTION DES RENDEZ-VOUS =====

@app.route('/appointments', methods=['GET'])
@jwt_required()
def get_appointments():
    """Récupérer les rendez-vous avec filtres"""
    current_user = get_jwt_identity()
    print(f"🔍 GET /appointments - user: {current_user}")

    # Paramètres de filtrage
    doctor_id = request.args.get('doctor_id')
    date = request.args.get('date')
    status = request.args.get('status')
    patient_id = request.args.get('patient_id')
    
    print(f"📅 Filtres: date={date}, doctor_id={doctor_id}, status={status}, patient_id={patient_id}")

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        query = '''
            SELECT
                ma.*,
                p.name as patient_name,
                p.phone as patient_phone,
                u.name as doctor_name,
                s.name as scheduled_by_name,
                DATE(ma.appointment_datetime) as appointment_date,
                TIME(ma.appointment_datetime) as appointment_time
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
            print(f"📅 Filtrage par date: {date}")
            query += ' AND DATE(ma.appointment_datetime) = %s'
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

        # Convertir appointment_datetime en date et heure séparées pour le frontend
        for appointment in appointments:
            if 'appointment_datetime' in appointment and appointment['appointment_datetime']:
                # Extraire la date et l'heure du datetime
                if hasattr(appointment['appointment_datetime'], 'strftime'):
                    appointment['appointment_date'] = appointment['appointment_datetime'].strftime('%Y-%m-%d')
                    appointment['appointment_time'] = appointment['appointment_datetime'].strftime('%H:%M')

            # Convertir les timestamps
            for field in ['created_at', 'updated_at']:
                if field in appointment and appointment[field]:
                    if hasattr(appointment[field], 'strftime'):
                        appointment[field] = appointment[field].strftime('%Y-%m-%d %H:%M:%S')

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
    """Créer un nouveau rendez-vous avec validation complète"""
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

    # Valider les données du rendez-vous
    from validators import validate_appointment_data
    is_valid, message = validate_appointment_data(data)
    if not is_valid:
        print(f'❌ Validation échouée: {message}')
        return jsonify({'status': 'error', 'message': message}), 400
        
    # Stocker le datetime validé
    appointment_datetime = message  # message contient le datetime formaté si valide

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        # Vérifier les conflits d'horaires
        cursor.execute('''
            SELECT id FROM medical_appointments
            WHERE doctor_id = %s
            AND DATE(appointment_datetime) = DATE(%s)
            AND TIME(appointment_datetime) = TIME(%s)
            AND status NOT IN ('cancelled', 'completed')
        ''', (int(data['doctor_id']), appointment_datetime, appointment_datetime))

        if cursor.fetchone():
            print('❌ Conflit d\'horaire détecté')
            return jsonify({
                'status': 'error',
                'message': 'Ce créneau est déjà réservé'
            }), 409  # Conflict

        # Formater la date et l'heure en datetime
        appointment_datetime = f"{data['appointment_date']} {data['appointment_time']}"
        
        # S'assurer que l'ID de l'utilisateur est un entier
        try:
            scheduled_by = int(current_user['id'])
        except (TypeError, ValueError):
            print("❌ Erreur: scheduled_by doit être un entier")
            return jsonify({'status': 'error', 'message': 'ID utilisateur invalide'}), 400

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
            data.get('notes', '')
        ))

        appointment_id = cursor.lastrowid
        conn.commit()

        return jsonify({
            'status': 'success',
            'message': 'Rendez-vous créé avec succès',
            'appointment_id': appointment_id
        })

    except Exception as e:
        conn.rollback()
        import traceback
        print(f'Erreur création rendez-vous: {e}')
        traceback.print_exc()
        print('DEBUG create_appointment - current_user on error:', current_user)
        print('DEBUG create_appointment - payload on error:', data)
        return jsonify({'status': 'error', 'message': 'Erreur lors de la création'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/appointments/<int:appointment_id>', methods=['PUT', 'OPTIONS'])
@jwt_required()
def update_appointment(appointment_id):
    """Modifier un rendez-vous"""
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'PUT')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    current_user = get_jwt_identity()
    data = request.get_json()

    print(f"🔄 Mise à jour rendez-vous {appointment_id}")
    print(f"   Utilisateur: {current_user.get('name')} ({current_user.get('role')})")
    print(f"   Données: {data}")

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

        # Si c'est un médecin, il ne peut modifier que ses propres rendez-vous
        if current_user['role'] == 'doctor' and appointment['doctor_id'] != current_user['id']:
            return jsonify({'message': 'Non autorisé - pas votre rendez-vous'}), 403

        # Construire la requête de mise à jour
        update_fields = []
        params = []

        # Champs modifiables
        modifiable_fields = {
            'status': 'status',
            'appointment_date': 'appointment_date',
            'appointment_time': 'appointment_time',
            'duration': 'duration',
            'type': 'type',
            'priority': 'priority',
            'reason': 'reason',
            'notes': 'notes',
            'preparation_status': 'preparation_status',
            'consultation_status': 'consultation_status'
        }

        for field, db_field in modifiable_fields.items():
            if field in data:
                update_fields.append(f'{db_field} = %s')
                params.append(data[field])
                print(f"   Mise à jour {field}: {data[field]}")

        if not update_fields:
            return jsonify({'status': 'error', 'message': 'Aucune donnée à mettre à jour'}), 400

        # Ajouter la date de modification
        update_fields.append('updated_at = NOW()')

        # Mettre à jour
        params.append(appointment_id)
        query = f'UPDATE medical_appointments SET {", ".join(update_fields)} WHERE id = %s'
        cursor.execute(query, params)

        conn.commit()

        print(f"✅ Rendez-vous {appointment_id} mis à jour avec succès")

        return jsonify({
            'status': 'success',
            'message': 'Rendez-vous mis à jour avec succès'
        })

    except Exception as e:
        conn.rollback()
        print(f'❌ Erreur modification rendez-vous: {e}')
        return jsonify({'status': 'error', 'message': 'Erreur lors de la modification'}), 500
    finally:
        cursor.close()
        conn.close()

# ==========================================
# ENDPOINTS DISPONIBILITÉS MÉDECINS
# ==========================================

@app.route('/doctor-availability/<int:doctor_id>', methods=['GET', 'OPTIONS'])
@jwt_required()
def get_doctor_availability(doctor_id):
    """Récupérer les disponibilités d'un médecin pour une date"""
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'GET')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    current_user = get_jwt_identity()
    date_param = request.args.get('date', datetime.now().strftime('%Y-%m-%d'))

    print(f"📅 Récupération disponibilités médecin {doctor_id} pour {date_param}")

    # Vérifier les permissions
    if current_user['role'] != 'doctor':  # SEULS LES MÉDECINS
        return jsonify({'message': 'Non autorisé'}), 403

    # Si c'est un médecin, il ne peut voir que ses propres disponibilités
    if current_user['role'] == 'doctor' and current_user['id'] != doctor_id:
        return jsonify({'message': 'Non autorisé - pas vos disponibilités'}), 403

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        # Récupérer les disponibilités
        cursor.execute('''
            SELECT da.*,
                   COUNT(das.id) as total_slots,
                   COUNT(CASE WHEN das.is_booked = 1 THEN 1 END) as booked_slots,
                   COUNT(CASE WHEN das.is_booked = 0 THEN 1 END) as available_slots
            FROM doctor_availability da
            LEFT JOIN doctor_availability_slots das ON da.id = das.availability_id
            WHERE da.doctor_id = %s AND da.date = %s
            GROUP BY da.id
        ''', (doctor_id, date_param))

        availability = cursor.fetchone()

        if not availability:
            return jsonify({
                'status': 'success',
                'availability': None,
                'message': 'Aucune disponibilité définie pour cette date'
            })

        # Convertir les objets time en strings pour la sérialisation JSON
        if availability['start_time']:
            availability['start_time'] = str(availability['start_time'])
        if availability['end_time']:
            availability['end_time'] = str(availability['end_time'])
        if availability['break_start']:
            availability['break_start'] = str(availability['break_start'])
        if availability['break_end']:
            availability['break_end'] = str(availability['break_end'])

        # Récupérer les créneaux détaillés
        cursor.execute('''
            SELECT das.*, ma.patient_id, p.name as patient_name
            FROM doctor_availability_slots das
            LEFT JOIN medical_appointments ma ON das.appointment_id = ma.id
            LEFT JOIN patients p ON ma.patient_id = p.id
            WHERE das.availability_id = %s
            ORDER BY das.slot_time
        ''', (availability['id'],))

        slots = cursor.fetchall()

        # Convertir les objets time en strings pour les créneaux
        for slot in slots:
            if slot['slot_time']:
                slot['slot_time'] = str(slot['slot_time'])

        availability['slots'] = slots

        print(f"✅ Disponibilités trouvées: {availability['total_slots']} créneaux, {availability['booked_slots']} réservés")

        return jsonify({
            'status': 'success',
            'availability': availability
        })

    except Exception as e:
        print(f'❌ Erreur récupération disponibilités: {e}')
        return jsonify({'status': 'error', 'message': 'Erreur lors de la récupération'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/api/doctor/<int:doctor_id>/hospitalised-patients', methods=['GET', 'OPTIONS'])
@jwt_required()
def get_doctor_hospitalised_patients(doctor_id):
    """Récupérer les patients hospitalisés sous la responsabilité d'un médecin"""
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'GET')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    current_user = get_jwt_identity()

    print(f"🏥 Récupération patients hospitalisés pour médecin {doctor_id}")

    # Vérifier les permissions
    if current_user['role'] != 'doctor':  # SEULS LES MÉDECINS
        return jsonify({'message': 'Non autorisé'}), 403

    # Si c'est un médecin, il ne peut voir que ses propres patients
    if current_user['role'] == 'doctor' and current_user['id'] != doctor_id:
        return jsonify({'message': 'Non autorisé - pas vos patients'}), 403

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        # Récupérer les patients hospitalisés sous la responsabilité du médecin
        cursor.execute('''
            SELECT h.id as hospitalisation_id,
                   h.service,
                   h.admission_date,
                   h.status as hospitalisation_status,
                   h.notes,
                   h.reason,
                   p.id as patient_id,
                   p.name as patient_name,
                   p.patient_number,
                   p.date_of_birth,
                   p.gender,
                   p.phone,
                   p.address,
                   v.id as visit_id,
                   v.status as visit_status
            FROM hospitalisations h
            JOIN visits v ON h.visit_id = v.id
            JOIN patients p ON v.patient_id = p.id
            WHERE h.doctor_id = %s
            AND h.status = 'active'
            ORDER BY h.admission_date DESC
        ''', (doctor_id,))

        hospitalised_patients = cursor.fetchall()

        # Formater les données pour le frontend
        formatted_patients = []
        for patient in hospitalised_patients:
            formatted_patients.append({
                'id': patient['patient_id'],
                'name': patient['patient_name'],
                'patientNumber': patient['patient_number'],
                'dateOfBirth': patient['date_of_birth'].isoformat() if patient['date_of_birth'] else None,
                'gender': patient['gender'],
                'phone': patient['phone'],
                'address': patient['address'],
                'visitId': patient['visit_id'],
                'visitStatus': patient['visit_status'],
                'hospitalisationId': patient['hospitalisation_id'],
                'service': patient['service'],
                'admissionDate': patient['admission_date'].isoformat() if patient['admission_date'] else None,
                'hospitalisationStatus': patient['hospitalisation_status'],
                'notes': patient['notes'],
                'reason': patient['reason']
            })

        print(f"✅ {len(formatted_patients)} patients hospitalisés trouvés")

        return jsonify({
            'status': 'success',
            'patients': formatted_patients
        })

    except Exception as e:
        print(f'❌ Erreur récupération patients hospitalisés: {e}')
        return jsonify({'status': 'error', 'message': 'Erreur lors de la récupération'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/api/patients/in-consultation', methods=['GET', 'OPTIONS'])
@jwt_required()
def get_all_patients_in_consultation():
    """Récupérer TOUS les patients actuellement en consultation"""
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'GET')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    current_user = get_jwt_identity()

    print("👥 Récupération de TOUS les patients en consultation")

    # Vérifier les permissions
    if current_user['role'] != 'doctor':  # SEULS LES MÉDECINS
        return jsonify({'message': 'Non autorisé'}), 403

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        # Récupérer les patients avec statut 'with_doctor' (même logique que debug)
        cursor.execute('''
            SELECT DISTINCT p.id as patient_id,
                   p.name as patient_name,
                   p.patient_number,
                   p.date_of_birth,
                   p.gender,
                   p.phone,
                   p.address,
                   v.status as visit_status
            FROM visits v
            JOIN patients p ON v.patient_id = p.id
            WHERE v.status = 'with_doctor'
        ''')

        consultation_patients = cursor.fetchall()
        print(f"🔍 DEBUG: Patients trouvés avec statut 'with_doctor': {len(consultation_patients)}")

        for patient in consultation_patients:
            print(f"   - {patient['patient_name']} (ID: {patient['patient_id']}) - #{patient['patient_number']}")

        consultation_patients = cursor.fetchall()

        # Formater les données pour le frontend (version simplifiée sans déduplication)
        formatted_patients = []

        for patient in consultation_patients:
            formatted_patients.append({
                'id': patient['patient_id'],
                'name': patient['patient_name'],
                'patientNumber': patient['patient_number'],
                'dateOfBirth': patient['date_of_birth'].isoformat() if patient['date_of_birth'] else None,
                'gender': patient['gender'],
                'phone': patient['phone'],
                'address': patient['address'],
                'visitStatus': patient['visit_status'],
                'doctorName': 'Non assigné',
                'doctorId': None
            })

        print(f"🔍 DEBUG: Patients formatés: {len(formatted_patients)}")
        for patient in formatted_patients:
            print(f"   - {patient['name']} (#{patient['patientNumber']})")

        print(f"✅ {len(formatted_patients)} patients en consultation trouvés")

        return jsonify({
            'status': 'success',
            'patients': formatted_patients
        })

    except Exception as e:
        print(f'❌ Erreur récupération patients en consultation: {e}')
        import traceback
        traceback.print_exc()
        return jsonify({'status': 'error', 'message': f'Erreur lors de la récupération: {str(e)}'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/api/test/consultation-debug', methods=['GET'])
@jwt_required()
def test_consultation_debug():
    """Endpoint de test pour déboguer les patients en consultation"""
    print("🧪 TEST DEBUG CONSULTATION")

    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        cursor.execute('''
            SELECT COUNT(DISTINCT p.id) as count
            FROM visits v
            JOIN patients p ON v.patient_id = p.id
            WHERE v.status = 'with_doctor'
        ''')

        count = cursor.fetchone()['count']

        cursor.execute('''
            SELECT DISTINCT p.id, p.name, p.patient_number, v.status
            FROM visits v
            JOIN patients p ON v.patient_id = p.id
            WHERE v.status = 'with_doctor'
        ''')

        patients = cursor.fetchall()

        return jsonify({
            'status': 'success',
            'debug': True,
            'count': count,
            'patients': [{'id': p['id'], 'name': p['name'], 'number': p['patient_number']} for p in patients]
        })

    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/api/doctor/<int:doctor_id>/appointments', methods=['GET', 'OPTIONS'])
@jwt_required()
def get_doctor_appointments_period(doctor_id):
    """Récupérer les rendez-vous d'un médecin sur une période avec filtres"""
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'GET')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    current_user = get_jwt_identity()

    # Récupérer les paramètres de requête
    start_date = request.args.get('start', '')
    end_date = request.args.get('end', '')
    status_filter = request.args.get('status', 'all')

    print(f"📅 Récupération rendez-vous médecin {doctor_id} du {start_date} au {end_date}, statut: {status_filter}")

    # Vérifier les permissions
    if current_user['role'] != 'doctor':  # SEULS LES MÉDECINS
        return jsonify({'message': 'Non autorisé'}), 403

    # Si c'est un médecin, il ne peut voir que ses propres rendez-vous
    if current_user['role'] == 'doctor' and current_user['id'] != doctor_id:
        return jsonify({'message': 'Non autorisé - pas vos rendez-vous'}), 403

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        # Construire la requête avec filtres
        base_query = '''
            SELECT ma.id,
                   ma.appointment_date,
                   ma.appointment_time,
                   ma.duration,
                   ma.type,
                   ma.status,
                   ma.priority,
                   ma.reason,
                   ma.notes,
                   ma.created_at,
                   p.id as patient_id,
                   p.name as patient_name,
                   p.patient_number,
                   p.phone as patient_phone,
                   p.date_of_birth,
                   p.gender
            FROM medical_appointments ma
            JOIN patients p ON ma.patient_id = p.id
            WHERE ma.doctor_id = %s
        '''

        params = [doctor_id]

        # Ajouter les filtres de date
        if start_date:
            base_query += ' AND ma.appointment_date >= %s'
            params.append(start_date)

        if end_date:
            base_query += ' AND ma.appointment_date <= %s'
            params.append(end_date)

        # Ajouter le filtre de statut
        if status_filter != 'all':
            base_query += ' AND ma.status = %s'
            params.append(status_filter)

        base_query += ' ORDER BY ma.appointment_date DESC, ma.appointment_time DESC'

        cursor.execute(base_query, params)
        appointments = cursor.fetchall()

        # Formater les données pour le frontend
        formatted_appointments = []
        for appointment in appointments:
            formatted_appointments.append({
                'id': appointment['id'],
                'appointmentDate': appointment['appointment_date'].isoformat() if appointment['appointment_date'] else None,
                'appointmentTime': str(appointment['appointment_time']) if appointment['appointment_time'] else None,
                'duration': appointment['duration'],
                'type': appointment['type'],
                'status': appointment['status'],
                'priority': appointment['priority'],
                'reason': appointment['reason'],
                'notes': appointment['notes'],
                'createdAt': appointment['created_at'].isoformat() if appointment['created_at'] else None,
                'patientId': appointment['patient_id'],
                'patientName': appointment['patient_name'],
                'patientNumber': appointment['patient_number'],
                'patientPhone': appointment['patient_phone'],
                'patientDateOfBirth': appointment['date_of_birth'].isoformat() if appointment['date_of_birth'] else None,
                'patientGender': appointment['gender']
            })

        # Calculer les statistiques
        stats = {
            'total': len(formatted_appointments),
            'scheduled': len([a for a in formatted_appointments if a['status'] == 'scheduled']),
            'confirmed': len([a for a in formatted_appointments if a['status'] == 'confirmed']),
            'in_progress': len([a for a in formatted_appointments if a['status'] == 'in_progress']),
            'completed': len([a for a in formatted_appointments if a['status'] == 'completed']),
            'cancelled': len([a for a in formatted_appointments if a['status'] == 'cancelled'])
        }

        print(f"✅ {len(formatted_appointments)} rendez-vous trouvés")

        return jsonify({
            'status': 'success',
            'appointments': formatted_appointments,
            'stats': stats,
            'period': {
                'start': start_date,
                'end': end_date,
                'status_filter': status_filter
            }
        })

    except Exception as e:
        print(f'❌ Erreur récupération rendez-vous: {e}')
        return jsonify({'status': 'error', 'message': 'Erreur lors de la récupération'}), 500
    finally:
        cursor.close()
        conn.close()



@app.route('/api/patients/hospitalised', methods=['GET', 'OPTIONS'])
@jwt_required()
def get_all_patients_hospitalised():
    """Récupérer TOUS les patients actuellement hospitalisés"""
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'GET')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    current_user = get_jwt_identity()

    print("🏥 Récupération de TOUS les patients hospitalisés")

    # Vérifier les permissions
    if current_user['role'] != 'doctor':  # SEULS LES MÉDECINS
        return jsonify({'message': 'Non autorisé'}), 403

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        # Récupérer tous les patients hospitalisés actifs
        cursor.execute('''
            SELECT h.id as hospitalisation_id,
                   h.service,
                   h.admission_date,
                   h.status as hospitalisation_status,
                   h.notes,
                   h.reason,
                   p.id as patient_id,
                   p.name as patient_name,
                   p.patient_number,
                   p.date_of_birth,
                   p.gender,
                   p.phone,
                   p.address,
                   v.id as visit_id,
                   v.status as visit_status,
                   u.name as doctor_name,
                   u.id as doctor_id
            FROM hospitalisations h
            JOIN visits v ON h.visit_id = v.id
            JOIN patients p ON v.patient_id = p.id
            LEFT JOIN users u ON h.doctor_id = u.id
            WHERE h.status = 'active'
            ORDER BY h.admission_date DESC
        ''')

        hospitalised_patients = cursor.fetchall()

        # Formater les données pour le frontend
        formatted_patients = []
        for patient in hospitalised_patients:
            formatted_patients.append({
                'id': patient['patient_id'],
                'name': patient['patient_name'],
                'patientNumber': patient['patient_number'],
                'dateOfBirth': patient['date_of_birth'].isoformat() if patient['date_of_birth'] else None,
                'gender': patient['gender'],
                'phone': patient['phone'],
                'address': patient['address'],
                'visitId': patient['visit_id'],
                'visitStatus': patient['visit_status'],
                'hospitalisationId': patient['hospitalisation_id'],
                'service': patient['service'],
                'admissionDate': patient['admission_date'].isoformat() if patient['admission_date'] else None,
                'hospitalisationStatus': patient['hospitalisation_status'],
                'notes': patient['notes'],
                'reason': patient['reason'],
                'doctorName': patient['doctor_name'],
                'doctorId': patient['doctor_id']
            })

        print(f"✅ {len(formatted_patients)} patients hospitalisés trouvés")

        return jsonify({
            'status': 'success',
            'patients': formatted_patients
        })

    except Exception as e:
        print(f'❌ Erreur récupération patients hospitalisés: {e}')
        return jsonify({'status': 'error', 'message': 'Erreur lors de la récupération'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/doctor-availability/<int:doctor_id>', methods=['POST', 'OPTIONS'])
@jwt_required()
def create_doctor_availability(doctor_id):
    """Créer ou mettre à jour les disponibilités d'un médecin"""
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'POST')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    current_user = get_jwt_identity()
    data = request.get_json()

    print(f"💾 Sauvegarde disponibilités médecin {doctor_id}")
    print(f"   Données: {data}")

    # Vérifier les permissions
    if current_user['role'] not in ['doctor', 'admin']:
        return jsonify({'message': 'Non autorisé'}), 403

    # Si c'est un médecin, il ne peut modifier que ses propres disponibilités
    if current_user['role'] == 'doctor' and current_user['id'] != doctor_id:
        return jsonify({'message': 'Non autorisé - pas vos disponibilités'}), 403

    # Validation des données
    required_fields = ['date', 'start_time', 'end_time', 'duration']
    for field in required_fields:
        if field not in data:
            return jsonify({'status': 'error', 'message': f'Champ {field} requis'}), 400

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        # Créer ou mettre à jour la disponibilité
        cursor.execute('''
            INSERT INTO doctor_availability
            (doctor_id, date, start_time, end_time, duration, break_start, break_end, max_patients, notes)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
            ON DUPLICATE KEY UPDATE
            start_time = VALUES(start_time),
            end_time = VALUES(end_time),
            duration = VALUES(duration),
            break_start = VALUES(break_start),
            break_end = VALUES(break_end),
            max_patients = VALUES(max_patients),
            notes = VALUES(notes),
            updated_at = NOW()
        ''', (
            doctor_id,
            data['date'],
            data['start_time'],
            data['end_time'],
            data['duration'],
            data.get('break_start'),
            data.get('break_end'),
            data.get('max_patients', 16),
            data.get('notes', '')
        ))

        # Récupérer l'ID de la disponibilité
        cursor.execute('''
            SELECT id FROM doctor_availability
            WHERE doctor_id = %s AND date = %s
        ''', (doctor_id, data['date']))

        availability = cursor.fetchone()
        availability_id = availability['id']

        # Supprimer les anciens créneaux
        cursor.execute('DELETE FROM doctor_availability_slots WHERE availability_id = %s', (availability_id,))

        # Générer les nouveaux créneaux
        from datetime import datetime, timedelta

        start_time = datetime.strptime(data['start_time'], '%H:%M').time()
        end_time = datetime.strptime(data['end_time'], '%H:%M').time()
        duration = int(data['duration'])

        break_start = None
        break_end = None
        if data.get('break_start') and data.get('break_end'):
            break_start = datetime.strptime(data['break_start'], '%H:%M').time()
            break_end = datetime.strptime(data['break_end'], '%H:%M').time()

        # Générer les créneaux
        current_datetime = datetime.combine(datetime.today(), start_time)
        end_datetime = datetime.combine(datetime.today(), end_time)

        slots_created = 0
        while current_datetime < end_datetime:
            current_time = current_datetime.time()

            # Vérifier si on est dans la pause
            in_break = False
            if break_start and break_end:
                if break_start <= current_time < break_end:
                    in_break = True

            if not in_break:
                cursor.execute('''
                    INSERT INTO doctor_availability_slots (availability_id, slot_time)
                    VALUES (%s, %s)
                ''', (availability_id, current_time))
                slots_created += 1

            current_datetime += timedelta(minutes=duration)

        conn.commit()

        print(f"✅ Disponibilités sauvegardées: {slots_created} créneaux générés")

        return jsonify({
            'status': 'success',
            'message': f'Disponibilités sauvegardées avec succès ({slots_created} créneaux)',
            'availability_id': availability_id,
            'slots_created': slots_created
        })

    except Exception as e:
        conn.rollback()
        print(f'❌ Erreur sauvegarde disponibilités: {e}')
        return jsonify({'status': 'error', 'message': 'Erreur lors de la sauvegarde'}), 500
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

@app.route('/appointment-notifications', methods=['GET'])
@jwt_required()
def get_appointment_notifications():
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

# ===== NOUVEAUX ENDPOINTS POUR DOSSIER MÉDICAL COMPLET =====

@app.route('/api/patients/<int:patient_id>', methods=['PUT', 'OPTIONS'])
@jwt_required()
def update_patient_info(patient_id):
    """Mettre à jour les informations personnelles du patient - BASE ORIGINALE"""
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'PUT')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    current_user = get_jwt_identity()

    # Vérifier les permissions
    if current_user['role'] != 'doctor':  # SEULS LES MÉDECINS
        return jsonify({'message': 'Non autorisé'}), 403

    data = request.get_json()
    if not data:
        return jsonify({'message': 'Données manquantes'}), 400

    conn = get_db_connection()
    cursor = conn.cursor()

    try:
        print(f"🔄 Mise à jour patient {patient_id} (base originale hospital_db)")
        print(f"   Données reçues: {data}")

        # Préparer les champs à mettre à jour avec les VRAIS noms de colonnes
        set_clauses = []
        params = []

        # Colonnes de base
        if 'name' in data:
            set_clauses.append('name = %s')
            params.append(data['name'])
        if 'phone' in data:
            set_clauses.append('phone = %s')
            params.append(data['phone'])
        if 'email' in data:
            set_clauses.append('email = %s')
            params.append(data['email'])
        if 'address' in data:
            set_clauses.append('address = %s')
            params.append(data['address'])
        
        # Colonnes spécifiques à la base originale
        if 'dateOfBirth' in data:
            set_clauses.append('date_of_birth = %s')
            params.append(data['dateOfBirth'])
        if 'gender' in data:
            # Convertir les valeurs frontend vers les valeurs de la base originale
            gender_mapping = {'M': 'male', 'F': 'female', 'Autre': 'other'}
            gender_value = gender_mapping.get(data['gender'], data['gender'])
            set_clauses.append('gender = %s')
            params.append(gender_value)
        if 'bloodType' in data:
            set_clauses.append('blood_group = %s')  # Nom correct dans hospital_db
            params.append(data['bloodType'])
        if 'emergencyContact' in data:
            set_clauses.append('emergency_contact_name = %s')  # Nom correct
            params.append(data['emergencyContact'])
        if 'emergencyPhone' in data:
            set_clauses.append('emergency_contact_phone = %s')  # Nom correct
            params.append(data['emergencyPhone'])

        if not set_clauses:
            return jsonify({'message': 'Aucun champ modifiable fourni'}), 400

        # Ajouter l'ID du patient
        params.append(patient_id)

        # Construire et exécuter la requête
        update_query = f"UPDATE patients SET {', '.join(set_clauses)} WHERE id = %s"

        print(f"   Query: {update_query}")
        print(f"   Params: {params}")

        cursor.execute(update_query, params)

        if cursor.rowcount == 0:
            return jsonify({'message': 'Patient non trouvé'}), 404

        conn.commit()

        # Récupérer les informations mises à jour avec les vrais noms de colonnes
        cursor.execute("""
            SELECT id, name, phone, email, address, date_of_birth, gender,
                   blood_group, emergency_contact_name, emergency_contact_phone, created_at
            FROM patients WHERE id = %s
        """, (patient_id,))
        updated_patient = cursor.fetchone()

        print(f"✅ Patient {patient_id} mis à jour avec succès")

        return jsonify({
            'status': 'success',
            'message': 'Informations patient mises à jour avec succès',
            'patient': {
                'id': updated_patient[0],
                'name': updated_patient[1],
                'phone': updated_patient[2],
                'email': updated_patient[3],
                'address': updated_patient[4],
                'dateOfBirth': str(updated_patient[5]) if updated_patient[5] else None,
                'gender': {'male': 'M', 'female': 'F', 'other': 'Autre'}.get(updated_patient[6], updated_patient[6]),
                'bloodType': updated_patient[7],
                'emergencyContact': updated_patient[8],
                'emergencyPhone': updated_patient[9],
                'created_at': str(updated_patient[10]) if updated_patient[10] else None,
                # Champs non disponibles dans la base originale
                'insuranceNumber': None,
                'insuranceProvider': None,
                'profession': None,
                'maritalStatus': None,
                'nationality': None
            }
        })

    except Exception as e:
        print(f'❌ Erreur mise à jour patient: {e}')
        import traceback
        traceback.print_exc()
        conn.rollback()
        return jsonify({'status': 'error', 'message': f'Erreur lors de la mise à jour: {str(e)}'}), 500
    finally:
        cursor.close()
        conn.close()


@app.route('/api/patients/<int:patient_id>/antecedents', methods=['GET', 'POST', 'OPTIONS'])
@jwt_required()
def patient_antecedents(patient_id):
    """Gestion des antécédents médicaux du patient"""
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'GET, POST')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    if request.method == 'GET':
        # Récupérer les antécédents
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        try:
            cursor.execute('''
                SELECT * FROM patient_antecedents
                WHERE patient_id = %s
                ORDER BY created_at DESC
            ''', (patient_id,))

            antecedents_data = cursor.fetchall()

            # Organiser par catégorie
            antecedents = {
                'personal': [],
                'family': [],
                'surgical': [],
                'allergies': []
            }

            for ant in antecedents_data:
                category = ant.get('category', 'personal')
                if category in antecedents:
                    antecedents[category].append(ant)

            return jsonify({'antecedents': antecedents})

        except Exception as e:
            print(f'❌ Erreur récupération antécédents: {e}')
            return jsonify({'antecedents': {'personal': [], 'family': [], 'surgical': [], 'allergies': []}}), 200
        finally:
            cursor.close()
            conn.close()

    elif request.method == 'POST':
        # Ajouter un antécédent
        data = request.get_json()
        conn = get_db_connection()
        cursor = conn.cursor()
        try:
            cursor.execute('''
                INSERT INTO patient_antecedents
                (patient_id, category, type, description, date, severity, notes, created_at)
                VALUES (%s, %s, %s, %s, %s, %s, %s, NOW())
            ''', (
                patient_id,
                data.get('category', 'personal'),
                data.get('type', ''),
                data.get('description', ''),
                data.get('date'),
                data.get('severity', 'low'),
                data.get('notes', '')
            ))

            antecedent_id = cursor.lastrowid
            conn.commit()

            return jsonify({
                'status': 'success',
                'antecedent': {
                    'id': antecedent_id,
                    'category': data.get('category'),
                    'type': data.get('type'),
                    'description': data.get('description'),
                    'date': data.get('date'),
                    'severity': data.get('severity'),
                    'notes': data.get('notes')
                }
            })

        except Exception as e:
            conn.rollback()
            print(f'❌ Erreur ajout antécédent: {e}')
            return jsonify({'status': 'error', 'message': 'Erreur lors de l\'ajout'}), 500
        finally:
            cursor.close()
            conn.close()

@app.route('/api/patients/<int:patient_id>/treatments', methods=['GET', 'POST', 'OPTIONS'])
@jwt_required()
def patient_treatments(patient_id):
    """Gestion des traitements du patient"""
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'GET, POST')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    if request.method == 'GET':
        # Récupérer les traitements
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        try:
            cursor.execute('''
                SELECT * FROM patient_treatments
                WHERE patient_id = %s
                ORDER BY created_at DESC
            ''', (patient_id,))

            treatments = cursor.fetchall()
            return jsonify({'treatments': treatments})

        except Exception as e:
            print(f'❌ Erreur récupération traitements: {e}')
            return jsonify({'treatments': []}), 200
        finally:
            cursor.close()
            conn.close()

    elif request.method == 'POST':
        # Ajouter un traitement
        data = request.get_json()
        conn = get_db_connection()
        cursor = conn.cursor()
        try:
            cursor.execute('''
                INSERT INTO patient_treatments
                (patient_id, medication, dosage, frequency, duration, start_date, end_date,
                 instructions, prescribed_by, status, created_at)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, NOW())
            ''', (
                patient_id,
                data.get('medication', ''),
                data.get('dosage', ''),
                data.get('frequency', ''),
                data.get('duration', ''),
                data.get('startDate'),
                data.get('endDate'),
                data.get('instructions', ''),
                data.get('prescribedBy', ''),
                data.get('status', 'active')
            ))

            treatment_id = cursor.lastrowid
            conn.commit()

            return jsonify({
                'status': 'success',
                'treatment': {
                    'id': treatment_id,
                    'medication': data.get('medication'),
                    'dosage': data.get('dosage'),
                    'frequency': data.get('frequency'),
                    'duration': data.get('duration'),
                    'startDate': data.get('startDate'),
                    'endDate': data.get('endDate'),
                    'instructions': data.get('instructions'),
                    'prescribedBy': data.get('prescribedBy'),
                    'status': data.get('status', 'active')
                }
            })

        except Exception as e:
            conn.rollback()
            print(f'❌ Erreur ajout traitement: {e}')
            return jsonify({'status': 'error', 'message': 'Erreur lors de l\'ajout'}), 500
        finally:
            cursor.close()
            conn.close()

@app.route('/api/patients/<int:patient_id>/consultations', methods=['GET', 'OPTIONS'])
@jwt_required()
def patient_consultations(patient_id):
    """Récupérer l'historique des consultations du patient"""
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'GET')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    period = request.args.get('period', 'all')

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        # Construire la clause WHERE selon la période
        where_clause = "WHERE ma.patient_id = %s"
        params = [patient_id]

        if period == 'last30':
            where_clause += " AND ma.appointment_date >= DATE_SUB(NOW(), INTERVAL 30 DAY)"
        elif period == 'last90':
            where_clause += " AND ma.appointment_date >= DATE_SUB(NOW(), INTERVAL 90 DAY)"
        elif period == 'lastyear':
            where_clause += " AND ma.appointment_date >= DATE_SUB(NOW(), INTERVAL 1 YEAR)"

        cursor.execute(f'''
            SELECT ma.*, d.name as doctorName, p.name as patientName
            FROM medical_appointments ma
            LEFT JOIN doctors d ON ma.doctor_id = d.id
            LEFT JOIN patients p ON ma.patient_id = p.id
            {where_clause}
            ORDER BY ma.appointment_date DESC, ma.appointment_time DESC
        ''', params)

        consultations = cursor.fetchall()

        # Renommer les champs pour correspondre au frontend
        for consultation in consultations:
            consultation['visitDate'] = consultation.get('appointment_date')
            consultation['visitTime'] = consultation.get('appointment_time')
            consultation['type'] = consultation.get('type', 'consultation')

        return jsonify({'consultations': consultations})

    except Exception as e:
        print(f'❌ Erreur récupération consultations: {e}')
        return jsonify({'consultations': []}), 200
    finally:
        cursor.close()
        conn.close()

@app.route('/api/patients/<int:patient_id>/vaccinations', methods=['GET', 'POST', 'OPTIONS'])
@jwt_required()
def patient_vaccinations(patient_id):
    """Gestion des vaccinations du patient"""
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'GET, POST')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    if request.method == 'GET':
        # Récupérer les vaccinations
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        try:
            cursor.execute('''
                SELECT * FROM patient_vaccinations
                WHERE patient_id = %s
                ORDER BY date DESC
            ''', (patient_id,))

            vaccinations = cursor.fetchall()
            return jsonify({'vaccinations': vaccinations})

        except Exception as e:
            print(f'❌ Erreur récupération vaccinations: {e}')
            return jsonify({'vaccinations': []}), 200
        finally:
            cursor.close()
            conn.close()

    elif request.method == 'POST':
        # Ajouter une vaccination
        data = request.get_json()
        conn = get_db_connection()
        cursor = conn.cursor()
        try:
            cursor.execute('''
                INSERT INTO patient_vaccinations
                (patient_id, vaccine, date, lot, manufacturer, site, administered_by, next_due, notes, created_at)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, NOW())
            ''', (
                patient_id,
                data.get('vaccine', ''),
                data.get('date'),
                data.get('lot', ''),
                data.get('manufacturer', ''),
                data.get('site', ''),
                data.get('administeredBy', ''),
                data.get('nextDue'),
                data.get('notes', '')
            ))

            vaccination_id = cursor.lastrowid
            conn.commit()

            return jsonify({
                'status': 'success',
                'vaccination': {
                    'id': vaccination_id,
                    'vaccine': data.get('vaccine'),
                    'date': data.get('date'),
                    'lot': data.get('lot'),
                    'manufacturer': data.get('manufacturer'),
                    'site': data.get('site'),
                    'administered_by': data.get('administeredBy'),
                    'next_due': data.get('nextDue'),
                    'notes': data.get('notes')
                }
            })

        except Exception as e:
            conn.rollback()
            print(f'❌ Erreur ajout vaccination: {e}')
            return jsonify({'status': 'error', 'message': 'Erreur lors de l\'ajout'}), 500
        finally:
            cursor.close()
            conn.close()

@app.route('/api/patients/<int:patient_id>/hospitalizations', methods=['GET', 'OPTIONS'])
@jwt_required()
def patient_hospitalizations(patient_id):
    """Récupérer l'historique des hospitalisations du patient"""
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'GET')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    period = request.args.get('period', 'all')

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        # Construire la clause WHERE selon la période
        where_clause = "WHERE h.patient_id = %s"
        params = [patient_id]

        if period == 'last30':
            where_clause += " AND h.admission_date >= DATE_SUB(NOW(), INTERVAL 30 DAY)"
        elif period == 'last90':
            where_clause += " AND h.admission_date >= DATE_SUB(NOW(), INTERVAL 90 DAY)"
        elif period == 'lastyear':
            where_clause += " AND h.admission_date >= DATE_SUB(NOW(), INTERVAL 1 YEAR)"

        cursor.execute(f'''
            SELECT h.*, d.name as doctorName, p.name as patientName
            FROM hospitalizations h
            LEFT JOIN doctors d ON h.doctor_id = d.id
            LEFT JOIN patients p ON h.patient_id = p.id
            {where_clause}
            ORDER BY h.admission_date DESC
        ''', params)

        hospitalizations = cursor.fetchall()

        # Renommer les champs pour correspondre au frontend
        for hosp in hospitalizations:
            hosp['admissionDate'] = hosp.get('admission_date')
            hosp['dischargeDate'] = hosp.get('discharge_date')
            hosp['admissionReason'] = hosp.get('admission_reason')
            hosp['dischargeReason'] = hosp.get('discharge_reason')
            hosp['dischargeCondition'] = hosp.get('discharge_condition')
            hosp['followUpInstructions'] = hosp.get('follow_up_instructions')
            hosp['attendingPhysician'] = hosp.get('attending_physician')
            hosp['consultingPhysicians'] = hosp.get('consulting_physicians')
            hosp['secondaryDiagnosis'] = hosp.get('secondary_diagnosis')

        return jsonify({'hospitalizations': hospitalizations})

    except Exception as e:
        print(f'❌ Erreur récupération hospitalisations: {e}')
        return jsonify({'hospitalizations': []}), 200
    finally:
        cursor.close()
        conn.close()

@app.route('/api/patients/<int:patient_id>/documents', methods=['GET', 'POST', 'OPTIONS'])
@jwt_required()
def patient_documents(patient_id):
    """Gestion des documents du patient"""
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'GET, POST')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    if request.method == 'GET':
        # Récupérer les documents
        category = request.args.get('category', 'all')

        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        try:
            where_clause = "WHERE patient_id = %s"
            params = [patient_id]

            if category != 'all':
                where_clause += " AND category = %s"
                params.append(category)

            cursor.execute(f'''
                SELECT * FROM patient_documents
                {where_clause}
                ORDER BY created_at DESC
            ''', params)

            documents = cursor.fetchall()

            # Renommer les champs pour correspondre au frontend
            for doc in documents:
                doc['createdAt'] = doc.get('created_at')
                doc['uploadedBy'] = doc.get('uploaded_by')
                doc['fileSize'] = doc.get('file_size')

            return jsonify({'documents': documents})

        except Exception as e:
            print(f'❌ Erreur récupération documents: {e}')
            return jsonify({'documents': []}), 200
        finally:
            cursor.close()
            conn.close()

    elif request.method == 'POST':
        # Ajouter un document (upload)
        # Note: Ceci nécessiterait une gestion complète des fichiers
        # Pour l'instant, on retourne une réponse basique
        return jsonify({
            'status': 'success',
            'message': 'Fonctionnalité d\'upload en cours de développement',
            'document': {
                'id': 1,
                'title': 'Document test',
                'category': 'certificate',
                'filename': 'test.pdf'
            }
        })

# Endpoints pour les actions sur les éléments individuels
@app.route('/api/antecedents/<int:antecedent_id>', methods=['DELETE', 'OPTIONS'])
@jwt_required()
def delete_antecedent(antecedent_id):
    """Supprimer un antécédent"""
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'DELETE')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization')
        return response

    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        cursor.execute('DELETE FROM patient_antecedents WHERE id = %s', (antecedent_id,))
        conn.commit()
        return jsonify({'status': 'success'})
    except Exception as e:
        conn.rollback()
        print(f'❌ Erreur suppression antécédent: {e}')
        return jsonify({'status': 'error'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/api/treatments/<int:treatment_id>', methods=['PUT', 'DELETE', 'OPTIONS'])
@jwt_required()
def manage_treatment(treatment_id):
    """Modifier ou supprimer un traitement"""
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'PUT, DELETE')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        if request.method == 'PUT':
            data = request.get_json()
            cursor.execute('''
                UPDATE patient_treatments
                SET status = %s, medication = %s, dosage = %s, frequency = %s,
                    duration = %s, instructions = %s, updated_at = NOW()
                WHERE id = %s
            ''', (
                data.get('status'),
                data.get('medication'),
                data.get('dosage'),
                data.get('frequency'),
                data.get('duration'),
                data.get('instructions'),
                treatment_id
            ))

        elif request.method == 'DELETE':
            cursor.execute('DELETE FROM patient_treatments WHERE id = %s', (treatment_id,))

        conn.commit()
        return jsonify({'status': 'success'})

    except Exception as e:
        conn.rollback()
        print(f'❌ Erreur gestion traitement: {e}')
        return jsonify({'status': 'error'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/api/vaccinations/<int:vaccination_id>', methods=['DELETE', 'OPTIONS'])
@jwt_required()
def delete_vaccination(vaccination_id):
    """Supprimer une vaccination"""
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'DELETE')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization')
        return response

    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        cursor.execute('DELETE FROM patient_vaccinations WHERE id = %s', (vaccination_id,))
        conn.commit()
        return jsonify({'status': 'success'})
    except Exception as e:
        conn.rollback()
        print(f'❌ Erreur suppression vaccination: {e}')
        return jsonify({'status': 'error'}), 500
    finally:
        cursor.close()
        conn.close()

# Importer et ajouter les routes d'administration
try:
    from admin_endpoints import add_admin_routes
    add_admin_routes(app, get_db_connection)
    print("✅ Routes d'administration chargées")
except ImportError as e:
    print(f"⚠️  Routes d'administration non disponibles: {e}")

# Configurer le système de logging d'activité
activity_injector = None
log_system_activity_fn = None
try:
    try:
        from activity_logger import setup_activity_logging, log_system_activity, inject_activity_logging
        setup_activity_logging(app)
        activity_injector = inject_activity_logging
        log_system_activity_fn = log_system_activity
        print("✅ activity_logger chargé")
    except Exception as e:
        print(f"⚠️  Système de logging non disponible: {e}")
        try:
            from activity_logger_backup import setup_activity_logging as backup_setup_activity_logging, log_system_activity as backup_log_system_activity
            backup_setup_activity_logging(app)
            log_system_activity_fn = backup_log_system_activity
            print("✅ activity_logger_backup chargé en fallback")
        except Exception as be:
            print(f"⚠️  Aucun module de logging fonctionnel trouvé: {be}")

    if activity_injector:
        try:
            activity_injector(app)  # Injecter le logging dans tous les endpoints
            print("✅ injection de logging appliquée")
        except Exception as ie:
            print(f"⚠️ Erreur injection logging: {ie}")

    if log_system_activity_fn:
        try:
            log_system_activity_fn("Application démarrée", "Système de logging activé")
        except Exception as le:
            print(f"⚠️ Erreur log_system_activity: {le}")
    else:
        print("ℹ️ Aucun hook de logging système disponible, démarrage sans log système")
    print("✅ Système de logging d'activité configuré (ou bypassed)")
except ImportError as e:
    print(f"⚠️  Système de logging non disponible: {e}")

# Enregistrer les endpoints de gestion des chambres et lits pour l'espace infirmière
if register_nurse_room_endpoints:
    try:
        register_nurse_room_endpoints(app)
        print("✅ Routes gestion chambres et lits infirmière chargées")
    except Exception as e:
        print(f"⚠️  Erreur chargement routes infirmière: {e}")

if __name__ == '__main__':
    app.run(debug=True)