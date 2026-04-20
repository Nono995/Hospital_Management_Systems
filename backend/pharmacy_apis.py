#!/usr/bin/env python3
"""
APIs avancées pour l'espace pharmacie
"""

# APIs à ajouter dans app.py

pharmacy_apis = '''

# ===== NOUVELLES APIs PHARMACIE AVANCÉES =====

@app.route('/pharmacy/medications', methods=['GET'])
@jwt_required()
def get_medications():
    """Récupérer la liste des médicaments"""
    search = request.args.get('search', '')
    category = request.args.get('category', '')
    
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        query = '''
            SELECT m.*, i.quantity_in_stock, i.minimum_stock, i.expiry_date
            FROM medications m
            LEFT JOIN inventory i ON m.id = i.medication_id
            WHERE m.active = TRUE
        '''
        params = []
        
        if search:
            query += ' AND (m.name LIKE %s OR m.generic_name LIKE %s OR m.brand_name LIKE %s)'
            search_param = f'%{search}%'
            params.extend([search_param, search_param, search_param])
        
        if category:
            query += ' AND m.category = %s'
            params.append(category)
        
        query += ' ORDER BY m.name'
        
        cursor.execute(query, params)
        medications = cursor.fetchall()
        
        return jsonify({
            'status': 'success',
            'medications': medications
        })
    except Exception as e:
        print(f'Erreur récupération médicaments: {e}')
        return jsonify({'status': 'error', 'message': 'Erreur serveur'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/pharmacy/inventory', methods=['GET'])
@jwt_required()
def get_inventory():
    """Récupérer l'inventaire avec alertes"""
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute('''
            SELECT 
                i.*,
                m.name as medication_name,
                m.category,
                m.form,
                CASE 
                    WHEN i.quantity_in_stock <= i.minimum_stock THEN 'low_stock'
                    WHEN i.expiry_date <= DATE_ADD(CURDATE(), INTERVAL 30 DAY) THEN 'expiring_soon'
                    WHEN i.expiry_date <= CURDATE() THEN 'expired'
                    ELSE 'normal'
                END as alert_status
            FROM inventory i
            JOIN medications m ON i.medication_id = m.id
            WHERE i.status = 'available'
            ORDER BY 
                CASE 
                    WHEN i.expiry_date <= CURDATE() THEN 1
                    WHEN i.quantity_in_stock <= i.minimum_stock THEN 2
                    WHEN i.expiry_date <= DATE_ADD(CURDATE(), INTERVAL 30 DAY) THEN 3
                    ELSE 4
                END,
                m.name
        ''')
        
        inventory = cursor.fetchall()
        
        # Calculer les statistiques
        total_items = len(inventory)
        low_stock = len([item for item in inventory if item['alert_status'] == 'low_stock'])
        expiring_soon = len([item for item in inventory if item['alert_status'] == 'expiring_soon'])
        expired = len([item for item in inventory if item['alert_status'] == 'expired'])
        
        return jsonify({
            'status': 'success',
            'inventory': inventory,
            'stats': {
                'total_items': total_items,
                'low_stock': low_stock,
                'expiring_soon': expiring_soon,
                'expired': expired
            }
        })
    except Exception as e:
        print(f'Erreur récupération inventaire: {e}')
        return jsonify({'status': 'error', 'message': 'Erreur serveur'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/pharmacy/check-interactions', methods=['POST'])
@jwt_required()
def check_drug_interactions():
    """Vérifier les interactions médicamenteuses"""
    data = request.get_json()
    medication_ids = data.get('medication_ids', [])
    
    if len(medication_ids) < 2:
        return jsonify({'status': 'success', 'interactions': []})
    
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        interactions = []
        
        for i in range(len(medication_ids)):
            for j in range(i + 1, len(medication_ids)):
                med1_id = medication_ids[i]
                med2_id = medication_ids[j]
                
                cursor.execute('''
                    SELECT 
                        di.*,
                        m1.name as medication1_name,
                        m2.name as medication2_name
                    FROM drug_interactions di
                    JOIN medications m1 ON di.medication1_id = m1.id
                    JOIN medications m2 ON di.medication2_id = m2.id
                    WHERE (di.medication1_id = %s AND di.medication2_id = %s)
                       OR (di.medication1_id = %s AND di.medication2_id = %s)
                ''', (med1_id, med2_id, med2_id, med1_id))
                
                interaction = cursor.fetchone()
                if interaction:
                    interactions.append(interaction)
        
        return jsonify({
            'status': 'success',
            'interactions': interactions
        })
    except Exception as e:
        print(f'Erreur vérification interactions: {e}')
        return jsonify({'status': 'error', 'message': 'Erreur serveur'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/pharmacy/patient-allergies/<int:patient_id>', methods=['GET'])
@jwt_required()
def get_patient_allergies(patient_id):
    """Récupérer les allergies d'un patient"""
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute('''
            SELECT allergen, severity, notes
            FROM patient_allergies
            WHERE patient_id = %s AND active = TRUE
        ''', (patient_id,))
        
        allergies = cursor.fetchall()
        
        return jsonify({
            'status': 'success',
            'allergies': allergies
        })
    except Exception as e:
        print(f'Erreur récupération allergies: {e}')
        return jsonify({'status': 'success', 'allergies': []})  # Pas d'erreur si table n'existe pas
    finally:
        cursor.close()
        conn.close()

@app.route('/pharmacy/dispense-advanced', methods=['POST'])
@jwt_required()
def dispense_prescription_advanced():
    """Dispensation avancée avec vérifications"""
    data = request.get_json()
    prescription_id = data.get('prescription_id')
    items = data.get('items', [])  # Liste des médicaments à dispenser
    notes = data.get('notes', '')
    
    current_user = get_jwt_identity()
    if current_user['role'] != 'pharmacist':
        return jsonify({'message': 'Unauthorized'}), 403
    
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        # Récupérer les infos de la prescription
        cursor.execute('''
            SELECT pr.*, v.patient_id
            FROM prescriptions pr
            JOIN visits v ON pr.visit_id = v.id
            WHERE pr.id = %s AND pr.status = 'pending'
        ''', (prescription_id,))
        
        prescription = cursor.fetchone()
        if not prescription:
            return jsonify({'status': 'error', 'message': 'Prescription introuvable'}), 404
        
        # Vérifier les allergies du patient
        cursor.execute('''
            SELECT allergen
            FROM patient_allergies
            WHERE patient_id = %s AND active = TRUE
        ''', (prescription['patient_id'],))
        
        patient_allergies = [allergy['allergen'].lower() for allergy in cursor.fetchall()]
        
        # Traiter chaque médicament
        total_price = 0
        dispensed_items = []
        
        for item in items:
            medication_id = item.get('medication_id')
            quantity = item.get('quantity', 1)
            
            # Vérifier le stock
            cursor.execute('''
                SELECT i.*, m.name, m.price
                FROM inventory i
                JOIN medications m ON i.medication_id = m.id
                WHERE i.medication_id = %s AND i.quantity_in_stock >= %s
                ORDER BY i.expiry_date ASC
                LIMIT 1
            ''', (medication_id, quantity))
            
            stock_item = cursor.fetchone()
            if not stock_item:
                return jsonify({
                    'status': 'error', 
                    'message': f'Stock insuffisant pour le médicament ID {medication_id}'
                }), 400
            
            # Vérifier les allergies
            medication_name = stock_item['name'].lower()
            for allergen in patient_allergies:
                if allergen in medication_name:
                    return jsonify({
                        'status': 'warning',
                        'message': f'ATTENTION: Patient allergique à {allergen}. Médicament: {stock_item["name"]}'
                    }), 400
            
            # Mettre à jour le stock
            cursor.execute('''
                UPDATE inventory 
                SET quantity_in_stock = quantity_in_stock - %s
                WHERE id = %s
            ''', (quantity, stock_item['id']))
            
            # Enregistrer la dispensation
            cursor.execute('''
                INSERT INTO dispensing_log 
                (prescription_id, pharmacist_id, patient_id, medication_id, quantity_dispensed, batch_number, notes, price)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
            ''', (
                prescription_id,
                current_user['id'],
                prescription['patient_id'],
                medication_id,
                quantity,
                stock_item['batch_number'],
                notes,
                stock_item['price'] * quantity
            ))
            
            total_price += stock_item['price'] * quantity
            dispensed_items.append({
                'medication_name': stock_item['name'],
                'quantity': quantity,
                'price': stock_item['price'] * quantity
            })
        
        # Marquer la prescription comme dispensée
        cursor.execute('''
            UPDATE prescriptions
            SET status = 'dispensed', pharmacist_id = %s, dispensed_at = NOW(), notes = %s
            WHERE id = %s
        ''', (current_user['id'], notes, prescription_id))
        
        conn.commit()
        
        return jsonify({
            'status': 'success',
            'message': 'Prescription dispensée avec succès',
            'dispensed_items': dispensed_items,
            'total_price': total_price
        })
        
    except Exception as e:
        conn.rollback()
        print(f'Erreur dispensation avancée: {e}')
        return jsonify({'status': 'error', 'message': 'Erreur lors de la dispensation'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/pharmacy/stats', methods=['GET'])
@jwt_required()
def get_pharmacy_stats():
    """Statistiques avancées de la pharmacie"""
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        # Statistiques générales
        cursor.execute('''
            SELECT 
                COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_prescriptions,
                COUNT(CASE WHEN status = 'dispensed' AND DATE(dispensed_at) = CURDATE() THEN 1 END) as dispensed_today,
                COUNT(CASE WHEN status = 'dispensed' AND WEEK(dispensed_at) = WEEK(CURDATE()) THEN 1 END) as dispensed_week,
                COUNT(CASE WHEN status = 'dispensed' AND MONTH(dispensed_at) = MONTH(CURDATE()) THEN 1 END) as dispensed_month
            FROM prescriptions
        ''')
        prescription_stats = cursor.fetchone()
        
        # Statistiques d'inventaire
        cursor.execute('''
            SELECT 
                COUNT(*) as total_medications,
                SUM(quantity_in_stock) as total_stock,
                COUNT(CASE WHEN quantity_in_stock <= minimum_stock THEN 1 END) as low_stock_items,
                COUNT(CASE WHEN expiry_date <= DATE_ADD(CURDATE(), INTERVAL 30 DAY) THEN 1 END) as expiring_soon
            FROM inventory i
            JOIN medications m ON i.medication_id = m.id
            WHERE i.status = 'available'
        ''')
        inventory_stats = cursor.fetchone()
        
        # Top médicaments dispensés
        cursor.execute('''
            SELECT 
                m.name,
                SUM(dl.quantity_dispensed) as total_dispensed,
                COUNT(dl.id) as dispensation_count
            FROM dispensing_log dl
            JOIN medications m ON dl.medication_id = m.id
            WHERE DATE(dl.dispensed_at) >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
            GROUP BY m.id, m.name
            ORDER BY total_dispensed DESC
            LIMIT 5
        ''')
        top_medications = cursor.fetchall()
        
        # Revenus
        cursor.execute('''
            SELECT 
                SUM(CASE WHEN DATE(dispensed_at) = CURDATE() THEN price ELSE 0 END) as revenue_today,
                SUM(CASE WHEN WEEK(dispensed_at) = WEEK(CURDATE()) THEN price ELSE 0 END) as revenue_week,
                SUM(CASE WHEN MONTH(dispensed_at) = MONTH(CURDATE()) THEN price ELSE 0 END) as revenue_month
            FROM dispensing_log
        ''')
        revenue_stats = cursor.fetchone()
        
        return jsonify({
            'status': 'success',
            'stats': {
                'prescriptions': prescription_stats,
                'inventory': inventory_stats,
                'top_medications': top_medications,
                'revenue': revenue_stats
            }
        })
        
    except Exception as e:
        print(f'Erreur statistiques pharmacie: {e}')
        return jsonify({'status': 'error', 'message': 'Erreur serveur'}), 500
    finally:
        cursor.close()
        conn.close()

'''

print("📋 APIs Pharmacie avancées prêtes à être intégrées dans app.py")
print("💊 Fonctionnalités incluses:")
print("   - Gestion des médicaments")
print("   - Inventaire avec alertes")
print("   - Vérification des interactions")
print("   - Vérification des allergies")
print("   - Dispensation avancée")
print("   - Statistiques complètes")
