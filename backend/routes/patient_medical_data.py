from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, Patient, Visit, Consultation, Prescription, LabTest, LabResult, Allergy, MedicalHistory
from datetime import datetime, timedelta
import json

patient_medical_bp = Blueprint('patient_medical', __name__)

# Route pour récupérer les allergies d'un patient
@patient_medical_bp.route('/api/patients/<int:patient_id>/allergies', methods=['GET'])
@jwt_required()
def get_patient_allergies(patient_id):
    try:
        # Récupérer les allergies du patient
        allergies = db.session.query(Allergy).filter_by(patient_id=patient_id).all()
        
        allergies_data = []
        for allergy in allergies:
            allergies_data.append({
                'id': allergy.id,
                'allergen': allergy.allergen,
                'severity': allergy.severity,
                'reaction': allergy.reaction,
                'notes': allergy.notes,
                'dateAdded': allergy.created_at.isoformat() if allergy.created_at else None,
                'addedBy': allergy.added_by
            })
        
        return jsonify({
            'status': 'success',
            'allergies': allergies_data
        })
    
    except Exception as e:
        return jsonify({
            'status': 'error',
            'message': f'Erreur lors de la récupération des allergies: {str(e)}'
        }), 500

# Route pour ajouter une allergie
@patient_medical_bp.route('/api/patients/<int:patient_id>/allergies', methods=['POST'])
@jwt_required()
def add_patient_allergy(patient_id):
    try:
        data = request.get_json()
        current_user = get_jwt_identity()
        
        # Créer une nouvelle allergie
        new_allergy = Allergy(
            patient_id=patient_id,
            allergen=data.get('allergen'),
            severity=data.get('severity', 'moderate'),
            reaction=data.get('reaction', ''),
            notes=data.get('notes', ''),
            added_by=current_user.get('name', 'Médecin'),
            created_at=datetime.now()
        )
        
        db.session.add(new_allergy)
        db.session.commit()
        
        return jsonify({
            'status': 'success',
            'message': 'Allergie ajoutée avec succès',
            'allergy': {
                'id': new_allergy.id,
                'allergen': new_allergy.allergen,
                'severity': new_allergy.severity,
                'reaction': new_allergy.reaction,
                'notes': new_allergy.notes,
                'dateAdded': new_allergy.created_at.isoformat(),
                'addedBy': new_allergy.added_by
            }
        })
    
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'status': 'error',
            'message': f'Erreur lors de l\'ajout de l\'allergie: {str(e)}'
        }), 500

# Route pour supprimer une allergie
@patient_medical_bp.route('/api/allergies/<int:allergy_id>', methods=['DELETE'])
@jwt_required()
def delete_allergy(allergy_id):
    try:
        allergy = Allergy.query.get(allergy_id)
        if not allergy:
            return jsonify({
                'status': 'error',
                'message': 'Allergie non trouvée'
            }), 404
        
        db.session.delete(allergy)
        db.session.commit()
        
        return jsonify({
            'status': 'success',
            'message': 'Allergie supprimée avec succès'
        })
    
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'status': 'error',
            'message': f'Erreur lors de la suppression: {str(e)}'
        }), 500

# Route pour récupérer l'historique médical d'un patient
@patient_medical_bp.route('/api/patients/<int:patient_id>/medical-history', methods=['GET'])
@jwt_required()
def get_patient_medical_history(patient_id):
    try:
        # Récupérer les consultations
        consultations = db.session.query(
            Consultation, Visit, Patient
        ).join(Visit).join(Patient).filter(
            Patient.id == patient_id
        ).order_by(Consultation.created_at.desc()).all()
        
        history_data = []
        
        for consultation, visit, patient in consultations:
            # Récupérer les prescriptions pour cette consultation
            prescriptions = db.session.query(Prescription).filter_by(
                visit_id=visit.id
            ).all()
            
            prescription_list = [p.medication_name for p in prescriptions] if prescriptions else []
            
            # Récupérer les examens prescrits
            lab_tests = db.session.query(LabTest).filter_by(
                visit_id=visit.id
            ).all()
            
            exam_list = [lt.test_type for lt in lab_tests] if lab_tests else []
            
            history_data.append({
                'id': consultation.id,
                'date': consultation.created_at.strftime('%Y-%m-%d'),
                'type': 'consultation',
                'title': 'Consultation médicale',
                'doctor': consultation.doctor_name or 'Dr. Médecin',
                'diagnosis': consultation.diagnosis,
                'notes': consultation.notes,
                'prescriptions': prescription_list,
                'examens': exam_list
            })
        
        return jsonify({
            'status': 'success',
            'history': history_data
        })
    
    except Exception as e:
        return jsonify({
            'status': 'error',
            'message': f'Erreur lors de la récupération de l\'historique: {str(e)}'
        }), 500

