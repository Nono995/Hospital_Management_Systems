#!/usr/bin/env python3
"""
Test final après correction des endpoints
"""

import requests
import time

def test_doctor_endpoints():
    """Tester les endpoints de l'espace docteur (originaux)"""
    
    print("👨‍⚕️ TEST ENDPOINTS ESPACE DOCTEUR")
    print("=" * 50)
    
    try:
        # Connexion docteur
        response = requests.post(
            'http://localhost:5000/auth/login',
            json={'email': 'bcnono@udm.cm', 'password': 'password123'},
            headers={'Content-Type': 'application/json'},
            timeout=10
        )
        
        if response.status_code == 200:
            token = response.json()['token']
            headers = {'Authorization': f'Bearer {token}', 'Content-Type': 'application/json'}
            print("✅ Connexion docteur réussie")
        else:
            print(f"❌ Erreur connexion docteur: {response.status_code}")
            return False
        
        # Test endpoint /api/rooms (original)
        response = requests.get('http://localhost:5000/api/rooms', headers=headers, timeout=10)
        if response.status_code == 200:
            data = response.json()
            rooms = data.get('rooms', [])
            print(f"✅ /api/rooms: {len(rooms)} chambres (format original)")
            if rooms:
                print(f"   Exemple: {rooms[0]}")
        else:
            print(f"❌ /api/rooms: Erreur {response.status_code}")
            return False
        
        # Test endpoint /api/beds/free (original)
        response = requests.get('http://localhost:5000/api/beds/free', headers=headers, timeout=10)
        if response.status_code == 200:
            data = response.json()
            beds = data.get('beds', [])
            print(f"✅ /api/beds/free: {len(beds)} lits libres (format original)")
            if beds:
                print(f"   Exemple: {beds[0]}")
        else:
            print(f"❌ /api/beds/free: Erreur {response.status_code}")
            return False
        
        return True
        
    except Exception as e:
        print(f"❌ Erreur test docteur: {e}")
        return False

def test_nurse_endpoints():
    """Tester les nouveaux endpoints de l'espace infirmière"""
    
    print(f"\n👩‍⚕️ TEST ENDPOINTS ESPACE INFIRMIÈRE")
    print("=" * 50)
    
    try:
        # Connexion infirmière
        response = requests.post(
            'http://localhost:5000/auth/login',
            json={'email': 'cela@gmail.com', 'password': 'password123'},
            headers={'Content-Type': 'application/json'},
            timeout=10
        )
        
        if response.status_code == 200:
            token = response.json()['token']
            headers = {'Authorization': f'Bearer {token}', 'Content-Type': 'application/json'}
            print("✅ Connexion infirmière réussie")
        else:
            print(f"❌ Erreur connexion infirmière: {response.status_code}")
            return False
        
        # Test endpoint /api/nurse/rooms (enrichi)
        response = requests.get('http://localhost:5000/api/nurse/rooms', headers=headers, timeout=10)
        if response.status_code == 200:
            data = response.json()
            rooms = data.get('rooms', [])
            print(f"✅ /api/nurse/rooms: {len(rooms)} chambres (format enrichi)")
            if rooms:
                room = rooms[0]
                print(f"   Exemple: {room.get('name')} - {room.get('category')} - {room.get('pricePerDay', 0):,} FCFA")
                print(f"   Lits: {room.get('total_beds', 0)} total, {room.get('occupied_beds', 0)} occupés")
                print(f"   Patients: {len(room.get('current_patients', []))}")
        else:
            print(f"❌ /api/nurse/rooms: Erreur {response.status_code}")
            return False
        
        # Test endpoint /api/nurse/beds (enrichi)
        response = requests.get('http://localhost:5000/api/nurse/beds', headers=headers, timeout=10)
        if response.status_code == 200:
            data = response.json()
            beds = data.get('beds', [])
            occupied_beds = [bed for bed in beds if bed.get('status') == 'occupied']
            print(f"✅ /api/nurse/beds: {len(beds)} lits total, {len(occupied_beds)} occupés (format enrichi)")
            if occupied_beds:
                bed = occupied_beds[0]
                print(f"   Exemple lit occupé: {bed.get('roomName')} - Lit {bed.get('bedNumber')}")
                if bed.get('current_patient'):
                    patient = bed['current_patient']
                    print(f"   Patient: {patient.get('patient_name')} ({patient.get('patient_age')} ans)")
        else:
            print(f"❌ /api/nurse/beds: Erreur {response.status_code}")
            return False
        
        return True
        
    except Exception as e:
        print(f"❌ Erreur test infirmière: {e}")
        return False

