#!/usr/bin/env python3
"""
Système de logging d'activité pour AF-MED
Trace toutes les activités des utilisateurs dans tous les espaces
"""

import mysql.connector
from datetime import datetime
from flask import request, g
from flask_jwt_extended import get_jwt_identity
import json

def log_activity(action, details="", level="info"):
    """Enregistrer une activité utilisateur"""
    try:
        # Obtenir les informations de l'utilisateur connecté
        current_user = None
        try:
            current_user = get_jwt_identity()
        except:
            pass
        
        # Informations de la requête
        ip_address = request.remote_addr if request else None
        user_agent = request.headers.get('User-Agent', '') if request else ''
        endpoint = request.endpoint if request else ''
        method = request.method if request else ''
        
        # Connexion à la base de données
        conn = mysql.connector.connect(
            host='localhost',
            database='hospital_db',
            user='root',
            password=''
        )
        cursor = conn.cursor()
        
        # Formatage du message selon le rôle
        if current_user:
            user_id = current_user.get('id')
            user_role = current_user.get('role', 'unknown')
            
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
            
            if endpoint:
                message += f" [{method} {endpoint}]"
        else:
            user_id = None
            message = f"🌐 SYSTÈME: {action}"
            if details:
                message += f" - {details}"
        
        # Insérer dans les logs
        cursor.execute("""
            INSERT INTO system_logs (level, message, user_id, ip_address, user_agent, created_at)
            VALUES (%s, %s, %s, %s, %s, NOW())
        """, (level, message, user_id, ip_address, user_agent))
        
        conn.commit()
        cursor.close()
        conn.close()
        
        print(f"📝 [{level.upper()}] {message}")
        
    except Exception as e:
        print(f"❌ Erreur log activité: {e}")

def log_login_activity(user_data, success=True):
    """Logger les tentatives de connexion"""
    if success:
        log_activity(
            f"Connexion réussie",
            f"Utilisateur: {user_data.get('name', 'Unknown')} ({user_data.get('email', 'Unknown')})",
            "info"
        )
    else:
        log_activity(
            f"Tentative de connexion échouée",
            f"Email: {user_data.get('email', 'Unknown')}",
            "warning"
        )

def log_patient_activity(action, patient_name="", patient_id=None):
    """Logger les activités liées aux patients"""
    details = ""
    if patient_name:
        details += f"Patient: {patient_name}"
    if patient_id:
        details += f" (ID: {patient_id})"
    
    log_activity(f"Patient - {action}", details)

def log_medical_activity(action, details=""):
    """Logger les activités médicales"""
    log_activity(f"Médical - {action}", details)

def log_financial_activity(action, amount=None, details=""):
    """Logger les activités financières"""
    financial_details = details
    if amount:
        financial_details += f" Montant: {amount:,.0f} FCFA"
    
    log_activity(f"Finance - {action}", financial_details)

def log_pharmacy_activity(action, medication="", details=""):
    """Logger les activités de pharmacie"""
    pharmacy_details = details
    if medication:
        pharmacy_details += f" Médicament: {medication}"
    
    log_activity(f"Pharmacie - {action}", pharmacy_details)

def log_lab_activity(action, test_type="", details=""):
    """Logger les activités de laboratoire"""
    lab_details = details
    if test_type:
        lab_details += f" Test: {test_type}"
    
    log_activity(f"Laboratoire - {action}", lab_details)

def log_admin_activity(action, details=""):
    """Logger les activités d'administration"""
    log_activity(f"Administration - {action}", details)

def log_system_activity(action, details="", level="info"):
    """Logger les activités système"""
    log_activity(f"Système - {action}", details, level)

