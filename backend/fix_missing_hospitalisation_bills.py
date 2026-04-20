#!/usr/bin/env python3
"""
Corriger les factures d'hospitalisation manquantes
"""

import mysql.connector
from config import DB_CONFIG

def fix_missing_hospitalisation_bills():
    """Créer les factures manquantes pour les hospitalisations"""
    
    print("🔧 CORRECTION DES FACTURES D'HOSPITALISATION MANQUANTES")
    print("=" * 60)
    
    try:
        # Connexion à la base de données
        conn = mysql.connector.connect(**DB_CONFIG)
        cursor = conn.cursor(dictionary=True)
        
        # 1. Trouver les hospitalisations sans facture
        print("\n1️⃣ Recherche des hospitalisations sans facture...")
        cursor.execute('''
            SELECT h.id, h.service, h.admission_date, h.status,
                   p.name as patient_name
            FROM hospitalisations h
            LEFT JOIN hospitalisation_bills hb ON h.id = hb.hospitalisation_id
            LEFT JOIN visits v ON h.visit_id = v.id
            LEFT JOIN patients p ON v.patient_id = p.id
            WHERE hb.id IS NULL
            ORDER BY h.id
        ''')
        
        hospitalisations_without_bills = cursor.fetchall()
        print(f"✅ {len(hospitalisations_without_bills)} hospitalisation(s) sans facture trouvée(s)")
        
        if not hospitalisations_without_bills:
            print("ℹ️  Toutes les hospitalisations ont déjà une facture")
            return True
        
        # 2. Afficher les hospitalisations sans facture
        print(f"\n📋 Hospitalisations sans facture:")
        print("-" * 80)
        for hosp in hospitalisations_without_bills:
            print(f"   ID: {hosp['id']:<3} | Service: {hosp['service']:<15} | "
                  f"Patient: {hosp['patient_name']:<25} | Statut: {hosp['status']}")
        
        # 3. Créer les factures manquantes
        print(f"\n2️⃣ Création des factures manquantes...")
        bills_created = 0
        
        for hosp in hospitalisations_without_bills:
            hospitalisation_id = hosp['id']
            
            # Créer une facture de base
            cursor.execute('''
                INSERT INTO hospitalisation_bills 
                (hospitalisation_id, total_amount, status, created_at)
                VALUES (%s, 0.00, 'pending', NOW())
            ''', (hospitalisation_id,))
            
            bill_id = cursor.lastrowid
            bills_created += 1
            
            print(f"   ✅ Facture créée pour hospitalisation {hospitalisation_id} (Bill ID: {bill_id})")
            
            # 4. Vérifier s'il y a des services à facturer
            cursor.execute('''
                SELECT COUNT(*) as count 
                FROM hospitalisation_bill_items 
                WHERE bill_id = %s
            ''', (bill_id,))
            
            items_count = cursor.fetchone()['count']
            
            if items_count == 0:
                # Ajouter des services de base si aucun service n'est facturé
                print(f"     ℹ️  Aucun service facturé, ajout de services de base...")
                
                # Service d'hospitalisation de base
                cursor.execute('''
                    INSERT INTO hospitalisation_bill_items
                    (bill_id, service_type, service_id, description, quantity, unit_price, total_price)
                    VALUES (%s, %s, %s, %s, %s, %s, %s)
                ''', (bill_id, 'room_day', None, f'Hospitalisation en {hosp["service"]}',
                      1, 50000.00, 50000.00))
                
                # Mettre à jour le total de la facture
                cursor.execute('''
                    UPDATE hospitalisation_bills 
                    SET total_amount = 50000.00 
                    WHERE id = %s
                ''', (bill_id,))
                
                print(f"     ✅ Service d'hospitalisation de base ajouté (50,000 FCFA)")
            else:
                print(f"     ℹ️  {items_count} service(s) déjà facturé(s)")
        
        # 5. Valider les changements
        conn.commit()
        print(f"\n✅ {bills_created} facture(s) créée(s) avec succès")
        
        # 6. Vérifier le résultat
        print(f"\n3️⃣ Vérification finale...")
        cursor.execute('''
            SELECT COUNT(*) as total_hospitalisations
            FROM hospitalisations
        ''')
        total_hospitalisations = cursor.fetchone()['total_hospitalisations']
        
        cursor.execute('''
            SELECT COUNT(*) as total_bills
            FROM hospitalisation_bills
        ''')
        total_bills = cursor.fetchone()['total_bills']
        
        print(f"✅ {total_hospitalisations} hospitalisation(s) au total")
        print(f"✅ {total_bills} facture(s) au total")
        
        if total_hospitalisations == total_bills:
            print("🎉 Toutes les hospitalisations ont maintenant une facture !")
        else:
            print(f"⚠️  Il manque encore {total_hospitalisations - total_bills} facture(s)")
        
        # 7. Tester l'endpoint problématique
        print(f"\n4️⃣ Test de l'endpoint problématique...")
        cursor.execute('''
            SELECT id FROM hospitalisations 
            WHERE id = 12
        ''')
        hosp_12 = cursor.fetchone()
        
        if hosp_12:
            cursor.execute('''
                SELECT * FROM hospitalisation_bills 
                WHERE hospitalisation_id = 12
            ''')
            bill_12 = cursor.fetchone()
            
            if bill_12:
                print("✅ Hospitalisation ID 12 a maintenant une facture")
                print(f"   Bill ID: {bill_12['id']}, Montant: {bill_12['total_amount']} FCFA")
            else:
                print("❌ Hospitalisation ID 12 n'a toujours pas de facture")
        else:
            print("⚠️  Hospitalisation ID 12 n'existe pas")
        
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
    success = fix_missing_hospitalisation_bills()
    if success:
        print("\n🎉 Correction terminée ! L'endpoint /api/hospitalisations/{id}/bill devrait maintenant fonctionner.")
    else:
        print("\n❌ Échec de la correction")
