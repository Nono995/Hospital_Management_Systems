#!/usr/bin/env python3
"""
Script pour corriger le problème des services qui s'ajoutent automatiquement
"""

def fix_automatic_services():
    """Corriger les endpoints qui ajoutent automatiquement des services"""
    
    print("🔧 CORRECTION DES SERVICES AUTOMATIQUES")
    print("=" * 50)
    
    try:
        # Lire le fichier app.py
        with open('app.py', 'r', encoding='utf-8') as f:
            content = f.read()
        
        # 1. Corriger l'endpoint d'ajout de services pour vérifier les permissions
        print("\n1️⃣ Correction des permissions d'ajout de services...")
        
        # Trouver l'endpoint add_hospitalisation_service
        old_permission_check = '''    current_user = get_jwt_identity()
    if current_user['role'] not in ['doctor', 'secretary', 'admin']:
        return jsonify({'message': 'Unauthorized'}), 403'''
        
        new_permission_check = '''    current_user = get_jwt_identity()
    # SEULS LES MÉDECINS peuvent ajouter des services aux hospitalisations
    if current_user['role'] != 'doctor':
        return jsonify({'message': 'Unauthorized - Only doctors can add services to hospitalizations'}), 403'''
        
        content = content.replace(old_permission_check, new_permission_check)
        
        # 2. Désactiver l'ajout automatique de services lors de la création d'hospitalisation
        print("2️⃣ Désactivation de l'ajout automatique de services...")
        
        # Commenter l'ajout automatique du service d'hospitalisation de base
        old_auto_service = """        # 6. Ajouter le service d'hospitalisation de base
        cursor.execute('''
            INSERT INTO hospitalisation_bill_items
            (bill_id, service_type, service_id, description, quantity, unit_price, total_price)
            VALUES (%s, %s, %s, %s, %s, %s, %s)
        ''', (bill_id, 'room_day', None, f'Hospitalisation en {service}',
              1, 50000.00, 50000.00))

        print(f"✅ Service d'hospitalisation de base ajouté (50,000 FCFA)")"""
        
        new_auto_service = """        # 6. NE PLUS ajouter automatiquement de service d'hospitalisation
        # Les services doivent être ajoutés UNIQUEMENT par le médecin
        print(f"ℹ️  Hospitalisation créée sans services automatiques - Le médecin doit les ajouter manuellement")"""
        
        content = content.replace(old_auto_service, new_auto_service)
        
        # 3. Modifier la fonction ensure_room_billing_for_hospitalisation
        print("3️⃣ Modification de la facturation automatique des chambres...")
        
        # Désactiver la facturation automatique des chambres
        old_room_billing = '''def ensure_room_billing_for_hospitalisation(hospitalisation_id, conn, cursor):
    """
    Assure la facturation automatique des chambres pour une hospitalisation.
    Évite les doublons et gère les erreurs proprement.
    """'''
        
        new_room_billing = '''def ensure_room_billing_for_hospitalisation(hospitalisation_id, conn, cursor):
    """
    DÉSACTIVÉ - La facturation des chambres doit être faite manuellement par le médecin.
    Cette fonction ne fait plus rien pour éviter l'ajout automatique de services.
    """
    print(f"⚠️  Facturation automatique désactivée pour hospitalisation {hospitalisation_id}")
    return  # Ne rien faire - le médecin doit ajouter les services manuellement'''
        
        content = content.replace(old_room_billing, new_room_billing)
        
        # 4. Ajouter un endpoint pour que le médecin puisse voir les services non autorisés
        print("4️⃣ Ajout d'un endpoint pour nettoyer les services non autorisés...")
        
        cleanup_endpoint = '''

@app.route('/api/hospitalisations/<int:hospitalisation_id>/cleanup-unauthorized-services', methods=['POST', 'OPTIONS'])
@jwt_required()
def cleanup_unauthorized_services(hospitalisation_id):
    """Nettoyer les services ajoutés automatiquement sans autorisation du médecin"""
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'POST')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    current_user = get_jwt_identity()
    if current_user['role'] != 'doctor':
        return jsonify({'message': 'Unauthorized - Only doctors can cleanup services'}), 403

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    try:
        # Récupérer la facture de l'hospitalisation
        cursor.execute('''
            SELECT id FROM hospitalisation_bills 
            WHERE hospitalisation_id = %s
        ''', (hospitalisation_id,))
        bill = cursor.fetchone()
        
        if not bill:
            return jsonify({'message': 'No bill found for this hospitalization'}), 404
        
        bill_id = bill['id']
        
        # Supprimer tous les services automatiques (ceux ajoutés sans intervention du médecin)
        cursor.execute('''
            DELETE FROM hospitalisation_bill_items 
            WHERE bill_id = %s 
            AND (
                description LIKE '%Hospitalisation en%' 
                OR description LIKE '%Chambre jour%'
                OR service_type = 'room_day'
            )
        ''', (bill_id,))
        
        deleted_count = cursor.rowcount
        conn.commit()
        
        print(f"🧹 Nettoyage: {deleted_count} service(s) automatique(s) supprimé(s)")
        
        return jsonify({
            'status': 'success',
            'message': f'{deleted_count} service(s) automatique(s) supprimé(s)',
            'deleted_count': deleted_count
        })
        
    except Exception as e:
        print(f'❌ Erreur nettoyage: {e}')
        conn.rollback()
        return jsonify({'status': 'error', 'message': str(e)}), 500
    finally:
        cursor.close()
        conn.close()
'''
        
        # Ajouter l'endpoint avant la ligne if __name__ == '__main__'
        if "if __name__ == '__main__':" in content:
            content = content.replace("if __name__ == '__main__':", cleanup_endpoint + "\nif __name__ == '__main__':")
        else:
            content += cleanup_endpoint
        
        # Sauvegarder les modifications
        with open('app.py', 'w', encoding='utf-8') as f:
            f.write(content)
        
        print("✅ Corrections appliquées au fichier app.py")
        return True
        
    except Exception as e:
        print(f"❌ Erreur: {e}")
        import traceback
        traceback.print_exc()
        return False

