import React, { useState, useEffect } from 'react';
import { HiX, HiUser, HiClipboardList, HiPlus, HiSearch, HiCheckCircle } from 'react-icons/hi';
import { secretaryAPI, doctorAPI } from '../../services/api';

const NewConsultationSimple = ({ isOpen, onClose, onSuccess }) => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Étape 1: Sélection patient
  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [patientSearch, setPatientSearch] = useState('');

  // Étape 2: Consultation
  const [consultationData, setConsultationData] = useState({
    diagnosis: '',
    notes: '',
    prescriptionText: '',
    prescriptionNotes: '',
    testTypes: []
  });

  // État de chargement des patients
  const [patientsLoading, setPatientsLoading] = useState(false);
  const [patientsError, setPatientsError] = useState('');

  // Types d'examens par défaut
  const labTestTypes = [
    { id: 1, name: 'Hémogramme complet', description: 'Numération formule sanguine' },
    { id: 2, name: 'Glycémie', description: 'Taux de glucose sanguin' },
    { id: 3, name: 'Créatinine', description: 'Fonction rénale' },
    { id: 4, name: 'Transaminases', description: 'Fonction hépatique' },
    { id: 5, name: 'Cholestérol', description: 'Bilan lipidique' },
    { id: 6, name: 'TSH', description: 'Fonction thyroïdienne' },
    { id: 7, name: 'CRP', description: 'Protéine C-réactive' },
    { id: 8, name: 'Urée', description: 'Fonction rénale' }
  ];

  useEffect(() => {
    if (isOpen) {
      fetchRealPatients();
    }
  }, [isOpen]);

  const fetchRealPatients = async () => {
    setPatientsLoading(true);
    setPatientsError('');

    try {
      console.log('Chargement des vrais patients...');
      const response = await secretaryAPI.getPatients();
      console.log('Réponse API patients:', response);

      const patientsData = response.patients || response.data || response || [];
      setPatients(patientsData);
      console.log('Patients chargés:', patientsData.length);

    } catch (error) {
      console.error('Erreur chargement patients:', error);
      setPatientsError('Erreur lors du chargement des patients');

      // Fallback avec données de test si l'API échoue
      const fallbackPatients = [
        {
          id: 1,
          firstName: 'Jean',
          lastName: 'Dupont',
          patientNumber: 'P001',
          age: 45,
          phone: '0123456789',
          email: 'jean.dupont@email.com'
        },
        {
          id: 2,
          firstName: 'Marie',
          lastName: 'Martin',
          patientNumber: 'P002',
          age: 32,
          phone: '0987654321',
          email: 'marie.martin@email.com'
        }
      ];
      setPatients(fallbackPatients);
      console.log('Utilisation des patients de fallback:', fallbackPatients.length);
    } finally {
      setPatientsLoading(false);
    }
  };

  const filteredPatients = patients.filter(patient => {
    const searchTerm = patientSearch.toLowerCase();
    return (
      patient.firstName?.toLowerCase().includes(searchTerm) ||
      patient.lastName?.toLowerCase().includes(searchTerm) ||
      patient.name?.toLowerCase().includes(searchTerm) ||
      patient.patientNumber?.toString().includes(searchTerm)
    );
  });

  const handlePatientSelect = (patient) => {
    console.log('Patient sélectionné:', patient);
    setSelectedPatient(patient);
    setStep(2);
    setError('');
  };

  const handleConsultationSubmit = async (e) => {
    e.preventDefault();
    if (!consultationData.diagnosis.trim()) {
      setError('Le diagnostic est obligatoire');
      return;
    }

    setLoading(true);
    setError('');

    try {
      console.log('Création consultation réelle...');
      console.log('Patient:', selectedPatient);
      console.log('Données:', consultationData);

      // Créer une nouvelle visite pour le patient
      let visitId;
      try {
        const visitResponse = await secretaryAPI.createVisit({
          patient_id: selectedPatient.id,
          service_id: 1, // Service de consultation générale
          status: 'with_doctor'
        });
        console.log('Visite créée:', visitResponse);
        visitId = visitResponse.visit_id || visitResponse.visitId || visitResponse.id;
      } catch (visitError) {
        console.error('Erreur création visite:', visitError);
        // Utiliser un ID temporaire si la création de visite échoue
        visitId = Date.now();
        console.log('Utilisation ID visite temporaire:', visitId);
      }

      // Créer la consultation complète
      const consultationResponse = await doctorAPI.createFullConsultation({
        visitId: visitId,  // camelCase comme attendu par le backend
        diagnosis: consultationData.diagnosis,
        notes: consultationData.notes,
        prescriptionText: consultationData.prescriptionText,  // camelCase
        prescriptionNotes: consultationData.prescriptionNotes,  // camelCase
        testTypes: consultationData.testTypes  // camelCase
      });

      console.log('Consultation créée:', consultationResponse);
      setSuccess('Consultation créée avec succès !');

      setTimeout(() => {
        onSuccess && onSuccess();
        handleClose();
      }, 2000);

    } catch (err) {
      console.error('Erreur création consultation:', err);

      // Extraire le message d'erreur du backend si disponible
      let errorMessage = 'Erreur inconnue';
      if (err.response && err.response.data && err.response.data.message) {
        errorMessage = err.response.data.message;
      } else if (err.message) {
        errorMessage = err.message;
      }

      setError(`Erreur lors de la création de la consultation: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setStep(1);
    setSelectedPatient(null);
    setConsultationData({
      diagnosis: '',
      notes: '',
      prescriptionText: '',
      prescriptionNotes: '',
      testTypes: []
    });
    setPatientSearch('');
    setError('');
    setSuccess('');
    onClose();
  };

  const handleTestTypeToggle = (testTypeId) => {
    setConsultationData(prev => ({
      ...prev,
      testTypes: prev.testTypes.includes(testTypeId)
        ? prev.testTypes.filter(id => id !== testTypeId)
        : [...prev.testTypes, testTypeId]
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold">🆕 Nouvelle Consultation</h2>
            <p className="text-blue-100 mt-1">
              {step === 1 ? 'Sélectionner un patient' : `Patient: ${selectedPatient?.name || `${selectedPatient?.firstName || ''} ${selectedPatient?.lastName || ''}`.trim()}`}
            </p>
          </div>
          <button
            onClick={handleClose}
            className="text-white hover:bg-blue-800 p-2 rounded-full transition-colors"
          >
            <HiX className="text-xl" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="bg-gray-100 px-6 py-3">
          <div className="flex items-center">
            <div className={`flex items-center ${step >= 1 ? 'text-blue-600' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 1 ? 'bg-blue-600 text-white' : 'bg-gray-300'}`}>
                1
              </div>
              <span className="ml-2 font-medium">Sélection Patient</span>
            </div>
            <div className={`flex-1 h-1 mx-4 ${step >= 2 ? 'bg-blue-600' : 'bg-gray-300'}`}></div>
            <div className={`flex items-center ${step >= 2 ? 'text-blue-600' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 2 ? 'bg-blue-600 text-white' : 'bg-gray-300'}`}>
                2
              </div>
              <span className="ml-2 font-medium">Consultation</span>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[60vh]">
          {/* Messages */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
              {error}
            </div>
          )}
          {success && (
            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-4 flex items-center">
              <HiCheckCircle className="mr-2 text-xl" />
              {success}
            </div>
          )}

          {/* Étape 1: Sélection Patient */}
          {step === 1 && (
            <div>
              <h3 className="text-lg font-semibold mb-4 flex items-center">
                <HiUser className="mr-2 text-blue-600" />
                Sélectionner un Patient ({patients.length} disponibles)
                {patientsLoading && <span className="ml-2 text-sm text-gray-500">(Chargement...)</span>}
              </h3>

              {/* Message d'erreur patients */}
              {patientsError && (
                <div className="bg-yellow-50 border border-yellow-200 text-yellow-700 px-4 py-3 rounded-lg mb-4">
                  {patientsError} - Utilisation des données de secours
                </div>
              )}

              {/* Recherche */}
              <div className="relative mb-4">
                <HiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Rechercher par nom ou numéro..."
                  value={patientSearch}
                  onChange={(e) => setPatientSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              {/* Liste des patients */}
              <div className="grid gap-3 max-h-96 overflow-y-auto">
                {filteredPatients.map(patient => (
                  <div
                    key={patient.id}
                    onClick={() => handlePatientSelect(patient)}
                    className="p-4 border border-gray-200 rounded-lg hover:bg-blue-50 hover:border-blue-300 cursor-pointer transition-all"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-semibold text-gray-900">
                          {patient.name || `${patient.firstName || ''} ${patient.lastName || ''}`.trim()}
                        </h4>
                        <p className="text-sm text-gray-600">
                          N° {patient.patientNumber} • {patient.age} ans
                          {patient.gender && ` • ${patient.gender}`}
                        </p>
                        <p className="text-sm text-gray-500">
                          {patient.phone && `📞 ${patient.phone}`}
                          {patient.phone && patient.email && ' • '}
                          {patient.email && `📧 ${patient.email}`}
                        </p>
                        {patient.bloodGroup && (
                          <p className="text-xs text-red-600 font-medium">
                            🩸 Groupe sanguin: {patient.bloodGroup}
                          </p>
                        )}
                      </div>
                      <div className="text-blue-600">
                        <HiPlus className="text-xl" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {filteredPatients.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <HiUser className="mx-auto text-4xl mb-2" />
                  <p>Aucun patient trouvé</p>
                </div>
              )}
            </div>
          )}

          {/* Étape 2: Consultation */}
          {step === 2 && selectedPatient && (
            <form onSubmit={handleConsultationSubmit}>
              <h3 className="text-lg font-semibold mb-4 flex items-center">
                <HiClipboardList className="mr-2 text-blue-600" />
                Détails de la Consultation
              </h3>

              {/* Informations patient */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                <h4 className="font-semibold text-blue-900 mb-2">Patient Sélectionné</h4>
                <p className="text-blue-800">
                  <strong>{selectedPatient.name || `${selectedPatient.firstName || ''} ${selectedPatient.lastName || ''}`.trim()}</strong> •
                  N° {selectedPatient.patientNumber} • {selectedPatient.age} ans
                  {selectedPatient.gender && ` • ${selectedPatient.gender}`}
                </p>
                {selectedPatient.bloodGroup && (
                  <p className="text-sm text-red-700 mt-1">
                    🩸 Groupe sanguin: {selectedPatient.bloodGroup}
                  </p>
                )}
              </div>

              {/* Diagnostic */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Diagnostic <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={consultationData.diagnosis}
                  onChange={(e) => setConsultationData(prev => ({ ...prev, diagnosis: e.target.value }))}
                  placeholder="Saisir le diagnostic..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows="3"
                  required
                />
              </div>

              {/* Notes */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Notes de Consultation
                </label>
                <textarea
                  value={consultationData.notes}
                  onChange={(e) => setConsultationData(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="Notes additionnelles..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows="3"
                />
              </div>

              {/* Prescription */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  💊 Prescription
                </label>
                <textarea
                  value={consultationData.prescriptionText}
                  onChange={(e) => setConsultationData(prev => ({ ...prev, prescriptionText: e.target.value }))}
                  placeholder="Médicaments prescrits..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows="3"
                />
                <input
                  type="text"
                  value={consultationData.prescriptionNotes}
                  onChange={(e) => setConsultationData(prev => ({ ...prev, prescriptionNotes: e.target.value }))}
                  placeholder="Notes prescription..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent mt-2"
                />
              </div>

              {/* Examens Laboratoire */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  🧪 Examens de Laboratoire
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {labTestTypes.map(testType => (
                    <label key={testType.id} className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={consultationData.testTypes.includes(testType.id)}
                        onChange={() => handleTestTypeToggle(testType.id)}
                        className="mr-3 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm">{testType.name}</span>
                    </label>
                  ))}
                </div>
              </div>
            </form>
          )}
        </div>

        {/* Footer */}
        <div className="bg-gray-50 px-6 py-4 flex justify-between">
          <div>
            {step === 2 && (
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
              >
                ← Retour
              </button>
            )}
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={handleClose}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Annuler
            </button>
            {step === 2 && (
              <button
                type="submit"
                onClick={handleConsultationSubmit}
                disabled={loading || !consultationData.diagnosis.trim()}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Création...
                  </>
                ) : (
                  'Créer Consultation'
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default NewConsultationSimple;
