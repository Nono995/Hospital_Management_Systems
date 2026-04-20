#!/usr/bin/env python3
"""
Correction rapide des problèmes d'hospitalisation
Exécuter avec: python fix_hospitalisation_quick.py
"""

import mysql.connector
import os
from dotenv import load_dotenv

# Charger les variables d'environnement
load_dotenv()

def get_db_connection():
    """Connexion à la base de données"""
    try:
        return mysql.connector.connect(
            host=os.getenv('MYSQL_HOST', 'localhost'),
            user=os.getenv('MYSQL_USER', 'root'),
            password=os.getenv('MYSQL_PASSWORD', ''),
            database=os.getenv('MYSQL_DB', 'hospital_db'),
            auth_plugin='mysql_native_password'
        )
    except mysql.connector.Error as err:
        print(f"❌ Erreur de connexion MySQL: {err}")
        return None

def fix_hospitalisation_services():
    """Corriger les services d'hospitalisation manquants"""
    print("🔧 Correction des services d'hospitalisation...")
    
    conn = get_db_connection()
    if not conn:
        return False
    
    cursor = conn.cursor()
    
    try:
        # Vérifier si la table existe
        cursor.execute("SHOW TABLES LIKE 'hospitalisation_services'")
        if not cursor.fetchone():
            print("❌ Table hospitalisation_services n'existe pas")
            return False
        
        # Vérifier le nombre de services
        cursor.execute("SELECT COUNT(*) FROM hospitalisation_services")
        count = cursor.fetchone()[0]
        print(f"Services existants: {count}")
        
        if count == 0:
            print("Insertion des services d'hospitalisation...")
            services = [
                ('Pose de Perfusion', 'Installation d\'une perfusion intraveineuse', 3000, 'nursing_care'),
                ('Pansement Simple', 'Changement de pansement basique', 2000, 'nursing_care'),
                ('Pansement Complexe', 'Soin de plaie complexe', 5000, 'nursing_care'),
                ('Injection IM/IV', 'Administration de médicament par injection', 2000, 'nursing_care'),
                ('Consultation Spécialiste', 'Visite d\'un médecin spécialiste', 15000, 'consultation'),
                ('ECG au lit', 'Électrocardiogramme en chambre', 12000, 'medical_act'),
                ('Oxygénothérapie', 'Administration d\'oxygène', 8000, 'medical_act'),
                ('Kinésithérapie en chambre', 'Séance de kinésithérapie', 12000, 'medical_act'),
                ('Aspiration bronchique', 'Aspiration des sécrétions bronchiques', 5000, 'nursing_care'),
                ('Surveillance intensive', 'Surveillance rapprochée sur 24h', 20000, 'nursing_care')
            ]
            
            cursor.executemany(
                "INSERT INTO hospitalisation_services (name, description, price, category) VALUES (%s, %s, %s, %s)",
                services
            )
            conn.commit()
            print(f"✅ {len(services)} services ajoutés")
        else:
            print("✅ Services déjà présents")
        
        return True
        
    except Exception as e:
        print(f"❌ Erreur: {e}")
        conn.rollback()
        return False
    finally:
        cursor.close()
        conn.close()

def fix_rooms_and_beds():
    """Corriger les chambres et lits manquants"""
    print("\n🔧 Vérification des chambres et lits...")
    
    conn = get_db_connection()
    if not conn:
        return False
    
    cursor = conn.cursor(dictionary=True)
    
    try:
        # Vérifier les chambres
        cursor.execute("SELECT COUNT(*) as count FROM rooms")
        room_count = cursor.fetchone()['count']
        print(f"Chambres existantes: {room_count}")
        
        # Vérifier les lits libres
        cursor.execute("SELECT COUNT(*) as count FROM beds WHERE status = 'free'")
        free_bed_count = cursor.fetchone()['count']
        print(f"Lits libres: {free_bed_count}")
        
        if room_count == 0:
            print("Création de chambres de test...")
            test_rooms = [
                ('Test-101', 'Cardiologie', 1, 25000, 'standard'),
                ('Test-102', 'Médecine Générale', 1, 25000, 'standard'),
                ('Test-201', 'Chirurgie', 1, 30000, 'vip')
            ]
            
            cursor.executemany(
                "INSERT INTO rooms (name, service, capacity, price_per_day, category) VALUES (%s, %s, %s, %s, %s)",
                test_rooms
            )
            
            # Ajouter des lits pour chaque chambre
            cursor.execute("SELECT id, name FROM rooms WHERE name LIKE 'Test-%'")
            rooms = cursor.fetchall()
            
            for room in rooms:
                cursor.execute(
                    "INSERT INTO beds (room_id, bed_number, status) VALUES (%s, %s, %s)",
                    (room['id'], 'A', 'free')
                )
            
            conn.commit()
            print(f"✅ {len(test_rooms)} chambres de test créées avec lits")
        
        elif free_bed_count == 0:
            print("Libération de quelques lits pour les tests...")
            cursor.execute("UPDATE beds SET status = 'free' WHERE status = 'occupied' LIMIT 2")
            conn.commit()
            print("✅ 2 lits libérés pour les tests")
        
        return True
        
    except Exception as e:
        print(f"❌ Erreur: {e}")
        conn.rollback()
        return False
    finally:
        cursor.close()
        conn.close()

