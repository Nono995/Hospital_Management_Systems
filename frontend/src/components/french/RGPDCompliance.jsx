import React, { useState, useEffect } from 'react';
import {
  HiShieldCheck,
  HiLockClosed,
  HiEye,
  HiTrash,
  HiDownload,
  HiClipboardCheck,
  HiExclamationCircle
} from 'react-icons/hi';

const RGPDCompliance = ({ patientId }) => {
  const [consentStatus, setConsentStatus] = useState({
    dataProcessing: true,
    medicalResearch: false,
    dataSharing: false,
    marketing: false
  });

  const [dataRequests, setDataRequests] = useState([]);
  const [auditLog, setAuditLog] = useState([]);

  useEffect(() => {
    // Simulation des logs d'audit RGPD
    setAuditLog([
      {
        timestamp: '2024-01-15 14:30:22',
        action: 'Consultation dossier médical',
        user: 'Dr. Martin',
        purpose: 'Consultation médicale',
        dataAccessed: 'Antécédents, allergies, traitements'
      },
      {
        timestamp: '2024-01-15 10:15:45',
        action: 'Modification données patient',
        user: 'Secrétaire Laura',
        purpose: 'Mise à jour coordonnées',
        dataAccessed: 'Adresse, téléphone'
      },
      {
        timestamp: '2024-01-14 16:22:10',
        action: 'Export données patient',
        user: 'Dr. Nono',
        purpose: 'Transfert vers spécialiste',
        dataAccessed: 'Dossier médical complet'
      }
    ]);
  }, [patientId]);

  const handleConsentChange = (type) => {
    setConsentStatus(prev => ({
      ...prev,
      [type]: !prev[type]
    }));
  };

  const handleDataRequest = (type) => {
    const newRequest = {
      id: Date.now(),
      type: type,
      status: 'En cours',
      requestDate: new Date().toLocaleDateString('fr-FR'),
      estimatedCompletion: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString('fr-FR')
    };

    setDataRequests(prev => [...prev, newRequest]);
  };

  return (
    <div className="space-y-6">
      {/* En-tête RGPD */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-xl shadow-lg p-6 text-white">
        <div className="flex items-center space-x-3">
          <HiShieldCheck className="text-3xl" />
          <div>
            <h2 className="text-2xl font-bold">Conformité RGPD</h2>
            <p className="text-blue-100">Protection des données personnelles de santé</p>
          </div>
        </div>
      </div>

      {/* Gestion des Consentements */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex items-center space-x-3 mb-6">
          <HiClipboardCheck className="text-2xl text-green-600" />
          <h3 className="text-xl font-semibold">Gestion des Consentements</h3>
        </div>

        <div className="space-y-4">
          {[
            { key: 'dataProcessing', label: 'Traitement des données médicales', required: true },
            { key: 'medicalResearch', label: 'Participation à la recherche médicale', required: false },
            { key: 'dataSharing', label: 'Partage avec professionnels externes', required: false },
            { key: 'marketing', label: 'Communications marketing', required: false }
          ].map((consent) => (
            <div key={consent.key} className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center space-x-3">
                <div>
                  <div className="font-medium">{consent.label}</div>
                  {consent.required && (
                    <div className="text-sm text-red-600 flex items-center space-x-1">
                      <HiExclamationCircle className="text-xs" />
                      <span>Obligatoire pour les soins</span>
                    </div>
                  )}
                </div>
              </div>

              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={consentStatus[consent.key]}
                  onChange={() => handleConsentChange(consent.key)}
                  disabled={consent.required}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
          ))}
        </div>
      </div>

      {/* Droits du Patient */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex items-center space-x-3 mb-6">
          <HiLockClosed className="text-2xl text-purple-600" />
          <h3 className="text-xl font-semibold">Vos Droits RGPD</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            onClick={() => handleDataRequest('access')}
            className="flex items-center space-x-3 p-4 border-2 border-blue-200 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition-all"
          >
            <HiEye className="text-2xl text-blue-600" />
            <div className="text-left">
              <div className="font-medium">Droit d'accès</div>
              <div className="text-sm text-gray-600">Consulter vos données</div>
            </div>
          </button>

          <button
            onClick={() => handleDataRequest('portability')}
            className="flex items-center space-x-3 p-4 border-2 border-green-200 rounded-lg hover:border-green-400 hover:bg-green-50 transition-all"
          >
            <HiDownload className="text-2xl text-green-600" />
            <div className="text-left">
              <div className="font-medium">Portabilité</div>
              <div className="text-sm text-gray-600">Exporter vos données</div>
            </div>
          </button>

          <button
            onClick={() => handleDataRequest('rectification')}
            className="flex items-center space-x-3 p-4 border-2 border-yellow-200 rounded-lg hover:border-yellow-400 hover:bg-yellow-50 transition-all"
          >
            <HiClipboardCheck className="text-2xl text-yellow-600" />
            <div className="text-left">
              <div className="font-medium">Rectification</div>
              <div className="text-sm text-gray-600">Corriger vos données</div>
            </div>
          </button>

          <button
            onClick={() => handleDataRequest('deletion')}
            className="flex items-center space-x-3 p-4 border-2 border-red-200 rounded-lg hover:border-red-400 hover:bg-red-50 transition-all"
          >
            <HiTrash className="text-2xl text-red-600" />
            <div className="text-left">
              <div className="font-medium">Droit à l'oubli</div>
              <div className="text-sm text-gray-600">Supprimer vos données</div>
            </div>
          </button>
        </div>
      </div>

      {/* Demandes en Cours */}
      {dataRequests.length > 0 && (
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-semibold mb-4">Demandes en Cours</h3>
          <div className="space-y-3">
            {dataRequests.map((request) => (
              <div key={request.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <div className="font-medium">Demande de {request.type}</div>
                  <div className="text-sm text-gray-600">
                    Demandée le {request.requestDate} • Traitement prévu le {request.estimatedCompletion}
                  </div>
                </div>
                <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm">
                  {request.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Journal d'Audit */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-semibold mb-4">Journal d'Audit des Accès</h3>
        <div className="space-y-3">
          {auditLog.map((log, index) => (
            <div key={index} className="flex items-start space-x-4 p-4 border-l-4 border-blue-400 bg-blue-50">
              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <div className="font-medium">{log.action}</div>
                  <div className="text-sm text-gray-500">{log.timestamp}</div>
                </div>
                <div className="text-sm text-gray-600">
                  <div><strong>Utilisateur:</strong> {log.user}</div>
                  <div><strong>Finalité:</strong> {log.purpose}</div>
                  <div><strong>Données consultées:</strong> {log.dataAccessed}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Informations Légales */}
      <div className="bg-gray-50 rounded-xl p-6">
        <h3 className="text-lg font-semibold mb-3">Informations Légales</h3>
        <div className="text-sm text-gray-600 space-y-2">
          <p><strong>Responsable de traitement:</strong> Hôpital Af-MeD</p>
          <p><strong>Délégué à la protection des données:</strong> dpo@af-med.fr</p>
          <p><strong>Finalité du traitement:</strong> Prise en charge médicale et administrative</p>
          <p><strong>Base légale:</strong> Intérêt vital de la personne concernée (Art. 6.1.d RGPD)</p>
          <p><strong>Durée de conservation:</strong> 20 ans après le dernier contact (Code de la santé publique)</p>
        </div>
      </div>
    </div>
  );
};

export default RGPDCompliance;