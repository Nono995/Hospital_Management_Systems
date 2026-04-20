# Modèles pour les données médicales
from models import db
from datetime import datetime

class Allergy(db.Model):
    __tablename__ = 'allergies'
    
    id = db.Column(db.Integer, primary_key=True)
    patient_id = db.Column(db.Integer, db.ForeignKey('patients.id'), nullable=False)
    allergen = db.Column(db.String(255), nullable=False)
    severity = db.Column(db.Enum('mild', 'moderate', 'severe', 'critical'), default='moderate')
    reaction = db.Column(db.Text)
    notes = db.Column(db.Text)
    added_by = db.Column(db.String(255))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relation avec Patient
    patient = db.relationship('Patient', backref='allergies')

class MedicalHistory(db.Model):
    __tablename__ = 'medical_history'
    
    id = db.Column(db.Integer, primary_key=True)
    patient_id = db.Column(db.Integer, db.ForeignKey('patients.id'), nullable=False)
    event_type = db.Column(db.Enum('consultation', 'hospitalisation', 'examen', 'urgence'), nullable=False)
    title = db.Column(db.String(255), nullable=False)
    description = db.Column(db.Text)
    diagnosis = db.Column(db.Text)
    notes = db.Column(db.Text)
    doctor_name = db.Column(db.String(255))
    event_date = db.Column(db.DateTime, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relation avec Patient
    patient = db.relationship('Patient', backref='medical_history')

class LabResult(db.Model):
    __tablename__ = 'lab_results'
    
    id = db.Column(db.Integer, primary_key=True)
    lab_test_id = db.Column(db.Integer, db.ForeignKey('lab_tests.id'), nullable=False)
    parameter_name = db.Column(db.String(255), nullable=False)
    value = db.Column(db.String(100))
    unit = db.Column(db.String(50))
    normal_range = db.Column(db.String(100))
    status = db.Column(db.Enum('normal', 'high', 'low', 'critical'), default='normal')
    notes = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relation avec LabTest
    lab_test = db.relationship('LabTest', backref='results')

class MedicalCertificate(db.Model):
    __tablename__ = 'medical_certificates'
    
    id = db.Column(db.Integer, primary_key=True)
    patient_id = db.Column(db.Integer, db.ForeignKey('patients.id'), nullable=False)
    doctor_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    certificate_type = db.Column(db.Enum('medical', 'workStop', 'fitness', 'contraindication', 'pregnancy'), nullable=False)
    reason = db.Column(db.Text)
    duration = db.Column(db.String(100))
    start_date = db.Column(db.Date)
    end_date = db.Column(db.Date)
    restrictions = db.Column(db.Text)
    notes = db.Column(db.Text)
    return_to_work = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relations
    patient = db.relationship('Patient', backref='certificates')
    doctor = db.relationship('User', backref='certificates')

# Script de migration pour créer les tables
def create_medical_tables():
    """
    Script pour créer les nouvelles tables médicales
    À exécuter dans la console Python du backend
    """
    try:
        # Créer les tables
        db.create_all()
        
        print("✅ Tables médicales créées avec succès:")
        print("  - allergies")
        print("  - medical_history") 
        print("  - lab_results")
        print("  - medical_certificates")
        
        return True
    except Exception as e:
        print(f"❌ Erreur lors de la création des tables: {str(e)}")
        return False

# Script pour insérer des données de test
def insert_test_medical_data():
    """
    Insérer des données de test pour les fonctionnalités médicales
    """
    try:
        from models import Patient, User, Visit, LabTest
        
        # Récupérer un patient de test
        patient = Patient.query.first()
        if not patient:
            print("❌ Aucun patient trouvé pour les données de test")
            return False
        
        # Récupérer un médecin
        doctor = User.query.filter_by(role='doctor').first()
        if not doctor:
            print("❌ Aucun médecin trouvé pour les données de test")
            return False
        
        # Insérer des allergies de test
        test_allergies = [
            {
                'patient_id': patient.id,
                'allergen': 'Pénicilline',
                'severity': 'severe',
                'reaction': 'Éruption cutanée sévère',
                'notes': 'Réaction documentée lors de la dernière hospitalisation',
                'added_by': doctor.name
            },
            {
                'patient_id': patient.id,
                'allergen': 'Arachides',
                'severity': 'moderate',
                'reaction': 'Gonflement des lèvres',
                'notes': 'Éviter tous les fruits à coque',
                'added_by': doctor.name
            }
        ]
        
        for allergy_data in test_allergies:
            allergy = Allergy(**allergy_data)
            db.session.add(allergy)
        
        # Insérer un historique médical de test
        history_entries = [
            {
                'patient_id': patient.id,
                'event_type': 'consultation',
                'title': 'Consultation de routine',
                'description': 'Contrôle annuel',
                'diagnosis': 'État général satisfaisant',
                'notes': 'Patient en bonne santé, continuer le traitement préventif',
                'doctor_name': doctor.name,
                'event_date': datetime.now() - timedelta(days=30)
            },
            {
                'patient_id': patient.id,
                'event_type': 'examen',
                'title': 'Bilan sanguin complet',
                'description': 'Analyses de routine',
                'diagnosis': 'Résultats dans les normes',
                'notes': 'Cholestérol légèrement élevé, surveiller',
                'doctor_name': doctor.name,
                'event_date': datetime.now() - timedelta(days=15)
            }
        ]
        
        for history_data in history_entries:
            history = MedicalHistory(**history_data)
            db.session.add(history)
        
        # Insérer des résultats de laboratoire de test
        # D'abord créer un test de labo
        lab_test = LabTest(
            visit_id=1,  # À adapter selon vos données
            test_type='Hémogramme complet',
            status='completed',
            created_at=datetime.now() - timedelta(days=7)
        )
        db.session.add(lab_test)
        db.session.flush()  # Pour obtenir l'ID
        
        # Ajouter les résultats
        test_results = [
            {
                'lab_test_id': lab_test.id,
                'parameter_name': 'Hémoglobine',
                'value': '13.2',
                'unit': 'g/dL',
                'normal_range': '12.0-16.0',
                'status': 'normal'
            },
            {
                'lab_test_id': lab_test.id,
                'parameter_name': 'Globules blancs',
                'value': '8500',
                'unit': '/mm³',
                'normal_range': '4000-10000',
                'status': 'normal'
            },
            {
                'lab_test_id': lab_test.id,
                'parameter_name': 'Cholestérol total',
                'value': '2.8',
                'unit': 'g/L',
                'normal_range': '<2.0',
                'status': 'high'
            }
        ]
        
        for result_data in test_results:
            result = LabResult(**result_data)
            db.session.add(result)
        
        # Valider les changements
        db.session.commit()
        
        print("✅ Données de test insérées avec succès:")
        print(f"  - 2 allergies pour le patient {patient.first_name} {patient.last_name}")
        print(f"  - 2 entrées d'historique médical")
        print(f"  - 1 test de laboratoire avec 3 résultats")
        
        return True
        
    except Exception as e:
        db.session.rollback()
        print(f"❌ Erreur lors de l'insertion des données de test: {str(e)}")
        return False

if __name__ == "__main__":
    # Exécuter les scripts de création et d'insertion
    print("🔧 Création des tables médicales...")
    if create_medical_tables():
        print("\n📊 Insertion des données de test...")
        insert_test_medical_data()
    else:
        print("❌ Échec de la création des tables")
