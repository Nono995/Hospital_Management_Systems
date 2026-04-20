#!/usr/bin/env python3
"""
Script pour corriger l'endpoint de mise à jour des patients pour la base originale
"""

import mysql.connector
from mysql.connector import Error

def check_original_db_structure():
    """Vérifier la structure de la base originale"""
    
    print("🔍 VÉRIFICATION STRUCTURE BASE ORIGINALE")
    print("=" * 50)
    
    try:
        conn = mysql.connector.connect(
            host='localhost',
            database='hospital_db',
            user='root',
            password=''
        )
        
        cursor = conn.cursor()
        
        # Vérifier la structure de la table patients
        print("\n📋 Structure de la table patients dans hospital_db:")
        cursor.execute("DESCRIBE patients")
        columns = cursor.fetchall()
        
        existing_columns = []
        for col in columns:
            print(f"   - {col[0]} ({col[1]})")
            existing_columns.append(col[0])
        
        # Vérifier quelques patients
        print(f"\n👥 Patients existants:")
        cursor.execute("SELECT id, name, phone, email FROM patients LIMIT 5")
        patients = cursor.fetchall()
        
        for patient in patients:
            print(f"   - ID {patient[0]}: {patient[1]} ({patient[2]})")
        
        return existing_columns
        
    except Error as e:
        print(f"❌ Erreur: {e}")
        return []
    finally:
        if 'cursor' in locals():
            cursor.close()
        if 'conn' in locals():
            conn.close()

def create_fixed_endpoint():
    """Créer un endpoint corrigé pour la base originale"""
    
    print(f"\n🔧 CRÉATION ENDPOINT CORRIGÉ")
    print("=" * 40)
    
    # Code de l'endpoint corrigé
    fixed_endpoint_code = '''
@app.route('/api/patients/<int:patient_id>', methods=['PUT', 'OPTIONS'])
@jwt_required()
def update_patient_info(patient_id):
    """Mettre à jour les informations personnelles du patient - VERSION ORIGINALE"""
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'PUT')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    current_user = get_jwt_identity()

    # Vérifier les permissions
    if current_user['role'] not in ['doctor', 'secretary', 'admin']:
        return jsonify({'message': 'Non autorisé'}), 403

    data = request.get_json()
    if not data:
        return jsonify({'message': 'Données manquantes'}), 400

    conn = get_db_connection()
    cursor = conn.cursor()

    try:
        print(f"🔄 Mise à jour patient {patient_id} (base originale)")
        print(f"   Données reçues: {data}")

        # Préparer les champs à mettre à jour - SEULEMENT LES COLONNES EXISTANTES
        set_clauses = []
        params = []

        # Colonnes qui existent dans la base originale
        if 'name' in data:
            set_clauses.append('name = %s')
            params.append(data['name'])
        if 'phone' in data:
            set_clauses.append('phone = %s')
            params.append(data['phone'])
        if 'email' in data:
            set_clauses.append('email = %s')
            params.append(data['email'])
        if 'address' in data:
            set_clauses.append('address = %s')
            params.append(data['address'])
        
        # Ignorer les champs qui n'existent pas dans la base originale
        ignored_fields = ['dateOfBirth', 'gender', 'bloodType', 'emergencyContact', 
                         'emergencyPhone', 'insuranceNumber', 'insuranceProvider', 
                         'profession', 'maritalStatus', 'nationality']
        
        for field in ignored_fields:
            if field in data:
                print(f"   ⚠️  Champ ignoré (non existant): {field}")

        if not set_clauses:
            return jsonify({'message': 'Aucun champ modifiable fourni'}), 400

        # Ajouter l'ID du patient
        params.append(patient_id)

        # Construire et exécuter la requête
        update_query = f"UPDATE patients SET {', '.join(set_clauses)} WHERE id = %s"

        print(f"   Query: {update_query}")
        print(f"   Params: {params}")

        cursor.execute(update_query, params)

        if cursor.rowcount == 0:
            return jsonify({'message': 'Patient non trouvé'}), 404

        conn.commit()

        # Récupérer les informations mises à jour - SEULEMENT LES COLONNES EXISTANTES
        cursor.execute('SELECT id, name, phone, email, address, created_at FROM patients WHERE id = %s', (patient_id,))
        updated_patient = cursor.fetchone()

        print(f"✅ Patient {patient_id} mis à jour avec succès")

        return jsonify({
            'status': 'success',
            'message': 'Informations patient mises à jour avec succès',
            'patient': {
                'id': updated_patient[0],
                'name': updated_patient[1],
                'phone': updated_patient[2],
                'email': updated_patient[3],
                'address': updated_patient[4],
                'created_at': str(updated_patient[5]) if updated_patient[5] else None,
                # Champs non disponibles dans la base originale
                'dateOfBirth': None,
                'gender': None,
                'bloodType': None,
                'emergencyContact': None,
                'emergencyPhone': None,
                'insuranceNumber': None,
                'insuranceProvider': None,
                'profession': None,
                'maritalStatus': None,
                'nationality': None
            }
        })

    except Exception as e:
        print(f'❌ Erreur mise à jour patient: {e}')
        print(f'   Type erreur: {type(e)}')
        print(f'   Détails: {str(e)}')
        import traceback
        traceback.print_exc()
        conn.rollback()
        return jsonify({'status': 'error', 'message': f'Erreur lors de la mise à jour: {str(e)}'}), 500
    finally:
        cursor.close()
        conn.close()
'''
    
    return fixed_endpoint_code