def setup_activity_logging(app):
    """Configurer le logging automatique des activités"""
    
    @app.before_request
    def before_request():
        """Enregistrer le début de chaque requête"""
        g.start_time = datetime.now()

        # Ne pas logger les requêtes OPTIONS et les assets statiques
        if request.method == 'OPTIONS' or request.endpoint in ['static']:
            return

        # Logger les requêtes importantes avec plus de détails
        if request.endpoint and not request.endpoint.startswith('static'):

            # Obtenir l'utilisateur connecté
            current_user = None
            try:
                current_user = get_jwt_identity()
            except:
                pass

            # Définir les actions à logger automatiquement
            auto_log_endpoints = {
                # Authentification
                'login': 'Accès page de connexion',

                # Gestion des patients
                'get_patients': 'Consultation liste patients',
                'create_patient': 'Création nouveau patient',
                'update_patient': 'Modification patient',
                'delete_patient': 'Suppression patient',

                # Gestion des visites
                'get_visits': 'Consultation visites',
                'create_visit': 'Création nouvelle visite',
                'update_visit': 'Modification visite',
                'complete_visit': 'Finalisation visite',

                # Gestion des hospitalisations
                'get_hospitalisations': 'Consultation hospitalisations',
                'create_hospitalisation': 'Nouvelle hospitalisation',
                'update_hospitalisation': 'Modification hospitalisation',
                'discharge_patient': 'Sortie patient',

                # Gestion des paiements
                'get_payments': 'Consultation paiements',
                'create_payment': 'Nouveau paiement',
                'update_payment': 'Modification paiement',

                # Pharmacie
                'get_prescriptions': 'Consultation prescriptions',
                'create_prescription': 'Nouvelle prescription',
                'dispense_medication': 'Dispensation médicament',

                # Laboratoire
                'get_lab_tests': 'Consultation tests laboratoire',
                'create_lab_test': 'Nouveau test laboratoire',
                'update_lab_result': 'Mise à jour résultat',

                # Administration
                'get_admin_stats': 'Consultation statistiques admin',
                'manage_users': 'Gestion utilisateurs',
                'create_backup': 'Sauvegarde système',
                'cleanup_system': 'Nettoyage système',
                'restart_services': 'Redémarrage services'
            }

            # Logger selon le type de requête
            endpoint_name = request.endpoint or 'unknown'

            # Logger les actions importantes
            if (request.method in ['POST', 'PUT', 'DELETE'] or
                'admin' in endpoint_name or
                current_user is not None):

                action = auto_log_endpoints.get(endpoint_name, f"Accès {endpoint_name}")

                # Ajouter des détails selon la méthode
                details = f"[{request.method}]"
                if request.method == 'POST':
                    details += " Création/Action"
                elif request.method == 'PUT':
                    details += " Modification"
                elif request.method == 'DELETE':
                    details += " Suppression"
                elif request.method == 'GET' and current_user:
                    details += " Consultation"

                # Logger l'activité
                log_activity(action, details)

    @app.after_request
    def after_request(response):
        """Enregistrer la fin de chaque requête"""
        
        # Logger les erreurs
        if response.status_code >= 400:
            if hasattr(g, 'start_time'):
                duration = (datetime.now() - g.start_time).total_seconds()
                log_activity(
                    f"Erreur HTTP {response.status_code}",
                    f"Endpoint: {request.endpoint}, Durée: {duration:.2f}s",
                    "error" if response.status_code >= 500 else "warning"
                )
        
        return response

def get_activity_stats():
    """Obtenir les statistiques d'activité"""
    try:
        conn = mysql.connector.connect(
            host='localhost',
            database='hospital_db',
            user='root',
            password=''
        )
        cursor = conn.cursor(dictionary=True)
        
        # Activités par niveau
        cursor.execute("""
            SELECT level, COUNT(*) as count 
            FROM system_logs 
            WHERE created_at >= DATE_SUB(NOW(), INTERVAL 24 HOUR)
            GROUP BY level
        """)
        activity_by_level = cursor.fetchall()
        
        # Activités par utilisateur
        cursor.execute("""
            SELECT u.name, u.role, COUNT(sl.id) as activity_count
            FROM system_logs sl
            LEFT JOIN users u ON sl.user_id = u.id
            WHERE sl.created_at >= DATE_SUB(NOW(), INTERVAL 24 HOUR)
            AND sl.user_id IS NOT NULL
            GROUP BY u.id, u.name, u.role
            ORDER BY activity_count DESC
            LIMIT 10
        """)
        top_users = cursor.fetchall()
        
        # Activités récentes
        cursor.execute("""
            SELECT level, message, created_at, ip_address
            FROM system_logs
            ORDER BY created_at DESC
            LIMIT 20
        """)
        recent_activities = cursor.fetchall()
        
        cursor.close()
        conn.close()
        
        return {
            'activity_by_level': activity_by_level,
            'top_users': top_users,
            'recent_activities': recent_activities
        }
        
    except Exception as e:
        print(f"❌ Erreur stats activité: {e}")
        return None

# Fonctions utilitaires pour les différents modules
def log_visit_created(patient_name, service):
    log_patient_activity("Nouvelle visite créée", f"{patient_name} - Service: {service}")

def log_payment_processed(amount, patient_name):
    log_financial_activity("Paiement traité", amount, f"Patient: {patient_name}")

def log_prescription_dispensed(medication, patient_name):
    log_pharmacy_activity("Prescription dispensée", medication, f"Patient: {patient_name}")

def log_test_completed(test_type, patient_name):
    log_lab_activity("Test complété", test_type, f"Patient: {patient_name}")

def log_user_created(user_name, user_role):
    log_admin_activity("Utilisateur créé", f"{user_name} - Rôle: {user_role}")