def create_test_consultation():
    """Créer une consultation de test pour l'hospitalisation"""
    print("\n🔧 Création d'une consultation de test...")
    
    conn = get_db_connection()
    if not conn:
        return False
    
    cursor = conn.cursor(dictionary=True)
    
    try:
        # Vérifier s'il y a déjà des visites 'consulted'
        cursor.execute("SELECT COUNT(*) as count FROM visits WHERE status = 'consulted'")
        consulted_count = cursor.fetchone()['count']
        
        if consulted_count > 0:
            print(f"✅ {consulted_count} visite(s) 'consulted' déjà disponible(s)")
            return True
        
        # Trouver une visite 'with_doctor'
        cursor.execute("""
            SELECT v.id, p.name as patient_name
            FROM visits v
            JOIN patients p ON v.patient_id = p.id
            WHERE v.status = 'with_doctor'
            LIMIT 1
        """)
        visit = cursor.fetchone()
        
        if visit:
            # Créer une consultation simple
            cursor.execute("""
                INSERT INTO consultations (visit_id, doctor_id, diagnosis, notes)
                VALUES (%s, %s, %s, %s)
            """, (visit['id'], 1, 'Diagnostic de test', 'Consultation de test pour hospitalisation'))
            
            # Mettre à jour le statut de la visite
            cursor.execute("UPDATE visits SET status = 'consulted' WHERE id = %s", (visit['id'],))
            
            conn.commit()
            print(f"✅ Consultation créée pour {visit['patient_name']}")
            return True
        else:
            print("⚠️  Aucune visite 'with_doctor' trouvée")
            print("   Créez d'abord une visite via l'interface secrétaire")
            return False
        
    except Exception as e:
        print(f"❌ Erreur: {e}")
        conn.rollback()
        return False
    finally:
        cursor.close()
        conn.close()

def verify_fix():
    """Vérifier que les corrections ont fonctionné"""
    print("\n✅ VÉRIFICATION DES CORRECTIONS")
    print("=" * 50)
    
    conn = get_db_connection()
    if not conn:
        return False
    
    cursor = conn.cursor(dictionary=True)
    
    try:
        # Vérifier les services
        cursor.execute("SELECT COUNT(*) as count FROM hospitalisation_services")
        service_count = cursor.fetchone()['count']
        print(f"Services d'hospitalisation: {service_count}")
        
        # Vérifier les lits libres
        cursor.execute("SELECT COUNT(*) as count FROM beds WHERE status = 'free'")
        free_bed_count = cursor.fetchone()['count']
        print(f"Lits libres: {free_bed_count}")
        
        # Vérifier les visites consultées
        cursor.execute("SELECT COUNT(*) as count FROM visits WHERE status = 'consulted'")
        consulted_count = cursor.fetchone()['count']
        print(f"Visites prêtes pour hospitalisation: {consulted_count}")
        
        all_ok = service_count > 0 and free_bed_count > 0 and consulted_count > 0
        
        if all_ok:
            print("\n🎉 Toutes les corrections sont appliquées!")
            print("   Vous pouvez maintenant tester l'hospitalisation.")
        else:
            print("\n⚠️  Certains éléments manquent encore:")
            if service_count == 0:
                print("   - Services d'hospitalisation")
            if free_bed_count == 0:
                print("   - Lits libres")
            if consulted_count == 0:
                print("   - Visites consultées")
        
        return all_ok
        
    finally:
        cursor.close()
        conn.close()

def main():
    """Fonction principale de correction"""
    print("🔧 CORRECTION RAPIDE - PROBLÈMES D'HOSPITALISATION")
    print("=" * 80)
    
    success = True
    
    # 1. Corriger les services d'hospitalisation
    if not fix_hospitalisation_services():
        success = False
    
    # 2. Corriger les chambres et lits
    if not fix_rooms_and_beds():
        success = False
    
    # 3. Créer une consultation de test
    if not create_test_consultation():
        success = False
    
    # 4. Vérifier les corrections
    verify_fix()
    
    if success:
        print("\n🎉 CORRECTIONS TERMINÉES!")
        print("   Redémarrez le serveur Flask et testez l'hospitalisation.")
    else:
        print("\n❌ CERTAINES CORRECTIONS ONT ÉCHOUÉ")
        print("   Vérifiez les erreurs ci-dessus et corrigez manuellement.")

if __name__ == "__main__":
    main()