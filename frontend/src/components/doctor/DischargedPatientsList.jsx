import React, { useState } from 'react';
import DischargedPatientsReport from './DischargedPatientsReport';

const DischargedPatientsList = ({
  dischargedPatients,
  recentlyDischarged,
  onClose,
  onViewBill,
  onViewDetails
}) => {
  const [showReport, setShowReport] = useState(false);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-lg shadow-xl max-w-6xl w-full max-h-[90vh] overflow-y-auto m-4">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
          <div>
            <h3 className="text-xl font-bold text-green-700">
              📋 Patients sortis d'hospitalisation
            </h3>
            {recentlyDischarged && (
              <p className="text-sm text-green-600 mt-1">
                ✅ {recentlyDischarged.patientName} vient d'être sorti avec succès
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl font-bold"
          >
            ×
          </button>
        </div>
        
        <div className="p-6">
          {dischargedPatients.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p className="text-lg">Aucun patient sorti récemment</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Patient
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Service
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Admission
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Sortie
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Durée
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Médecin
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Résumé de sortie
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {dischargedPatients.map(patient => {
                    const isRecent = recentlyDischarged && recentlyDischarged.id === patient.id;
                    const admissionDate = new Date(patient.admissionDate);
                    const dischargeDate = new Date(patient.dischargeDate);
                    const duration = Math.ceil((dischargeDate - admissionDate) / (1000 * 60 * 60 * 24));
                    
                    return (
                      <tr 
                        key={patient.id} 
                        className={`hover:bg-gray-50 ${isRecent ? 'bg-green-50 border-l-4 border-green-400' : ''}`}
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            {isRecent && <span className="text-green-500 mr-2">🎉</span>}
                            <div>
                              <div className="text-sm font-medium text-gray-900">
                                {patient.patientName}
                              </div>
                              <div className="text-sm text-gray-500">
                                #{patient.patientNumber}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {patient.service}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {admissionDate.toLocaleDateString('fr-FR')}
                          <div className="text-xs text-gray-400">
                            {admissionDate.toLocaleTimeString('fr-FR', {hour: '2-digit', minute: '2-digit'})}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {dischargeDate.toLocaleDateString('fr-FR')}
                          <div className="text-xs text-gray-400">
                            {dischargeDate.toLocaleTimeString('fr-FR', {hour: '2-digit', minute: '2-digit'})}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
                            {duration} jour(s)
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          Dr. {patient.doctorName}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500 max-w-xs">
                          <div className="truncate" title={patient.dischargeSummary}>
                            {patient.dischargeSummary || 'Aucun résumé'}
                          </div>
                          {patient.dischargeNotes && (
                            <div className="text-xs text-gray-400 mt-1 truncate" title={patient.dischargeNotes}>
                              Notes: {patient.dischargeNotes}
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                          <button
                            onClick={() => onViewBill(patient)}
                            className="text-blue-600 hover:text-blue-900"
                          >
                            Facture
                          </button>
                          <button
                            onClick={() => onViewDetails(patient)}
                            className="text-green-600 hover:text-green-900"
                          >
                            Détails
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          
          <div className="mt-6 flex justify-between items-center">
            <div className="text-sm text-gray-500">
              <span className="font-medium">Total : {dischargedPatients.length} patient(s) sorti(s)</span>
              {recentlyDischarged && (
                <span className="ml-4 text-green-600">
                  • Dernière sortie : {recentlyDischarged.patientName}
                </span>
              )}
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setShowReport(true)}
                className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
              >
                📊 Rapport détaillé
              </button>
              <button
                onClick={() => window.print()}
                className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
              >
                📄 Imprimer la liste
              </button>
              <button
                onClick={onClose}
                className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Modal du rapport détaillé */}
      {showReport && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black bg-opacity-50">
          <div className="w-full max-w-7xl mx-auto animate-fade-in">
            <DischargedPatientsReport
              dischargedPatients={dischargedPatients}
              onClose={() => setShowReport(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default DischargedPatientsList;
