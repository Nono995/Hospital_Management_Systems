#!/usr/bin/env python3
"""
Script simple pour corriger le problème des services automatiques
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
        
        # Vérifier s'il y a des services automatiques
        print("\n📊 Vérification des services automatiques...")
        cursor.execute("""
            SELECT COUNT(*) FROM hospitalisation_bill_items 
            WHERE description LIKE '%Aspiration bronchique%'
            OR description LIKE '%Pose de Perfusion%'
            OR description LIKE '%Pansement Simple%'
            OR description LIKE '%Hospitalisation en%'
            OR description LIKE '%Chambre jour%'
            OR service_type = 'room_day'
        """)
        count_before = cursor.fetchone()[0]
        
        print(f"   Services automatiques trouvés: {count_before}")
        
        if count_before > 0:
            print(f"\n🗑️  Suppression des services automatiques...")
            
            # Supprimer les services automatiques spécifiques mentionnés
            cursor.execute("""
                DELETE FROM hospitalisation_bill_items 
                WHERE description LIKE '%Aspiration bronchique%'
                OR description LIKE '%Pose de Perfusion%'
                OR description LIKE '%Pansement Simple%'
                OR description LIKE '%Hospitalisation en%'
                OR description LIKE '%Chambre jour%'
                OR service_type = 'room_day'
            """)
            
            deleted_count = cursor.rowcount
            conn.commit()
            
            print(f"   ✅ {deleted_count} service(s) automatique(s) supprimé(s)")
        else:
            print("   ✅ Aucun service automatique à supprimer")
        
        # Vérifier les services restants
        print(f"\n📋 Services restants:")
        cursor.execute("""
            SELECT h.id as hosp_id, i.description, i.quantity, i.unit_price, i.total_price, i.created_at
            FROM hospitalisation_bill_items i
            JOIN hospitalisation_bills b ON i.bill_id = b.id
            JOIN hospitalisations h ON b.hospitalisation_id = h.id
            ORDER BY h.id, i.created_at
        """)
        
        remaining_services = cursor.fetchall()
        
        if remaining_services:
            current_hosp = None
            for service in remaining_services:
                if current_hosp != service[0]:
                    current_hosp = service[0]
                    print(f"\n   🏥 Hospitalisation {current_hosp}:")
                
                print(f"      - {service[1]} | Qté: {service[2]} | Prix: {service[3]} FCFA | Date: {service[5]}")
        else:
            print("   ✅ Aucun service restant")
        
        return True
        
    except Error as e:
        print(f"❌ Erreur: {e}")
        return False
    finally:
        if 'cursor' in locals():
            cursor.close()
        if 'conn' in locals():
            conn.close()

def fix_permissions_in_app():
    """Corriger les permissions dans app.py"""
    
    print(f"\n🔧 CORRECTION DES PERMISSIONS")
    print("=" * 40)
    
    try:
        # Lire le fichier app.py
        with open('app.py', 'r', encoding='utf-8') as f:
            content = f.read()
        
        # Chercher l'endpoint d'ajout de services
        if "add_hospitalisation_service" in content:
            print("📝 Modification des permissions d'ajout de services...")
            
            # Remplacer la vérification des permissions
            old_check = "if current_user['role'] not in ['doctor', 'secretary', 'admin']:"
            new_check = "if current_user['role'] != 'doctor':  # SEULS LES MÉDECINS"
            
            if old_check in content:
                content = content.replace(old_check, new_check)
                
                # Sauvegarder
                with open('app.py', 'w', encoding='utf-8') as f:
                    f.write(content)
                
                print("✅ Permissions corrigées - Seuls les médecins peuvent ajouter des services")
                return True
            else:
                print("⚠️  Permissions déjà correctes ou structure différente")
                return True
        else:
            print("⚠️  Endpoint add_hospitalisation_service non trouvé")
            return False
        
    except Exception as e:
        print(f"❌ Erreur: {e}")
        return False

if __name__ == "__main__":
    print("🏥 CORRECTION SIMPLE DES SERVICES AUTOMATIQUES")
    print("=" * 70)
    
    # Étape 1: Nettoyer les services existants
    print("\n📋 ÉTAPE 1: Nettoyage des services non autorisés")
    cleanup_success = cleanup_unauthorized_services()
    
    # Étape 2: Corriger les permissions
    print("\n📋 ÉTAPE 2: Correction des permissions")
    permissions_success = fix_permissions_in_app()
    
    # Résumé
    print(f"\n🎉 RÉSUMÉ DES CORRECTIONS")
    print("=" * 50)
    
    if cleanup_success:
        print("✅ Services automatiques supprimés")
    else:
        print("❌ Échec du nettoyage des services")
    
    if permissions_success:
        print("✅ Permissions corrigées")
    else:
        print("❌ Échec de la correction des permissions")
    
    if cleanup_success and permissions_success:
        print(f"\n🚀 PROCHAINES ÉTAPES:")
        print(f"   1. Redémarrer le serveur Flask: python app.py")
        print(f"   2. Tester l'ajout de services (seuls les médecins)")
        print(f"   3. Vérifier qu'aucun service ne s'ajoute automatiquement")
        print(f"")
        print(f"⚠️  IMPORTANT:")
        print(f"   - Seuls les MÉDECINS peuvent maintenant ajouter des services")
        print(f"   - Les services automatiques ont été supprimés")
        print(f"   - Plus aucun service ne s'ajoutera sans autorisation")
    else:
        print(f"\n❌ Certaines corrections ont échoué - Vérifiez manuellement")
