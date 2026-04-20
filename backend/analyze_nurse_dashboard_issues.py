#!/usr/bin/env python3
"""
Script pour analyser les problèmes de l'espace infirmière et identifier les améliorations nécessaires
"""

import mysql.connector
from datetime import datetime, date, timedelta
import json

def analyze_nurse_dashboard_issues():
    """Analyse les problèmes de l'espace infirmière"""
    
    print("🩺 ANALYSE ESPACE INFIRMIÈRE - PROBLÈMES ET AMÉLIORATIONS")
    print("=" * 70)
    
    try:
        # Configuration
        config = {
            'host': 'localhost',
            'user': 'root',
            'password': '',
            'database': 'hospital_db'
        }
        
        # Se connecter à la base de données
        conn = mysql.connector.connect(**config)
        cursor = conn.cursor(dictionary=True)
        
        print("✅ Connexion à la base de données réussie")
        
        # 1. ANALYSER LES PATIENTS EN ATTENTE DE SIGNES VITAUX
        print("\n📊 1. PATIENTS EN ATTENTE DE SIGNES VITAUX")
        print("-" * 50)
        
        cursor.execute('''
            SELECT 
                v.id as visit_id,
                v.status,
                v.created_at,
                p.name as patient_name,
                p.patient_number,
                p.phone,
                p.date_of_birth,
                s.name as service_name,
                s.price,
                vs.id as vital_signs_id
            FROM visits v
            JOIN patients p ON v.patient_id = p.id
            JOIN services s ON v.service_id = s.id
            LEFT JOIN vital_signs vs ON v.id = vs.visit_id
            WHERE v.status = 'paid'
            ORDER BY v.created_at ASC
        ''')
        
        pending_vitals = cursor.fetchall()
        print(f"📊 Patients payés en attente de signes vitaux: {len(pending_vitals)}")
        
        if pending_vitals:
            for patient in pending_vitals:
                has_vitals = "✅ Oui" if patient['vital_signs_id'] else "❌ Non"
                age = (datetime.now().date() - patient['date_of_birth']).days // 365 if patient['date_of_birth'] else 'N/A'
                print(f"  - {patient['patient_name']} ({patient['patient_number']}) - {age} ans")
                print(f"    Service: {patient['service_name']} - Signes vitaux: {has_vitals}")
        
        # 2. ANALYSER LES SIGNES VITAUX EXISTANTS
        print("\n🩺 2. SIGNES VITAUX EXISTANTS")
        print("-" * 50)
        
        cursor.execute('''
            SELECT 
                vs.*,
                p.name as patient_name,
                u.name as nurse_name,
                v.status as visit_status
            FROM vital_signs vs
            JOIN visits v ON vs.visit_id = v.id
            JOIN patients p ON v.patient_id = p.id
            LEFT JOIN users u ON vs.nurse_id = u.id
            ORDER BY vs.created_at DESC
            LIMIT 10
        ''')
        
        vital_signs = cursor.fetchall()
        print(f"📊 Signes vitaux enregistrés: {len(vital_signs)}")
        
        if vital_signs:
            print("\nExemples récents:")
            for vs in vital_signs[:5]:
                print(f"  - {vs['patient_name']}: T°{vs['temperature']}°C, TA:{vs['blood_pressure']}, FC:{vs['heart_rate']}bpm")
                print(f"    Infirmière: {vs['nurse_name']} - Statut visite: {vs['visit_status']}")
        
        # 3. ANALYSER LES DIAGNOSTICS PRÉLIMINAIRES
        print("\n🔍 3. DIAGNOSTICS PRÉLIMINAIRES")
        print("-" * 50)
        
        cursor.execute('''
            SELECT 
                pd.*,
                p.name as patient_name,
                un.name as nurse_name,
                ud.name as doctor_name,
                v.status as visit_status
            FROM preliminary_diagnoses pd
            JOIN visits v ON pd.visit_id = v.id
            JOIN patients p ON v.patient_id = p.id
            LEFT JOIN users un ON pd.nurse_id = un.id
            LEFT JOIN users ud ON pd.doctor_id = ud.id
            ORDER BY pd.created_at DESC
            LIMIT 10
        ''')
        
        diagnoses = cursor.fetchall()
        print(f"📊 Diagnostics préliminaires: {len(diagnoses)}")
        
        if diagnoses:
            print("\nExemples récents:")
            for diag in diagnoses[:3]:
                print(f"  - {diag['patient_name']}: {diag['symptoms'][:50]}...")
                print(f"    Diagnostic: {diag['preliminary_diagnosis'][:50]}...")
                print(f"    Infirmière: {diag['nurse_name']} → Médecin: {diag['doctor_name']}")
        
        # 4. ANALYSER LES MÉDECINS DISPONIBLES
        print("\n👨‍⚕️ 4. MÉDECINS DISPONIBLES")
        print("-" * 50)
        
        cursor.execute('''
            SELECT 
                u.id,
                u.name,
                u.email,
                COUNT(pd.id) as assigned_patients
            FROM users u
            LEFT JOIN preliminary_diagnoses pd ON u.id = pd.doctor_id 
                AND DATE(pd.created_at) = CURDATE()
            WHERE u.role = 'doctor'
            GROUP BY u.id, u.name, u.email
            ORDER BY assigned_patients ASC
        ''')
        
        doctors = cursor.fetchall()
        print(f"📊 Médecins disponibles: {len(doctors)}")
        
        if doctors:
            for doctor in doctors:
                print(f"  - Dr. {doctor['name']}: {doctor['assigned_patients']} patients assignés aujourd'hui")
        
        # 5. IDENTIFIER LES PROBLÈMES DE L'INTERFACE ACTUELLE
        print("\n❌ 5. PROBLÈMES IDENTIFIÉS DANS L'INTERFACE")
        print("-" * 50)
        
        problems = [
            "Interface basique sans design moderne",
            "Pas de statistiques détaillées",
            "Pas d'historique des signes vitaux",
            "Pas de validation des valeurs vitales",
            "Pas de calcul d'IMC automatique",
            "Pas de gestion des urgences/priorités",
            "Pas de recherche/filtrage des patients",
            "Pas d'affichage de l'âge des patients",
            "Pas de notifications ou alertes",
            "Pas de suivi du workflow patient",
            "Formulaire non optimisé (UX)",
            "Pas de sauvegarde automatique",
            "Pas de validation côté client",
            "Messages d'erreur peu informatifs",
            "Pas de responsive design optimal"
        ]
        
        print("Problèmes majeurs identifiés:")
        for i, problem in enumerate(problems, 1):
            print(f"  {i:2d}. {problem}")
        
        # 6. ANALYSER LES DONNÉES POUR NOUVELLES FONCTIONNALITÉS
        print("\n🚀 6. DONNÉES POUR NOUVELLES FONCTIONNALITÉS")
        print("-" * 50)
        
        # Statistiques pour dashboard
        cursor.execute('''
            SELECT 
                COUNT(CASE WHEN v.status = 'paid' THEN 1 END) as patients_waiting_vitals,
                COUNT(CASE WHEN v.status = 'vitals_recorded' THEN 1 END) as patients_with_vitals,
                COUNT(CASE WHEN v.status = 'with_doctor' THEN 1 END) as patients_with_doctor,
                COUNT(CASE WHEN DATE(v.created_at) = CURDATE() THEN 1 END) as patients_today
            FROM visits v
            WHERE v.status IN ('paid', 'vitals_recorded', 'with_doctor')
        ''')
        
        stats = cursor.fetchone()
        print(f"📊 Statistiques pour dashboard:")
        print(f"   - Patients en attente de signes vitaux: {stats['patients_waiting_vitals']}")
        print(f"   - Patients avec signes vitaux: {stats['patients_with_vitals']}")
        print(f"   - Patients chez le médecin: {stats['patients_with_doctor']}")
        print(f"   - Patients vus aujourd'hui: {stats['patients_today']}")
        
        # Analyser les valeurs vitales pour validation
        cursor.execute('''
            SELECT 
                AVG(temperature) as avg_temp,
                MIN(temperature) as min_temp,
                MAX(temperature) as max_temp,
                AVG(heart_rate) as avg_hr,
                MIN(heart_rate) as min_hr,
                MAX(heart_rate) as max_hr,
                AVG(weight) as avg_weight,
                MIN(weight) as min_weight,
                MAX(weight) as max_weight
            FROM vital_signs
            WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
        ''')
        
        vital_stats = cursor.fetchone()
        if vital_stats and vital_stats['avg_temp']:
            print(f"\n📊 Statistiques signes vitaux (30 derniers jours):")
            print(f"   - Température: {vital_stats['avg_temp']:.1f}°C (min: {vital_stats['min_temp']:.1f}, max: {vital_stats['max_temp']:.1f})")
            print(f"   - Fréquence cardiaque: {vital_stats['avg_hr']:.0f}bpm (min: {vital_stats['min_hr']}, max: {vital_stats['max_hr']})")
            print(f"   - Poids: {vital_stats['avg_weight']:.1f}kg (min: {vital_stats['min_weight']:.1f}, max: {vital_stats['max_weight']:.1f})")
        
        # 7. RECOMMANDATIONS D'AMÉLIORATIONS
        print("\n💡 7. RECOMMANDATIONS D'AMÉLIORATIONS")
        print("-" * 50)
        
        improvements = [
            "🎨 Design moderne avec cartes et couleurs professionnelles",
            "📊 Dashboard avec statistiques temps réel",
            "🔍 Recherche et filtrage des patients",
            "⚡ Calcul automatique de l'IMC et alertes",
            "📱 Interface responsive et mobile-friendly",
            "🚨 Système d'alertes pour valeurs anormales",
            "📈 Historique des signes vitaux par patient",
            "⏰ Affichage de l'âge et temps d'attente",
            "✅ Validation côté client des données",
            "💾 Sauvegarde automatique du formulaire",
            "🔄 Workflow visuel du statut patient",
            "📋 Liste des patients traités aujourd'hui",
            "🎯 Priorisation des patients urgents",
            "📊 Graphiques des tendances vitales",
            "🔔 Notifications pour nouvelles assignations"
        ]
        
        print("Améliorations recommandées:")
        for improvement in improvements:
            print(f"   {improvement}")
        
        # 8. STRUCTURE PROPOSÉE POUR LE NOUVEAU DASHBOARD
        print("\n🏗️ 8. STRUCTURE PROPOSÉE NOUVEAU DASHBOARD")
        print("-" * 50)
        
        dashboard_structure = {
            "header": {
                "title": "Dashboard Infirmière",
                "user_info": "Nom infirmière + notifications",
                "quick_actions": ["Nouveau patient", "Urgence", "Historique"]
            },
            "statistics_cards": {
                "patients_waiting": "Patients en attente de signes vitaux",
                "patients_processed": "Patients traités aujourd'hui",
                "average_processing_time": "Temps moyen de traitement",
                "urgent_cases": "Cas urgents"
            },
            "main_content": {
                "patient_list": {
                    "search_filter": "Recherche par nom/numéro",
                    "priority_sorting": "Tri par priorité/urgence",
                    "patient_cards": "Cartes avec infos essentielles"
                },
                "vital_signs_form": {
                    "smart_validation": "Validation temps réel",
                    "auto_calculations": "IMC, surface corporelle",
                    "alerts": "Alertes valeurs anormales",
                    "history": "Historique signes vitaux"
                }
            },
            "sidebar": {
                "recent_patients": "Patients récemment traités",
                "doctor_assignments": "Médecins et leurs charges",
                "quick_stats": "Statistiques rapides"
            }
        }
        
        print("Structure proposée:")
        for section, content in dashboard_structure.items():
            print(f"   📋 {section.upper()}:")
            if isinstance(content, dict):
                for key, value in content.items():
                    print(f"      - {key}: {value}")
            else:
                print(f"      - {content}")
        
        cursor.close()
        conn.close()
        
        print("\n" + "=" * 70)
        print("✅ ANALYSE ESPACE INFIRMIÈRE TERMINÉE !")
        print("🎯 PRÊT POUR RESTRUCTURATION COMPLÈTE !")
        print("=" * 70)
        
        return {
            'pending_vitals': len(pending_vitals),
            'existing_vitals': len(vital_signs),
            'diagnoses': len(diagnoses),
            'doctors': len(doctors),
            'problems_identified': len(problems),
            'improvements_recommended': len(improvements),
            'statistics': stats
        }
        
    except mysql.connector.Error as e:
        print(f"❌ Erreur MySQL: {e}")
        return None
    except Exception as e:
        print(f"❌ Erreur inattendue: {e}")
        return None

if __name__ == "__main__":
    analyze_nurse_dashboard_issues()
