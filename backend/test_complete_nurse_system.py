#!/usr/bin/env python3
"""
Test complet du système de gestion des chambres et lits - Espace infirmière
"""

import requests
import time

def test_authentication():
    """Tester l'authentification infirmière"""
    
    print("🔐 TEST AUTHENTIFICATION INFIRMIÈRE")
    print("=" * 60)
    
    try:
        response = requests.post(
            'http://localhost:5000/auth/login',
            json={'email': 'cela@gmail.com', 'password': 'password123'},
            headers={'Content-Type': 'application/json'},
            timeout=10
        )
        
        if response.status_code == 200:
            data = response.json()
            user = data.get('user', {})
            token = data.get('token', '')
            
            print(f"✅ Connexion réussie !")
            print(f"   👤 Nom: {user.get('name', 'N/A')}")
            print(f"   🏥 Rôle: {user.get('role', 'N/A')}")
            print(f"   🔑 Token: {token[:20]}...")
            
            return token
        else:
            print(f"❌ Erreur connexion: {response.status_code}")
            print(f"   Réponse: {response.text}")
            return None
            
    except Exception as e:
        print(f"❌ Erreur connexion: {e}")
        return None

def test_room_endpoints(token):
    """Tester les endpoints de gestion des chambres et lits"""
    
    print(f"\n🏠 TEST ENDPOINTS CHAMBRES ET LITS")
    print("-" * 60)
    
    headers = {'Authorization': f'Bearer {token}', 'Content-Type': 'application/json'}
    
    endpoints = [
        {'url': '/nurse/rooms', 'name': 'Chambres', 'expected_fields': ['name', 'service', 'price_per_day']},
        {'url': '/nurse/beds', 'name': 'Lits', 'expected_fields': ['bed_number', 'status', 'room_name']},
        {'url': '/nurse/hospitalisations', 'name': 'Hospitalisations', 'expected_fields': ['patient_name', 'room_name']},
        {'url': '/nurse/rooms/statistics', 'name': 'Statistiques', 'expected_fields': ['global', 'by_service']}
    ]
    
    results = {}
    
    for endpoint in endpoints:
        print(f"\n🔧 Test {endpoint['name']}...")
        
        try:
            response = requests.get(f"http://localhost:5000{endpoint['url']}", headers=headers, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                
                if endpoint['url'] == '/nurse/rooms/statistics':
                    # Cas spécial pour les statistiques
                    if 'global' in data and 'by_service' in data:
                        print(f"   ✅ Données: Structure correcte")
                        print(f"   📊 Chambres totales: {data['global'].get('total_rooms', 'N/A')}")
                        print(f"   📊 Lits totaux: {data['global'].get('total_beds', 'N/A')}")
                        print(f"   📊 Services: {len(data['by_service'])}")
                        results[endpoint['name']] = {'status': 'success', 'data': data}
                    else:
                        print(f"   ❌ Structure incorrecte")
                        results[endpoint['name']] = {'status': 'error', 'message': 'Structure incorrecte'}
                else:
                    # Cas normal pour les listes
                    count = len(data) if isinstance(data, list) else 'N/A'
                    print(f"   ✅ Données: {count} éléments")
                    
                    if isinstance(data, list) and len(data) > 0:
                        # Vérifier les champs attendus
                        first_item = data[0]
                        missing_fields = [field for field in endpoint['expected_fields'] if field not in first_item]
                        
                        if missing_fields:
                            print(f"   ⚠️ Champs manquants: {missing_fields}")
                        else:
                            print(f"   ✅ Structure: Tous les champs présents")
                        
                        # Afficher quelques exemples
                        if endpoint['name'] == 'Chambres':
                            print(f"   📋 Exemple: {first_item.get('name', 'N/A')} - {first_item.get('service', 'N/A')} - {first_item.get('price_per_day', 0):,} FCFA")
                        elif endpoint['name'] == 'Lits':
                            print(f"   📋 Exemple: Lit {first_item.get('bed_number', 'N/A')} - {first_item.get('room_name', 'N/A')} - {first_item.get('status', 'N/A')}")
                    
                    results[endpoint['name']] = {'status': 'success', 'count': count}
                    
            elif response.status_code == 404:
                print(f"   ❌ Endpoint non trouvé (404)")
                results[endpoint['name']] = {'status': 'error', 'code': 404}
            elif response.status_code == 500:
                print(f"   ❌ Erreur serveur (500)")
                print(f"   📄 Réponse: {response.text[:100]}...")
                results[endpoint['name']] = {'status': 'error', 'code': 500}
            else:
                print(f"   ❌ Erreur {response.status_code}")
                results[endpoint['name']] = {'status': 'error', 'code': response.status_code}
                
        except Exception as e:
            print(f"   ❌ Exception: {e}")
            results[endpoint['name']] = {'status': 'exception', 'error': str(e)}
    
    return results

def test_database_data():
    """Vérifier les données dans la base de données"""
    
    print(f"\n🗄️ VÉRIFICATION DONNÉES BASE")
    print("-" * 60)
    
    try:
        import mysql.connector
        
        conn = mysql.connector.connect(
            host='localhost',
            database='hospital_db',
            user='root',
            password=''
        )
        cursor = conn.cursor(dictionary=True)
        
        # Vérifier les chambres
        cursor.execute("SELECT COUNT(*) as count FROM rooms")
        rooms_count = cursor.fetchone()['count']
        
        # Vérifier les lits
        cursor.execute("SELECT COUNT(*) as count FROM beds")
        beds_count = cursor.fetchone()['count']
        
        # Vérifier les hospitalisations
        cursor.execute("SELECT COUNT(*) as count FROM hospitalisations WHERE status = 'active'")
        hosp_count = cursor.fetchone()['count']
        
        print(f"📊 DONNÉES DISPONIBLES:")
        print(f"   🏠 Chambres: {rooms_count}")
        print(f"   🛏️ Lits: {beds_count}")
        print(f"   🏥 Hospitalisations actives: {hosp_count}")
        
        # Quelques exemples
        cursor.execute("SELECT name, service, price_per_day FROM rooms LIMIT 3")
        sample_rooms = cursor.fetchall()
        
        print(f"\n🏠 EXEMPLES CHAMBRES:")
        for room in sample_rooms:
            print(f"   - {room['name']} ({room['service']}) - {room['price_per_day']:,} FCFA/jour")
        
        cursor.close()
        conn.close()
        
        return rooms_count > 0 and beds_count > 0
        
    except Exception as e:
        print(f"❌ Erreur vérification base: {e}")
        return False

def display_final_results(auth_ok, endpoints_results, data_ok):
    """Afficher les résultats finaux"""
    
    print(f"\n🎯 RÉSULTATS FINAUX")
    print("=" * 60)
    
    print(f"📊 TESTS EFFECTUÉS:")
    print(f"   🔐 Authentification: {'✅ OK' if auth_ok else '❌ Erreur'}")
    print(f"   🗄️ Données base: {'✅ OK' if data_ok else '❌ Erreur'}")
    
    print(f"\n📡 ENDPOINTS:")
    for name, result in endpoints_results.items():
        if result['status'] == 'success':
            print(f"   ✅ {name}: OK")
        else:
            print(f"   ❌ {name}: {result.get('code', result.get('error', 'Erreur'))}")
    
    # Calcul du score
    total_tests = 2 + len(endpoints_results)  # auth + data + endpoints
    successful_tests = (1 if auth_ok else 0) + (1 if data_ok else 0) + sum(1 for r in endpoints_results.values() if r['status'] == 'success')
    
    success_rate = (successful_tests / total_tests) * 100
    
    print(f"\n📈 SCORE GLOBAL: {successful_tests}/{total_tests} ({success_rate:.1f}%)")
    
    if success_rate >= 80:
        print(f"\n🎉 SYSTÈME OPÉRATIONNEL !")
        print(f"✅ L'espace infirmière avec gestion des chambres et lits fonctionne")
        
        print(f"\n🌐 ACCÈS INTERFACE:")
        print(f"   URL: http://localhost:3000/dashboard/nurse")
        print(f"   📧 Email: cela@gmail.com")
        print(f"   🔑 Mot de passe: password123")
        print(f"   🏠 Onglet: 'Chambres & Lits'")
        
        print(f"\n🎯 FONCTIONNALITÉS DISPONIBLES:")
        print(f"   🏠 Vue d'ensemble avec statistiques")
        print(f"   🏠 Gestion des chambres avec prix réels")
        print(f"   🛏️ Gestion des lits avec statuts")
        print(f"   🔍 Recherche et filtres")
        print(f"   📊 Données temps réel AF-MED")
        
    elif success_rate >= 50:
        print(f"\n⚠️ SYSTÈME PARTIELLEMENT FONCTIONNEL")
        print(f"🔧 Quelques problèmes à corriger")
        
    else:
        print(f"\n❌ SYSTÈME NON FONCTIONNEL")
        print(f"🔧 Problèmes majeurs à résoudre")
    
    return success_rate >= 80

def display_usage_guide():
    """Afficher le guide d'utilisation"""
    
    print(f"\n📖 GUIDE D'UTILISATION")
    print("-" * 60)
    
    print(f"🚀 POUR UTILISER LE SYSTÈME:")
    
    print(f"\n1. 🌐 Démarrer le serveur backend:")
    print(f"   cd backend")
    print(f"   python app.py")
    
    print(f"\n2. 🔗 Ouvrir l'interface:")
    print(f"   http://localhost:3000/dashboard/nurse")
    
    print(f"\n3. 🔐 Se connecter:")
    print(f"   Email: cela@gmail.com")
    print(f"   Mot de passe: password123")
    
    print(f"\n4. 🏠 Utiliser l'onglet 'Chambres & Lits':")
    print(f"   • Vue d'ensemble: Statistiques globales")
    print(f"   • Vue Chambres: Toutes les chambres avec prix")
    print(f"   • Vue Lits: Tous les lits avec statuts")
    print(f"   • Recherche: Par nom, service")
    print(f"   • Filtres: Par service, statut")
    
    print(f"\n💡 CONSEILS:")
    print(f"   • Les données sont réelles du système AF-MED")
    print(f"   • Les prix sont configurés par service")
    print(f"   • Les statuts des lits sont mis à jour en temps réel")
    print(f"   • Utilisez les filtres pour trouver rapidement")

if __name__ == "__main__":
    print("🏥 TEST COMPLET SYSTÈME GESTION CHAMBRES ET LITS - ESPACE INFIRMIÈRE")
    print("=" * 80)
    
    print("⚠️ ASSUREZ-VOUS QUE LE SERVEUR BACKEND EST DÉMARRÉ")
    print("   cd backend && python app.py")
    print()
    
    # Attendre un peu
    print("⏳ Début des tests dans 3 secondes...")
    time.sleep(3)
    
    # 1. Test authentification
    token = test_authentication()
    auth_ok = token is not None
    
    # 2. Test endpoints (seulement si auth OK)
    if auth_ok:
        endpoints_results = test_room_endpoints(token)
    else:
        endpoints_results = {}
    
    # 3. Test données base
    data_ok = test_database_data()
    
    # 4. Affichage résultats
    system_ok = display_final_results(auth_ok, endpoints_results, data_ok)
    
    # 5. Guide d'utilisation
    if system_ok:
        display_usage_guide()
        
        print(f"\n🎊 FÉLICITATIONS ! 🎊")
        print("=" * 50)
        print(f"✨ L'espace infirmière avec gestion des chambres et lits")
        print(f"   est maintenant parfaitement opérationnel ! ✨")
        print(f"")
        print(f"🎯 DONNÉES RÉELLES AF-MED INTÉGRÉES:")
        print(f"   🏠 Chambres avec prix par service")
        print(f"   🛏️ Lits avec statuts et équipements")
        print(f"   📊 Statistiques en temps réel")
        print(f"   🔍 Recherche et filtres avancés")
    else:
        print(f"\n🔧 ACTIONS REQUISES:")
        if not auth_ok:
            print(f"   🔐 Corriger l'authentification")
        if not data_ok:
            print(f"   🗄️ Vérifier les données de base")
        if not endpoints_results or not all(r['status'] == 'success' for r in endpoints_results.values()):
            print(f"   📡 Corriger les endpoints API")
    
    print(f"\n💡 CONSEIL FINAL:")
    print(f"   Une fois tout fonctionnel, l'onglet 'Chambres & Lits'")
    print(f"   offrira une gestion complète avec les données réelles !")
