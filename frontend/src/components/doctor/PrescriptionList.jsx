import React, { useEffect, useState } from 'react';
import { doctorAPI } from '../../services/api';

const PrescriptionList = ({ visitId }) => {
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!visitId) return;

    const fetchPrescriptions = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await doctorAPI.getPrescriptions(visitId);
        setPrescriptions(data.prescriptions || []);
      } catch (err) {
        setError('Erreur lors du chargement des prescriptions.');
        console.error('Erreur prescriptions:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchPrescriptions();
  }, [visitId]);

  if (!visitId) return null;

  return (
    <div className="mt-6 p-6 bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl border-l-4 border-purple-400 shadow-lg">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-purple-800 flex items-center gap-2">
          💊 Prescriptions existantes
        </h3>
        {!loading && prescriptions.length > 0 && (
          <div className="bg-purple-100 px-3 py-1 rounded-lg">
            <span className="text-purple-600 font-medium text-sm">{prescriptions.length} prescription(s)</span>
          </div>
        )}
      </div>

      {loading && (
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500"></div>
          <span className="ml-3 text-purple-600">Chargement des prescriptions...</span>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded-lg">
          <div className="flex items-center">
            <span className="text-2xl mr-3">⚠️</span>
            <p className="text-red-700">{error}</p>
          </div>
        </div>
      )}

      {!loading && prescriptions.length === 0 && !error && (
        <div className="text-center py-12">
          <div className="mx-auto w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mb-4">
            <span className="text-purple-400 text-2xl">💊</span>
          </div>
          <p className="text-purple-600 font-medium">Aucune prescription pour cette visite.</p>
          <p className="text-purple-500 text-sm mt-1">Les prescriptions apparaîtront ici une fois créées.</p>
        </div>
      )}

      {!loading && prescriptions.length > 0 && (
        <div className="space-y-4">
          {prescriptions.map((p, index) => (
            <div key={p.id} className="bg-white/80 backdrop-blur-sm p-6 rounded-xl border border-purple-200 shadow-md hover:shadow-lg transition-all duration-200 hover:scale-[1.02]">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-purple-400 to-purple-600 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold text-sm">#{index + 1}</span>
                  </div>
                  <div>
                    <p className="font-bold text-gray-800">Prescription #{p.id}</p>
                    <p className="text-sm text-gray-500">
                      Dr. {p.doctorName || 'Non spécifié'}
                    </p>
                  </div>
                </div>
                <span className={`px-3 py-1 text-xs font-medium rounded-full ${
                  p.status === 'dispensed' ? 'bg-green-100 text-green-800' :
                  p.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-red-100 text-red-800'
                }`}>
                  {p.status === 'dispensed' ? '✅ Dispensée' :
                   p.status === 'pending' ? '⏳ En attente' : '❌ Non disponible'}
                </span>
              </div>

              <div className="bg-purple-50/50 p-4 rounded-lg mb-3">
                <h5 className="font-semibold text-purple-800 mb-2">📋 Prescription :</h5>
                <p className="text-gray-700 leading-relaxed">{p.prescriptionText}</p>
              </div>

              {p.notes && (
                <div className="bg-blue-50/50 p-4 rounded-lg mb-3">
                  <h5 className="font-semibold text-blue-800 mb-2">📝 Notes :</h5>
                  <p className="text-gray-700 leading-relaxed">{p.notes}</p>
                </div>
              )}

              <div className="flex justify-between items-center text-xs text-gray-500 bg-gray-50 p-3 rounded-lg">
                <div>
                  📅 Créée le : {p.createdAt ? new Date(p.createdAt).toLocaleDateString('fr-FR') : '-'}
                </div>
                {p.pharmacistName && (
                  <div>
                    👨‍⚕️ Pharmacien : {p.pharmacistName}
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

export default PrescriptionList;