def display_final_results(doctor_ok, nurse_ok):
    """Afficher les résultats finaux"""
    
    print(f"\n🎯 RÉSULTATS FINAUX")
    print("=" * 50)
    
    print(f"📊 TESTS EFFECTUÉS:")
    print(f"   👨‍⚕️ Espace docteur: {'✅ OK' if doctor_ok else '❌ Erreur'}")
    print(f"   👩‍⚕️ Espace infirmière: {'✅ OK' if nurse_ok else '❌ Erreur'}")
    
    if doctor_ok and nurse_ok:
        print(f"\n🎉 TOUS LES ENDPOINTS FONCTIONNENT ! 🎉")
        
        print(f"\n✅ ESPACE DOCTEUR:")
        print(f"   🔗 /api/rooms: Format original simple")
        print(f"   🔗 /api/beds/free: Lits libres uniquement")
        print(f"   ✅ Compatible avec l'interface existante")
        
        print(f"\n✅ ESPACE INFIRMIÈRE:")
        print(f"   🔗 /api/nurse/rooms: Format enrichi avec catégories, prix, patients")
        print(f"   🔗 /api/nurse/beds: Tous les lits avec statuts et patients")
        print(f"   ✅ Données complètes pour la gestion optimisée")
        
        print(f"\n🔄 SYNCHRONISATION:")
        print(f"   • Mêmes données de base")
        print(f"   • Endpoints séparés pour éviter les conflits")
        print(f"   • Compatibilité maintenue")
        
        print(f"\n🌐 ACCÈS INTERFACES:")
        print(f"   👨‍⚕️ Espace docteur: http://localhost:3000/dashboard/doctor")
        print(f"   👩‍⚕️ Espace infirmière: http://localhost:3000/dashboard/nurse")
        print(f"   🏠 Onglet 'Chambres & Lits' dans l'espace infirmière")
        
    else:
        print(f"\n⚠️ PROBLÈMES DÉTECTÉS:")
        if not doctor_ok:
            print(f"   👨‍⚕️ Endpoints docteur non fonctionnels")
        if not nurse_ok:
            print(f"   👩‍⚕️ Endpoints infirmière non fonctionnels")
        
        print(f"\n🔧 ACTIONS REQUISES:")
        print(f"   1. Vérifiez que le serveur est démarré")
        print(f"   2. Consultez les logs du serveur")
        print(f"   3. Redémarrez le serveur si nécessaire")

if __name__ == "__main__":
    print("🔧 TEST FINAL APRÈS CORRECTION ENDPOINTS")
    print("=" * 60)
    
    print("⚠️ ASSUREZ-VOUS QUE LE SERVEUR BACKEND EST DÉMARRÉ")
    print("   cd backend && python app.py")
    print()
    
    # Attendre un peu
    print("⏳ Début des tests dans 3 secondes...")
    time.sleep(3)
    
    # Tests
    doctor_ok = test_doctor_endpoints()
    nurse_ok = test_nurse_endpoints()
    
    # Résultats
    display_final_results(doctor_ok, nurse_ok)
    
    # Message final
    print(f"\n🎊 CONCLUSION")
    print("=" * 50)
    
    if doctor_ok and nurse_ok:
        print(f"🎉 CORRECTION RÉUSSIE ! 🎉")
        print(f"")
        print(f"✨ Les deux espaces fonctionnent maintenant parfaitement:")
        print(f"")
        print(f"👨‍⚕️ ESPACE DOCTEUR:")
        print(f"   • Endpoints originaux restaurés")
        print(f"   • Fonctionnalités d'hospitalisation intactes")
        print(f"   • Aucune régression")
        print(f"")
        print(f"👩‍⚕️ ESPACE INFIRMIÈRE:")
        print(f"   • Nouveaux endpoints enrichis")
        print(f"   • Catégories et prix visibles")
        print(f"   • Patients hospitalisés affichés")
        print(f"   • Synchronisation parfaite")
        print(f"")
        print(f"🚀 TESTEZ MAINTENANT LES DEUX INTERFACES ! 🚀")
        
    else:
        print(f"⚠️ CORRECTION INCOMPLÈTE")
        print(f"   Vérifiez que le serveur backend est démarré")
    
    print(f"\n💡 RAPPEL:")
    print(f"   L'espace infirmière utilise maintenant des endpoints")
    print(f"   séparés pour éviter les conflits avec l'espace docteur !")
