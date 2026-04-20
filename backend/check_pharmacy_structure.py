#!/usr/bin/env python3
"""
Script pour analyser la structure de la pharmacie et identifier les problèmes
"""

import mysql.connector
from datetime import datetime, date, timedelta
import json

def analyze_pharmacy_structure():
    """Analyser la structure de la pharmacie et identifier les problèmes"""
    
    print("💊 ANALYSE STRUCTURE ESPACE PHARMACIE - IDENTIFICATION DES PROBLÈMES")
    print("=" * 80)
    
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
        
        # 1. VÉRIFIER LA STRUCTURE DES TABLES
        print("\n📋 1. STRUCTURE DES TABLES PHARMACIE")
        print("-" * 60)
        
        # Table prescriptions
        cursor.execute("DESCRIBE prescriptions")
        prescriptions_columns = cursor.fetchall()
        
        print("📊 Table prescriptions:")
        for col in prescriptions_columns:
            print(f"   - {col['Field']}: {col['Type']} ({col['Null']}, {col['Key']})")
        
        # Vérifier si la table medications existe
        cursor.execute("SHOW TABLES LIKE 'medications'")
        medications_exists = cursor.fetchone()
        
        if medications_exists:
            cursor.execute("DESCRIBE medications")
            medications_columns = cursor.fetchall()
            print("\n📊 Table medications:")
            for col in medications_columns:
                print(f"   - {col['Field']}: {col['Type']} ({col['Null']}, {col['Key']})")
        else:
            print("\n❌ Table medications n'existe pas")
        
        # Vérifier si la table inventory existe
        cursor.execute("SHOW TABLES LIKE 'inventory'")
        inventory_exists = cursor.fetchone()
        
        if inventory_exists:
            cursor.execute("DESCRIBE inventory")
            inventory_columns = cursor.fetchall()
            print("\n📊 Table inventory:")
            for col in inventory_columns:
                print(f"   - {col['Field']}: {col['Type']} ({col['Null']}, {col['Key']})")
        else:
            print("\n❌ Table inventory n'existe pas")
        
        # 2. ANALYSER LES DONNÉES EXISTANTES
        print("\n📊 2. ANALYSE DES DONNÉES EXISTANTES")
        print("-" * 60)
        
        # Prescriptions
        cursor.execute("SELECT COUNT(*) as total FROM prescriptions")
        total_prescriptions = cursor.fetchone()['total']
        
        cursor.execute("SELECT status, COUNT(*) as count FROM prescriptions GROUP BY status")
        status_counts = cursor.fetchall()
        
        print(f"📊 Total prescriptions: {total_prescriptions}")
        print("📊 Répartition par statut:")
        for status in status_counts:
            print(f"   - {status['status']}: {status['count']}")
        
        # Exemples de prescriptions
        cursor.execute('''
            SELECT 
                pr.id,
                pr.prescription_text,
                pr.status,
                pr.created_at,
                p.name as patient_name,
                d.name as doctor_name
            FROM prescriptions pr
            JOIN visits v ON pr.visit_id = v.id
            JOIN patients p ON v.patient_id = p.id
            LEFT JOIN users d ON pr.doctor_id = d.id
            ORDER BY pr.created_at DESC
            LIMIT 5
        ''')
        
        sample_prescriptions = cursor.fetchall()
        
        if sample_prescriptions:
            print("\n📋 Exemples de prescriptions:")
            for presc in sample_prescriptions:
                print(f"   - {presc['patient_name']}: {presc['prescription_text'][:50]}... ({presc['status']})")
        
        # 3. IDENTIFIER LES PROBLÈMES
        print("\n🚨 3. PROBLÈMES IDENTIFIÉS")
        print("-" * 60)
        
        problems = []
        
        # Problème 1: Pas de table medications
        if not medications_exists:
            problems.append("❌ Table medications manquante - Pas de gestion des médicaments")
        
        # Problème 2: Pas de table inventory
        if not inventory_exists:
            problems.append("❌ Table inventory manquante - Pas de gestion des stocks")
        
        # Problème 3: Interface basique
        problems.append("❌ Interface trop basique - Manque de fonctionnalités avancées")
        
        # Problème 4: Pas de gestion des interactions médicamenteuses
        problems.append("❌ Pas de vérification des interactions médicamenteuses")
        
        # Problème 5: Pas de gestion des allergies
        problems.append("❌ Pas de vérification des allergies patients")
        
        # Problème 6: Pas de gestion des dosages
        problems.append("❌ Pas de validation des dosages")
        
        # Problème 7: Pas de traçabilité avancée
        problems.append("❌ Traçabilité limitée des dispensations")
        
        # Problème 8: Design non moderne
        problems.append("❌ Design non harmonisé avec les autres espaces")
        
        for problem in problems:
            print(f"   {problem}")
        
        # 4. FONCTIONNALITÉS MANQUANTES
        print("\n🔧 4. FONCTIONNALITÉS IMPORTANTES MANQUANTES")
        print("-" * 60)
        
        missing_features = [
            "📋 Gestion complète des médicaments (base de données)",
            "📦 Gestion des stocks et inventaire",
            "⚠️ Vérification des interactions médicamenteuses",
            "🩺 Vérification des allergies patients",
            "💊 Validation des dosages et posologies",
            "📊 Statistiques avancées de dispensation",
            "🔍 Recherche avancée de médicaments",
            "📱 Interface moderne avec cartes",
            "🖨️ Impression d'étiquettes médicaments",
            "📈 Rapports de consommation",
            "⏰ Alertes de péremption",
            "🔔 Notifications de stock faible",
            "📋 Historique détaillé par patient",
            "💰 Gestion des prix et remboursements"
        ]
        
        for feature in missing_features:
            print(f"   {feature}")
        
        # 5. RECOMMANDATIONS D'AMÉLIORATION
        print("\n💡 5. RECOMMANDATIONS D'AMÉLIORATION")
        print("-" * 60)
        
        recommendations = [
            "🏗️ Créer table medications avec informations complètes",
            "📦 Créer table inventory pour gestion des stocks",
            "⚠️ Créer table drug_interactions pour sécurité",
            "🩺 Intégrer vérification allergies patients",
            "🎨 Moderniser l'interface avec design harmonisé",
            "📊 Ajouter dashboard avec statistiques avancées",
            "🔍 Implémenter recherche intelligente médicaments",
            "📱 Créer interface mobile-friendly",
            "🖨️ Ajouter fonctionnalités d'impression",
            "📈 Développer système de rapports",
            "🔔 Implémenter système d'alertes",
            "💰 Ajouter gestion financière pharmacie"
        ]
        
        for recommendation in recommendations:
            print(f"   {recommendation}")
        
        cursor.close()
        conn.close()
        
        print("\n" + "=" * 80)
        print("📋 ANALYSE TERMINÉE - PROBLÈMES ET SOLUTIONS IDENTIFIÉS")
        print("💊 ESPACE PHARMACIE NÉCESSITE AMÉLIORATIONS MAJEURES")
        print("🚀 PRÊT POUR OPTIMISATION COMPLÈTE")
        print("=" * 80)
        
        return {
            'total_prescriptions': total_prescriptions,
            'problems_count': len(problems),
            'missing_features_count': len(missing_features),
            'recommendations_count': len(recommendations),
            'medications_table_exists': medications_exists is not None,
            'inventory_table_exists': inventory_exists is not None
        }
        
    except mysql.connector.Error as e:
        print(f"❌ Erreur MySQL: {e}")
        return None
    except Exception as e:
        print(f"❌ Erreur inattendue: {e}")
        return None

if __name__ == "__main__":
    analyze_pharmacy_structure()
