import React, { useState, useEffect } from 'react';
import { HiCalendar, HiUser, HiClock, HiEye, HiDocumentText, HiChevronDown, HiChevronUp } from 'react-icons/hi';

const PatientConsultations = ({ patient }) => {
    const [consultations, setConsultations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [expandedConsultation, setExpandedConsultation] = useState(null);
    const [selectedPeriod, setSelectedPeriod] = useState('all'); // all, last30, last90, lastyear

    useEffect(() => {
        if (patient) {
            fetchConsultations();
        }
    }, [patient, selectedPeriod]);

    const fetchConsultations = async () => {
        setLoading(true);
        try {
            const response = await fetch(`http://localhost:5000/api/patients/${patient.id}/consultations?period=${selectedPeriod}`, {
                headers: {
                    'Authorization': `Bearer ${sessionStorage.getItem('token')}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.ok) {
                const data = await response.json();
                setConsultations(data.consultations || []);
            }
        } catch (error) {
            console.error('❌ Erreur chargement consultations:', error);
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'Non spécifié';
        return new Date(dateString).toLocaleDateString('fr-FR', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const formatTime = (timeString) => {
        if (!timeString) return '';
        return timeString.slice(0, 5);
    };

    const getConsultationTypeColor = (type) => {
        switch (type) {
            case 'urgence': return 'bg-red-100 text-red-800 border-red-200';
            case 'controle': return 'bg-blue-100 text-blue-800 border-blue-200';
            case 'suivi': return 'bg-green-100 text-green-800 border-green-200';
            case 'consultation': return 'bg-gray-100 text-gray-800 border-gray-200';
            default: return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'completed': return 'bg-green-100 text-green-800 border-green-200';
            case 'in_progress': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
            case 'cancelled': return 'bg-red-100 text-red-800 border-red-200';
            case 'scheduled': return 'bg-blue-100 text-blue-800 border-blue-200';
            default: return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
                <span className="ml-3 text-gray-600">Chargement des consultations...</span>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* En-tête */}
            <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                    <HiUser className="text-teal-600" />
                    Historique des Consultations
                </h3>
                <div className="flex items-center gap-4">
                    <select
                        value={selectedPeriod}
                        onChange={(e) => setSelectedPeriod(e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500"
                    >
                        <option value="all">Toutes les consultations</option>
                        <option value="last30">30 derniers jours</option>
                        <option value="last90">3 derniers mois</option>
                        <option value="lastyear">Dernière année</option>
                    </select>
                </div>
            </div>

            {/* Statistiques rapides */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-blue-600">Total</p>
                            <p className="text-2xl font-bold text-blue-900">{consultations.length}</p>
                        </div>
                        <HiCalendar className="w-8 h-8 text-blue-400" />
                    </div>
                </div>

                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-green-600">Terminées</p>
                            <p className="text-2xl font-bold text-green-900">
                                {consultations.filter(c => c.status === 'completed').length}
                            </p>
                        </div>
                        <HiDocumentText className="w-8 h-8 text-green-400" />
                    </div>
                </div>

                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-yellow-600">En cours</p>
                            <p className="text-2xl font-bold text-yellow-900">
                                {consultations.filter(c => c.status === 'in_progress').length}
                            </p>
                        </div>
                        <HiClock className="w-8 h-8 text-yellow-400" />
                    </div>
                </div>

                <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-purple-600">Dernière</p>
                            <p className="text-sm font-bold text-purple-900">
                                {consultations.length > 0 
                                    ? new Date(consultations[0].visitDate).toLocaleDateString('fr-FR')
                                    : 'Aucune'
                                }
                            </p>
                        </div>
                        <HiCalendar className="w-8 h-8 text-purple-400" />
                    </div>
                </div>
            </div>

            {/* Liste des consultations */}
            <div className="space-y-4">
                {consultations.length === 0 ? (
                    <div className="text-center py-8 bg-gray-50 rounded-lg">
                        <div className="text-gray-400 text-4xl mb-2">👨‍⚕️</div>
                        <h3 className="text-lg font-medium text-gray-900 mb-2">
                            Aucune consultation trouvée
                        </h3>
                        <p className="text-gray-500">
                            Aucune consultation trouvée pour la période sélectionnée.
                        </p>
                    </div>
                ) : (
                    consultations.map((consultation) => (
                        <div key={consultation.id} className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                            {/* En-tête de la consultation */}
                            <div 
                                className="p-4 cursor-pointer hover:bg-gray-50 transition-colors"
                                onClick={() => setExpandedConsultation(
                                    expandedConsultation === consultation.id ? null : consultation.id
                                )}
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className="flex-shrink-0">
                                            <div className="w-12 h-12 bg-teal-100 rounded-full flex items-center justify-center">
                                                <HiUser className="w-6 h-6 text-teal-600" />
                                            </div>
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2 mb-1">
                                                <h4 className="font-semibold text-gray-900">
                                                    {formatDate(consultation.visitDate)}
                                                </h4>
                                                {consultation.visitTime && (
                                                    <span className="text-sm text-gray-500">
                                                        à {formatTime(consultation.visitTime)}
                                                    </span>
                                                )}
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getConsultationTypeColor(consultation.type)}`}>
                                                    {consultation.type || 'Consultation'}
                                                </span>
                                                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(consultation.status)}`}>
                                                    {consultation.status === 'completed' ? 'Terminée' :
                                                     consultation.status === 'in_progress' ? 'En cours' :
                                                     consultation.status === 'cancelled' ? 'Annulée' :
                                                     consultation.status === 'scheduled' ? 'Programmée' :
                                                     consultation.status}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-sm text-gray-500">
                                            Dr. {consultation.doctorName || 'Non spécifié'}
                                        </span>
                                        {expandedConsultation === consultation.id ? (
                                            <HiChevronUp className="w-5 h-5 text-gray-400" />
                                        ) : (
                                            <HiChevronDown className="w-5 h-5 text-gray-400" />
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Détails de la consultation (expandable) */}
                            {expandedConsultation === consultation.id && (
                                <div className="border-t border-gray-200 p-4 bg-gray-50">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        {/* Informations générales */}
                                        <div>
                                            <h5 className="font-medium text-gray-900 mb-3">Informations générales</h5>
                                            <div className="space-y-2 text-sm">
                                                {consultation.reason && (
                                                    <div>
                                                        <span className="font-medium text-gray-700">Motif:</span>
                                                        <p className="text-gray-600">{consultation.reason}</p>
                                                    </div>
                                                )}
                                                {consultation.symptoms && (
                                                    <div>
                                                        <span className="font-medium text-gray-700">Symptômes:</span>
                                                        <p className="text-gray-600">{consultation.symptoms}</p>
                                                    </div>
                                                )}
                                                {consultation.diagnosis && (
                                                    <div>
                                                        <span className="font-medium text-gray-700">Diagnostic:</span>
                                                        <p className="text-gray-600">{consultation.diagnosis}</p>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Signes vitaux */}
                                        <div>
                                            <h5 className="font-medium text-gray-900 mb-3">Signes vitaux</h5>
                                            <div className="grid grid-cols-2 gap-4 text-sm">
                                                {consultation.temperature && (
                                                    <div>
                                                        <span className="font-medium text-gray-700">Température:</span>
                                                        <p className="text-gray-600">{consultation.temperature}°C</p>
                                                    </div>
                                                )}
                                                {consultation.bloodPressure && (
                                                    <div>
                                                        <span className="font-medium text-gray-700">Tension:</span>
                                                        <p className="text-gray-600">{consultation.bloodPressure}</p>
                                                    </div>
                                                )}
                                                {consultation.heartRate && (
                                                    <div>
                                                        <span className="font-medium text-gray-700">Pouls:</span>
                                                        <p className="text-gray-600">{consultation.heartRate} bpm</p>
                                                    </div>
                                                )}
                                                {consultation.weight && (
                                                    <div>
                                                        <span className="font-medium text-gray-700">Poids:</span>
                                                        <p className="text-gray-600">{consultation.weight} kg</p>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Prescriptions et recommandations */}
                                    {(consultation.prescription || consultation.recommendations) && (
                                        <div className="mt-6 pt-4 border-t border-gray-200">
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                {consultation.prescription && (
                                                    <div>
                                                        <h5 className="font-medium text-gray-900 mb-2">Prescription</h5>
                                                        <p className="text-sm text-gray-600 bg-white p-3 rounded border">
                                                            {consultation.prescription}
                                                        </p>
                                                    </div>
                                                )}
                                                {consultation.recommendations && (
                                                    <div>
                                                        <h5 className="font-medium text-gray-900 mb-2">Recommandations</h5>
                                                        <p className="text-sm text-gray-600 bg-white p-3 rounded border">
                                                            {consultation.recommendations}
                                                        </p>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    )}

                                    {/* Notes additionnelles */}
                                    {consultation.notes && (
                                        <div className="mt-4 pt-4 border-t border-gray-200">
                                            <h5 className="font-medium text-gray-900 mb-2">Notes du médecin</h5>
                                            <p className="text-sm text-gray-600 bg-white p-3 rounded border">
                                                {consultation.notes}
                                            </p>
                                        </div>
                                    )}

                                    {/* Prochaine consultation */}
                                    {consultation.nextAppointment && (
                                        <div className="mt-4 pt-4 border-t border-gray-200">
                                            <div className="flex items-center gap-2 text-sm">
                                                <HiCalendar className="w-4 h-4 text-blue-500" />
                                                <span className="font-medium text-gray-700">Prochaine consultation:</span>
                                                <span className="text-blue-600">
                                                    {formatDate(consultation.nextAppointment)}
                                                </span>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default PatientConsultations;
