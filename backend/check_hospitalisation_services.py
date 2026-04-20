#!/usr/bin/env python3
"""
Vérifier les services d'hospitalisation dans la base de données
"""

import mysql.connector
from config import DB_CONFIG

def check_hospitalisation_services():
    """Vérifier et afficher les services d'hospitalisation"""
    
    print("🔍 VÉRIFICATION DES SERVICES D'HOSPITALISATION")
    print("=" * 50)
    
    try:
        # Connexion à la base de données
        conn = mysql.connector.connect(**DB_CONFIG)
        cursor = conn.cursor(dictionary=True)
        
        # Vérifier la table hospitalisation_services
        cursor.execute("SHOW TABLES LIKE 'hospitalisation_services'")
        if not cursor.fetchone():
            print("❌ Table 'hospitalisation_services' n'existe pas")
            return False
        
        # Récupérer tous les services
        cursor.execute("SELECT * FROM hospitalisation_services ORDER BY category, name")
        services = cursor.fetchall()
        
        if not services:
            print("⚠️  Aucun service d'hospitalisation trouvé")
            print("\n💡 Ajout de services de démonstration...")
            
            # Ajouter des services de base
            demo_services = [
                ('Aspiration bronchique', 'nursing_care', 'Aspiration des sécrétions bronchiques', 5000),
                ('Consultation spécialisée', 'consultation', 'Visite d\'un médecin spécialiste', 15000),
                ('ECG au lit', 'medical_act', 'Électrocardiogramme en chambre', 12000),
                ('Injection IM/IV', 'nursing_care', 'Administration de médicament par injection', 2000),
                ('Kinésithérapie en chambre', 'medical_act', 'Séance de kinésithérapie', 12000),
                ('Oxygénothérapie', 'medical_act', 'Administration d\'oxygène', 8000),
                ('Pansement complexe', 'nursing_care', 'Soin de plaie complexe', 5000),
                ('Pose de perfusion', 'nursing_care', 'Installation d\'une perfusion intraveineuse', 3000),
                ('Surveillance intensive', 'nursing_care', 'Surveillance rapprochée sur 24h', 20000),
            ]
            
            for name, category, description, price in demo_services:
                cursor.execute('''
                    INSERT INTO hospitalisation_services (name, category, description, price)
                    VALUES (%s, %s, %s, %s)
                ''', (name, category, description, price))
            
            conn.commit()
            print(f"✅ {len(demo_services)} services ajoutés")
            
            # Récupérer les services après ajout
            cursor.execute("SELECT * FROM hospitalisation_services ORDER BY category, name")
            services = cursor.fetchall()
        
        print(f"\n📋 {len(services)} service(s) d'hospitalisation disponible(s):")
        print("-" * 80)
        
        current_category = None
        for service in services:
            if service['category'] != current_category:
                current_category = service['category']
                print(f"\n🏷️  {current_category.upper().replace('_', ' ')}")
            
            print(f"   {service['id']:2d}. {service['name']:<30} {service['price']:>8,} FCFA")
            print(f"       {service['description']}")
        
        print(f"\n💰 Prix total si tous les services: {sum(s['price'] for s in services):,} FCFA")
        
        return True
        
    except mysql.connector.Error as e:
        print(f"❌ Erreur MySQL: {e}")
        return False
    except Exception as e:
        print(f"❌ Erreur: {e}")
        return False
    finally:
        if 'cursor' in locals():
            cursor.close()
        if 'conn' in locals():
            conn.close()

if __name__ == "__main__":
    success = check_hospitalisation_services()
    if success:
        print("\n✅ Services d'hospitalisation prêts pour les tests !")
    else:
        print("\n❌ Problème avec les services d'hospitalisation")
