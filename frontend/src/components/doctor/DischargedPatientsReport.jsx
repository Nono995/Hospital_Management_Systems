import React from 'react';

const DischargedPatientsReport = ({ dischargedPatients, onClose }) => {
  const today = new Date();
  const formatDate = (date) => new Date(date).toLocaleDateString('fr-FR');
  const formatDateTime = (date) => new Date(date).toLocaleString('fr-FR');

  const calculateStats = () => {
    const totalPatients = dischargedPatients.length;
    const totalDays = dischargedPatients.reduce((sum, patient) => {
      const admission = new Date(patient.admissionDate);
      const discharge = new Date(patient.dischargeDate);
      return sum + Math.ceil((discharge - admission) / (1000 * 60 * 60 * 24));
    }, 0);
    const averageStay = totalPatients > 0 ? (totalDays / totalPatients).toFixed(1) : 0;

    const serviceStats = dischargedPatients.reduce((acc, patient) => {
      acc[patient.service] = (acc[patient.service] || 0) + 1;
      return acc;
    }, {});

    return { totalPatients, totalDays, averageStay, serviceStats };
  };

  const stats = calculateStats();

  return (
    <div className="discharged-patients-report bg-white p-8 rounded-2xl shadow-2xl max-w-6xl mx-auto border border-blue-300 print:shadow-none print:border-0 print:p-0 font-sans relative">
      {/* En-tête */}
      <div className="text-center border-b-2 border-blue-200 pb-6 mb-8">
        <h1 className="text-3xl font-extrabold text-blue-800 tracking-wide mb-2">
          RAPPORT DES PATIENTS SORTIS
        </h1>
        <div className="text-lg text-blue-600 font-semibold">Af-MeD Hospital</div>
        <div className="text-sm text-gray-500 mt-2">
          Généré le {formatDateTime(today)}
        </div>
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-blue-600 text-2xl font-bold print:hidden"
          title="Fermer"
        >×</button>
      </div>

      {/* Statistiques générales */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-blue-50 p-4 rounded-lg text-center">
          <div className="text-2xl font-bold text-blue-800">{stats.totalPatients}</div>
          <div className="text-sm text-blue-600">Patients sortis</div>
        </div>
        <div className="bg-green-50 p-4 rounded-lg text-center">
          <div className="text-2xl font-bold text-green-800">{stats.totalDays}</div>
          <div className="text-sm text-green-600">Jours d'hospitalisation</div>
        </div>
        <div className="bg-yellow-50 p-4 rounded-lg text-center">
          <div className="text-2xl font-bold text-yellow-800">{stats.averageStay}</div>
          <div className="text-sm text-yellow-600">Durée moyenne (jours)</div>
        </div>
        <div className="bg-purple-50 p-4 rounded-lg text-center">
          <div className="text-2xl font-bold text-purple-800">{Object.keys(stats.serviceStats).length}</div>
          <div className="text-sm text-purple-600">Services concernés</div>
        </div>
      </div>

      {/* Répartition par service */}
      <div className="mb-8">
        <h2 className="text-xl font-bold text-blue-700 mb-4">Répartition par service</h2>
        <div className="bg-gray-50 p-4 rounded-lg">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Object.entries(stats.serviceStats).map(([service, count]) => (
              <div key={service} className="text-center">
                <div className="text-lg font-bold text-gray-800">{count}</div>
                <div className="text-sm text-gray-600">{service}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Liste détaillée */}
      <div className="mb-8">
        <h2 className="text-xl font-bold text-blue-700 mb-4">Liste détaillée des patients</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  #
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Patient
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Service
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Admission
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Sortie
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Durée
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Médecin
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {dischargedPatients.map((patient, index) => {
                const admissionDate = new Date(patient.admissionDate);
                const dischargeDate = new Date(patient.dischargeDate);
                const duration = Math.ceil((dischargeDate - admissionDate) / (1000 * 60 * 60 * 24));
                
                return (
                  <tr key={patient.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm text-gray-500">
                      {index + 1}
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-sm font-medium text-gray-900">
                        {patient.patientName}
                      </div>
                      <div className="text-sm text-gray-500">
                        #{patient.patientNumber}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">
                      {patient.service}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">
                      {formatDate(patient.admissionDate)}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">
                      {formatDate(patient.dischargeDate)}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">
                      <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
                        {duration} jour(s)
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">
                      Dr. {patient.doctorName}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Résumé de sortie (si disponible) */}
      {dischargedPatients.some(p => p.dischargeSummary) && (
        <div className="mb-8">
          <h2 className="text-xl font-bold text-blue-700 mb-4">Résumés de sortie</h2>
          <div className="space-y-4">
            {dischargedPatients
              .filter(p => p.dischargeSummary)
              .map(patient => (
                <div key={patient.id} className="bg-gray-50 p-4 rounded-lg">
                  <div className="font-semibold text-gray-800 mb-2">
                    {patient.patientName} - {patient.service}
                  </div>
                  <div className="text-sm text-gray-600">
                    {patient.dischargeSummary}
                  </div>
                  {patient.dischargeNotes && (
                    <div className="text-xs text-gray-500 mt-2">
                      Notes: {patient.dischargeNotes}
                    </div>
                  )}
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Pied de page */}
      <div className="border-t border-gray-200 pt-6 mt-8">
        <div className="flex justify-between items-center">
          <div>
            <p className="text-sm text-gray-600">Rapport généré par le système Af-MeD</p>
            <p className="text-xs text-gray-500">Date d'impression : {formatDateTime(today)}</p>
          </div>
          <div className="text-right">
            <p className="text-sm font-semibold text-gray-700">Service médical</p>
            <p className="text-xs text-gray-500">Af-MeD Hospital</p>
          </div>
        </div>
      </div>

      {/* Bouton d'impression */}
      <button
        onClick={() => window.print()}
        className="fixed bottom-8 right-8 bg-blue-600 text-white px-6 py-3 rounded-lg shadow-lg hover:bg-blue-700 print:hidden"
      >
        🖨️ Imprimer le rapport
      </button>
    </div>
  );
};

export default DischargedPatientsReport;
