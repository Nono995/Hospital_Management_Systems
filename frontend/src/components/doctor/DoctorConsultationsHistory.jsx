import React, { useEffect, useState } from 'react';
import { doctorAPI, labAPI } from '../../services/api';
import { HiX, HiUser, HiPhone, HiMail, HiLocationMarker, HiClipboardCheck, HiClipboardList, HiBeaker, HiDocumentText, HiPlus } from 'react-icons/hi';
import NewConsultationSimple from './NewConsultationSimple';

const DoctorConsultationsHistory = () => {
  const [consultedPatients, setConsultedPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [search, setSearch] = useState('');
  const [sortOption, setSortOption] = useState('date');
  const [pageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [showPrescriptionForm, setShowPrescriptionForm] = useState(false);
  const [showLabForm, setShowLabForm] = useState(false);
  const [prescriptionText, setPrescriptionText] = useState('');
  const [prescriptionNotes, setPrescriptionNotes] = useState('');
  const [labTestText, setLabTestText] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [actionMessage, setActionMessage] = useState('');
  const [labTestTypes, setLabTestTypes] = useState([]);
  const [selectedLabTestIds, setSelectedLabTestIds] = useState([]);
  const [labTestTypesLoading, setLabTestTypesLoading] = useState(false);
  const [labTestTypesError, setLabTestTypesError] = useState('');
  const [showNewConsultation, setShowNewConsultation] = useState(false);

  // Fonction pour charger les patients consultés (définie en dehors du useEffect pour être réutilisable)
  const fetchConsultedPatients = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await doctorAPI.getConsultedPatients();
      if (response && response.patients) {
        const formattedPatients = response.patients.map(patient => ({
          ...patient,
          consultationDate: patient.consultationDate || patient.created_at,
          diagnosis: patient.diagnosis || '-',
          consultationNotes: patient.consultationNotes || '-',
          status: patient.visitStatus || 'terminée'
        }));
        setConsultedPatients(formattedPatients);
      } else {
        setError("Aucune consultation trouvée");
      }
    } catch (err) {
      console.error("Erreur:", err);
      setError(err.message || "Erreur lors du chargement de l'historique des consultations");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConsultedPatients();
  }, []);

  const handleView = (patient) => {
    setSelectedPatient(patient);
    setModalOpen(true);
  };

  const getStatusBadge = (status) => {
    const statusStyles = {
      'examens_en_cours': 'bg-yellow-100 text-yellow-800',
      'prescription_en_cours': 'bg-blue-100 text-blue-800',
      'terminée': 'bg-green-100 text-green-800'
    };
    const statusText = {
      'examens_en_cours': 'Examens en cours',
      'prescription_en_cours': 'Prescription en cours',
      'terminée': 'Terminée'
    };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${statusStyles[status] || 'bg-gray-100'}`}>
        {statusText[status] || status}
      </span>
    );
  };

  const filteredPatients = consultedPatients
    .filter(patient => 
      !search || 
      patient.name?.toLowerCase().includes(search.toLowerCase()) ||
      patient.patient_number?.toString().includes(search) ||
      patient.serviceName?.toLowerCase().includes(search.toLowerCase()) ||
      patient.diagnosis?.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => {
      switch(sortOption) {
        case 'date':
          return new Date(b.consultationDate) - new Date(a.consultationDate);
        case 'name':
          return (a.name || '').localeCompare(b.name || '');
        case 'service':
          return (a.serviceName || '').localeCompare(b.serviceName || '');
        case 'number':
          return (a.patient_number || '').localeCompare(b.patient_number || '');
        default:
          return 0;
      }
    });

  const paginatedPatients = filteredPatients.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const totalPages = Math.ceil(filteredPatients.length / pageSize);

  const handleAddPrescription = async (e) => {
    e.preventDefault();
    if (!prescriptionText.trim()) return;
    setActionLoading(true);
    setActionMessage('');
    try {
      await doctorAPI.createFullConsultation({
        visitId: selectedPatient.visitId,
        diagnosis: selectedPatient.diagnosis || '-', // Toujours envoyer diagnosis
        prescriptionText,
        prescriptionNotes,
      });
      setActionMessage('Prescription ajoutée avec succès.');
      setPrescriptionText('');
      setPrescriptionNotes('');
      setShowPrescriptionForm(false);
    } catch (err) {
      setActionMessage("Erreur lors de l'ajout de la prescription");
    } finally {
      setActionLoading(false);
    }
  };

  // Charger la liste des examens labo quand on ouvre le formulaire
  useEffect(() => {
    if (showLabForm) {
      setLabTestTypesLoading(true);
      setLabTestTypesError('');
      labAPI.getTestTypes()
        .then(data => setLabTestTypes(data.testTypes || data || []))
        .catch(() => setLabTestTypesError('Erreur lors du chargement des examens labo'))
        .finally(() => setLabTestTypesLoading(false));
    }
  }, [showLabForm]);

  const handleLabTestCheckbox = (id) => {
    setSelectedLabTestIds(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleAddLabTest = async (e) => {
    e.preventDefault();
    if (selectedLabTestIds.length === 0) return;
    setActionLoading(true);
    setActionMessage('');
    try {
      await doctorAPI.createFullConsultation({
        visitId: selectedPatient.visitId,
        diagnosis: selectedPatient.diagnosis || '-',
        testTypes: selectedLabTestIds,
      });
      setActionMessage('Examens labo ajoutés avec succès.');
      setSelectedLabTestIds([]);
      setShowLabForm(false);
    } catch (err) {
      setActionMessage("Erreur lors de l'ajout des examens labo");
    } finally {
      setActionLoading(false);
    }
  };

  const handleNewConsultationSuccess = () => {
    setShowNewConsultation(false);
    fetchConsultedPatients(); // Recharger la liste
  };

  return (
    <div className="p-6 bg-gray-50">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold text-blue-700">Historique des consultations</h2>
        <button
          onClick={() => setShowNewConsultation(true)}
          className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-colors shadow-lg"
        >
          <HiPlus className="text-xl" />
          Nouvelle Consultation
        </button>
      </div>
      
      <div className="mb-6 flex flex-wrap gap-4 items-center justify-between">
        <div className="flex gap-4 items-center">
          <input
            type="text"
            placeholder="Rechercher..."
            className="px-4 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 w-64"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select 
            className="px-4 py-2 border rounded-md focus:ring-2 focus:ring-blue-500"
            value={sortOption}
            onChange={(e) => setSortOption(e.target.value)}
          >
            <option value="date">Trier par date</option>
            <option value="name">Trier par nom</option>
            <option value="number">Trier par numéro</option>
            <option value="service">Trier par service</option>
          </select>
        </div>
      </div>

      {loading && (
        <div className="flex justify-center items-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-700"></div>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {!loading && !error && filteredPatients.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          Aucune consultation trouvée
        </div>
      )}

      {!loading && !error && filteredPatients.length > 0 && (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    N° Patient
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Nom
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Service
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date consultation
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Diagnostic
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Examens
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Prescription
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Statut
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {paginatedPatients.map((patient) => (
                  <tr key={patient.consultationId} className="hover:bg-gray-50">
                    <td className="px-4 py-2 whitespace-nowrap text-sm font-medium text-gray-900">
                      {patient.patient_number}
                    </td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">
                      {patient.name}
                    </td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">
                      {patient.serviceName}
                    </td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">
                      {new Date(patient.consultationDate).toLocaleString('fr-FR')}
                    </td>
                    <td className="px-4 py-2 text-sm text-gray-500 max-w-xs truncate">
                      {patient.diagnosis}
                    </td>
                    <td className="px-4 py-2 text-sm text-gray-500">
                      {patient.labTests?.length > 0 ? (
                        <ul className="list-disc list-inside">
                          {patient.labTests.map((test, idx) => (
                            <li key={idx} className="truncate max-w-[150px]">{test}</li>
                          ))}
                        </ul>
                      ) : '-'
                      }
                    </td>
                    <td className="px-4 py-2 text-sm text-gray-500">
                      {patient.prescriptions?.length > 0 ? (
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">
                          Prescrit
                        </span>
                      ) : '-'
                      }
                    </td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm">
                      {getStatusBadge(patient.status)}
                    </td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => handleView(patient)}
                        className="text-blue-600 hover:text-blue-900 bg-blue-100 px-3 py-1 rounded"
                      >
                        Voir détails
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
              <div className="flex-1 flex justify-between sm:hidden">
                <button
                  onClick={() => setCurrentPage(page => Math.max(page - 1, 1))}
                  disabled={currentPage === 1}
                  className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                >
                  Précédent
                </button>
                <button
                  onClick={() => setCurrentPage(page => Math.min(page + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                >
                  Suivant
                </button>
              </div>
              <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm text-gray-700">
                    Affichage de{' '}
                    <span className="font-medium">{(currentPage - 1) * pageSize + 1}</span>
                    {' '}à{' '}
                    <span className="font-medium">
                      {Math.min(currentPage * pageSize, filteredPatients.length)}
                    </span>
                    {' '}sur{' '}
                    <span className="font-medium">{filteredPatients.length}</span>
                    {' '}résultats
                  </p>
                </div>
                <div>
                  <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                    <button
                      onClick={() => setCurrentPage(page => Math.max(page - 1, 1))}
                      disabled={currentPage === 1}
                      className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50"
                    >
                      Précédent
                    </button>
                    {[...Array(totalPages)].map((_, i) => (
                      <button
                        key={i}
                        onClick={() => setCurrentPage(i + 1)}
                        className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                          currentPage === i + 1
                            ? 'z-10 bg-blue-50 border-blue-500 text-blue-600'
                            : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                        }`}
                      >
                        {i + 1}
                      </button>
                    ))}
                    <button
                      onClick={() => setCurrentPage(page => Math.min(page + 1, totalPages))}
                      disabled={currentPage === totalPages}
                      className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50"
                    >
                      Suivant
                    </button>
                  </nav>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {modalOpen && selectedPatient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            {/* En-tête */}
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="bg-blue-100 p-2 rounded-lg">
                  <HiClipboardCheck className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900">Détails de la consultation</h3>
                  <p className="text-sm text-gray-500">
                    {new Date(selectedPatient.consultationDate).toLocaleString('fr-FR')}
                  </p>
                </div>
              </div>
              <button
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                onClick={() => setModalOpen(false)}
              >
                <HiX className="h-5 w-5 text-gray-500" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Informations Patient */}
              <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
                  <div className="flex items-center space-x-2">
                    <HiUser className="h-5 w-5 text-gray-500" />
                    <h4 className="text-base font-semibold text-gray-700">Informations Patient</h4>
                  </div>
                </div>
                <div className="p-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-3">
                      <div>
                        <p className="text-sm font-medium text-gray-500">N° Patient</p>
                        <p className="text-base text-gray-900">{selectedPatient.patient_number}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-500">Nom complet</p>
                        <p className="text-base text-gray-900">{selectedPatient.name}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-500">Genre</p>
                        <p className="text-base text-gray-900">{selectedPatient.gender || '-'}</p>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-center space-x-2">
                        <HiPhone className="h-4 w-4 text-gray-400" />
                        <p className="text-sm text-gray-600">{selectedPatient.phone || '-'}</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <HiMail className="h-4 w-4 text-gray-400" />
                        <p className="text-sm text-gray-600">{selectedPatient.email || '-'}</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <HiLocationMarker className="h-4 w-4 text-gray-400" />
                        <p className="text-sm text-gray-600">{selectedPatient.address || '-'}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Détails de la Consultation */}
              <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
                  <div className="flex items-center space-x-2">
                    <HiClipboardList className="h-5 w-5 text-gray-500" />
                    <h4 className="text-base font-semibold text-gray-700">Détails de la Consultation</h4>
                  </div>
                </div>
                <div className="p-4">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between py-2 border-b border-gray-100">
                      <span className="text-sm text-gray-500">Service</span>
                      <span className="text-sm font-medium text-gray-900">{selectedPatient.serviceName}</span>
                    </div>
                    <div>
                      <h5 className="text-sm font-medium text-gray-700 mb-2">Diagnostic</h5>
                      <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-md">
                        {selectedPatient.diagnosis}
                      </p>
                    </div>
                    <div>
                      <h5 className="text-sm font-medium text-gray-700 mb-2">Notes</h5>
                      <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-md">
                        {selectedPatient.consultationNotes}
                      </p>
                    </div>
                    <div className="flex items-center justify-between py-2 border-t border-gray-100">
                      <span className="text-sm text-gray-500">Statut</span>
                      {getStatusBadge(selectedPatient.status)}
                    </div>
                  </div>
                </div>
              </div>

              {/* Examens Prescrits */}
              {selectedPatient.labTests?.length > 0 && (
                <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                  <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
                    <div className="flex items-center space-x-2">
                      <HiBeaker className="h-5 w-5 text-gray-500" />
                      <h4 className="text-base font-semibold text-gray-700">Examens Prescrits</h4>
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {selectedPatient.labTests.map((test, idx) => (
                        <div 
                          key={idx} 
                          className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-100"
                        >
                          <span className="text-sm text-gray-700">{test}</span>
                          <span className={`text-xs px-2 py-1 rounded-full flex items-center ${
                            selectedPatient.labTestStatuses[idx] === 'completed'
                              ? 'bg-green-100 text-green-700'
                              : selectedPatient.labTestStatuses[idx] === 'pending'
                              ? 'bg-yellow-100 text-yellow-700'
                              : 'bg-blue-100 text-blue-700'
                          }`}>
                            {selectedPatient.labTestStatuses[idx] === 'completed' && '✓ '}
                            {selectedPatient.labTestStatuses[idx] === 'pending' && '⏳ '}
                            {selectedPatient.labTestStatuses[idx] === 'in_progress' && '🔄 '}
                            {selectedPatient.labTestStatuses[idx] === 'completed'
                              ? 'Complété'
                              : selectedPatient.labTestStatuses[idx] === 'pending'
                              ? 'En attente'
                              : 'En cours'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Prescriptions */}
              {selectedPatient.prescriptions?.length > 0 && (
                <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                  <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
                    <div className="flex items-center space-x-2">
                      <HiDocumentText className="h-5 w-5 text-gray-500" />
                      <h4 className="text-base font-semibold text-gray-700">Prescriptions</h4>
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {selectedPatient.prescriptions.map((prescription, idx) => (
                        <div 
                          key={idx} 
                          className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-100"
                        >
                          <span className="text-sm text-gray-700">{prescription}</span>
                          <span className={`text-xs px-2 py-1 rounded-full flex items-center ${
                            selectedPatient.prescriptionStatuses[idx] === 'dispensed'
                              ? 'bg-green-100 text-green-700'
                              : selectedPatient.prescriptionStatuses[idx] === 'pending'
                              ? 'bg-yellow-100 text-yellow-700'
                              : 'bg-blue-100 text-blue-700'
                          }`}>
                            {selectedPatient.prescriptionStatuses[idx] === 'dispensed' && '✓ '}
                            {selectedPatient.prescriptionStatuses[idx] === 'pending' && '⏳ '}
                            {selectedPatient.prescriptionStatuses[idx] === 'in_progress' && '🔄 '}
                            {selectedPatient.prescriptionStatuses[idx] === 'dispensed'
                              ? 'Délivré'
                              : selectedPatient.prescriptionStatuses[idx] === 'pending'
                              ? 'En attente'
                              : 'En cours'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Actions prescription/labo */}
              <div className="flex gap-4 mb-4">
                <button
                  className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                  onClick={() => { setShowPrescriptionForm(v => !v); setShowLabForm(false); }}
                >
                  Ajouter Prescription
                </button>
                <button
                  className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                  onClick={() => { setShowLabForm(v => !v); setShowPrescriptionForm(false); }}
                >
                  Ajouter Examen Labo
                </button>
              </div>
              {showPrescriptionForm && (
                <form onSubmit={handleAddPrescription} className="mb-4 w-full max-w-xl bg-blue-50 border border-blue-200 rounded p-4 flex flex-col gap-3">
                  <label className="font-medium text-sm text-blue-900">Prescription</label>
                  <textarea
                    className="border px-3 py-2 rounded w-full min-h-[60px]"
                    placeholder="Détail de la prescription..."
                    value={prescriptionText}
                    onChange={e => setPrescriptionText(e.target.value)}
                    disabled={actionLoading}
                    required
                  />
                  <label className="font-medium text-sm text-blue-900">Notes supplémentaires</label>
                  <textarea
                    className="border px-3 py-2 rounded w-full min-h-[40px]"
                    placeholder="Notes, précisions, posologie, etc. (optionnel)"
                    value={prescriptionNotes}
                    onChange={e => setPrescriptionNotes(e.target.value)}
                    disabled={actionLoading}
                  />
                  <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded font-semibold mt-2 hover:bg-blue-700 disabled:opacity-60" disabled={actionLoading}>
                    Valider la prescription
                  </button>
                </form>
              )}
              {showLabForm && (
                <form onSubmit={handleAddLabTest} className="mb-4 w-full max-w-xl bg-blue-50 border border-blue-200 rounded p-4 flex flex-col gap-3">
                  <label className="font-medium text-sm text-blue-900 mb-2">Sélectionnez les examens de laboratoire à prescrire</label>
                  {labTestTypesLoading ? (
                    <div>Chargement des examens...</div>
                  ) : labTestTypesError ? (
                    <div className="text-red-600">{labTestTypesError}</div>
                  ) : (
                    <div className="max-h-60 overflow-y-auto border rounded bg-white mb-2">
                      {labTestTypes.length === 0 ? (
                        <div className="p-2 text-gray-500">Aucun examen disponible</div>
                      ) : (
                        labTestTypes.map(test => (
                          <label key={test.id} className="flex items-center gap-2 px-3 py-2 border-b last:border-b-0 cursor-pointer hover:bg-blue-50">
                            <input
                              type="checkbox"
                              checked={selectedLabTestIds.includes(test.id)}
                              onChange={() => handleLabTestCheckbox(test.id)}
                              disabled={actionLoading}
                            />
                            <span className="font-medium text-blue-900">{test.name}</span>
                            <span className="text-xs text-gray-500">{test.description}</span>
                            <span className="ml-auto font-bold text-green-700">{test.price?.toLocaleString()} FCFA</span>
                          </label>
                        ))
                      )}
                    </div>
                  )}
                  <button type="submit" className="bg-green-600 text-white px-4 py-2 rounded font-semibold mt-2 hover:bg-green-700 disabled:opacity-60" disabled={actionLoading || selectedLabTestIds.length === 0}>
                    Valider les examens
                  </button>
                </form>
              )}
              {actionMessage && (
                <div className="text-center text-sm text-blue-700 mb-2">{actionMessage}</div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal Nouvelle Consultation */}
      <NewConsultationSimple
        isOpen={showNewConsultation}
        onClose={() => setShowNewConsultation(false)}
        onSuccess={handleNewConsultationSuccess}
      />
    </div>
  );
};

export default DoctorConsultationsHistory;
