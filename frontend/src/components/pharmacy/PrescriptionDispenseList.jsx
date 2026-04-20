import React, { useEffect, useState } from 'react';
import {
    HiClipboardList,
    HiCheckCircle,
    HiSearch,
    HiUser,
    HiUserCircle,
    HiCalendar,
    HiDocumentText,
    HiExclamationCircle,
    HiShieldCheck,
    HiX,
    HiCheck
} from 'react-icons/hi';

const TABS = [
  { key: 'pending', label: 'En attente' },
  { key: 'dispensed', label: 'Dispensées' },
];

const PrescriptionDispenseList = ({ onPrescriptionUpdate }) => {
  const [tab, setTab] = useState('pending');
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [dispenseId, setDispenseId] = useState(null);
  const [notes, setNotes] = useState('');
  const [dispenseLoading, setDispenseLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [confirmId, setConfirmId] = useState(null);

  const fetchPrescriptions = () => {
    setLoading(true);
    setError('');
    let url = 'http://localhost:5000/prescriptions';
    if (tab === 'pending') url += '?status=pending';
    if (tab === 'dispensed') url += '?status=dispensed';
    fetch(url, {
      headers: {
        Authorization: `Bearer ${sessionStorage.getItem('token')}`,
      },
    })
      .then(res => res.json())
      .then(data => {
        setPrescriptions(data.prescriptions || []);
      })
      .catch(() => setError('Erreur réseau.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchPrescriptions();
    setSuccess('');
    setError('');
  }, [tab]);

  const handleDispense = async (id) => {
    setDispenseLoading(true);
    setError('');
    setSuccess('');
    try {
      const res = await fetch(`http://localhost:5000/prescriptions/${id}/dispense`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${sessionStorage.getItem('token')}`,
        },
        body: JSON.stringify({ notes }),
      });
      const data = await res.json();
      if (res.ok && data.status === 'success') {
        setSuccess('Prescription dispensée avec succès.');
        setDispenseId(null);
        setNotes('');
        fetchPrescriptions();
        // Appel de la fonction de mise à jour du parent
        if (onPrescriptionUpdate) {
          onPrescriptionUpdate();
        }
      } else {
        setError(data.message || 'Erreur lors de la dispensation.');
      }
    } catch {
      setError('Erreur réseau.');
    } finally {
      setDispenseLoading(false);
      setConfirmId(null);
    }
  };

  const filtered = prescriptions.filter(p =>
    (!search ||
      (p.patientName && p.patientName.toLowerCase().includes(search.toLowerCase())) ||
      (p.doctorName && p.doctorName.toLowerCase().includes(search.toLowerCase()))
    )
  );

  return (
    <div className="space-y-6">
      {/* En-tête avec onglets et recherche */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex space-x-2">
            {TABS.map(t => (
              <button
                key={t.key}
                className={`px-6 py-3 rounded-xl font-medium transition-all duration-200 flex items-center ${
                  tab === t.key 
                    ? 'bg-gradient-to-r from-green-500 to-teal-500 text-white shadow-lg' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
                onClick={() => setTab(t.key)}
              >
                {t.key === 'pending' ? <HiClipboardList className="mr-2" /> : <HiCheckCircle className="mr-2" />}
                {t.label}
              </button>
            ))}
          </div>
          
          <div className="relative">
            <HiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              className="pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent w-full lg:w-80"
              placeholder="Rechercher patient ou médecin..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Messages d'état */}
      {loading && (
        <div className="flex items-center justify-center h-32">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-500"></div>
          <span className="ml-3 text-gray-600">Chargement des prescriptions...</span>
        </div>
      )}
      
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg flex items-center">
          <HiExclamationCircle className="mr-2" />
          {error}
        </div>
      )}
      
      {success && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-lg flex items-center">
          <HiCheckCircle className="mr-2" />
          {success}
        </div>
      )}

      {/* Compteur de résultats */}
      {!loading && !error && (
        <div className="bg-white rounded-xl shadow-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              {tab === 'pending' ? (
                <HiClipboardList className="text-blue-500 mr-2" />
              ) : (
                <HiCheckCircle className="text-green-500 mr-2" />
              )}
              <span className="font-medium text-gray-900">
                {tab === 'pending' ? 'Prescriptions en attente' : 'Prescriptions dispensées'}
              </span>
            </div>
            <span className="bg-gray-100 text-gray-800 px-3 py-1 rounded-full font-medium">
              {filtered.length} {filtered.length > 1 ? 'prescriptions' : 'prescription'}
            </span>
          </div>
        </div>
      )}

      {/* Message si aucune prescription */}
      {!loading && filtered.length === 0 && !error && (
        <div className="text-center py-12 bg-white rounded-xl shadow-lg">
          <HiDocumentText className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">Aucune prescription</h3>
          <p className="mt-1 text-sm text-gray-500">
            {tab === 'pending' 
              ? 'Aucune prescription en attente de dispensation.' 
              : 'Aucune prescription dispensée trouvée.'}
          </p>
        </div>
      )}

      {/* Grille des prescriptions */}
      {!loading && filtered.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filtered.map(p => (
            <div key={p.id} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-200">
              {/* En-tête de la carte */}
              <div className={`p-4 ${p.status === 'pending' ? 'bg-gradient-to-r from-blue-500 to-indigo-500' : 'bg-gradient-to-r from-green-500 to-emerald-500'} text-white`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    {p.status === 'pending' ? (
                      <HiClipboardList className="text-2xl mr-2" />
                    ) : (
                      <HiCheckCircle className="text-2xl mr-2" />
                    )}
                    <div>
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                        p.status === 'pending' 
                          ? 'bg-white/20 text-white' 
                          : 'bg-white/20 text-white'
                      }`}>
                        {p.status === 'pending' ? 'En attente' : 'Dispensée'}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm opacity-90">
                      {new Date(p.createdAt).toLocaleDateString('fr-FR')}
                    </div>
                  </div>
                </div>
              </div>

              {/* Corps de la carte */}
              <div className="p-6 space-y-4">
                {/* Prescription */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-start">
                    <HiDocumentText className="text-gray-400 mt-1 mr-2 flex-shrink-0" />
                    <div>
                      <h4 className="font-medium text-gray-900 mb-1">Prescription</h4>
                      <p className="text-gray-700 text-sm leading-relaxed">
                        {p.prescriptionText || p.prescription}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Informations patient et médecin */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex items-center">
                    <HiUser className="text-blue-500 mr-2" />
                    <div>
                      <p className="text-xs text-gray-500">Patient</p>
                      <p className="font-medium text-gray-900">{p.patientName}</p>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <HiUserCircle className="text-green-500 mr-2" />
                    <div>
                      <p className="text-xs text-gray-500">Médecin</p>
                      <p className="font-medium text-gray-900">{p.doctorName}</p>
                    </div>
                  </div>
                </div>

                {/* Informations de dispensation pour les prescriptions dispensées */}
                {tab === 'dispensed' && (
                  <div className="bg-green-50 rounded-lg p-4">
                    <h4 className="font-medium text-green-900 mb-2 flex items-center">
                      <HiShieldCheck className="mr-2" />
                      Informations de dispensation
                    </h4>
                    <div className="space-y-1 text-sm">
                      <p><span className="text-gray-600">Pharmacien:</span> <span className="font-medium">{p.pharmacistName || 'Non renseigné'}</span></p>
                      <p><span className="text-gray-600">Dispensée le:</span> <span className="font-medium">
                        {p.dispensedAt ? new Date(p.dispensedAt).toLocaleString('fr-FR') : 'Non renseigné'}
                      </span></p>
                      {p.notes && (
                        <p><span className="text-gray-600">Notes:</span> <span className="font-medium">{p.notes}</span></p>
                      )}
                    </div>
                  </div>
                )}

                {/* Actions pour les prescriptions en attente */}
                {tab === 'pending' && (
                  <div className="border-t pt-4">
                    {dispenseId === p.id ? (
                      <form onSubmit={e => { e.preventDefault(); setConfirmId(p.id); }} className="space-y-3">
                        <textarea
                          value={notes}
                          onChange={e => setNotes(e.target.value)}
                          className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-green-500 focus:border-transparent"
                          rows={3}
                          placeholder="Notes de dispensation (optionnel)..."
                        />
                        <div className="flex gap-2">
                          <button 
                            type="button" 
                            className="flex-1 px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors flex items-center justify-center" 
                            onClick={() => setDispenseId(null)} 
                            disabled={dispenseLoading}
                          >
                            <HiX className="mr-1" />
                            Annuler
                          </button>
                          <button 
                            type="submit" 
                            className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center" 
                            disabled={dispenseLoading}
                          >
                            <HiCheck className="mr-1" />
                            {dispenseLoading ? 'Validation...' : 'Valider'}
                          </button>
                        </div>
                      </form>
                    ) : (
                      <button 
                        className="w-full px-4 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 flex items-center justify-center font-medium" 
                        onClick={() => setDispenseId(p.id)}
                      >
                        <HiCheckCircle className="mr-2" />
                        Dispenser cette prescription
                      </button>
                    )}
                  </div>
                )}

                {/* Confirmation de dispensation */}
                {confirmId === p.id && (
                  <div className="bg-yellow-50 border border-yellow-300 rounded-lg p-4">
                    <div className="flex items-center mb-3">
                      <HiExclamationCircle className="text-yellow-600 mr-2" />
                      <h4 className="font-medium text-yellow-900">Confirmer la dispensation</h4>
                    </div>
                    <p className="text-sm text-yellow-800 mb-3">
                      Êtes-vous sûr de vouloir marquer cette prescription comme dispensée ?
                    </p>
                    <div className="flex gap-2">
                      <button 
                        className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center" 
                        onClick={() => handleDispense(p.id)} 
                        disabled={dispenseLoading}
                      >
                        <HiCheck className="mr-1" />
                        Oui, dispenser
                      </button>
                      <button 
                        className="flex-1 px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors flex items-center justify-center" 
                        onClick={() => setConfirmId(null)} 
                        disabled={dispenseLoading}
                      >
                        <HiX className="mr-1" />
                        Annuler
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PrescriptionDispenseList;
