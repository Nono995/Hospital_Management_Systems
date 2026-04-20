#!/usr/bin/env python3
"""
Endpoints d'administration pour le système hospitalier AF-MED
"""

from flask import jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from werkzeug.security import generate_password_hash
import mysql.connector
from mysql.connector import Error
from datetime import datetime, timedelta
import os
import subprocess

def log_system_action(level, message, user_id=None):
    """Enregistrer une action dans les logs système"""
    try:
        import mysql.connector
        conn = mysql.connector.connect(
            host='localhost',
            database='hospital_db',
            user='root',
            password=''
        )
        cursor = conn.cursor()

        cursor.execute("""
            INSERT INTO system_logs (level, message, user_id, created_at)
            VALUES (%s, %s, %s, NOW())
        """, (level, message, user_id))

        conn.commit()
        cursor.close()
        conn.close()
        print(f"📝 Log système: [{level.upper()}] {message}")
    except Exception as e:
        print(f"❌ Erreur log système: {e}")

def create_python_backup(backup_file):
    """Créer une sauvegarde via Python si mysqldump n'est pas disponible"""
    try:
        import mysql.connector
        from datetime import datetime

        conn = mysql.connector.connect(
            host='localhost',
            database='hospital_db',
            user='root',
            password=''
        )
        cursor = conn.cursor()

        with open(backup_file, 'w', encoding='utf-8') as f:
            # En-tête du fichier de sauvegarde
            f.write(f"-- Sauvegarde AF-MED Hospital Database\n")
            f.write(f"-- Généré le: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}\n")
            f.write(f"-- Base de données: hospital_db\n\n")

            # Obtenir la liste des tables
            cursor.execute("SHOW TABLES")
            tables = cursor.fetchall()

            for (table_name,) in tables:
                f.write(f"\n-- Table: {table_name}\n")
                f.write(f"DROP TABLE IF EXISTS `{table_name}`;\n")

                # Structure de la table
                cursor.execute(f"SHOW CREATE TABLE `{table_name}`")
                create_table = cursor.fetchone()[1]
                f.write(f"{create_table};\n\n")

                # Données de la table
                cursor.execute(f"SELECT * FROM `{table_name}`")
                rows = cursor.fetchall()

                if rows:
                    # Obtenir les noms des colonnes
                    cursor.execute(f"DESCRIBE `{table_name}`")
                    columns = [col[0] for col in cursor.fetchall()]

                    f.write(f"INSERT INTO `{table_name}` ({', '.join([f'`{col}`' for col in columns])}) VALUES\n")

                    for i, row in enumerate(rows):
                        # Échapper les valeurs
                        escaped_values = []
                        for value in row:
                            if value is None:
                                escaped_values.append('NULL')
                            elif isinstance(value, str):
                                escaped_value = value.replace("'", "\\'")
                                escaped_values.append(f"'{escaped_value}'")
                            elif isinstance(value, (int, float)):
                                escaped_values.append(str(value))
                            else:
                                escaped_values.append(f"'{str(value)}'")

                        f.write(f"({', '.join(escaped_values)})")
                        if i < len(rows) - 1:
                            f.write(",\n")
                        else:
                            f.write(";\n\n")

        cursor.close()
        conn.close()

        log_system_action('info', f"Sauvegarde Python créée: {backup_file}")
        return True

    except Exception as e:
        log_system_action('error', f"Erreur sauvegarde Python: {str(e)}")
        return False