def create_cleanup_script():
    """Créer un script pour nettoyer les services existants non autorisés"""
    
    print("\n📝 Création du script de nettoyage...")
    
    cleanup_script = '''#!/usr/bin/env python3
"""
Script pour nettoyer les services ajoutés automatiquement
"""

import mysql.connector
from mysql.connector import Error

def cleanup_unauthorized_services():
    """Nettoyer tous les services ajoutés automatiquement"""
    
    print("🧹 NETTOYAGE DES SERVICES NON AUTORISÉS")
    print("=" * 50)
    
    try:
        conn = mysql.connector.connect(
            host='localhost',
            database='hospital_db',
            user='root',
            password=''
        )
        
        cursor = conn.cursor()
        
        # Compter les services automatiques
        cursor.execute("""
            SELECT COUNT(*) FROM hospitalisation_bill_items 
            WHERE description LIKE '%Hospitalisation en%' 
            OR description LIKE '%Chambre jour%'
            OR description LIKE '%Aspiration bronchique%'
            OR service_type = 'room_day'
        """)
        count_before = cursor.fetchone()[0]
        
        print(f"📊 Services automatiques trouvés: {count_before}")
        
        if count_before > 0:
            # Supprimer les services automatiques
            cursor.execute("""
                DELETE FROM hospitalisation_bill_items 
                WHERE description LIKE '%Hospitalisation en%' 
                OR description LIKE '%Chambre jour%'
                OR description LIKE '%Aspiration bronchique%'
                OR service_type = 'room_day'
            """)
            
            deleted_count = cursor.rowcount
            conn.commit()
            
            print(f"✅ {deleted_count} service(s) automatique(s) supprimé(s)")
        else:
            print("✅ Aucun service automatique à supprimer")
        
        return True
        
    except Error as e:
        print(f"❌ Erreur: {e}")
        return False
    finally:
        if 'cursor' in locals():
            cursor.close()
        if 'conn' in locals():
            conn.close()

if __name__ == "__main__":
    cleanup_unauthorized_services()
'''
    
    with open('cleanup_unauthorized_services.py', 'w', encoding='utf-8') as f:
        f.write(cleanup_script)
    
    print("✅ Script de nettoyage créé: cleanup_unauthorized_services.py")

if __name__ == "__main__":
    print("🏥 CORRECTION DU PROBLÈME DES SERVICES AUTOMATIQUES")
    print("=" * 70)
    
    if fix_automatic_services():
        create_cleanup_script()
        
        print(f"\n🎉 CORRECTIONS APPLIQUÉES!")
        print(f"=" * 50)
        print(f"✅ Modifications apportées:")
        print(f"   1. Seuls les MÉDECINS peuvent ajouter des services")
        print(f"   2. Suppression de l'ajout automatique de services")
        print(f"   3. Désactivation de la facturation automatique des chambres")
        print(f"   4. Endpoint de nettoyage ajouté")
        print(f"")
        print(f"🚀 PROCHAINES ÉTAPES:")
        print(f"   1. Redémarrer le serveur Flask: python app.py")
        print(f"   2. Nettoyer les services existants: python cleanup_unauthorized_services.py")
        print(f"   3. Tester l'ajout de services (seuls les médecins peuvent le faire)")
        print(f"")
        print(f"⚠️  IMPORTANT:")
        print(f"   - Les services ne s'ajouteront plus automatiquement")
        print(f"   - Seul le médecin peut ajouter des services aux hospitalisations")
        print(f"   - Les services existants non autorisés peuvent être nettoyés")
        
    else:
        print(f"\n❌ Échec des corrections")
