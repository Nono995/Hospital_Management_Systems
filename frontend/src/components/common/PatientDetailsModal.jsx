import React, { useState, useEffect } from 'react';
import {
    HiX,
    HiUser,
    HiPhone,
    HiCalendar,
    HiClipboardList,
    HiCurrencyDollar,
    HiClock,
    HiHeart,
    HiDocumentText,
    HiPrinter,
    HiDownload,
    HiEye,
    HiPencil,
    HiExclamation
} from 'react-icons/hi';

const PatientDetailsModal = ({ patient, isOpen, onClose, onAction }) => {
    const [activeTab, setActiveTab] = useState('info');
    const [loading, setLoading] = useState(false);

    if (!isOpen || !patient) return null;

    const calculateAge = (dateOfBirth) => {
        if (!dateOfBirth) return 'N/A';
        const today = new Date();
        const birth = new Date(dateOfBirth);
        const age = Math.floor((today - birth) / (365.25 * 24 * 60 * 60 * 1000));
        return age;
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'completed': return 'bg-green-100 text-green-800';
            case 'with_doctor': return 'bg-blue-100 text-blue-800';
            case 'paid': return 'bg-purple-100 text-purple-800';
            case 'partial_paid': return 'bg-orange-100 text-orange-800';
            case 'registered': return 'bg-yellow-100 text-yellow-800';
            case 'cancelled': return 'bg-red-100 text-red-800';
            case 'hospitalized': return 'bg-indigo-100 text-indigo-800';
            case 'discharged': return 'bg-emerald-100 text-emerald-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const getStatusText = (status) => {
        switch (status) {
            case 'completed': return 'Consultation terminée';
            case 'with_doctor': return 'Chez le médecin';
            case 'paid': return 'Hospitalisation payée';
            case 'partial_paid': return 'Hospitalisation partiellement payée';
            case 'registered': return 'En attente de consultation';
            case 'cancelled': return 'Annulé';
            case 'hospitalized': return 'Hospitalisé';
            case 'discharged': return 'Sorti d\'hospitalisation';
            default: return status;
        }
    };

    const getPriorityColor = (priority) => {
        switch (priority) {
            case 'Urgente': return 'bg-red-100 text-red-800 border-red-200';
            case 'Haute': return 'bg-orange-100 text-orange-800 border-orange-200';
            case 'Moyenne': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
            default: return 'bg-green-100 text-green-800 border-green-200';
        }
    };

    const handleAction = (actionType) => {
        if (onAction) {
            onAction(actionType, patient);
        }
    };

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                {/* Overlay */}
                <div 
                    className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"
                    onClick={onClose}
                ></div>

                {/* Modal */}
                <div className="inline-block align-bottom bg-white rounded-2xl text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-4xl sm:w-full">
                    {/* En-tête */}
                    <div className="bg-gradient-to-r from-green-500 to-emerald-500 px-6 py-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                                <div className="h-12 w-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                                    <span className="text-white font-bold text-lg">
                                        {patient.name?.charAt(0)?.toUpperCase() || 'P'}
                                    </span>
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-white">{patient.name}</h3>
                                    <p className="text-green-100">{patient.patientNumber}</p>
                                </div>
                            </div>
                            <button
                                onClick={onClose}
                                className="p-2 bg-white/20 backdrop-blur-sm rounded-xl hover:bg-white/30 transition-all duration-200"
                            >
                                <HiX className="h-6 w-6 text-white" />
                            </button>
                        </div>
                    </div>

                    {/* Navigation des onglets */}
                    <div className="bg-gray-50 px-6 py-3">
                        <div className="flex space-x-4">
                            <button
                                onClick={() => setActiveTab('info')}
                                className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                                    activeTab === 'info'
                                        ? 'bg-green-500 text-white'
                                        : 'text-gray-600 hover:bg-green-100'
                                }`}
                            >
                                <HiUser className="inline mr-2" />
                                Informations
                            </button>
                            <button
                                onClick={() => setActiveTab('medical')}
                                className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                                    activeTab === 'medical'
                                        ? 'bg-green-500 text-white'
                                        : 'text-gray-600 hover:bg-green-100'
                                }`}
                            >
                                <HiHeart className="inline mr-2" />
                                Médical
                            </button>
                            <button
                                onClick={() => setActiveTab('payment')}
                                className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                                    activeTab === 'payment'
                                        ? 'bg-green-500 text-white'
                                        : 'text-gray-600 hover:bg-green-100'
                                }`}
                            >
                                <HiCurrencyDollar className="inline mr-2" />
                                Paiement
                            </button>
                        </div>
                    </div>

                    {/* Contenu des onglets */}
                    <div className="px-6 py-6 max-h-96 overflow-y-auto">
                        {activeTab === 'info' && (
                            <div className="space-y-6">
                                {/* Informations personnelles */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-4">
                                        <h4 className="font-semibold text-gray-900 flex items-center">
                                            <HiUser className="mr-2 text-green-500" />
                                            Informations personnelles
                                        </h4>
                                        <div className="space-y-2">
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Âge:</span>
                                                <span className="font-medium">{patient.age || calculateAge(patient.dateOfBirth)} ans</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Téléphone:</span>
                                                <span className="font-medium">{patient.phone || 'Non renseigné'}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Adresse:</span>
                                                <span className="font-medium">{patient.address || 'Non renseignée'}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <h4 className="font-semibold text-gray-900 flex items-center">
                                            <HiClipboardList className="mr-2 text-green-500" />
                                            Statut actuel
                                        </h4>
                                        <div className="space-y-2">
                                            <div className="flex justify-between items-center">
                                                <span className="text-gray-600">Statut:</span>
                                                <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(patient.status)}`}>
                                                    {getStatusText(patient.status)}
                                                </span>
                                            </div>
                                            <div className="flex justify-between items-center">
                                                <span className="text-gray-600">Priorité:</span>
                                                <span className={`px-2 py-1 text-xs font-semibold rounded-full border ${getPriorityColor(patient.priority)}`}>
                                                    {patient.priority || 'Normale'}
                                                </span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Service:</span>
                                                <span className="font-medium">{patient.serviceName || 'Non spécifié'}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Temps d'attente:</span>
                                                <span className="font-medium">{patient.waitTime || 'N/A'}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'medical' && (
                            <div className="space-y-6">
                                <h4 className="font-semibold text-gray-900 flex items-center">
                                    <HiHeart className="mr-2 text-green-500" />
                                    Informations médicales
                                </h4>
                                <div className="bg-gray-50 p-4 rounded-lg">
                                    <p className="text-gray-600 text-center">
                                        Les informations médicales détaillées seront disponibles après la consultation.
                                    </p>
                                </div>
                            </div>
                        )}

                        {activeTab === 'payment' && (
                            <div className="space-y-6">
                                <h4 className="font-semibold text-gray-900 flex items-center">
                                    <HiCurrencyDollar className="mr-2 text-green-500" />
                                    Informations de paiement
                                </h4>
                                <div className="space-y-4">
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Montant:</span>
                                        <span className="font-medium">{patient.price?.toLocaleString('fr-FR', { style: 'currency', currency: 'XAF' }) || 'Non défini'}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Statut paiement:</span>
                                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(patient.status)}`}>
                                            {getStatusText(patient.status)}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Actions */}
                    <div className="bg-gray-50 px-6 py-4">
                        <div className="flex justify-between items-center">
                            <div className="flex space-x-2">
                                {patient.phone && (
                                    <button
                                        onClick={() => window.open(`tel:${patient.phone}`)}
                                        className="flex items-center px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors duration-200"
                                    >
                                        <HiPhone className="mr-2 h-4 w-4" />
                                        Appeler
                                    </button>
                                )}
                                <button
                                    onClick={() => handleAction('print')}
                                    className="flex items-center px-3 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors duration-200"
                                >
                                    <HiPrinter className="mr-2 h-4 w-4" />
                                    Imprimer
                                </button>
                            </div>
                            
                            <div className="flex space-x-2">
                                <button
                                    onClick={onClose}
                                    className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors duration-200"
                                >
                                    Fermer
                                </button>
                                <button
                                    onClick={() => handleAction('edit')}
                                    className="flex items-center px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors duration-200"
                                >
                                    <HiPencil className="mr-2 h-4 w-4" />
                                    Modifier
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PatientDetailsModal;
