#!/usr/bin/env python3
"""
Script pour corriger définitivement l'endpoint patient pour la base originale
"""

def fix_patient_endpoint():
    """Corriger l'endpoint patient dans app.py"""
    
    print("🔧 CORRECTION FINALE ENDPOINT PATIENT")
    print("=" * 50)
    
    try:
        # Lire le fichier app.py
        with open('app.py', 'r', encoding='utf-8') as f:
            content = f.read()
        
        # Trouver l'endpoint problématique
        start_marker = "@app.route('/api/patients/<int:patient_id>', methods=['PUT', 'OPTIONS'])"
        start_pos = content.find(start_marker)
        
        if start_pos == -1:
            print("❌ Endpoint non trouvé")
            return False
        
        # Trouver la fin de la fonction (prochaine fonction ou fin de fichier)
        lines = content[start_pos:].split('\n')
        end_line = 1
        
        for i, line in enumerate(lines[1:], 1):
            if line.startswith('@app.route') or line.startswith('if __name__'):
                end_line = i
                break
        
        if end_line == 1:
            end_line = len(lines)
        
        end_pos = start_pos + len('\n'.join(lines[:end_line]))
        
        # Nouvel endpoint corrigé pour la base originale
        new_endpoint = '''@app.route('/api/patients/<int:patient_id>', methods=['PUT', 'OPTIONS'])
@jwt_required()
def update_patient_info(patient_id):
    """Mettre à jour les informations personnelles du patient - BASE ORIGINALE"""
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
        print(f"🔄 Mise à jour patient {patient_id} (base originale hospital_db)")
        print(f"   Données reçues: {data}")

        # Préparer les champs à mettre à jour avec les VRAIS noms de colonnes
        set_clauses = []
        params = []

        # Colonnes de base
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
        
        # Colonnes spécifiques à la base originale
        if 'dateOfBirth' in data:
            set_clauses.append('date_of_birth = %s')
            params.append(data['dateOfBirth'])
        if 'gender' in data:
            # Convertir les valeurs frontend vers les valeurs de la base originale
            gender_mapping = {'M': 'male', 'F': 'female', 'Autre': 'other'}
            gender_value = gender_mapping.get(data['gender'], data['gender'])
            set_clauses.append('gender = %s')
            params.append(gender_value)
        if 'bloodType' in data:
            set_clauses.append('blood_group = %s')  # Nom correct dans hospital_db
            params.append(data['bloodType'])
        if 'emergencyContact' in data:
            set_clauses.append('emergency_contact_name = %s')  # Nom correct
            params.append(data['emergencyContact'])
        if 'emergencyPhone' in data:
            set_clauses.append('emergency_contact_phone = %s')  # Nom correct
            params.append(data['emergencyPhone'])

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

        # Récupérer les informations mises à jour avec les vrais noms de colonnes
        cursor.execute("""
            SELECT id, name, phone, email, address, date_of_birth, gender,
                   blood_group, emergency_contact_name, emergency_contact_phone, created_at
            FROM patients WHERE id = %s
        """, (patient_id,))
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
                'dateOfBirth': str(updated_patient[5]) if updated_patient[5] else None,
                'gender': {'male': 'M', 'female': 'F', 'other': 'Autre'}.get(updated_patient[6], updated_patient[6]),
                'bloodType': updated_patient[7],
                'emergencyContact': updated_patient[8],
                'emergencyPhone': updated_patient[9],
                'created_at': str(updated_patient[10]) if updated_patient[10] else None,
                # Champs non disponibles dans la base originale
                'insuranceNumber': None,
                'insuranceProvider': None,
                'profession': None,
                'maritalStatus': None,
                'nationality': None
            }
        })

    except Exception as e:
        print(f'❌ Erreur mise à jour patient: {e}')
        import traceback
        traceback.print_exc()
        conn.rollback()
        return jsonify({'status': 'error', 'message': f'Erreur lors de la mise à jour: {str(e)}'}), 500
    finally:
        cursor.close()
        conn.close()

'''
        
        # Remplacer l'ancien endpoint
        new_content = content[:start_pos] + new_endpoint + content[end_pos:]
        
        # Sauvegarder
        with open('app.py', 'w', encoding='utf-8') as f:
            f.write(new_content)
        
        print("✅ Endpoint corrigé avec les vrais noms de colonnes")
        return True
        
    except Exception as e:
        print(f"❌ Erreur: {e}")
        import traceback
        traceback.print_exc()
        return False

if __name__ == "__main__":
    print("🏥 CORRECTION FINALE ENDPOINT PATIENT")
    print("=" * 60)
    
    if fix_patient_endpoint():
        print(f"\n🎉 CORRECTION APPLIQUÉE!")
        print(f"=" * 40)
        print(f"✅ L'endpoint utilise maintenant les vrais noms de colonnes:")
        print(f"   - name → name")
        print(f"   - phone → phone") 
        print(f"   - email → email")
        print(f"   - address → address")
        print(f"   - dateOfBirth → date_of_birth")
        print(f"   - gender → gender")
        print(f"   - bloodType → blood_group")
        print(f"   - emergencyContact → emergency_contact_name")
        print(f"   - emergencyPhone → emergency_contact_phone")
        print(f"")
        print(f"🚀 Redémarrez le serveur Flask:")
        print(f"   python app.py")
        print(f"")
        print(f"✅ La sauvegarde dans le dossier patient devrait maintenant fonctionner!")
    else:
        print(f"\n❌ Échec de la correction")