def apply_fix_to_app():
    """Appliquer la correction au fichier app.py"""
    
    print(f"\n📝 APPLICATION DE LA CORRECTION")
    print("=" * 40)
    
    try:
        # Lire le fichier app.py
        with open('app.py', 'r', encoding='utf-8') as f:
            content = f.read()
        
        # Trouver et remplacer l'endpoint problématique
        start_marker = "@app.route('/api/patients/<int:patient_id>', methods=['PUT', 'OPTIONS'])"
        end_marker = "cursor.close()\n        conn.close()"
        
        start_pos = content.find(start_marker)
        if start_pos == -1:
            print("❌ Endpoint non trouvé")
            return False
        
        # Trouver la fin de la fonction
        lines = content[start_pos:].split('\n')
        end_line = 0
        indent_level = None
        
        for i, line in enumerate(lines):
            if i == 0:
                continue
            if line.strip() == '' or line.startswith(' ') or line.startswith('\t'):
                continue
            else:
                end_line = i
                break
        
        if end_line == 0:
            end_line = len(lines)
        
        end_pos = start_pos + len('\n'.join(lines[:end_line]))
        
        # Créer le nouvel endpoint
        new_endpoint = '''@app.route('/api/patients/<int:patient_id>', methods=['PUT', 'OPTIONS'])
@jwt_required()
def update_patient_info(patient_id):
    """Mettre à jour les informations personnelles du patient - VERSION ORIGINALE"""
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Methods', 'PUT')
        response.headers.add('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        return response

    current_user = get_jwt_identity()

    # Vérifier les permissions
    if current_user['role'] not in ['doctor', 'secretary', 'admin']:
        return jsonify({'message': 'Non autorisé'}), 403

    data = request.get_json()
    if not data:
        return jsonify({'message': 'Données manquantes'}), 400

    conn = get_db_connection()
    cursor = conn.cursor()

    try:
        print(f"🔄 Mise à jour patient {patient_id} (base originale)")
        print(f"   Données reçues: {data}")

        # Préparer les champs à mettre à jour - SEULEMENT LES COLONNES EXISTANTES
        set_clauses = []
        params = []

        # Colonnes qui existent dans la base originale
        if 'name' in data:
            set_clauses.append('name = %s')
            params.append(data['name'])
        if 'phone' in data:
            set_clauses.append('phone = %s')
            params.append(data['phone'])
        if 'email' in data:
            set_clauses.append('email = %s')
            params.append(data['email'])
        if 'address' in data:
            set_clauses.append('address = %s')
            params.append(data['address'])

        if not set_clauses:
            return jsonify({'message': 'Aucun champ modifiable fourni'}), 400

        # Ajouter l'ID du patient
        params.append(patient_id)

        # Construire et exécuter la requête
        update_query = f"UPDATE patients SET {', '.join(set_clauses)} WHERE id = %s"

        print(f"   Query: {update_query}")
        print(f"   Params: {params}")

        cursor.execute(update_query, params)

        if cursor.rowcount == 0:
            return jsonify({'message': 'Patient non trouvé'}), 404

        conn.commit()

        # Récupérer les informations mises à jour
        cursor.execute('SELECT id, name, phone, email, address, created_at FROM patients WHERE id = %s', (patient_id,))
        updated_patient = cursor.fetchone()

        print(f"✅ Patient {patient_id} mis à jour avec succès")

        return jsonify({
            'status': 'success',
            'message': 'Informations patient mises à jour avec succès',
            'patient': {
                'id': updated_patient[0],
                'name': updated_patient[1],
                'phone': updated_patient[2],
                'email': updated_patient[3],
                'address': updated_patient[4],
                'created_at': str(updated_patient[5]) if updated_patient[5] else None
            }
        })

    except Exception as e:
        print(f'❌ Erreur mise à jour patient: {e}')
        conn.rollback()
        return jsonify({'status': 'error', 'message': f'Erreur lors de la mise à jour: {str(e)}'}), 500
    finally:
        cursor.close()
        conn.close()'''
        
        # Remplacer l'ancien endpoint
        new_content = content[:start_pos] + new_endpoint + content[end_pos:]
        
        # Sauvegarder
        with open('app.py', 'w', encoding='utf-8') as f:
            f.write(new_content)
        
        print("✅ Endpoint corrigé et sauvegardé")
        return True
        
    except Exception as e:
        print(f"❌ Erreur: {e}")
        return False

if __name__ == "__main__":
    print("🏥 CORRECTION ENDPOINT PATIENT POUR BASE ORIGINALE")
    print("=" * 70)
    
    # Vérifier la structure
    columns = check_original_db_structure()
    
    if columns:
        # Appliquer la correction
        if apply_fix_to_app():
            print(f"\n🎉 CORRECTION APPLIQUÉE!")
            print(f"=" * 40)
            print(f"✅ L'endpoint de mise à jour des patients est maintenant")
            print(f"   compatible avec la base de données originale")
            print(f"")
            print(f"📋 Champs modifiables:")
            print(f"   - Nom")
            print(f"   - Téléphone") 
            print(f"   - Email")
            print(f"   - Adresse")
            print(f"")
            print(f"🚀 Redémarrez le serveur Flask pour appliquer les changements:")
            print(f"   python app.py")
        else:
            print(f"\n❌ Échec de la correction")
    else:
        print(f"\n❌ Impossible de vérifier la structure de la base")
