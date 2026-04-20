import React, { useState, useEffect } from 'react';
import axios from 'axios';

const PendingPrescriptions = () => {
  const [pendingTests, setPendingTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPendingTests = async () => {
      try {
        const response = await axios.get('/api/laboratory/pending-tests');
        setPendingTests(response.data);
        setLoading(false);
      } catch (err) {
        setError('Erreur lors du chargement des prescriptions en attente');
        setLoading(false);
      }
    };

    fetchPendingTests();
  }, []);

  // Ajout d'un bouton de rafraîchissement manuel
  const handleRefresh = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get('/api/laboratory/pending-tests');
      setPendingTests(response.data);
    } catch (err) {
      setError('Erreur lors du chargement des prescriptions en attente');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-lg">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-blue-800">Prescriptions en attente</h2>
        <button
          onClick={handleRefresh}
          className="bg-blue-100 text-blue-700 px-4 py-2 rounded hover:bg-blue-200 text-sm font-medium border border-blue-200"
        >
          Rafraîchir
        </button>
      </div>
      {loading ? (
        <div className="text-center p-4">Chargement...</div>
      ) : error ? (
        <div className="text-red-500 p-4">{error}</div>
      ) : pendingTests.length === 0 ? (
        <div className="text-gray-500 text-center">Aucune prescription en attente</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white">
            <thead className="bg-blue-50">
              <tr>
                <th className="px-6 py-3 border-b border-gray-200 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Patient
                </th>
                <th className="px-6 py-3 border-b border-gray-200 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Type de test
                </th>
                <th className="px-6 py-3 border-b border-gray-200 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Date de prescription
                </th>
                <th className="px-6 py-3 border-b border-gray-200 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Médecin
                </th>
                <th className="px-6 py-3 border-b border-gray-200 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {pendingTests.map((test) => (
                <tr key={test._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="font-medium text-gray-900">{test.patientName}</div>
                    <div className="text-sm text-gray-500">ID: {test.patientId}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-gray-900">
                    {test.testType}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-gray-900">
                    {new Date(test.prescriptionDate).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-gray-900">
                    Dr. {test.doctorName}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button
                      onClick={() => window.location.href = `/laboratory/test/${test._id}`}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium"
                    >
                      Traiter
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default PendingPrescriptions;
