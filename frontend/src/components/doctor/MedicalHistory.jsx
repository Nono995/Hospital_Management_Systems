import React, { useState, useEffect } from 'react';
import { HiClock, HiUser, HiClipboardList, HiEye, HiChevronDown, HiChevronUp, HiCalendar } from 'react-icons/hi';
import { patientMedicalAPI } from '../../services/api';

const MedicalHistory = ({ patient }) => {
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [expandedItems, setExpandedItems] = useState(new Set());
    const [filter, setFilter] = useState('all');

    useEffect(() => {
        if (patient?.id) {
            fetchMedicalHistory();
        }
    }, [patient?.id]);

    const fetchMedicalHistory = async () => {
        setLoading(true);
        setError('');
        try {
            const response = await patientMedicalAPI.getMedicalHistory(patient.id);

            if (response.status === 'success') {
                setHistory(response.history || []);
            } else {
                setError(response.message || 'Erreur lors du chargement de l\'historique médical');
            }
        } catch (err) {
            console.error('Erreur chargement historique:', err);
            setError('Erreur lors du chargement de l\'historique médical');

            // En cas d'erreur, utiliser des données de fallback si nécessaire
            const fallbackHistory = [
                {
                    id: 1,
                    date: '2024-01-15',
                    type: 'consultation',
                    title: 'Consultation générale',
                    doctor: 'Dr. Martin',
                    diagnosis: 'Consultation de routine',
                    notes: 'Données non disponibles - Erreur de connexion',
                    prescriptions: [],
                    examens: []
                }
            ];
            setHistory(fallbackHistory);
        } finally {
            setLoading(false);
        }
    };

    const toggleExpanded = (itemId) => {
        const newExpanded = new Set(expandedItems);
        if (newExpanded.has(itemId)) {
            newExpanded.delete(itemId);
        } else {
            newExpanded.add(itemId);
        }
        setExpandedItems(newExpanded);
    };

    const getTypeIcon = (type) => {
        switch (type) {
            case 'consultation':
                return { icon: '🩺', color: 'bg-blue-100 text-blue-600', label: 'Consultation' };
            case 'hospitalisation':
                return { icon: '🏥', color: 'bg-red-100 text-red-600', label: 'Hospitalisation' };
            case 'examen':
                return { icon: '🧪', color: 'bg-green-100 text-green-600', label: 'Examens' };
            case 'urgence':
                return { icon: '🚨', color: 'bg-orange-100 text-orange-600', label: 'Urgence' };
            default:
                return { icon: '📋', color: 'bg-gray-100 text-gray-600', label: 'Autre' };
        }
    };

    const filteredHistory = history.filter(item => {
        if (filter === 'all') return true;
        return item.type === filter;
    });

    if (loading) {
        return (
            <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <span className="ml-2 text-gray-600">Chargement de l'historique...</span>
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
            {/* Header avec filtres */}
            <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                    <HiClock className="text-blue-600" />
                    Historique Médical
                </h3>
                
                <div className="flex gap-2">
                    <select
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                        <option value="all">Tous les événements</option>
                        <option value="consultation">Consultations</option>
                        <option value="hospitalisation">Hospitalisations</option>
                        <option value="examen">Examens</option>
                        <option value="urgence">Urgences</option>
                    </select>
                </div>
            </div>

            {/* Statistiques rapides */}
            <div className="grid grid-cols-4 gap-4">
                <div className="bg-blue-50 p-4 rounded-lg text-center">
                    <div className="text-2xl font-bold text-blue-600">
                        {history.filter(h => h.type === 'consultation').length}
                    </div>
                    <div className="text-sm text-blue-600">Consultations</div>
                </div>
                <div className="bg-red-50 p-4 rounded-lg text-center">
                    <div className="text-2xl font-bold text-red-600">
                        {history.filter(h => h.type === 'hospitalisation').length}
                    </div>
                    <div className="text-sm text-red-600">Hospitalisations</div>
                </div>
                <div className="bg-green-50 p-4 rounded-lg text-center">
                    <div className="text-2xl font-bold text-green-600">
                        {history.filter(h => h.type === 'examen').length}
                    </div>
                    <div className="text-sm text-green-600">Examens</div>
                </div>
                <div className="bg-purple-50 p-4 rounded-lg text-center">
                    <div className="text-2xl font-bold text-purple-600">
                        {history.length}
                    </div>
                    <div className="text-sm text-purple-600">Total</div>
                </div>
            </div>

            {/* Timeline de l'historique */}
            {filteredHistory.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                    <HiClipboardList className="mx-auto text-4xl mb-2" />
                    <p>Aucun élément d'historique trouvé</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {filteredHistory.map((item, index) => {
                        const typeInfo = getTypeIcon(item.type);
                        const isExpanded = expandedItems.has(item.id);
                        
                        return (
                            <div key={item.id} className="bg-white border border-gray-200 rounded-xl shadow-sm">
                                {/* Header cliquable */}
                                <div
                                    onClick={() => toggleExpanded(item.id)}
                                    className="p-4 cursor-pointer hover:bg-gray-50 transition-colors"
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-4">
                                            <div className={`p-3 rounded-full ${typeInfo.color}`}>
                                                <span className="text-xl">{typeInfo.icon}</span>
                                            </div>
                                            <div>
                                                <h4 className="font-semibold text-gray-800">{item.title}</h4>
                                                <div className="flex items-center gap-4 text-sm text-gray-600 mt-1">
                                                    <span className="flex items-center gap-1">
                                                        <HiCalendar />
                                                        {new Date(item.date).toLocaleDateString('fr-FR')}
                                                    </span>
                                                    <span className="flex items-center gap-1">
                                                        <HiUser />
                                                        {item.doctor}
                                                    </span>
                                                    <span className={`px-2 py-1 rounded-full text-xs ${typeInfo.color}`}>
                                                        {typeInfo.label}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                        
                                        <div className="flex items-center gap-2">
                                            <button className="text-gray-400 hover:text-gray-600">
                                                {isExpanded ? <HiChevronUp /> : <HiChevronDown />}
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                {/* Contenu détaillé */}
                                {isExpanded && (
                                    <div className="px-4 pb-4 border-t border-gray-100">
                                        <div className="pt-4 space-y-4">
                                            {/* Diagnostic */}
                                            <div>
                                                <h5 className="font-medium text-gray-800 mb-2">Diagnostic :</h5>
                                                <p className="text-gray-700 bg-gray-50 p-3 rounded-lg">
                                                    {item.diagnosis}
                                                </p>
                                            </div>

                                            {/* Notes */}
                                            {item.notes && (
                                                <div>
                                                    <h5 className="font-medium text-gray-800 mb-2">Notes :</h5>
                                                    <p className="text-gray-700 bg-blue-50 p-3 rounded-lg">
                                                        {item.notes}
                                                    </p>
                                                </div>
                                            )}

                                            {/* Prescriptions */}
                                            {item.prescriptions && item.prescriptions.length > 0 && (
                                                <div>
                                                    <h5 className="font-medium text-gray-800 mb-2">Prescriptions :</h5>
                                                    <div className="bg-green-50 p-3 rounded-lg">
                                                        <ul className="list-disc list-inside space-y-1">
                                                            {item.prescriptions.map((prescription, idx) => (
                                                                <li key={idx} className="text-green-700">
                                                                    💊 {prescription}
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    </div>
                                                </div>
                                            )}

                                            {/* Examens */}
                                            {item.examens && item.examens.length > 0 && (
                                                <div>
                                                    <h5 className="font-medium text-gray-800 mb-2">Examens prescrits :</h5>
                                                    <div className="bg-purple-50 p-3 rounded-lg">
                                                        <ul className="list-disc list-inside space-y-1">
                                                            {item.examens.map((examen, idx) => (
                                                                <li key={idx} className="text-purple-700">
                                                                    🧪 {examen}
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default MedicalHistory;
