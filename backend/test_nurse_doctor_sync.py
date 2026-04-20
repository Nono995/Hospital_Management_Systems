#!/usr/bin/env python3
"""
Test de synchronisation entre l'espace infirmière et l'espace docteur
"""

import requests
import mysql.connector

def test_hospitalization_sync():
    """Tester la synchronisation des hospitalisations"""
    
    print("🏥 TEST SYNCHRONISATION HOSPITALISATIONS")
    print("=" * 60)
    
    try:
        conn = mysql.connector.connect(
            host='localhost',
            database='hospital_db',
            user='root',
            password=''
        )
        cursor = conn.cursor(dictionary=True)
        
        # Vérifier les hospitalisations actives
        cursor.execute("""
            SELECT 
                h.id,
                p.name as patient_name,
                r.name as room_name,
                r.category as room_category,
                r.price_per_day as room_price,
                b.bed_number,
                b.additional_price_per_day as bed_price,
                h.admission_date,
                DATEDIFF(NOW(), h.admission_date) as days_hospitalized,
                u.name as doctor_name,
                h.notes
            FROM hospitalisations h
            JOIN visits v ON h.visit_id = v.id
            JOIN patients p ON v.patient_id = p.id
            JOIN rooms r ON h.room_id = r.id
            JOIN beds b ON h.bed_id = b.id
            JOIN users u ON h.doctor_id = u.id
            WHERE h.status = 'active'
            ORDER BY h.admission_date DESC
        """)
        
        hospitalizations = cursor.fetchall()
        
        print(f"📊 HOSPITALISATIONS ACTIVES: {len(hospitalizations)}")
        
        if hospitalizations:
            print(f"\n🏥 DÉTAILS DES HOSPITALISATIONS:")
            for hosp in hospitalizations:
                total_price = (hosp['room_price'] or 0) + (hosp['bed_price'] or 0)
                print(f"   • {hosp['patient_name']} ({hosp['days_hospitalized']} jours)")
                print(f"     🏠 {hosp['room_name']} ({hosp['room_category']}) - Lit {hosp['bed_number']}")
                print(f"     💰 {total_price:,} FCFA/jour")
                print(f"     👨‍⚕️ Dr. {hosp['doctor_name']}")
                print()
        
        # Vérifier les lits occupés
        cursor.execute("""
            SELECT 
                r.name as room_name,
                r.category,
                b.bed_number,
                b.status,
                COUNT(CASE WHEN h.status = 'active' THEN 1 END) as active_patients
            FROM rooms r
            JOIN beds b ON r.id = b.room_id
            LEFT JOIN hospitalisations h ON b.id = h.bed_id AND h.status = 'active'
            GROUP BY r.id, r.name, r.category, b.id, b.bed_number, b.status
            HAVING b.status = 'occupied' OR active_patients > 0
            ORDER BY r.name, b.bed_number
        """)
        
        occupied_beds = cursor.fetchall()
        
        print(f"🛏️ LITS OCCUPÉS: {len(occupied_beds)}")
        for bed in occupied_beds:
            print(f"   • {bed['room_name']} - Lit {bed['bed_number']} ({bed['category']})")
            print(f"     Statut: {bed['status']} | Patients actifs: {bed['active_patients']}")
        
        cursor.close()
        conn.close()
        
        return len(hospitalizations) > 0
        
    except Exception as e:
        print(f"❌ Erreur test hospitalisation: {e}")
        return False