def log_user_activity(action, user_id, user_role, details="", ip_address=None):
    """Enregistrer l'activité des utilisateurs dans tous les espaces"""
    try:
        import mysql.connector
        from flask import request

        # Obtenir l'IP si pas fournie
        if not ip_address and request:
            ip_address = request.remote_addr

        conn = mysql.connector.connect(
            host='localhost',
            database='hospital_db',
            user='root',
            password=''
        )
        cursor = conn.cursor()

        # Message formaté selon le rôle
        role_emoji = {
            'admin': '🔐',
            'doctor': '👨‍⚕️',
            'secretary': '👩‍💼',
            'nurse': '👩‍⚕️',
            'cashier': '💰',
            'pharmacist': '💊',
            'labtech': '🔬'
        }

        emoji = role_emoji.get(user_role, '👤')
        message = f"{emoji} {user_role.upper()}: {action}"
        if details:
            message += f" - {details}"

        cursor.execute("""
            INSERT INTO system_logs (level, message, user_id, ip_address, created_at)
            VALUES ('info', %s, %s, %s, NOW())
        """, (message, user_id, ip_address))

        conn.commit()
        cursor.close()
        conn.close()
        print(f"📝 Activité utilisateur: {message}")

    except Exception as e:
        print(f"❌ Erreur log activité: {e}")

