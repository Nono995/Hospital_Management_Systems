import React, { useState, useEffect } from 'react';
import { doctorAPI, hospitalisationAPI } from '../../services/api';
import CareNotesForm from './CareNotesForm';
import CareHistory from './CareHistory';
import HospitalisationBillPrint from '../hospitalisation/HospitalisationBillPrint';
import DischargedPatientsList from './DischargedPatientsList';

const HospitalisationManagement = () => {
  const [hospitalisations, setHospitalisations] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [freeBeds, setFreeBeds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    search: '',
    service: '',
    status: 'active' // 'active' ou 'discharged'
  });

  // État pour le formulaire d'admission
  const [admissionForm, setAdmissionForm] = useState({
    patientId: '',
    service: '',
    roomId: '',
    bedId: '',
    expectedDuration: '',
    notes: '',
    medicalCondition: '',
    specialInstructions: ''
  });

  // États pour la gestion des soins
  const [selectedPatient, setSelectedPatient] = useState(null);

  // Pour rafraîchir l'historique après ajout d'une note
  const [careHistoryRefreshKey, setCareHistoryRefreshKey] = useState(0);

  // Ajout d'un état pour gérer les rafraîchissements des différentes sections
  const [refreshKeys, setRefreshKeys] = useState({
    services: 0,
    notes: 0
  });

  // Nouveaux états pour la gestion de la sortie
  const [showDischargeModal, setShowDischargeModal] = useState(false);
  const [dischargeNotes, setDischargeNotes] = useState('');
  const [dischargeSummary, setDischargeSummary] = useState('');
  const [dischargeLoading, setDischargeLoading] = useState(false);
  const [dischargeError, setDischargeError] = useState('');
  const [dischargeTarget, setDischargeTarget] = useState(null);

  // États pour l'impression
  const [showBillPrint, setShowBillPrint] = useState(false);
  const [selectedHospitalisation, setSelectedHospitalisation] = useState(null);

  // États pour les patients sortis
  const [dischargedPatients, setDischargedPatients] = useState([]);
  const [showDischargedList, setShowDischargedList] = useState(false);
  const [recentlyDischarged, setRecentlyDischarged] = useState(null);

  useEffect(() => {
    fetchAllData();
    fetchDischargedPatients();
    // Rafraîchir les données toutes les 5 minutes
    const interval = setInterval(() => {
      fetchAllData();
      fetchDischargedPatients();
    }, 300000);
    return () => clearInterval(interval);
  }, [filters.status]);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [hospitalisationsData, roomsData, bedsData] = await Promise.all([
        hospitalisationAPI.getAll(),
        doctorAPI.getRooms(),
        doctorAPI.getFreeBeds()
      ]);

      setHospitalisations(hospitalisationsData.hospitalisations || []);
      setRooms(roomsData.rooms || []);
      setFreeBeds(bedsData.beds || []);
      setError('');
    } catch (err) {
      setError('Erreur lors du chargement des données');
      console.error('Erreur:', err);
    } finally {
      setLoading(false);
    }
  };

  // Fonction pour récupérer les patients sortis
  const fetchDischargedPatients = async () => {
    try {
      const data = await hospitalisationAPI.getAll('discharged');
      setDischargedPatients(data.hospitalisations || []);
    } catch (err) {
      console.error("Erreur lors du chargement des patients sortis:", err);
    }
  };

  const handleAdmission = async (e) => {
    e.preventDefault();
    try {
      await doctorAPI.hospitalisePatient(admissionForm);
      fetchAllData();
      setAdmissionForm({
        patientId: '',
        service: '',
        roomId: '',
        bedId: '',
        expectedDuration: '',
        notes: '',
        medicalCondition: '',
        specialInstructions: ''
      });
    } catch (err) {
      setError("Erreur lors de l'admission du patient");
    }
  };

  const filteredHospitalisations = hospitalisations.filter(h => {
    const matchSearch = !filters.search || 
      h.patientName.toLowerCase().includes(filters.search.toLowerCase()) ||
      h.patientNumber.toString().includes(filters.search);
    const matchService = !filters.service || h.service === filters.service;
    // Modifier la logique de filtre pour status
    const matchStatus = filters.status === 'active' 
      ? !h.dischargeDate  // Si filtre actif -> pas de date de sortie
      : !!h.dischargeDate; // Si filtre sorti -> a une date de sortie
    return matchSearch && matchService && matchStatus;
  });

  const handleServiceAdded = () => {
    setRefreshKeys(prev => ({...prev, services: prev.services + 1}));
  };

  const handleNoteAdded = () => {
    setRefreshKeys(prev => ({...prev, notes: prev.notes + 1}));
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold text-blue-800 mb-4">Gestion des Hospitalisations</h2>
        
        {/* Filtres */}
        <div className="flex gap-4 mb-6 flex-wrap">
          <input
            type="text"
            placeholder="Rechercher un patient..."
            value={filters.search}
            onChange={e => setFilters(f => ({ ...f, search: e.target.value }))}
            className="px-4 py-2 border rounded-md"
          />
          <select
            value={filters.service}
            onChange={e => setFilters(f => ({ ...f, service: e.target.value }))}
            className="px-4 py-2 border rounded-md"
          >
            <option value="">Tous les services</option>
            {[...new Set(rooms.map(r => r.service))].map(service => (
              <option key={service} value={service}>{service}</option>
            ))}
          </select>
          <select
            value={filters.status}
            onChange={e => setFilters(f => ({ ...f, status: e.target.value }))}
            className="px-4 py-2 border rounded-md"
          >
            <option value="active">Hospitalisations actives</option>
            <option value="discharged">Patients sortis</option>
          </select>
          <button
            onClick={() => {
              fetchDischargedPatients();
              setShowDischargedList(true);
            }}
            className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 flex items-center gap-2"
          >
            📋 Patients sortis ({dischargedPatients.length})
          </button>
        </div>

        {/* Tableau des hospitalisations */}
        {loading ? (
          <div className="text-center py-4">Chargement...</div>
        ) : error ? (
          <div className="text-red-600 bg-red-50 p-4 rounded-md">{error}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Patient</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Service</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Chambre/Lit</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date d'admission</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Durée</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredHospitalisations.map(hosp => (
                  <tr key={hosp.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-gray-900">{hosp.patientName}</div>
                      <div className="text-sm text-gray-500">#{hosp.patientNumber}</div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">{hosp.service}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {rooms.find(r => r.id === hosp.roomId)?.name} / Lit {hosp.bed}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {new Date(hosp.admissionDate).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {Math.ceil((new Date() - new Date(hosp.admissionDate)) / (1000 * 60 * 60 * 24))} jours
                    </td>
                    <td className="px-6 py-4 text-sm font-medium space-x-2">
                      <button
                        onClick={() => setSelectedPatient(hosp)}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        Détails
                      </button>
                      <button
                        onClick={() => {
                          setSelectedHospitalisation(hosp);
                          setShowBillPrint(true);
                        }}
                        className="text-green-600 hover:text-green-900"
                      >
                        Facture
                      </button>
                      {!hosp.dischargeDate && (
                        <button
                          onClick={() => {
                            setDischargeTarget(hosp);
                            setShowDischargeModal(true);
                            setDischargeNotes('');
                            setDischargeSummary('');
                            setDischargeError('');
                          }}
                          className="text-red-600 hover:text-red-900"
                        >
                          Sortie
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>



      {/* Modal d'admission */}
      {/* À implémenter : Formulaire d'admission détaillé */}

      {/* Détails du patient sélectionné */}
      {selectedPatient && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold">Détails de l'hospitalisation</h3>
              <button
                onClick={() => setSelectedPatient(null)}
                className="text-gray-500 hover:text-gray-700"
              >
                ×
              </button>
            </div>
            {/* Informations du patient */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <h4 className="font-medium mb-2">Patient</h4>
                <p className="text-sm">{selectedPatient.patientName}</p>
                <p className="text-sm text-gray-500">#{selectedPatient.patientNumber}</p>
              </div>
              <div>
                <h4 className="font-medium mb-2">Hospitalisation</h4>
                <p className="text-sm">Service: {selectedPatient.service}</p>
                <p className="text-sm">Date d'admission: {new Date(selectedPatient.admissionDate).toLocaleDateString()}</p>
              </div>
            </div>

            {/* --- Services hospitaliers consommés --- */}
            <HospitalisationServicesSection 
              key={`services-${refreshKeys.services}`}
              hospitalisationId={selectedPatient.id} 
              onServiceAdded={handleServiceAdded}
              admissionDate={selectedPatient.admissionDate} // Passer la date d'admission
            />

            {/* Notes de soins */}
            <div className="mt-6 border-t pt-6">
              <h4 className="font-medium mb-4">Notes de soins</h4>
              <CareHistory 
                hospitalisationId={selectedPatient.id} 
                key={`history-${refreshKeys.notes}`}
              />
              <div className="mt-4">
                <CareNotesForm
                  hospitalisationId={selectedPatient.id}
                  onNoteAdded={handleNoteAdded}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal de sortie d'hospitalisation */}
      {showDischargeModal && dischargeTarget && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-lg p-6 max-w-md w-full relative">
            <button className="absolute top-2 right-2 text-gray-500 hover:text-gray-700" onClick={() => setShowDischargeModal(false)}>×</button>
            <h3 className="text-lg font-bold mb-4 text-red-700">Sortie du patient</h3>
            <div className="mb-4">
              <div className="font-medium mb-1">Patient : <span className="text-gray-700">{dischargeTarget.patientName} (#{dischargeTarget.patientNumber})</span></div>
              <div className="text-sm text-gray-500 mb-2">Service : {dischargeTarget.service}</div>
            </div>
            <form onSubmit={async (e) => {
              e.preventDefault();
              setDischargeLoading(true);
              setDischargeError('');
              try {
                await doctorAPI.dischargePatient(dischargeTarget.id, {
                  notes: dischargeNotes,
                  summary: dischargeSummary
                });

                // Marquer le patient comme récemment sorti
                setRecentlyDischarged(dischargeTarget);

                // Fermer le modal
                setShowDischargeModal(false);
                setDischargeTarget(null);
                setDischargeNotes('');
                setDischargeSummary('');

                // Rafraîchir les données et afficher la liste des sortis
                await fetchAllData();
                await fetchDischargedPatients();
                setShowDischargedList(true);

              } catch (err) {
                setDischargeError("Erreur lors de la sortie du patient");
              } finally {
                setDischargeLoading(false);
              }
            }}>
              <div className="mb-3">
                <label className="block text-sm font-medium mb-1">Résumé de sortie</label>
                <textarea className="w-full border rounded p-2" rows={2} value={dischargeSummary} onChange={e => setDischargeSummary(e.target.value)} placeholder="Résumé médical, prescriptions, recommandations..." />
              </div>
              <div className="mb-3">
                <label className="block text-sm font-medium mb-1">Notes complémentaires</label>
                <textarea className="w-full border rounded p-2" rows={2} value={dischargeNotes} onChange={e => setDischargeNotes(e.target.value)} placeholder="Notes administratives ou autres..." />
              </div>
              {dischargeError && <div className="text-red-600 mb-2">{dischargeError}</div>}
              <div className="flex gap-2 justify-end mt-4">
                <button type="button" className="px-4 py-2 bg-gray-200 rounded" onClick={() => setShowDischargeModal(false)} disabled={dischargeLoading}>Annuler</button>
                <button type="submit" className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700" disabled={dischargeLoading}>{dischargeLoading ? 'Sortie...' : 'Valider la sortie'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal d'impression de facture */}
      {showBillPrint && selectedHospitalisation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-30 print:bg-transparent">
          <div className="w-full max-w-4xl mx-auto animate-fade-in">
            <HospitalisationBillPrint
              hospitalisation={selectedHospitalisation}
              onClose={() => {
                setShowBillPrint(false);
                setSelectedHospitalisation(null);
              }}
            />
          </div>
        </div>
      )}

      {/* Modal liste des patients sortis */}
      {showDischargedList && (
        <DischargedPatientsList
          dischargedPatients={dischargedPatients}
          recentlyDischarged={recentlyDischarged}
          onClose={() => {
            setShowDischargedList(false);
            setRecentlyDischarged(null);
          }}
          onViewBill={(patient) => {
            setSelectedHospitalisation(patient);
            setShowBillPrint(true);
          }}
          onViewDetails={(patient) => {
            setSelectedPatient(patient);
          }}
        />
      )}
    </div>
  );
};

// --- Composant pour la gestion des services hospitaliers ---
function HospitalisationServicesSection({ hospitalisationId, onServiceAdded, admissionDate }) {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [allServices, setAllServices] = useState([]);
  const [selectedServiceId, setSelectedServiceId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState('');

  useEffect(() => {
    if (!hospitalisationId) {
      setError('ID hospitalisation invalide');
      return;
    }
    
    const loadData = async () => {
      try {
        setLoading(true);
        await Promise.all([
          fetchServices(),
          fetchAllHospitalisationServices()
        ]);
      } catch (err) {
        setError(err.message || 'Erreur lors du chargement des données');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [hospitalisationId]);

  const fetchServices = async () => {
    if (!hospitalisationId) return; // Sécurité supplémentaire
    setLoading(true);
    try {
      const data = await doctorAPI.getHospitalisationServices(hospitalisationId);
      setServices(data.items || []);
      setError('');
    } catch (err) {
      setError("Erreur lors du chargement des services facturés");
    } finally {
      setLoading(false);
    }
  };

  const fetchAllHospitalisationServices = async () => {
    try {
      // Récupérer la liste des services depuis la table hospitalisation_services
      const data = await doctorAPI.getHospitalisationServicesCatalogue();
      setAllServices(data.services || []);
    } catch (err) {
      console.error("Erreur lors du chargement du catalogue:", err);
      // Pas bloquant mais on peut logger l'erreur
    }
  };

  const handleAddService = async (e) => {
    e.preventDefault();
    if (!selectedServiceId || quantity < 1) return;
    setAdding(true);
    setAddError('');
    try {
      await doctorAPI.addHospitalisationService(hospitalisationId, {
        service_id: selectedServiceId,
        quantity: quantity
      });
      setSelectedServiceId('');
      setQuantity(1);
      await fetchServices(); // Refresh services after addition
      if (typeof onServiceAdded === 'function') onServiceAdded(); // Notify parent if needed
    } catch (err) {
      setAddError("Erreur lors de l'ajout du service");
    } finally {
      setAdding(false);
    }
  };

  function groupServicesByDay(services, admissionDate) {
    if (!admissionDate) return {};
    const admission = new Date(admissionDate);
    // Grouper par date (YYYY-MM-DD)
    const grouped = {};
    services.forEach(s => {
      const d = new Date(s.created_at);
      // Calcul du numéro de jour (Jour 1 = admission)
      const dayNum = Math.floor((d - admission) / (1000 * 60 * 60 * 24)) + 1;
      const key = `${dayNum}|${d.toLocaleDateString('fr-FR')}`;
      if (!grouped[key]) grouped[key] = []; 
      grouped[key].push(s);
    });
    return grouped;
  }

  // Remplace le rendu du tableau par un affichage groupé par jour
  const grouped = groupServicesByDay(services, admissionDate);
  // Calcul du total général
  const totalGeneral = services.reduce((sum, s) => sum + (s.total_price || 0), 0);
  return (
    <div className="mb-6">
      <h4 className="font-medium mb-2">Services hospitaliers consommés</h4>
      {loading ? (
        <div>Chargement...</div>
      ) : error ? (
        <div className="text-red-600">{error}</div>
      ) : (
        Object.keys(grouped).length === 0 ? (
          <div className="text-center p-2">Aucun service facturé</div>
        ) : (
          <>
            {Object.entries(grouped).map(([key, dayServices]) => {
              const [dayNum, dateStr] = key.split('|');
              const totalJour = dayServices.reduce((sum, s) => sum + (s.total_price || 0), 0);
              return (
                <div key={key} className="mb-4">
                  <div className="font-semibold text-blue-700 mb-1">Jour {dayNum} ({dateStr})</div>
                  <table className="w-full text-sm border mb-2">
                    <thead>
                      <tr className="bg-gray-100">
                        <th className="p-2">Service</th>
                        <th className="p-2">Qté</th>
                        <th className="p-2">Prix unitaire</th>
                        <th className="p-2">Total</th>
                        <th className="p-2">Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dayServices.map(s => (
                        <tr key={s.id}>
                          <td className="p-2">{s.service_name || s.description || '-'}</td>
                          <td className="p-2">{s.quantity}</td>
                          <td className="p-2">{s.unit_price} FCFA</td>
                          <td className="p-2">{s.total_price} FCFA</td>
                          <td className="p-2">{s.created_at ? new Date(s.created_at).toLocaleString() : '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="text-right font-bold text-blue-900 mb-2">Total jour : {totalJour.toLocaleString()} FCFA</div>
                </div>
              );
            })}
            <div className="text-right font-bold text-lg text-green-700 border-t pt-2">Total général : {totalGeneral.toLocaleString()} FCFA</div>
          </>
        )
      )}
      <form className="flex gap-2 items-center mt-2" onSubmit={handleAddService}>
        <select
          value={selectedServiceId}
          onChange={e => setSelectedServiceId(e.target.value)}
          className="p-2 border rounded w-2/3"
        >
          <option value="">Sélectionner un service...</option>
          {allServices
            .filter(service => !services.find(s => s.service_id === service.id))
            .map(service => (
              <option key={service.id} value={service.id}>
                {service.name} ({service.price} FCFA)
              </option>
          ))}
        </select>
        <input
          type="number"
          min="1"
          value={quantity}
          onChange={e => setQuantity(Number(e.target.value))}
          className="p-2 border rounded w-20"
          placeholder="Qté"
        />
        <button
          type="submit"
          className="px-3 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          disabled={adding}
        >
          {adding ? 'Ajout...' : 'Ajouter'}
        </button>
      </form>
      {addError && <div className="text-red-600 mt-1">{addError}</div>}
    </div>
  );
}



export default HospitalisationManagement;