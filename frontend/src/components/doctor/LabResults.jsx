import React, { useState, useEffect } from 'react';
import { HiBeaker, HiTrendingUp, HiTrendingDown, HiExclamationCircle, HiCheckCircle, HiClock, HiEye } from 'react-icons/hi';
import { patientMedicalAPI } from '../../services/api';

const LabResults = ({ patient }) => {
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [selectedResult, setSelectedResult] = useState(null);
    const [filter, setFilter] = useState('all');

    useEffect(() => {
        if (patient?.id) {
            fetchLabResults();
        }
    }, [patient?.id]);

    const fetchLabResults = async () => {
        setLoading(true);
        setError('');
        try {
            const response = await patientMedicalAPI.getLabResults(patient.id);

            if (response.status === 'success') {
                setResults(response.results || []);
            } else {
                setError(response.message || 'Erreur lors du chargement des résultats');
            }
        } catch (err) {
            console.error('Erreur chargement résultats:', err);
            setError('Erreur lors du chargement des résultats d\'examens');

            // En cas d'erreur, utiliser des données de fallback
            const fallbackResults = [
                {
                    id: 1,
                    date: new Date().toISOString().split('T')[0],
                    testType: 'Données non disponibles',
                    status: 'pending',
                    doctor: 'Dr. Médecin',
                    urgency: 'normal',
                    values: []
                }
            ];
            setResults(fallbackResults);
        } finally {
            setLoading(false);
        }
    };

    const getStatusInfo = (status) => {
        switch (status) {
            case 'normal':
                return { icon: HiCheckCircle, color: 'text-green-600', bg: 'bg-green-50', label: 'Normal' };
            case 'high':
                return { icon: HiTrendingUp, color: 'text-orange-600', bg: 'bg-orange-50', label: 'Élevé' };
            case 'low':
                return { icon: HiTrendingDown, color: 'text-blue-600', bg: 'bg-blue-50', label: 'Bas' };
            case 'critical':
                return { icon: HiExclamationCircle, color: 'text-red-600', bg: 'bg-red-50', label: 'Critique' };
            default:
                return { icon: HiClock, color: 'text-gray-600', bg: 'bg-gray-50', label: 'En attente' };
        }
    };

    const getTestStatusInfo = (status) => {
        switch (status) {
            case 'completed':
                return { color: 'bg-green-100 text-green-800', label: 'Terminé' };
            case 'pending':
                return { color: 'bg-yellow-100 text-yellow-800', label: 'En attente' };
            case 'in_progress':
                return { color: 'bg-blue-100 text-blue-800', label: 'En cours' };
            default:
                return { color: 'bg-gray-100 text-gray-800', label: 'Inconnu' };
        }
    };

    const filteredResults = results.filter(result => {
        if (filter === 'all') return true;
        if (filter === 'abnormal') {
            return result.values.some(v => v.status === 'high' || v.status === 'low' || v.status === 'critical');
        }
        return result.status === filter;
    });

    const hasAbnormalResults = results.some(result => 
        result.values.some(v => v.status === 'high' || v.status === 'low' || v.status === 'critical')
    );

    if (loading) {
        return (
            <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <span className="ml-2 text-gray-600">Chargement des résultats...</span>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                {error}
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Alerte si résultats anormaux */}
            {hasAbnormalResults && (
                <div className="bg-orange-100 border-l-4 border-orange-500 p-4 rounded-lg">
                    <div className="flex items-center">
                        <HiExclamationCircle className="text-orange-500 text-xl mr-3" />
                        <div>
                            <h3 className="text-orange-800 font-bold">Résultats anormaux détectés</h3>
                            <p className="text-orange-700">Certains résultats nécessitent votre attention.</p>
                        </div>
                    </div>
                </div>
            )}

            {/* Header avec filtres */}
            <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                    <HiBeaker className="text-purple-600" />
                    Résultats d'Examens
                </h3>
                
                <div className="flex gap-2">
                    <select
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                        <option value="all">Tous les résultats</option>
                        <option value="completed">Terminés</option>
                        <option value="pending">En attente</option>
                        <option value="abnormal">Anormaux</option>
                    </select>
                </div>
            </div>

            {/* Liste des résultats */}
            {filteredResults.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                    <HiBeaker className="mx-auto text-4xl mb-2" />
                    <p>Aucun résultat d'examen trouvé</p>
                </div>
            ) : (
                <div className="grid gap-4">
                    {filteredResults.map(result => {
                        const testStatus = getTestStatusInfo(result.status);
                        const hasAbnormal = result.values.some(v => v.status === 'high' || v.status === 'low' || v.status === 'critical');
                        
                        return (
                            <div key={result.id} className={`bg-white border rounded-xl shadow-sm ${hasAbnormal ? 'border-orange-200' : 'border-gray-200'}`}>
                                <div className="p-4">
                                    <div className="flex items-center justify-between mb-3">
                                        <div>
                                            <h4 className="font-semibold text-gray-800 flex items-center gap-2">
                                                🧪 {result.testType}
                                                {hasAbnormal && <HiExclamationCircle className="text-orange-500" />}
                                            </h4>
                                            <div className="flex items-center gap-4 text-sm text-gray-600 mt-1">
                                                <span>{new Date(result.date).toLocaleDateString('fr-FR')}</span>
                                                <span>Par {result.doctor}</span>
                                                <span className={`px-2 py-1 rounded-full text-xs ${testStatus.color}`}>
                                                    {testStatus.label}
                                                </span>
                                            </div>
                                        </div>
                                        
                                        {result.status === 'completed' && (
                                            <button
                                                onClick={() => setSelectedResult(result)}
                                                className="bg-blue-600 text-white px-3 py-1 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-1"
                                            >
                                                <HiEye className="text-sm" />
                                                Voir détails
                                            </button>
                                        )}
                                    </div>

                                    {/* Aperçu des valeurs */}
                                    {result.values.length > 0 && (
                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                            {result.values.slice(0, 4).map((value, idx) => {
                                                const statusInfo = getStatusInfo(value.status);
                                                const StatusIcon = statusInfo.icon;
                                                
                                                return (
                                                    <div key={idx} className={`p-3 rounded-lg ${statusInfo.bg}`}>
                                                        <div className="flex items-center justify-between mb-1">
                                                            <span className="text-xs font-medium text-gray-600">
                                                                {value.name}
                                                            </span>
                                                            <StatusIcon className={`text-sm ${statusInfo.color}`} />
                                                        </div>
                                                        <div className="font-bold text-gray-800">
                                                            {value.value} {value.unit}
                                                        </div>
                                                        <div className="text-xs text-gray-500">
                                                            Normal: {value.normalRange}
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}

                                    {result.status === 'pending' && (
                                        <div className="bg-yellow-50 p-3 rounded-lg text-center">
                                            <HiClock className="mx-auto text-yellow-600 text-xl mb-1" />
                                            <p className="text-yellow-700 text-sm">Examen en attente de résultats</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Modal détails résultat */}
            {selectedResult && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
                        <div className="p-6 border-b border-gray-200">
                            <div className="flex items-center justify-between">
                                <h3 className="text-xl font-bold text-gray-800">
                                    Détails - {selectedResult.testType}
                                </h3>
                                <button
                                    onClick={() => setSelectedResult(null)}
                                    className="text-gray-400 hover:text-gray-600"
                                >
                                    ✕
                                </button>
                            </div>
                            <p className="text-gray-600 mt-1">
                                {new Date(selectedResult.date).toLocaleDateString('fr-FR')} - {selectedResult.doctor}
                            </p>
                        </div>
                        
                        <div className="p-6 overflow-y-auto max-h-[70vh]">
                            <div className="grid gap-4">
                                {selectedResult.values.map((value, idx) => {
                                    const statusInfo = getStatusInfo(value.status);
                                    const StatusIcon = statusInfo.icon;
                                    
                                    return (
                                        <div key={idx} className={`p-4 rounded-lg border-2 ${value.status === 'critical' ? 'border-red-200 bg-red-50' : value.status === 'high' || value.status === 'low' ? 'border-orange-200 bg-orange-50' : 'border-green-200 bg-green-50'}`}>
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <h4 className="font-semibold text-gray-800">{value.name}</h4>
                                                    <div className="flex items-center gap-4 mt-2">
                                                        <span className="text-2xl font-bold text-gray-800">
                                                            {value.value} {value.unit}
                                                        </span>
                                                        <span className="text-sm text-gray-600">
                                                            Valeurs normales: {value.normalRange}
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <StatusIcon className={`text-2xl ${statusInfo.color} mb-1`} />
                                                    <div className={`text-sm font-medium ${statusInfo.color}`}>
                                                        {statusInfo.label}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default LabResults;