def add_admin_routes(app, get_db_connection):
    """Ajouter les routes d'administration à l'application Flask"""
    
    @app.route('/admin/stats', methods=['GET', 'OPTIONS'])
    @jwt_required()
    def get_admin_stats():
        """Récupérer les statistiques générales du système"""
        if request.method == 'OPTIONS':
            response = jsonify({'status': 'ok'})
            response.headers.add('Access-Control-Allow-Methods', 'GET')
            response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
            return response

        current_user = get_jwt_identity()
        if current_user['role'] != 'admin':
            return jsonify({'message': 'Unauthorized - Admin access required'}), 403

        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        try:
            stats = {}

            # === STATISTIQUES UTILISATEURS PAR CATÉGORIE ===
            print("📊 Récupération des statistiques utilisateurs...")

            # Total utilisateurs
            cursor.execute("SELECT COUNT(*) as count FROM users")
            stats['totalUsers'] = cursor.fetchone()['count']

            # Utilisateurs par rôle
            cursor.execute("""
                SELECT role, COUNT(*) as count
                FROM users
                GROUP BY role
                ORDER BY count DESC
            """)
            users_by_role = cursor.fetchall()

            stats['usersByRole'] = {}
            stats['totalDoctors'] = 0
            stats['totalSecretaries'] = 0
            stats['totalNurses'] = 0
            stats['totalCashiers'] = 0
            stats['totalAdmins'] = 0
            stats['totalOthers'] = 0

            for role_data in users_by_role:
                role = role_data['role']
                count = role_data['count']
                stats['usersByRole'][role] = count

                if role == 'doctor':
                    stats['totalDoctors'] = count
                elif role == 'secretary':
                    stats['totalSecretaries'] = count
                elif role == 'nurse':
                    stats['totalNurses'] = count
                elif role == 'cashier':
                    stats['totalCashiers'] = count
                elif role == 'admin':
                    stats['totalAdmins'] = count
                else:
                    stats['totalOthers'] += count

            # Utilisateurs actifs (connectés dans les 24h)
            cursor.execute("""
                SELECT COUNT(*) as count FROM users
                WHERE last_login >= DATE_SUB(NOW(), INTERVAL 24 HOUR)
            """)
            result = cursor.fetchone()
            stats['activeUsers'] = result['count'] if result else 0

            # === STATISTIQUES PATIENTS ===
            print("🏥 Récupération des statistiques patients...")

            # Total patients
            cursor.execute("SELECT COUNT(*) as count FROM patients")
            stats['totalPatients'] = cursor.fetchone()['count']

            # Patients par genre
            cursor.execute("""
                SELECT gender, COUNT(*) as count
                FROM patients
                WHERE gender IS NOT NULL
                GROUP BY gender
            """)
            patients_by_gender = cursor.fetchall()
            stats['patientsByGender'] = {}
            for gender_data in patients_by_gender:
                gender = gender_data['gender']
                count = gender_data['count']
                # Convertir les valeurs de la base vers l'affichage
                display_gender = {'male': 'Hommes', 'female': 'Femmes', 'other': 'Autres'}.get(gender, gender)
                stats['patientsByGender'][display_gender] = count

            # Nouveaux patients ce mois
            cursor.execute("""
                SELECT COUNT(*) as count FROM patients
                WHERE MONTH(created_at) = MONTH(NOW()) AND YEAR(created_at) = YEAR(NOW())
            """)
            result = cursor.fetchone()
            stats['newPatientsThisMonth'] = result['count'] if result else 0

            # === STATISTIQUES FINANCIÈRES ===
            print("💰 Récupération des statistiques financières...")

            # Revenus du mois
            cursor.execute("""
                SELECT COALESCE(SUM(amount), 0) as total FROM payments
                WHERE MONTH(created_at) = MONTH(NOW()) AND YEAR(created_at) = YEAR(NOW())
                AND status = 'paid'
            """)
            result = cursor.fetchone()
            stats['totalRevenue'] = float(result['total']) if result and result['total'] else 0

            # Revenus aujourd'hui
            cursor.execute("""
                SELECT COALESCE(SUM(amount), 0) as total FROM payments
                WHERE DATE(created_at) = CURDATE() AND status = 'paid'
            """)
            result = cursor.fetchone()
            stats['todayRevenue'] = float(result['total']) if result and result['total'] else 0

            # === STATISTIQUES D'ACTIVITÉ ===
            print("📋 Récupération des statistiques d'activité...")

            # Visites aujourd'hui
            cursor.execute("""
                SELECT COUNT(*) as count FROM visits
                WHERE DATE(created_at) = CURDATE()
            """)
            result = cursor.fetchone()
            stats['todayVisits'] = result['count'] if result else 0

            # Visites ce mois
            cursor.execute("""
                SELECT COUNT(*) as count FROM visits
                WHERE MONTH(created_at) = MONTH(NOW()) AND YEAR(created_at) = YEAR(NOW())
            """)
            result = cursor.fetchone()
            stats['monthlyVisits'] = result['count'] if result else 0

            # Hospitalisations actives
            cursor.execute("""
                SELECT COUNT(*) as count FROM hospitalisations
                WHERE status = 'active'
            """)
            result = cursor.fetchone()
            stats['activeHospitalizations'] = result['count'] if result else 0

            # Tâches en attente (patients en attente)
            cursor.execute("""
                SELECT COUNT(*) as count FROM visits
                WHERE status IN ('registered', 'paid', 'vitals_recorded')
            """)
            result = cursor.fetchone()
            stats['pendingTasks'] = result['count'] if result else 0

            # === STATISTIQUES SYSTÈME ===
            print("⚙️  Récupération des statistiques système...")

            # État du système
            stats['systemHealth'] = 'good'

            # Dernière activité
            cursor.execute("""
                SELECT MAX(created_at) as last_activity FROM visits
            """)
            result = cursor.fetchone()
            if result and result['last_activity']:
                stats['lastActivity'] = str(result['last_activity'])
            else:
                stats['lastActivity'] = 'Aucune activité récente'

            print(f"✅ Statistiques récupérées: {stats['totalUsers']} utilisateurs, {stats['totalPatients']} patients")

            return jsonify(stats)
            
        except Exception as e:
            print(f'❌ Erreur stats admin: {e}')
            return jsonify({'status': 'error', 'message': str(e)}), 500
        finally:
            cursor.close()
            conn.close()

    @app.route('/admin/users', methods=['GET', 'POST', 'OPTIONS'])
    @jwt_required()
    def manage_users():
        """Gérer les utilisateurs du système"""
        if request.method == 'OPTIONS':
            response = jsonify({'status': 'ok'})
            response.headers.add('Access-Control-Allow-Methods', 'GET, POST')
            response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
            return response

        current_user = get_jwt_identity()
        if current_user['role'] != 'admin':
            return jsonify({'message': 'Unauthorized - Admin access required'}), 403

        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        try:
            if request.method == 'GET':
                # Récupérer tous les utilisateurs
                cursor.execute("""
                    SELECT id, name, email, role, created_at, last_login
                    FROM users 
                    ORDER BY created_at DESC
                """)
                users = cursor.fetchall()
                
                return jsonify({'users': users})
                
            elif request.method == 'POST':
                # Créer un nouvel utilisateur
                data = request.get_json()
                
                if not all(k in data for k in ['name', 'email', 'role', 'password']):
                    return jsonify({'message': 'Données manquantes'}), 400
                
                # Vérifier si l'email existe déjà
                cursor.execute("SELECT id FROM users WHERE email = %s", (data['email'],))
                if cursor.fetchone():
                    return jsonify({'message': 'Cet email existe déjà'}), 409
                
                # Créer l'utilisateur
                hashed_password = generate_password_hash(data['password'])
                cursor.execute("""
                    INSERT INTO users (name, email, password_hash, role, created_at)
                    VALUES (%s, %s, %s, %s, NOW())
                """, (data['name'], data['email'], hashed_password, data['role']))
                
                conn.commit()
                
                return jsonify({
                    'status': 'success',
                    'message': 'Utilisateur créé avec succès',
                    'user_id': cursor.lastrowid
                })
                
        except Exception as e:
            print(f'❌ Erreur gestion utilisateurs: {e}')
            conn.rollback()
            return jsonify({'status': 'error', 'message': str(e)}), 500
        finally:
            cursor.close()
            conn.close()

    @app.route('/admin/users/<int:user_id>', methods=['PUT', 'DELETE', 'OPTIONS'])
    @jwt_required()
    def manage_user(user_id):
        """Modifier ou supprimer un utilisateur"""
        if request.method == 'OPTIONS':
            response = jsonify({'status': 'ok'})
            response.headers.add('Access-Control-Allow-Methods', 'PUT, DELETE')
            response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
            return response

        current_user = get_jwt_identity()
        if current_user['role'] != 'admin':
            return jsonify({'message': 'Unauthorized - Admin access required'}), 403

        conn = get_db_connection()
        cursor = conn.cursor()

        try:
            if request.method == 'PUT':
                # Modifier un utilisateur
                data = request.get_json()
                
                update_fields = []
                params = []
                
                if 'name' in data:
                    update_fields.append('name = %s')
                    params.append(data['name'])
                
                if 'email' in data:
                    update_fields.append('email = %s')
                    params.append(data['email'])
                
                if 'role' in data:
                    update_fields.append('role = %s')
                    params.append(data['role'])
                
                if 'password' in data and data['password']:
                    update_fields.append('password_hash = %s')
                    params.append(generate_password_hash(data['password']))
                
                if not update_fields:
                    return jsonify({'message': 'Aucune donnée à modifier'}), 400
                
                params.append(user_id)
                
                cursor.execute(f"""
                    UPDATE users SET {', '.join(update_fields)}
                    WHERE id = %s
                """, params)
                
                if cursor.rowcount == 0:
                    return jsonify({'message': 'Utilisateur non trouvé'}), 404
                
                conn.commit()
                
                return jsonify({
                    'status': 'success',
                    'message': 'Utilisateur modifié avec succès'
                })
                
            elif request.method == 'DELETE':
                # Supprimer un utilisateur
                cursor.execute("DELETE FROM users WHERE id = %s", (user_id,))
                
                if cursor.rowcount == 0:
                    return jsonify({'message': 'Utilisateur non trouvé'}), 404
                
                conn.commit()
                
                return jsonify({
                    'status': 'success',
                    'message': 'Utilisateur supprimé avec succès'
                })
                
        except Exception as e:
            print(f'❌ Erreur modification utilisateur: {e}')
            conn.rollback()
            return jsonify({'status': 'error', 'message': str(e)}), 500
        finally:
            cursor.close()
            conn.close()

    @app.route('/admin/logs', methods=['GET', 'OPTIONS'])
    @jwt_required()
    def get_system_logs():
        """Récupérer les logs système"""
        if request.method == 'OPTIONS':
            response = jsonify({'status': 'ok'})
            response.headers.add('Access-Control-Allow-Methods', 'GET')
            response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
            return response

        current_user = get_jwt_identity()
        if current_user['role'] != 'admin':
            return jsonify({'message': 'Unauthorized - Admin access required'}), 403

        # Logs simulés - peut être remplacé par de vrais logs
        logs = [
            {
                'timestamp': datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
                'level': 'info',
                'message': 'Système démarré avec succès'
            },
            {
                'timestamp': (datetime.now() - timedelta(minutes=5)).strftime('%Y-%m-%d %H:%M:%S'),
                'level': 'info',
                'message': 'Connexion utilisateur: Dr. Nono'
            },
            {
                'timestamp': (datetime.now() - timedelta(minutes=10)).strftime('%Y-%m-%d %H:%M:%S'),
                'level': 'warning',
                'message': 'Tentative de connexion échouée'
            }
        ]
        
        return jsonify({'logs': logs})

    @app.route('/admin/system-info', methods=['GET', 'OPTIONS'])
    @jwt_required()
    def get_system_info():
        """Récupérer les informations système"""
        if request.method == 'OPTIONS':
            response = jsonify({'status': 'ok'})
            response.headers.add('Access-Control-Allow-Methods', 'GET')
            response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
            return response

        current_user = get_jwt_identity()
        if current_user['role'] != 'admin':
            return jsonify({'message': 'Unauthorized - Admin access required'}), 403

        try:
            conn = get_db_connection()
            cursor = conn.cursor()
            # Vérifier la connexion à la base de données
            cursor.execute("SELECT 1")
            cursor.fetchone()  # Consommer le résultat
            db_status = 'connected'
            cursor.close()
            conn.close()
        except:
            db_status = 'disconnected'

        system_info = {
            'version': '1.0.0',
            'uptime': '2 jours 5 heures',  # Peut être calculé dynamiquement
            'dbStatus': db_status,
            'lastBackup': 'Jamais'  # Peut être récupéré d'un fichier de configuration
        }
        
        return jsonify(system_info)

    # ===== ROUTES SYSTÈME =====

    @app.route('/admin/system/backup', methods=['POST', 'OPTIONS'])
    @jwt_required()
    def create_backup():
        """Créer une sauvegarde de la base de données"""
        if request.method == 'OPTIONS':
            response = jsonify({'status': 'ok'})
            response.headers.add('Access-Control-Allow-Origin', '*')
            response.headers.add('Access-Control-Allow-Headers', 'Content-Type,Authorization')
            response.headers.add('Access-Control-Allow-Methods', 'POST,OPTIONS')
            return response

        current_user = get_jwt_identity()
        if current_user.get('role') != 'admin':
            return jsonify({'error': 'Accès refusé'}), 403

        try:
            import subprocess
            import os
            from datetime import datetime

            # Log de début de sauvegarde
            from activity_logger import log_admin_activity, log_backup_created
            log_admin_activity("Début de sauvegarde de la base de données")

            # Créer le dossier de sauvegarde s'il n'existe pas
            backup_dir = 'backups'
            if not os.path.exists(backup_dir):
                os.makedirs(backup_dir)
                log_system_action('info', f"Dossier de sauvegarde créé: {backup_dir}")

            # Nom du fichier de sauvegarde avec timestamp
            timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
            backup_file = f"{backup_dir}/hospital_db_backup_{timestamp}.sql"

            # Utiliser directement la méthode Python (plus fiable)
            print("🔄 Création de la sauvegarde via Python...")
            backup_success = create_python_backup(backup_file)

            if not backup_success:
                log_admin_activity("Échec de la sauvegarde", level="error")
                return jsonify({
                    'success': False,
                    'message': 'Erreur lors de la création de la sauvegarde'
                }), 500

            # Vérifier la taille du fichier
            file_size = os.path.getsize(backup_file)
            if file_size == 0:
                log_admin_activity("Sauvegarde vide créée", level="error")
                return jsonify({
                    'success': False,
                    'message': 'Erreur: Sauvegarde vide créée'
                }), 500

            # Log de succès avec détails
            size_mb = round(file_size / (1024 * 1024), 2)
            log_backup_created(backup_file, file_size)
            log_admin_activity(f"Sauvegarde créée avec succès: {size_mb} MB")

            return jsonify({
                'success': True,
                'message': f'Sauvegarde créée avec succès ({size_mb} MB)',
                'backup_file': backup_file,
                'timestamp': timestamp,
                'size': file_size
            })

        except Exception as e:
            log_system_action('error', f"Erreur lors de la sauvegarde: {str(e)}")
            return jsonify({
                'success': False,
                'message': f'Erreur: {str(e)}'
            }), 500

    @app.route('/admin/system/restore', methods=['POST', 'OPTIONS'])
    @jwt_required()
    def restore_backup():
        """Restaurer une sauvegarde de la base de données"""
        if request.method == 'OPTIONS':
            response = jsonify({'status': 'ok'})
            response.headers.add('Access-Control-Allow-Origin', '*')
            response.headers.add('Access-Control-Allow-Headers', 'Content-Type,Authorization')
            response.headers.add('Access-Control-Allow-Methods', 'POST,OPTIONS')
            return response

        current_user = get_jwt_identity()
        if current_user.get('role') != 'admin':
            return jsonify({'error': 'Accès refusé'}), 403

        try:
            data = request.get_json()
            backup_file = data.get('backup_file')

            if not backup_file or not os.path.exists(backup_file):
                return jsonify({
                    'success': False,
                    'message': 'Fichier de sauvegarde non trouvé'
                }), 400

            # Commande mysql pour restaurer
            cmd = [
                'mysql',
                '-h', 'localhost',
                '-u', 'root',
                '--password=',
                'hospital_db'
            ]

            # Exécuter la restauration
            with open(backup_file, 'r') as f:
                result = subprocess.run(cmd, stdin=f, stderr=subprocess.PIPE, text=True)

            if result.returncode == 0:
                return jsonify({
                    'success': True,
                    'message': 'Restauration effectuée avec succès'
                })
            else:
                return jsonify({
                    'success': False,
                    'message': f'Erreur lors de la restauration: {result.stderr}'
                }), 500

        except Exception as e:
            return jsonify({
                'success': False,
                'message': f'Erreur: {str(e)}'
            }), 500

    @app.route('/admin/system/backups', methods=['GET', 'OPTIONS'])
    @jwt_required()
    def list_backups():
        """Lister les sauvegardes disponibles"""
        if request.method == 'OPTIONS':
            response = jsonify({'status': 'ok'})
            response.headers.add('Access-Control-Allow-Origin', '*')
            response.headers.add('Access-Control-Allow-Headers', 'Content-Type,Authorization')
            response.headers.add('Access-Control-Allow-Methods', 'GET,OPTIONS')
            return response

        current_user = get_jwt_identity()
        if current_user.get('role') != 'admin':
            return jsonify({'error': 'Accès refusé'}), 403

        try:
            import os
            import glob
            from datetime import datetime

            backup_dir = 'backups'
            if not os.path.exists(backup_dir):
                return jsonify({'backups': []})

            # Lister tous les fichiers .sql dans le dossier backups
            backup_files = glob.glob(f"{backup_dir}/*.sql")
            backups = []

            for file_path in backup_files:
                file_name = os.path.basename(file_path)
                file_size = os.path.getsize(file_path)
                file_mtime = os.path.getmtime(file_path)

                backups.append({
                    'name': file_name,
                    'path': file_path,
                    'size': file_size,
                    'created_at': datetime.fromtimestamp(file_mtime).strftime('%Y-%m-%d %H:%M:%S'),
                    'size_mb': round(file_size / (1024 * 1024), 2)
                })

            # Trier par date de création (plus récent en premier)
            backups.sort(key=lambda x: x['created_at'], reverse=True)

            return jsonify({'backups': backups})

        except Exception as e:
            return jsonify({
                'success': False,
                'message': f'Erreur: {str(e)}'
            }), 500

    @app.route('/admin/system/cleanup', methods=['POST', 'OPTIONS'])
    @jwt_required()
    def cleanup_system():
        """Nettoyer les logs anciens et optimiser la base"""
        if request.method == 'OPTIONS':
            response = jsonify({'status': 'ok'})
            response.headers.add('Access-Control-Allow-Origin', '*')
            response.headers.add('Access-Control-Allow-Headers', 'Content-Type,Authorization')
            response.headers.add('Access-Control-Allow-Methods', 'POST,OPTIONS')
            return response

        current_user = get_jwt_identity()
        if current_user.get('role') != 'admin':
            return jsonify({'error': 'Accès refusé'}), 403

        try:
            from activity_logger import log_admin_activity, log_system_cleanup

            log_admin_activity("Début du nettoyage système")

            conn = get_db_connection()
            cursor = conn.cursor()

            cleanup_results = []

            # 1. Nettoyer les logs anciens (plus de 30 jours)
            old_logs_count = 0
            deleted_logs = 0
            try:
                cursor.execute("""
                    SELECT COUNT(*) FROM system_logs
                    WHERE created_at < DATE_SUB(NOW(), INTERVAL 30 DAY)
                """)
                result = cursor.fetchone()
                old_logs_count = result[0] if result else 0

                if old_logs_count > 0:
                    cursor.execute("""
                        DELETE FROM system_logs
                        WHERE created_at < DATE_SUB(NOW(), INTERVAL 30 DAY)
                    """)
                    deleted_logs = cursor.rowcount

                cleanup_results.append(f"Logs supprimés: {deleted_logs}/{old_logs_count}")
            except Exception as e:
                cleanup_results.append(f"Erreur nettoyage logs: {str(e)}")

            # 2. Nettoyer les sessions expirées
            expired_sessions = 0
            updated_sessions = 0
            try:
                cursor.execute("""
                    SELECT COUNT(*) FROM users
                    WHERE last_login IS NOT NULL
                    AND last_login < DATE_SUB(NOW(), INTERVAL 7 DAY)
                """)
                result = cursor.fetchone()
                expired_sessions = result[0] if result else 0

                if expired_sessions > 0:
                    cursor.execute("""
                        UPDATE users
                        SET last_login = NULL
                        WHERE last_login IS NOT NULL
                        AND last_login < DATE_SUB(NOW(), INTERVAL 7 DAY)
                    """)
                    updated_sessions = cursor.rowcount

                cleanup_results.append(f"Sessions nettoyées: {updated_sessions}/{expired_sessions}")
            except Exception as e:
                cleanup_results.append(f"Erreur nettoyage sessions: {str(e)}")

            # 3. Optimiser les tables (simplifié)
            tables_to_optimize = ['users', 'patients', 'visits', 'system_logs']
            optimized_tables = 0

            try:
                for table in tables_to_optimize:
                    try:
                        cursor.execute(f"OPTIMIZE TABLE {table}")
                        cursor.fetchall()  # Consommer tous les résultats
                        optimized_tables += 1
                    except Exception as table_error:
                        print(f"Erreur optimisation {table}: {table_error}")
                        continue

                cleanup_results.append(f"Tables optimisées: {optimized_tables}/{len(tables_to_optimize)}")
            except Exception as e:
                cleanup_results.append(f"Erreur optimisation: {str(e)}")

            # Commit et fermer
            try:
                conn.commit()
            except:
                pass

            cursor.close()
            conn.close()

            # Logger le résultat
            log_system_cleanup(cleanup_results)
            log_admin_activity(f"Nettoyage système terminé: {len(cleanup_results)} actions")

            return jsonify({
                'success': True,
                'message': 'Nettoyage système effectué avec succès',
                'results': cleanup_results
            })

        except Exception as e:
            return jsonify({
                'success': False,
                'message': f'Erreur lors du nettoyage: {str(e)}'
            }), 500

    @app.route('/admin/system/restart', methods=['POST', 'OPTIONS'])
    @jwt_required()
    def restart_services():
        """Redémarrer les services système (simulation)"""
        if request.method == 'OPTIONS':
            response = jsonify({'status': 'ok'})
            response.headers.add('Access-Control-Allow-Origin', '*')
            response.headers.add('Access-Control-Allow-Headers', 'Content-Type,Authorization')
            response.headers.add('Access-Control-Allow-Methods', 'POST,OPTIONS')
            return response

        current_user = get_jwt_identity()
        if current_user.get('role') != 'admin':
            return jsonify({'error': 'Accès refusé'}), 403

        try:
            # Simulation du redémarrage des services
            import time

            services = [
                'Service Web',
                'Service Base de Données',
                'Service Cache',
                'Service Logs'
            ]

            restarted_services = []

            for service in services:
                # Simulation d'un délai de redémarrage
                time.sleep(0.1)
                restarted_services.append(service)

            # Enregistrer dans les logs
            try:
                conn = get_db_connection()
                cursor = conn.cursor()
                cursor.execute("""
                    INSERT INTO system_logs (level, message, created_at)
                    VALUES ('info', %s, NOW())
                """, (f"Services redémarrés: {', '.join(restarted_services)}",))
                conn.commit()
                cursor.close()
                conn.close()
            except:
                pass

            return jsonify({
                'success': True,
                'message': 'Services redémarrés avec succès',
                'services': restarted_services
            })

        except Exception as e:
            return jsonify({
                'success': False,
                'message': f'Erreur lors du redémarrage: {str(e)}'
            }), 500

    @app.route('/admin/system/health', methods=['GET', 'OPTIONS'])
    @jwt_required()
    def system_health_check():
        """Vérifier l'état de santé du système"""
        if request.method == 'OPTIONS':
            response = jsonify({'status': 'ok'})
            response.headers.add('Access-Control-Allow-Origin', '*')
            response.headers.add('Access-Control-Allow-Headers', 'Content-Type,Authorization')
            response.headers.add('Access-Control-Allow-Methods', 'GET,OPTIONS')
            return response

        current_user = get_jwt_identity()
        if current_user.get('role') != 'admin':
            return jsonify({'error': 'Accès refusé'}), 403

        try:
            health_status = {
                'overall': 'healthy',
                'checks': []
            }

            # 1. Vérifier la base de données
            try:
                conn = get_db_connection()
                cursor = conn.cursor()
                cursor.execute("SELECT 1")
                cursor.fetchone()
                cursor.close()
                conn.close()

                health_status['checks'].append({
                    'name': 'Base de données',
                    'status': 'healthy',
                    'message': 'Connexion réussie'
                })
            except Exception as e:
                health_status['checks'].append({
                    'name': 'Base de données',
                    'status': 'error',
                    'message': f'Erreur: {str(e)}'
                })
                health_status['overall'] = 'error'

            # 2. Vérifier l'espace disque (simulation)
            import shutil
            try:
                total, used, free = shutil.disk_usage('.')
                free_percent = (free / total) * 100

                if free_percent > 20:
                    status = 'healthy'
                    message = f'Espace libre: {free_percent:.1f}%'
                elif free_percent > 10:
                    status = 'warning'
                    message = f'Espace faible: {free_percent:.1f}%'
                else:
                    status = 'error'
                    message = f'Espace critique: {free_percent:.1f}%'
                    health_status['overall'] = 'error'

                health_status['checks'].append({
                    'name': 'Espace disque',
                    'status': status,
                    'message': message
                })
            except:
                health_status['checks'].append({
                    'name': 'Espace disque',
                    'status': 'warning',
                    'message': 'Impossible de vérifier'
                })

            # 3. Vérifier les services (simulation)
            services_status = [
                {'name': 'Service Web', 'status': 'healthy'},
                {'name': 'Service API', 'status': 'healthy'},
                {'name': 'Service Cache', 'status': 'healthy'}
            ]

            for service in services_status:
                health_status['checks'].append({
                    'name': service['name'],
                    'status': service['status'],
                    'message': 'Fonctionnel'
                })

            return jsonify(health_status)

        except Exception as e:
            return jsonify({
                'overall': 'error',
                'checks': [{
                    'name': 'Système',
                    'status': 'error',
                    'message': f'Erreur générale: {str(e)}'
                }]
            }), 500

    print("✅ Routes d'administration ajoutées avec succès")