# Route pour récupérer les résultats d'examens d'un patient
@patient_medical_bp.route('/api/patients/<int:patient_id>/lab-results', methods=['GET'])
@jwt_required()
def get_patient_lab_results(patient_id):
    try:
        # Récupérer les tests de laboratoire avec leurs résultats
        lab_tests = db.session.query(
            LabTest, Visit
        ).join(Visit).join(Patient).filter(
            Patient.id == patient_id
        ).order_by(LabTest.created_at.desc()).all()
        
        results_data = []
        
        for lab_test, visit in lab_tests:
            # Récupérer les résultats pour ce test
            lab_results = db.session.query(LabResult).filter_by(
                lab_test_id=lab_test.id
            ).all()
            
            values = []
            for result in lab_results:
                # Déterminer le statut de la valeur
                status = 'normal'
                if result.value and result.normal_range:
                    try:
                        value_float = float(result.value)
                        if '<' in result.normal_range:
                            max_val = float(result.normal_range.replace('<', ''))
                            if value_float >= max_val:
                                status = 'high'
                        elif '>' in result.normal_range:
                            min_val = float(result.normal_range.replace('>', ''))
                            if value_float <= min_val:
                                status = 'low'
                        elif '-' in result.normal_range:
                            range_parts = result.normal_range.split('-')
                            if len(range_parts) == 2:
                                min_val = float(range_parts[0])
                                max_val = float(range_parts[1])
                                if value_float < min_val:
                                    status = 'low'
                                elif value_float > max_val:
                                    status = 'high'
                                    # Marquer comme critique si très élevé
                                    if value_float > max_val * 1.5:
                                        status = 'critical'
                    except:
                        pass
                
                values.append({
                    'name': result.parameter_name,
                    'value': result.value,
                    'unit': result.unit or '',
                    'normalRange': result.normal_range or '',
                    'status': status
                })
            
            results_data.append({
                'id': lab_test.id,
                'date': lab_test.created_at.strftime('%Y-%m-%d'),
                'testType': lab_test.test_type,
                'status': lab_test.status or 'completed',
                'doctor': 'Dr. Médecin',  # À récupérer depuis la consultation
                'urgency': 'normal',
                'values': values
            })
        
        return jsonify({
            'status': 'success',
            'results': results_data
        })
    
    except Exception as e:
        return jsonify({
            'status': 'error',
            'message': f'Erreur lors de la récupération des résultats: {str(e)}'
        }), 500

# Route pour récupérer les informations complètes d'un patient
@patient_medical_bp.route('/api/patients/<int:patient_id>/complete-info', methods=['GET'])
@jwt_required()
def get_patient_complete_info(patient_id):
    try:
        patient = Patient.query.get(patient_id)
        if not patient:
            return jsonify({
                'status': 'error',
                'message': 'Patient non trouvé'
            }), 404
        
        # Calculer l'âge
        age = None
        if patient.date_of_birth:
            today = datetime.now().date()
            age = today.year - patient.date_of_birth.year
            if today < patient.date_of_birth.replace(year=today.year):
                age -= 1
        
        patient_info = {
            'id': patient.id,
            'name': f"{patient.first_name} {patient.last_name}",
            'firstName': patient.first_name,
            'lastName': patient.last_name,
            'patientNumber': patient.patient_number,
            'dateOfBirth': patient.date_of_birth.isoformat() if patient.date_of_birth else None,
            'age': age,
            'gender': patient.gender,
            'phone': patient.phone,
            'email': patient.email,
            'address': patient.address
        }
        
        return jsonify({
            'status': 'success',
            'patient': patient_info
        })
    
    except Exception as e:
        return jsonify({
            'status': 'error',
            'message': f'Erreur lors de la récupération des informations: {str(e)}'
        }), 500