def log_backup_created(backup_file, size):
    log_system_activity("Sauvegarde créée", f"Fichier: {backup_file}, Taille: {size} bytes")

def log_system_cleanup(results):
    log_system_activity("Nettoyage système", f"Résultats: {', '.join(results)}")

# Décorateur pour logger automatiquement les activités
def log_endpoint_activity(action_name=None):
    """Décorateur pour logger automatiquement les activités des endpoints"""
    def decorator(func):
        def wrapper(*args, **kwargs):
            try:
                # Obtenir l'utilisateur connecté
                current_user = None
                try:
                    current_user = get_jwt_identity()
                except:
                    pass

                # Déterminer l'action
                if action_name:
                    action = action_name
                else:
                    action = f"Accès {func.__name__}"

                # Détails de la requête
                details = f"[{request.method}]"
                if hasattr(request, 'endpoint'):
                    details += f" {request.endpoint}"

                # Logger l'activité
                if current_user:
                    log_activity(action, details)

                # Exécuter la fonction originale
                result = func(*args, **kwargs)

                # Logger le succès si c'est une action importante
                if request.method in ['POST', 'PUT', 'DELETE']:
                    log_activity(f"{action} - Succès", details)

                return result

            except Exception as e:
                # Logger l'erreur
                if current_user:
                    log_activity(f"{action_name or func.__name__} - Erreur", f"Erreur: {str(e)}", "error")
                raise

        wrapper.__name__ = func.__name__
        return wrapper
    return decorator

# Fonction pour injecter automatiquement les logs dans les endpoints existants
def inject_activity_logging(app):
    """Injecter le logging d'activité dans tous les endpoints existants"""

    print("🔧 Injection du logging d'activité...")

    # Mapper les endpoints aux actions
    endpoint_actions = {
        # Authentification
        'login': 'Connexion utilisateur',
        'logout': 'Déconnexion utilisateur',

        # Patients
        'create_patient': 'Création nouveau patient',
        'get_all_patients': 'Consultation liste patients',
        'update_patient': 'Modification patient',
        'get_pending_patients': 'Consultation patients en attente',
        'get_admitted_patients': 'Consultation patients admis',
        'get_completed_patients': 'Consultation patients terminés',
        'get_consulted_patients': 'Consultation patients consultés',

        # Visites
        'create_visit': 'Création nouvelle visite',
        'get_visits': 'Consultation visites',
        'update_visit': 'Modification visite',
        'complete_visit': 'Finalisation visite',

        # Hospitalisations
        'create_hospitalisation': 'Nouvelle hospitalisation',
        'get_hospitalisations': 'Consultation hospitalisations',
        'update_hospitalisation': 'Modification hospitalisation',
        'discharge_patient': 'Sortie patient',

        # Paiements
        'create_payment': 'Nouveau paiement',
        'get_payments': 'Consultation paiements',
        'update_payment': 'Modification paiement',

        # Pharmacie
        'get_prescriptions': 'Consultation prescriptions',
        'create_prescription': 'Nouvelle prescription',
        'dispense_medication': 'Dispensation médicament',

        # Laboratoire
        'get_lab_tests': 'Consultation tests laboratoire',
        'create_lab_test': 'Nouveau test laboratoire',
        'update_lab_result': 'Mise à jour résultat',

        # Administration
        'get_admin_stats': 'Consultation statistiques admin',
        'manage_users': 'Gestion utilisateurs',
        'create_backup': 'Sauvegarde système',
        'cleanup_system': 'Nettoyage système'
    }

    # Injecter le logging dans les vues existantes
    original_view_functions = {}

    for endpoint, view_func in app.view_functions.items():
        if endpoint in endpoint_actions:
            action_name = endpoint_actions[endpoint]

            # Sauvegarder la fonction originale
            original_view_functions[endpoint] = view_func

            # Créer une nouvelle fonction avec logging
            def create_logged_view(original_func, action):
                def logged_view(*args, **kwargs):
                    try:
                        # Logger l'accès
                        current_user = None
                        try:
                            current_user = get_jwt_identity()
                        except:
                            pass

                        if current_user:
                            details = f"[{request.method}] {request.endpoint or 'unknown'}"
                            log_activity(action, details)

                        # Exécuter la fonction originale
                        return original_func(*args, **kwargs)

                    except Exception as e:
                        # Logger l'erreur
                        if current_user:
                            log_activity(f"{action} - Erreur", f"Erreur: {str(e)}", "error")
                        raise

                logged_view.__name__ = original_func.__name__
                return logged_view

            # Remplacer la fonction de vue
            app.view_functions[endpoint] = create_logged_view(view_func, action_name)

    print(f"✅ Logging injecté dans {len(original_view_functions)} endpoints")
