import React, { useState, useEffect } from 'react';
import { HiCalendar, HiClock, HiLocationMarker, HiUser, HiDocumentText, HiChevronDown, HiChevronUp } from 'react-icons/hi';

const PatientHospitalizations = ({ patient }) => {
    const [hospitalizations, setHospitalizations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [expandedHospitalization, setExpandedHospitalization] = useState(null);
    const [selectedPeriod, setSelectedPeriod] = useState('all');

    useEffect(() => {
        if (patient) {
            fetchHospitalizations();
        }
    }, [patient, selectedPeriod]);

    const fetchHospitalizations = async () => {
        setLoading(true);
        try {
            const response = await fetch(`http://localhost:5000/api/patients/${patient.id}/hospitalizations?period=${selectedPeriod}`, {
                headers: {
                    'Authorization': `Bearer ${sessionStorage.getItem('token')}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.ok) {
                const data = await response.json();
                setHospitalizations(data.hospitalizations || []);
            }
        } catch (error) {
            console.error('❌ Erreur chargement hospitalisations:', error);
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

    const calculateDuration = (admissionDate, dischargeDate) => {
        if (!admissionDate) return 'Non spécifié';
        
        const admission = new Date(admissionDate);
        const discharge = dischargeDate ? new Date(dischargeDate) : new Date();
        const diffTime = Math.abs(discharge - admission);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays === 1) return '1 jour';
        return `${diffDays} jours`;
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'active': return 'bg-green-100 text-green-800 border-green-200';
            case 'discharged': return 'bg-blue-100 text-blue-800 border-blue-200';
            case 'transferred': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
            case 'deceased': return 'bg-red-100 text-red-800 border-red-200';
            default: return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    };

    const getStatusLabel = (status) => {
        switch (status) {
            case 'active': return 'En cours';
            case 'discharged': return 'Sorti';
            case 'transferred': return 'Transféré';
            case 'deceased': return 'Décédé';
            default: return status;
        }
    };

    const getUrgencyColor = (urgency) => {
        switch (urgency) {
            case 'emergency': return 'bg-red-100 text-red-800 border-red-200';
            case 'urgent': return 'bg-orange-100 text-orange-800 border-orange-200';
            case 'scheduled': return 'bg-blue-100 text-blue-800 border-blue-200';
            case 'elective': return 'bg-green-100 text-green-800 border-green-200';
            default: return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    };

    const getUrgencyLabel = (urgency) => {
        switch (urgency) {
            case 'emergency': return 'Urgence';
            case 'urgent': return 'Urgent';
            case 'scheduled': return 'Programmé';
            case 'elective': return 'Électif';
            default: return urgency;
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
                <span className="ml-3 text-gray-600">Chargement des hospitalisations...</span>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* En-tête */}
            <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                    <span className="text-2xl">🏥</span>
                    Historique des Hospitalisations
                </h3>
                <div className="flex items-center gap-4">
                    <select
                        value={selectedPeriod}
                        onChange={(e) => setSelectedPeriod(e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500"
                    >
                        <option value="all">Toutes les hospitalisations</option>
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
                            <p className="text-2xl font-bold text-blue-900">{hospitalizations.length}</p>
                        </div>
                        <span className="text-2xl">🏥</span>
                    </div>
                </div>

                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-green-600">En cours</p>
                            <p className="text-2xl font-bold text-green-900">
                                {hospitalizations.filter(h => h.status === 'active').length}
                            </p>
                        </div>
                        <HiClock className="w-8 h-8 text-green-400" />
                    </div>
                </div>

                <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-purple-600">Jours total</p>
                            <p className="text-2xl font-bold text-purple-900">
                                {hospitalizations.reduce((total, h) => {
                                    const admission = new Date(h.admissionDate);
                                    const discharge = h.dischargeDate ? new Date(h.dischargeDate) : new Date();
                                    const days = Math.ceil((discharge - admission) / (1000 * 60 * 60 * 24));
                                    return total + days;
                                }, 0)}
                            </p>
                        </div>
                        <HiCalendar className="w-8 h-8 text-purple-400" />
                    </div>
                </div>

                <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-orange-600">Dernière</p>
                            <p className="text-sm font-bold text-orange-900">
                                {hospitalizations.length > 0 
                                    ? new Date(hospitalizations[0].admissionDate).toLocaleDateString('fr-FR')
                                    : 'Aucune'
                                }
                            </p>
                        </div>
                        <HiLocationMarker className="w-8 h-8 text-orange-400" />
                    </div>
                </div>
            </div>

            {/* Liste des hospitalisations */}
            <div className="space-y-4">
                {hospitalizations.length === 0 ? (
                    <div className="text-center py-8 bg-gray-50 rounded-lg">
                        <div className="text-gray-400 text-4xl mb-2">🏥</div>
                        <h3 className="text-lg font-medium text-gray-900 mb-2">
                            Aucune hospitalisation trouvée
                        </h3>
                        <p className="text-gray-500">
                            Aucune hospitalisation trouvée pour la période sélectionnée.
                        </p>
                    </div>
                ) : (
                    hospitalizations.map((hospitalization) => (
                        <div key={hospitalization.id} className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                            {/* En-tête de l'hospitalisation */}
                            <div 
                                className="p-4 cursor-pointer hover:bg-gray-50 transition-colors"
                                onClick={() => setExpandedHospitalization(
                                    expandedHospitalization === hospitalization.id ? null : hospitalization.id
                                )}
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className="flex-shrink-0">
                                            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                                                <span className="text-2xl">🏥</span>
                                            </div>
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2 mb-1">
                                                <h4 className="font-semibold text-gray-900">
                                                    {hospitalization.service || 'Service non spécifié'}
                                                </h4>
                                                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(hospitalization.status)}`}>
                                                    {getStatusLabel(hospitalization.status)}
                                                </span>
                                                {hospitalization.urgency && (
                                                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getUrgencyColor(hospitalization.urgency)}`}>
                                                        {getUrgencyLabel(hospitalization.urgency)}
                                                    </span>
                                                )}
                                            </div>
                                            <div className="flex items-center gap-4 text-sm text-gray-600">
                                                <span>
                                                    <HiCalendar className="inline w-4 h-4 mr-1" />
                                                    Admission: {formatDate(hospitalization.admissionDate)}
                                                </span>
                                                {hospitalization.dischargeDate && (
                                                    <span>
                                                        Sortie: {formatDate(hospitalization.dischargeDate)}
                                                    </span>
                                                )}
                                                <span>
                                                    <HiClock className="inline w-4 h-4 mr-1" />
                                                    Durée: {calculateDuration(hospitalization.admissionDate, hospitalization.dischargeDate)}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-sm text-gray-500">
                                            Dr. {hospitalization.doctorName || 'Non spécifié'}
                                        </span>
                                        {expandedHospitalization === hospitalization.id ? (
                                            <HiChevronUp className="w-5 h-5 text-gray-400" />
                                        ) : (
                                            <HiChevronDown className="w-5 h-5 text-gray-400" />
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Détails de l'hospitalisation (expandable) */}
                            {expandedHospitalization === hospitalization.id && (
                                <div className="border-t border-gray-200 p-4 bg-gray-50">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        {/* Informations d'admission */}
                                        <div>
                                            <h5 className="font-medium text-gray-900 mb-3">Informations d'admission</h5>
                                            <div className="space-y-2 text-sm">
                                                {hospitalization.admissionReason && (
                                                    <div>
                                                        <span className="font-medium text-gray-700">Motif d'admission:</span>
                                                        <p className="text-gray-600">{hospitalization.admissionReason}</p>
                                                    </div>
                                                )}
                                                {hospitalization.diagnosis && (
                                                    <div>
                                                        <span className="font-medium text-gray-700">Diagnostic principal:</span>
                                                        <p className="text-gray-600">{hospitalization.diagnosis}</p>
                                                    </div>
                                                )}
                                                {hospitalization.secondaryDiagnosis && (
                                                    <div>
                                                        <span className="font-medium text-gray-700">Diagnostics secondaires:</span>
                                                        <p className="text-gray-600">{hospitalization.secondaryDiagnosis}</p>
                                                    </div>
                                                )}
                                                {hospitalization.room && (
                                                    <div>
                                                        <span className="font-medium text-gray-700">Chambre:</span>
                                                        <p className="text-gray-600">{hospitalization.room}</p>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Informations de sortie */}
                                        <div>
                                            <h5 className="font-medium text-gray-900 mb-3">Informations de sortie</h5>
                                            <div className="space-y-2 text-sm">
                                                {hospitalization.dischargeDate && (
                                                    <div>
                                                        <span className="font-medium text-gray-700">Date de sortie:</span>
                                                        <p className="text-gray-600">{formatDate(hospitalization.dischargeDate)}</p>
                                                    </div>
                                                )}
                                                {hospitalization.dischargeReason && (
                                                    <div>
                                                        <span className="font-medium text-gray-700">Motif de sortie:</span>
                                                        <p className="text-gray-600">{hospitalization.dischargeReason}</p>
                                                    </div>
                                                )}
                                                {hospitalization.dischargeCondition && (
                                                    <div>
                                                        <span className="font-medium text-gray-700">État à la sortie:</span>
                                                        <p className="text-gray-600">{hospitalization.dischargeCondition}</p>
                                                    </div>
                                                )}
                                                {hospitalization.followUpInstructions && (
                                                    <div>
                                                        <span className="font-medium text-gray-700">Instructions de suivi:</span>
                                                        <p className="text-gray-600">{hospitalization.followUpInstructions}</p>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Traitements et procédures */}
                                    {(hospitalization.treatments || hospitalization.procedures) && (
                                        <div className="mt-6 pt-4 border-t border-gray-200">
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                {hospitalization.treatments && (
                                                    <div>
                                                        <h5 className="font-medium text-gray-900 mb-2">Traitements administrés</h5>
                                                        <p className="text-sm text-gray-600 bg-white p-3 rounded border">
                                                            {hospitalization.treatments}
                                                        </p>
                                                    </div>
                                                )}
                                                {hospitalization.procedures && (
                                                    <div>
                                                        <h5 className="font-medium text-gray-900 mb-2">Procédures effectuées</h5>
                                                        <p className="text-sm text-gray-600 bg-white p-3 rounded border">
                                                            {hospitalization.procedures}
                                                        </p>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    )}

                                    {/* Complications et notes */}
                                    {(hospitalization.complications || hospitalization.notes) && (
                                        <div className="mt-6 pt-4 border-t border-gray-200">
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                {hospitalization.complications && (
                                                    <div>
                                                        <h5 className="font-medium text-gray-900 mb-2">Complications</h5>
                                                        <p className="text-sm text-gray-600 bg-white p-3 rounded border">
                                                            {hospitalization.complications}
                                                        </p>
                                                    </div>
                                                )}
                                                {hospitalization.notes && (
                                                    <div>
                                                        <h5 className="font-medium text-gray-900 mb-2">Notes médicales</h5>
                                                        <p className="text-sm text-gray-600 bg-white p-3 rounded border">
                                                            {hospitalization.notes}
                                                        </p>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    )}

                                    {/* Équipe médicale */}
                                    {(hospitalization.attendingPhysician || hospitalization.consultingPhysicians) && (
                                        <div className="mt-6 pt-4 border-t border-gray-200">
                                            <h5 className="font-medium text-gray-900 mb-3">Équipe médicale</h5>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                                {hospitalization.attendingPhysician && (
                                                    <div>
                                                        <span className="font-medium text-gray-700">Médecin traitant:</span>
                                                        <p className="text-gray-600">{hospitalization.attendingPhysician}</p>
                                                    </div>
                                                )}
                                                {hospitalization.consultingPhysicians && (
                                                    <div>
                                                        <span className="font-medium text-gray-700">Médecins consultants:</span>
                                                        <p className="text-gray-600">{hospitalization.consultingPhysicians}</p>
                                                    </div>
                                                )}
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

export default PatientHospitalizations;
