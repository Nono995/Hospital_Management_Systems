#!/usr/bin/env python3
"""
Test des permissions pour l'ajout de services
"""

import requests

def test_service_permissions():
    """Tester les permissions d'ajout de services"""
    
    print("🧪 TEST DES PERMISSIONS D'AJOUT DE SERVICES")
    print("=" * 60)
    
    # Test avec différents rôles
    test_accounts = [
        ('Médecin', 'bcnono@udm.cm', 'admin123', 'doctor'),
        ('Secrétaire', 'laura@gmail.com', 'admin123', 'secretary'),
        ('Infirmière', 'cela@gmail.com', 'admin123', 'nurse'),
    ]
    
    for role_name, email, password, expected_role in test_accounts:
        print(f"\n🔐 Test avec {role_name} ({email}):")
        
        # 1. Connexion
        try:
            response = requests.post('http://localhost:5000/auth/login', json={
                'email': email,
                'password': password
            })
            
            if response.status_code == 200:
                token = response.json()['token']
                headers = {'Authorization': f'Bearer {token}', 'Content-Type': 'application/json'}
                print(f"   ✅ Connexion réussie")
            else:
                print(f"   ❌ Erreur connexion: {response.status_code}")
                continue
        except Exception as e:
            print(f"   ❌ Erreur connexion: {e}")
            continue
        
        # 2. Test d'ajout de service à une hospitalisation
        hospitalisation_id = 1  # ID d'une hospitalisation existante
        service_data = {
            'service_id': 1,
            'quantity': 1,
            'notes': f'Test service ajouté par {role_name}'
        }
        
        try:
            response = requests.post(
                f'http://localhost:5000/api/hospitalisations/{hospitalisation_id}/services',
                headers=headers,
                json=service_data
            )
            
            print(f"   📡 Status Code: {response.status_code}")
            
            if response.status_code == 200:
                print(f"   ✅ Service ajouté avec succès")
                if expected_role != 'doctor':
                    print(f"   ⚠️  PROBLÈME: {role_name} ne devrait PAS pouvoir ajouter des services!")
            elif response.status_code == 403:
                print(f"   ✅ Accès refusé (correct)")
                if expected_role == 'doctor':
                    print(f"   ⚠️  PROBLÈME: Le médecin devrait pouvoir ajouter des services!")
            else:
                print(f"   ❌ Erreur inattendue: {response.text}")
                
        except Exception as e:
            print(f"   ❌ Erreur requête: {e}")

def check_existing_services():
    """Vérifier les services existants après nettoyage"""
    
    print(f"\n📊 VÉRIFICATION DES SERVICES EXISTANTS")
    print("=" * 50)
    
    # Connexion en tant que médecin
    try:
        response = requests.post('http://localhost:5000/auth/login', json={
            'email': 'bcnono@udm.cm',
            'password': 'admin123'
        })
        
        if response.status_code == 200:
            token = response.json()['token']
            headers = {'Authorization': f'Bearer {token}'}
        else:
            print("❌ Impossible de se connecter")
            return
    except Exception as e:
        print(f"❌ Erreur connexion: {e}")
        return
    
    # Vérifier les services d'une hospitalisation
    hospitalisation_id = 1
    try:
        response = requests.get(
            f'http://localhost:5000/api/hospitalisations/{hospitalisation_id}/services',
            headers=headers
        )
        
        if response.status_code == 200:
            services = response.json()
            print(f"📋 Services pour l'hospitalisation {hospitalisation_id}:")
            
            if services:
                total = 0
                for service in services:
                    print(f"   - {service.get('description', 'Service')} | "
                          f"Qté: {service.get('quantity', 0)} | "
                          f"Prix: {service.get('total_price', 0)} FCFA")
                    total += float(service.get('total_price', 0))
                
                print(f"   💰 Total: {total:,.0f} FCFA")
            else:
                print("   ✅ Aucun service (nettoyage réussi)")
        else:
            print(f"❌ Erreur récupération services: {response.status_code}")
            
    except Exception as e:
        print(f"❌ Erreur: {e}")

if __name__ == "__main__":
    print("🏥 TEST COMPLET DES PERMISSIONS DE SERVICES")
    print("=" * 70)
    
    # Test 1: Vérifier les services existants
    check_existing_services()
    
    # Test 2: Tester les permissions
    test_service_permissions()
    
    print(f"\n🎉 RÉSUMÉ DES TESTS")
    print("=" * 40)
    print(f"✅ Tests terminés")
    print(f"📋 Vérifiez que:")
    print(f"   - Seuls les MÉDECINS peuvent ajouter des services")
    print(f"   - Les secrétaires et infirmières reçoivent un refus (403)")
    print(f"   - Aucun service automatique n'apparaît")
    print(f"")
    print(f"🌐 Testez aussi manuellement dans l'interface:")
    print(f"   1. Connectez-vous en tant que médecin")
    print(f"   2. Allez dans les détails d'hospitalisation")
    print(f"   3. Vérifiez qu'aucun service ne s'ajoute automatiquement")
    print(f"   4. Testez l'ajout manuel de services")
