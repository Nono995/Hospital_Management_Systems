import React, { useState, useEffect } from 'react';
import { doctorAPI } from '../../services/api';

const HospitalisationForm = ({ patient, onClose, onSuccess }) => {
  const [form, setForm] = useState({
    service: '',
    roomId: '',
    bedId: '',
    notes: '',
    expectedDuration: '',
    medicalCondition: '',
    specialInstructions: ''
  });

  const [rooms, setRooms] = useState([]);
  const [freeBeds, setFreeBeds] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [hospitalisationServices, setHospitalisationServices] = useState([]);
  const [selectedServiceId, setSelectedServiceId] = useState('');
  const [serviceQuantity, setServiceQuantity] = useState(1);
  const [addedServices, setAddedServices] = useState([]);

  // Liste des services spécialisés disponibles
  const specializedServices = [
    'Cardiologie',
    'Radiologie',
    'Pédiatrie',
    'Gynécologie',
    'Psychiatrie',
    'Dermatologie',
    'Ophtalmologie',
    'Orthopédie',
    'Neurologie',
    'Pneumologie',
    'Réanimation',
    'Chirurgie Générale'
  ];

  useEffect(() => {
    loadRoomsAndBeds();
    loadHospitalisationServices();
  }, []);

  const loadRoomsAndBeds = async () => {
    try {
      const [roomsData, bedsData] = await Promise.all([
        doctorAPI.getRooms(),
        doctorAPI.getFreeBeds()
      ]);
      setRooms(roomsData.rooms || []);
      setFreeBeds(bedsData.beds || []);
    } catch (err) {
      setError('Erreur lors du chargement des chambres et lits');
    }
  };

  const loadHospitalisationServices = async () => {
    try {
      const data = await doctorAPI.getHospitalisationServices();
      setHospitalisationServices(data.services || []);
    } catch (err) {
      setError("Erreur lors du chargement des services d'hospitalisation");
    }
  };

  const handleAddService = (e) => {
    e.preventDefault();
    if (!selectedServiceId || serviceQuantity < 1) return;
    const service = hospitalisationServices.find(s => String(s.id) === String(selectedServiceId));
    if (!service) return;
    // Empêcher les doublons
    if (addedServices.some(s => s.id === service.id)) return;
    setAddedServices([...addedServices, { ...service, quantity: serviceQuantity }]);
    setSelectedServiceId('');
    setServiceQuantity(1);
  };

  const handleRemoveService = (id) => {
    setAddedServices(addedServices.filter(s => s.id !== id));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Validation client avant envoi pour éviter les 400 côté serveur
    if (!form.roomId || !form.bedId) {
      setError('Veuillez sélectionner une chambre et un lit avant de confirmer l\'hospitalisation');
      return;
    }

    if (!form.service || !form.expectedDuration || !form.medicalCondition) {
      setError('Veuillez remplir tous les champs obligatoires du formulaire');
      return;
    }

    setLoading(true);
    setError('');

    try {
      console.log('🏥 Début hospitalisation...');
      console.log('📋 Données patient:', patient);
      console.log('📋 Données formulaire:', form);
      console.log('📋 Services ajoutés:', addedServices);

      const hospitalisationData = {
        visitId: patient.visitId,
        ...form,
        services: addedServices.map(s => ({ id: s.id, quantity: s.quantity }))
      };

      console.log('📤 Données envoyées:', hospitalisationData);

      const response = await doctorAPI.hospitalisePatient(hospitalisationData);

      console.log('📡 Réponse reçue:', response);

      if (response.status === 'success') {
        console.log('✅ Hospitalisation réussie');
        onSuccess();
        onClose();
      } else {
        console.log('❌ Échec hospitalisation:', response.message);
        setError(response.message || "Erreur lors de l'hospitalisation");
      }
    } catch (err) {
      console.error('💥 Erreur hospitalisation:', err);
      console.error('💥 Stack trace:', err.stack);
      console.error('💥 Response:', err.response);

      // Afficher plus de détails sur l'erreur
      let errorMessage = "Une erreur est survenue lors de l'hospitalisation";

      if (err.response) {
        // Erreur HTTP avec réponse du serveur
        console.error('💥 Status:', err.response.status);
        console.error('💥 Data:', err.response.data);

        if (err.response.status === 400) {
          errorMessage = err.response.data?.message || "Données invalides";
        } else if (err.response.status === 403) {
          errorMessage = "Accès non autorisé";
        } else if (err.response.status === 500) {
          errorMessage = "Erreur serveur interne";
        } else {
          errorMessage = err.response.data?.message || `Erreur ${err.response.status}`;
        }
      } else if (err.request) {
        // Erreur réseau
        console.error('💥 Request:', err.request);
        errorMessage = "Erreur de connexion au serveur";
      } else {
        // Autre erreur
        errorMessage = err.message || "Erreur inconnue";
      }

      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 overflow-y-auto h-full w-full flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-3xl shadow-2xl max-w-5xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        {/* En-tête moderne avec gradient */}
        <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 p-8 rounded-t-3xl">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <div className="bg-white bg-opacity-20 p-3 rounded-2xl backdrop-blur-sm">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <div>
                <h2 className="text-3xl font-bold text-white mb-1">Admission Hospitalière</h2>
                <p className="text-blue-100">Formulaire d'hospitalisation du patient</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="bg-white bg-opacity-20 hover:bg-opacity-30 text-white rounded-full p-3 transition-all duration-200 backdrop-blur-sm"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Informations patient - Design moderne */}
        <div className="p-8 bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-gray-100">
          <div className="flex items-center space-x-6">
            <div className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white rounded-2xl w-16 h-16 flex items-center justify-center shadow-lg">
              <span className="font-bold text-2xl">
                {patient.name ? patient.name.charAt(0).toUpperCase() : 'P'}
              </span>
            </div>
            <div className="flex-1">
              <h3 className="text-2xl font-bold text-gray-900 mb-2">{patient.name}</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white rounded-xl p-4 shadow-sm">
                  <div className="text-sm text-gray-500 mb-1">Numéro Patient</div>
                  <div className="font-bold text-blue-600">{patient.patientNumber}</div>
                </div>
                <div className="bg-white rounded-xl p-4 shadow-sm">
                  <div className="text-sm text-gray-500 mb-1">Service Initial</div>
                  <div className="font-semibold text-gray-900">{patient?.serviceName || 'Non défini'}</div>
                </div>
                <div className="bg-white rounded-xl p-4 shadow-sm">
                  <div className="text-sm text-gray-500 mb-1">Statut</div>
                  <span className="inline-flex items-center px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                    <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    Payé
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <form id="hospitalisation-form" onSubmit={handleSubmit} className="p-8 space-y-8">
          {/* Section 1: Service et Hébergement */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-6 border border-blue-100">
            <div className="flex items-center space-x-3 mb-6">
              <div className="bg-blue-500 text-white rounded-xl p-2">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900">Service et Hébergement</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-3">
                  Service d'hospitalisation*
                </label>
                <select
                  value={form.service}
                  onChange={(e) => setForm({ ...form, service: e.target.value })}
                  className="w-full p-4 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white shadow-sm"
                  required
                >
                  <option value="">Sélectionner un service...</option>
                  {specializedServices.map(service => (
                    <option key={service} value={service}>
                      {service}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-3">
                  Durée prévue (en jours)*
                </label>
                <input
                  type="number"
                  min="1"
                  value={form.expectedDuration}
                  onChange={(e) => setForm({ ...form, expectedDuration: e.target.value })}
                  className="w-full p-4 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white shadow-sm"
                  placeholder="Nombre de jours"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-3">
                  Chambre*
                </label>
                <select
                  value={form.roomId}
                  onChange={(e) => {
                    setForm({ ...form, roomId: e.target.value, bedId: '' });
                  }}
                  className="w-full p-4 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white shadow-sm"
                  required
                >
                  <option value="">Sélectionner une chambre...</option>
                  {rooms.map(room => (
                    <option key={room.id} value={room.id}>
                      {room.name} ({room.service})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-3">
                  Lit*
                </label>
                <select
                  value={form.bedId}
                  onChange={(e) => setForm({ ...form, bedId: e.target.value })}
                  className="w-full p-4 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white shadow-sm disabled:bg-gray-100 disabled:cursor-not-allowed"
                  required
                  disabled={!form.roomId}
                >
                  <option value="">Sélectionner un lit...</option>
                  {freeBeds
                    .filter(bed => String(bed.roomId) === String(form.roomId))
                    .map(bed => (
                      <option key={bed.id} value={bed.id}>
                        Lit {bed.bedNumber}
                      </option>
                    ))}
                </select>
              </div>
            </div>
          </div>

          {/* Section 2: Informations Médicales */}
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl p-6 border border-green-100">
            <div className="flex items-center space-x-3 mb-6">
              <div className="bg-green-500 text-white rounded-xl p-2">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900">Informations Médicales</h3>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-3">
                  État médical*
                </label>
                <textarea
                  value={form.medicalCondition}
                  onChange={(e) => setForm({ ...form, medicalCondition: e.target.value })}
                  className="w-full p-4 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-green-500 focus:border-green-500 transition-all duration-200 bg-white shadow-sm resize-none"
                  rows="4"
                  placeholder="Décrivez l'état médical du patient, diagnostic principal, symptômes..."
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-3">
                    Instructions spéciales
                  </label>
                  <textarea
                    value={form.specialInstructions}
                    onChange={(e) => setForm({ ...form, specialInstructions: e.target.value })}
                    className="w-full p-4 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-green-500 focus:border-green-500 transition-all duration-200 bg-white shadow-sm resize-none"
                    rows="4"
                    placeholder="Instructions particulières pour les soins, régime alimentaire, précautions..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-3">
                    Notes additionnelles
                  </label>
                  <textarea
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    className="w-full p-4 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-green-500 focus:border-green-500 transition-all duration-200 bg-white shadow-sm resize-none"
                    rows="4"
                    placeholder="Observations complémentaires, historique médical pertinent..."
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Services Hospitaliers */}
          <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl p-6 border border-purple-100">
            <div className="flex items-center space-x-3 mb-6">
              <div className="bg-purple-500 text-white rounded-xl p-2">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900">Services Hospitaliers Additionnels</h3>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-6">
              <label className="block text-sm font-bold text-gray-700 mb-4">
                Ajouter un service hospitalier
              </label>
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                <div className="md:col-span-7">
                  <label className="block text-xs text-gray-500 mb-2">Service</label>
                  <select
                    value={selectedServiceId}
                    onChange={e => setSelectedServiceId(e.target.value)}
                    className="w-full p-3 border-2 border-gray-200 rounded-lg focus:ring-4 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200 bg-white shadow-sm"
                  >
                    <option value="">Sélectionner un service...</option>
                    {hospitalisationServices.map(service => (
                      <option key={service.id} value={service.id}>
                        {service.name} ({service.price.toLocaleString()} FCFA)
                      </option>
                    ))}
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs text-gray-500 mb-2">Quantité</label>
                  <input
                    type="number"
                    min="1"
                    value={serviceQuantity}
                    onChange={e => setServiceQuantity(Number(e.target.value))}
                    className="w-full p-3 border-2 border-gray-200 rounded-lg focus:ring-4 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200 bg-white shadow-sm text-center"
                    placeholder="1"
                  />
                </div>
                <div className="md:col-span-3">
                  <button
                    type="button"
                    onClick={handleAddService}
                    className="w-full px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all duration-200 font-medium shadow-lg transform hover:scale-105"
                  >
                    <svg className="w-5 h-5 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                    Ajouter
                  </button>
                </div>
              </div>
            </div>

            {addedServices.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white p-4">
                  <h4 className="font-bold text-lg">Services Sélectionnés</h4>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Service</th>
                        <th className="px-6 py-4 text-center text-xs font-bold text-gray-700 uppercase tracking-wider">Qté</th>
                        <th className="px-6 py-4 text-right text-xs font-bold text-gray-700 uppercase tracking-wider">Prix unitaire</th>
                        <th className="px-6 py-4 text-right text-xs font-bold text-gray-700 uppercase tracking-wider">Total</th>
                        <th className="px-6 py-4 text-center text-xs font-bold text-gray-700 uppercase tracking-wider">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {addedServices.map(s => (
                        <tr key={s.id} className="hover:bg-gray-50 transition-colors duration-150">
                          <td className="px-6 py-4 text-sm font-medium text-gray-900">{s.name}</td>
                          <td className="px-6 py-4 text-sm text-gray-700 text-center">{s.quantity}</td>
                          <td className="px-6 py-4 text-sm text-gray-700 text-right">{s.price.toLocaleString()} FCFA</td>
                          <td className="px-6 py-4 text-sm font-bold text-gray-900 text-right">{(s.price * s.quantity).toLocaleString()} FCFA</td>
                          <td className="px-6 py-4 text-center">
                            <button
                              type="button"
                              onClick={() => handleRemoveService(s.id)}
                              className="text-red-600 hover:text-red-800 hover:bg-red-50 p-2 rounded-lg transition-all duration-200"
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-gray-50">
                      <tr>
                        <td colSpan="3" className="px-6 py-4 text-sm font-bold text-gray-900 text-right">Total Général:</td>
                        <td className="px-6 py-4 text-lg font-bold text-purple-600 text-right">
                          {addedServices.reduce((total, s) => total + (s.price * s.quantity), 0).toLocaleString()} FCFA
                        </td>
                        <td></td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            )}
          </div>

          {/* Message d'erreur */}
          {error && (
            <div className="bg-gradient-to-r from-red-50 to-pink-50 border-l-4 border-red-500 rounded-xl p-6">
              <div className="flex items-center space-x-3">
                <div className="bg-red-500 text-white rounded-full p-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <h4 className="font-bold text-red-800">Erreur</h4>
                  <p className="text-red-700">{error}</p>
                </div>
              </div>
            </div>
          )}
        </form>

        {/* Boutons d'action - Footer fixe */}
        <div className="bg-gray-50 px-8 py-6 rounded-b-3xl border-t border-gray-100">
          <div className="flex justify-between items-center">
            <div className="text-sm text-gray-600">
              <span className="font-medium">Patient:</span> {patient.name} •
              <span className="font-medium"> N°:</span> {patient.patientNumber}
            </div>
            <div className="flex gap-4">
              <button
                type="button"
                onClick={onClose}
                className="px-8 py-3 text-gray-700 bg-white border-2 border-gray-300 rounded-xl hover:bg-gray-50 hover:border-gray-400 transition-all duration-200 font-medium shadow-sm"
                disabled={loading}
              >
                <svg className="w-5 h-5 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
                Annuler
              </button>
              <button
                type="submit"
                form="hospitalisation-form"
                onClick={handleSubmit}
                className="px-8 py-3 text-white bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 rounded-xl hover:from-blue-700 hover:via-indigo-700 hover:to-purple-700 transition-all duration-200 font-bold shadow-lg transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <svg className="w-5 h-5 inline mr-2 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    Hospitalisation en cours...
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                    Confirmer l'Hospitalisation
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HospitalisationForm;