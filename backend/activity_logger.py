#!/usr/bin/env python3
"""
Système de logging simplifié sans erreurs de base de données
"""

def log_activity(action, details="", level="info"):
    """Enregistrer une activité utilisateur - Version simplifiée"""
    try:
        print(f"📝 [{level.upper()}] {action}")
        if details:
            print(f"    Détails: {details}")
    except Exception as e:
        print(f"⚠️ Erreur logging: {e}")

def log_login_activity(user_data, success=True):
    """Logger les tentatives de connexion - Version simplifiée"""
    try:
        if success:
            print(f"✅ Connexion réussie: {user_data.get('name', 'Unknown')} ({user_data.get('email', 'Unknown')})")
        else:
            print(f"❌ Connexion échouée: {user_data.get('email', 'Unknown')}")
    except Exception as e:
        print(f"⚠️ Erreur logging connexion: {e}")

def log_patient_activity(action, patient_name="", patient_id=None):
    """Logger les activités liées aux patients - Version simplifiée"""
    try:
        print(f"👤 Patient: {action}")
        if patient_name:
            print(f"    Patient: {patient_name}")
    except Exception as e:
        print(f"⚠️ Erreur logging patient: {e}")

def log_nurse_activity(action, nurse_name="", details=""):
    """Logger les activités infirmières - Version simplifiée"""
    try:
        print(f"👩‍⚕️ Infirmière: {action}")
        if details:
            print(f"    Détails: {details}")
    except Exception as e:
        print(f"⚠️ Erreur logging infirmière: {e}")

def log_doctor_activity(action, doctor_name="", patient_name=""):
    """Logger les activités médicales - Version simplifiée"""
    try:
        print(f"👨‍⚕️ Médecin: {action}")
        if patient_name:
            print(f"    Patient: {patient_name}")
    except Exception as e:
        print(f"⚠️ Erreur logging médecin: {e}")

def log_pharmacy_activity(action, details=""):
    """Logger les activités pharmacie - Version simplifiée"""
    try:
        print(f"💊 Pharmacie: {action}")
        if details:
            print(f"    Détails: {details}")
    except Exception as e:
        print(f"⚠️ Erreur logging pharmacie: {e}")

def log_lab_activity(action, details=""):
    """Logger les activités laboratoire - Version simplifiée"""
    try:
        print(f"🔬 Laboratoire: {action}")
        if details:
            print(f"    Détails: {details}")
    except Exception as e:
        print(f"⚠️ Erreur logging laboratoire: {e}")

def log_cashier_activity(action, amount=None, details=""):
    """Logger les activités caisse - Version simplifiée"""
    try:
        print(f"💰 Caisse: {action}")
        if amount:
            print(f"    Montant: {amount}")
        if details:
            print(f"    Détails: {details}")
    except Exception as e:
        print(f"⚠️ Erreur logging caisse: {e}")

def log_secretary_activity(action, details=""):
    """Logger les activités secrétariat - Version simplifiée"""
    try:
        print(f"👩‍💼 Secrétariat: {action}")
        if details:
            print(f"    Détails: {details}")
    except Exception as e:
        print(f"⚠️ Erreur logging secrétariat: {e}")

def log_admin_activity(action, details=""):
    """Logger les activités admin - Version simplifiée"""
    try:
        print(f"👑 Admin: {action}")
        if details:
            print(f"    Détails: {details}")
    except Exception as e:
        print(f"⚠️ Erreur logging admin: {e}")

# Fonctions de compatibilité
def get_activity_stats():
    """Retourne des stats vides pour compatibilité"""
    return {
        'total_activities': 0,
        'activities_today': 0,
        'activity_by_level': {'info': 0, 'warning': 0, 'error': 0, 'success': 0},
        'top_users': [],
        'recent_activities': []
    }

print("📝 Système de logging simplifié chargé - Aucune erreur de base de données")
