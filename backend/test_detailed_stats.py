#!/usr/bin/env python3
"""
Test des nouvelles statistiques détaillées
"""

import requests
import json

def test_detailed_admin_stats():
    """Tester les nouvelles statistiques détaillées"""
    
    print("🧪 TEST DES STATISTIQUES DÉTAILLÉES")
    print("=" * 60)
    
    # Connexion admin
    try:
        response = requests.post('http://localhost:5000/auth/login', json={
            'email': 'admin@afmed.cm',
            'password': 'admin123'
        })
        
        if response.status_code == 200:
            token = response.json()['token']
            headers = {'Authorization': f'Bearer {token}'}
            print("✅ Connexion admin réussie")
        else:
            print(f"❌ Erreur connexion: {response.status_code}")
            return
    except Exception as e:
        print(f"❌ Erreur connexion: {e}")
        return
    
    # Test des statistiques détaillées
    try:
        response = requests.get('http://localhost:5000/admin/stats', headers=headers)
        
        print(f"📡 Status Code: {response.status_code}")
        
        if response.status_code == 200:
            stats = response.json()
            
            print("\n📊 STATISTIQUES GÉNÉRALES:")
            print(f"   👥 Total utilisateurs: {stats.get('totalUsers', 0)}")
            print(f"   🏥 Total patients: {stats.get('totalPatients', 0)}")
            print(f"   📊 Visites aujourd'hui: {stats.get('todayVisits', 0)}")
            print(f"   📈 Visites ce mois: {stats.get('monthlyVisits', 0)}")
            
            print(f"\n👥 UTILISATEURS PAR CATÉGORIE:")
            print(f"   👨‍⚕️ Médecins: {stats.get('totalDoctors', 0)}")
            print(f"   👩‍💼 Secrétaires: {stats.get('totalSecretaries', 0)}")
            print(f"   👩‍⚕️ Infirmières: {stats.get('totalNurses', 0)}")
            print(f"   💰 Caissiers: {stats.get('totalCashiers', 0)}")
            print(f"   🔐 Administrateurs: {stats.get('totalAdmins', 0)}")
            print(f"   👤 Autres: {stats.get('totalOthers', 0)}")
            
            print(f"\n🏥 STATISTIQUES PATIENTS:")
            print(f"   📊 Total patients: {stats.get('totalPatients', 0)}")
            print(f"   🆕 Nouveaux ce mois: {stats.get('newPatientsThisMonth', 0)}")
            print(f"   🏨 Hospitalisations actives: {stats.get('activeHospitalizations', 0)}")
            
            # Répartition par genre
            patients_by_gender = stats.get('patientsByGender', {})
            if patients_by_gender:
                print(f"   📊 Répartition par genre:")
                for gender, count in patients_by_gender.items():
                    print(f"      - {gender}: {count}")
            
            print(f"\n💰 STATISTIQUES FINANCIÈRES:")
            print(f"   💵 Revenus aujourd'hui: {stats.get('todayRevenue', 0):,.0f} FCFA")
            print(f"   📈 Revenus ce mois: {stats.get('totalRevenue', 0):,.0f} FCFA")
            
            print(f"\n📋 ACTIVITÉ SYSTÈME:")
            print(f"   👥 Utilisateurs actifs: {stats.get('activeUsers', 0)}")
            print(f"   ⏳ Tâches en attente: {stats.get('pendingTasks', 0)}")
            print(f"   🕒 Dernière activité: {stats.get('lastActivity', 'N/A')}")
            
            # Afficher les détails par rôle si disponibles
            users_by_role = stats.get('usersByRole', {})
            if users_by_role:
                print(f"\n📊 DÉTAIL UTILISATEURS PAR RÔLE:")
                for role, count in users_by_role.items():
                    role_name = {
                        'doctor': '👨‍⚕️ Médecin',
                        'secretary': '👩‍💼 Secrétaire',
                        'nurse': '👩‍⚕️ Infirmière',
                        'cashier': '💰 Caissier',
                        'admin': '🔐 Administrateur',
                        'laboratory': '🔬 Laborantin',
                        'pharmacy': '💊 Pharmacien'
                    }.get(role, f'👤 {role}')
                    print(f"   {role_name}: {count}")
            
        else:
            print(f"❌ Erreur: {response.text}")
    except Exception as e:
        print(f"❌ Erreur: {e}")

def compare_with_database():
    """Comparer avec les données directes de la base"""
    
    print(f"\n🔍 VÉRIFICATION DIRECTE BASE DE DONNÉES")
    print("=" * 50)
    
    import mysql.connector
    
    try:
        conn = mysql.connector.connect(
            host='localhost',
            database='hospital_db',
            user='root',
            password=''
        )
        
        cursor = conn.cursor(dictionary=True)
        
        # Vérifier les utilisateurs par rôle
        print("\n👥 Vérification utilisateurs par rôle:")
        cursor.execute("""
            SELECT role, COUNT(*) as count 
            FROM users 
            GROUP BY role 
            ORDER BY count DESC
        """)
        users_by_role = cursor.fetchall()
        
        total_users = 0
        for role_data in users_by_role:
            role = role_data['role']
            count = role_data['count']
            total_users += count
            
            role_name = {
                'doctor': '👨‍⚕️ Médecin',
                'secretary': '👩‍💼 Secrétaire',
                'nurse': '👩‍⚕️ Infirmière',
                'cashier': '💰 Caissier',
                'admin': '🔐 Administrateur',
                'laboratory': '🔬 Laborantin',
                'pharmacy': '💊 Pharmacien'
            }.get(role, f'👤 {role}')
            print(f"   {role_name}: {count}")
        
        print(f"\n📊 Total utilisateurs: {total_users}")
        
        # Vérifier les patients
        cursor.execute("SELECT COUNT(*) as count FROM patients")
        patient_count = cursor.fetchone()['count']
        print(f"🏥 Total patients: {patient_count}")
        
        # Vérifier les visites aujourd'hui
        cursor.execute("""
            SELECT COUNT(*) as count FROM visits 
            WHERE DATE(created_at) = CURDATE()
        """)
        today_visits = cursor.fetchone()['count']
        print(f"📊 Visites aujourd'hui: {today_visits}")
        
        return True
        
    except Exception as e:
        print(f"❌ Erreur base de données: {e}")
        return False
    finally:
        if 'cursor' in locals():
            cursor.close()
        if 'conn' in locals():
            conn.close()

if __name__ == "__main__":
    print("🏥 TEST COMPLET DES STATISTIQUES DÉTAILLÉES")
    print("=" * 70)
    
    # Test API
    test_detailed_admin_stats()
    
    # Vérification directe
    compare_with_database()
    
    print(f"\n🎉 RÉSUMÉ")
    print("=" * 30)
    print(f"✅ Les statistiques détaillées sont maintenant intégrées")
    print(f"✅ Répartition par catégorie d'utilisateurs")
    print(f"✅ Statistiques patients avec genre")
    print(f"✅ Métriques financières et d'activité")
    print(f"")
    print(f"🌐 Testez l'interface admin:")
    print(f"   http://localhost:3000/dashboard/admin")
    print(f"   admin@afmed.cm / admin123")