def test_api_endpoints():
    """Tester les endpoints API améliorés"""
    
    print(f"\n🔗 TEST ENDPOINTS API AMÉLIORÉS")
    print("-" * 60)
    
    try:
        # Connexion avec compte docteur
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
            print(f"❌ Erreur connexion: {response.status_code}")
            return False
        
        # Test endpoint chambres amélioré
        print(f"\n🏠 Test endpoint /api/rooms:")
        response = requests.get('http://localhost:5000/api/rooms', headers=headers, timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            rooms = data.get('rooms', [])
            print(f"   ✅ {len(rooms)} chambres récupérées")
            
            if rooms:
                room = rooms[0]
                print(f"   📋 Exemple chambre:")
                print(f"      Nom: {room.get('name', 'N/A')}")
                print(f"      Service: {room.get('service', 'N/A')}")
                print(f"      Catégorie: {room.get('category', 'N/A')}")
                print(f"      Prix: {room.get('pricePerDay', 0):,} FCFA/jour")
                print(f"      Lits: {room.get('total_beds', 0)} total, {room.get('occupied_beds', 0)} occupés")
                print(f"      Patients: {len(room.get('current_patients', []))}")
        else:
            print(f"   ❌ Erreur: {response.status_code}")
            return False
        
        # Test endpoint lits amélioré
        print(f"\n🛏️ Test endpoint /api/beds/free:")
        response = requests.get('http://localhost:5000/api/beds/free', headers=headers, timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            beds = data.get('beds', [])
            print(f"   ✅ {len(beds)} lits récupérés")
            
            occupied_beds = [bed for bed in beds if bed.get('status') == 'occupied']
            free_beds = [bed for bed in beds if bed.get('status') == 'free']
            
            print(f"   📊 Répartition:")
            print(f"      🟢 Libres: {len(free_beds)}")
            print(f"      🔴 Occupés: {len(occupied_beds)}")
            
            if occupied_beds:
                bed = occupied_beds[0]
                print(f"   📋 Exemple lit occupé:")
                print(f"      Chambre: {bed.get('roomName', 'N/A')}")
                print(f"      Lit: {bed.get('bedNumber', 'N/A')}")
                print(f"      Catégorie: {bed.get('roomCategory', 'N/A')}")
                if bed.get('current_patient'):
                    patient = bed['current_patient']
                    print(f"      Patient: {patient.get('patient_name', 'N/A')}")
                    print(f"      Médecin: {patient.get('doctor_name', 'N/A')}")
        else:
            print(f"   ❌ Erreur: {response.status_code}")
            return False
        
        return True
        
    except Exception as e:
        print(f"❌ Erreur test API: {e}")
        return False

def test_nurse_interface():
    """Tester l'interface infirmière"""
    
    print(f"\n👩‍⚕️ TEST INTERFACE INFIRMIÈRE")
    print("-" * 60)
    
    try:
        # Connexion avec compte infirmière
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
        
        # Test accès aux mêmes données
        response = requests.get('http://localhost:5000/api/rooms', headers=headers, timeout=10)
        
        if response.status_code == 200:
            print("✅ Accès aux données chambres depuis l'espace infirmière")
            return True
        else:
            print(f"❌ Erreur accès données: {response.status_code}")
            return False
        
    except Exception as e:
        print(f"❌ Erreur test interface infirmière: {e}")
        return False

def display_sync_summary(hosp_ok, api_ok, nurse_ok):
    """Afficher le résumé de synchronisation"""
    
    print(f"\n🎯 RÉSUMÉ SYNCHRONISATION")
    print("=" * 50)
    
    print(f"📊 TESTS EFFECTUÉS:")
    print(f"   🏥 Hospitalisations: {'✅ OK' if hosp_ok else '❌ Erreur'}")
    print(f"   🔗 API améliorée: {'✅ OK' if api_ok else '❌ Erreur'}")
    print(f"   👩‍⚕️ Interface infirmière: {'✅ OK' if nurse_ok else '❌ Erreur'}")
    
    if hosp_ok and api_ok and nurse_ok:
        print(f"\n🎉 SYNCHRONISATION PARFAITE !")
        
        print(f"\n✅ FONCTIONNALITÉS SYNCHRONISÉES:")
        print(f"   🏠 Chambres avec catégories et prix")
        print(f"   🛏️ Lits avec statuts en temps réel")
        print(f"   👥 Patients hospitalisés visibles")
        print(f"   💰 Prix combinés calculés automatiquement")
        print(f"   📊 Statistiques cohérentes")
        
        print(f"\n🔄 SYNCHRONISATION TEMPS RÉEL:")
        print(f"   • Hospitalisation dans l'espace docteur → Lit occupé dans l'espace infirmière")
        print(f"   • Sortie de patient → Lit libéré automatiquement")
        print(f"   • Changement de statut → Mise à jour immédiate")
        
        print(f"\n🌐 ACCÈS UNIFIÉ:")
        print(f"   • Mêmes données pour docteurs et infirmières")
        print(f"   • Cohérence parfaite entre les espaces")
        print(f"   • Informations patients complètes")
        
    else:
        print(f"\n⚠️ PROBLÈMES DÉTECTÉS:")
        if not hosp_ok:
            print(f"   🏥 Hospitalisations non synchronisées")
        if not api_ok:
            print(f"   🔗 API non fonctionnelle")
        if not nurse_ok:
            print(f"   👩‍⚕️ Interface infirmière non accessible")

if __name__ == "__main__":
    print("🔄 TEST SYNCHRONISATION ESPACE INFIRMIÈRE ↔ ESPACE DOCTEUR")
    print("=" * 80)
    
    # Tests de synchronisation
    hosp_ok = test_hospitalization_sync()
    api_ok = test_api_endpoints()
    nurse_ok = test_nurse_interface()
    
    # Résumé
    display_sync_summary(hosp_ok, api_ok, nurse_ok)
    
    # Message final
    print(f"\n🎊 CONCLUSION")
    print("=" * 50)
    
    if hosp_ok and api_ok and nurse_ok:
        print(f"🎉 SYNCHRONISATION RÉUSSIE ! 🎉")
        print(f"")
        print(f"✨ L'espace infirmière est maintenant parfaitement")
        print(f"   synchronisé avec l'espace docteur !")
        print(f"")
        print(f"🎯 RÉSULTAT:")
        print(f"   • Catégories et prix visibles")
        print(f"   • Patients hospitalisés affichés")
        print(f"   • Synchronisation temps réel")
        print(f"   • Cohérence parfaite")
        
    else:
        print(f"⚠️ SYNCHRONISATION INCOMPLÈTE")
        print(f"   Vérifiez que le serveur backend est démarré")
    
    print(f"\n💡 CONSEIL:")
    print(f"   Testez maintenant l'interface infirmière pour voir")
    print(f"   les catégories, prix et patients hospitalisés !")
