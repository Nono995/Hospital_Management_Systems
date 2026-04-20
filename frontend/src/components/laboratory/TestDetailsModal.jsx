import React, { useState } from 'react';
import {
    HiX,
    HiUser,
    HiBeaker,
    HiClipboardList,
    HiClock,
    HiCheckCircle,
    HiDocumentText,
    HiPrinter,
    HiSave,
    HiExclamation,
    HiShieldCheck
} from 'react-icons/hi';

const TestDetailsModal = ({ test, isOpen, onClose, onSubmitResults, onAction, userRole }) => {
    const [activeTab, setActiveTab] = useState('details');
    const [results, setResults] = useState({
        findings: test?.findings || '',
        observations: test?.observations || '',
        conclusion: test?.conclusion || ''
    });
    const [loading, setLoading] = useState(false);

    if (!isOpen || !test) return null;

    const isLabTech = userRole === 'lab_technician' || userRole === 'labtech';
    const isCompleted = test.status === 'completed';

    const getStatusColor = (status) => {
        switch (status) {
            case 'pending': return 'bg-yellow-100 text-yellow-800';
            case 'in_progress': return 'bg-blue-100 text-blue-800';
            case 'completed': return 'bg-green-100 text-green-800';
            case 'validated': return 'bg-emerald-100 text-emerald-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const getStatusText = (status) => {
        switch (status) {
            case 'pending': return 'En attente';
            case 'in_progress': return 'En cours';
            case 'completed': return 'Terminé';
            case 'validated': return 'Validé';
            default: return status;
        }
    };

    const getPriorityColor = (priority) => {
        switch (priority) {
            case 'urgent': return 'bg-red-100 text-red-800 border-red-200';
            case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
            case 'normal': return 'bg-green-100 text-green-800 border-green-200';
            default: return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!isLabTech) {
            alert('Seul un technicien de laboratoire peut valider les résultats.');
            return;
        }

        setLoading(true);
        try {
            if (onSubmitResults) {
                await onSubmitResults(test.id, results);
            }
            onClose();
        } catch (error) {
            console.error('Erreur lors de la soumission:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAction = (actionType) => {
        if (onAction) {
            onAction(actionType, test);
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
                <div className="inline-block align-bottom bg-white rounded-2xl text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-5xl sm:w-full">
                    {/* En-tête */}
                    <div className="bg-gradient-to-r from-blue-500 to-indigo-500 px-6 py-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                                <div className="h-12 w-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                                    <HiBeaker className="text-white text-xl" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-white">{test.testType}</h3>
                                    <p className="text-blue-100">Patient: {test.patientName}</p>
                                </div>
                            </div>
                            <div className="flex items-center space-x-2">
                                <span className={`px-3 py-1 text-xs font-semibold rounded-full ${getStatusColor(test.status)}`}>
                                    {getStatusText(test.status)}
                                </span>
                                <button
                                    onClick={onClose}
                                    className="p-2 bg-white/20 backdrop-blur-sm rounded-xl hover:bg-white/30 transition-all duration-200"
                                >
                                    <HiX className="h-6 w-6 text-white" />
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Navigation des onglets */}
                    <div className="bg-gray-50 px-6 py-3">
                        <div className="flex space-x-4">
                            <button
                                onClick={() => setActiveTab('details')}
                                className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                                    activeTab === 'details'
                                        ? 'bg-blue-500 text-white'
                                        : 'text-gray-600 hover:bg-blue-100'
                                }`}
                            >
                                <HiClipboardList className="inline mr-2" />
                                Détails
                            </button>
                            <button
                                onClick={() => setActiveTab('results')}
                                className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                                    activeTab === 'results'
                                        ? 'bg-blue-500 text-white'
                                        : 'text-gray-600 hover:bg-blue-100'
                                }`}
                            >
                                <HiBeaker className="inline mr-2" />
                                Résultats
                            </button>
                            {isCompleted && (
                                <button
                                    onClick={() => setActiveTab('history')}
                                    className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                                        activeTab === 'history'
                                            ? 'bg-blue-500 text-white'
                                            : 'text-gray-600 hover:bg-blue-100'
                                    }`}
                                >
                                    <HiClock className="inline mr-2" />
                                    Historique
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Contenu des onglets */}
                    <div className="px-6 py-6 max-h-96 overflow-y-auto">
                        {activeTab === 'details' && (
                            <div className="space-y-6">
                                {/* Informations du test */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-4">
                                        <h4 className="font-semibold text-gray-900 flex items-center">
                                            <HiUser className="mr-2 text-blue-500" />
                                            Informations patient
                                        </h4>
                                        <div className="space-y-2">
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Nom:</span>
                                                <span className="font-medium">{test.patientName}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">ID Patient:</span>
                                                <span className="font-medium">{test.patientId}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Médecin prescripteur:</span>
                                                <span className="font-medium">Dr. {test.doctorName}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <h4 className="font-semibold text-gray-900 flex items-center">
                                            <HiBeaker className="mr-2 text-blue-500" />
                                            Détails du test
                                        </h4>
                                        <div className="space-y-2">
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Type:</span>
                                                <span className="font-medium">{test.testType}</span>
                                            </div>
                                            <div className="flex justify-between items-center">
                                                <span className="text-gray-600">Priorité:</span>
                                                <span className={`px-2 py-1 text-xs font-semibold rounded-full border ${getPriorityColor(test.priority)}`}>
                                                    {test.priority || 'Normal'}
                                                </span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Date prescription:</span>
                                                <span className="font-medium">{new Date(test.createdAt).toLocaleDateString('fr-FR')}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Technicien:</span>
                                                <span className="font-medium">{test.technicianName || 'Non assigné'}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Notes du médecin */}
                                {test.notes && (
                                    <div className="bg-blue-50 p-4 rounded-lg">
                                        <h5 className="font-medium text-blue-900 mb-2">Notes du médecin:</h5>
                                        <p className="text-blue-800">{test.notes}</p>
                                    </div>
                                )}

                                {/* Statut de paiement */}
                                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                                    <span className="font-medium text-gray-700">Statut de paiement:</span>
                                    <span className={`px-3 py-1 text-sm font-semibold rounded-full ${
                                        test.is_paid ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                    }`}>
                                        {test.is_paid ? 'Payé' : 'Non payé'}
                                    </span>
                                </div>
                            </div>
                        )}

                        {activeTab === 'results' && (
                            <div className="space-y-6">
                                <form onSubmit={handleSubmit} className="space-y-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Résultats trouvés *
                                        </label>
                                        <textarea
                                            value={results.findings}
                                            onChange={(e) => setResults({...results, findings: e.target.value})}
                                            className="w-full rounded-xl border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 transition-all duration-200"
                                            rows="4"
                                            placeholder="Saisissez les résultats détaillés de l'analyse..."
                                            required
                                            disabled={isCompleted || !isLabTech}
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Observations
                                        </label>
                                        <textarea
                                            value={results.observations}
                                            onChange={(e) => setResults({...results, observations: e.target.value})}
                                            className="w-full rounded-xl border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 transition-all duration-200"
                                            rows="3"
                                            placeholder="Observations complémentaires..."
                                            disabled={isCompleted || !isLabTech}
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Conclusion *
                                        </label>
                                        <textarea
                                            value={results.conclusion}
                                            onChange={(e) => setResults({...results, conclusion: e.target.value})}
                                            className="w-full rounded-xl border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 transition-all duration-200"
                                            rows="3"
                                            placeholder="Conclusion de l'analyse..."
                                            required
                                            disabled={isCompleted || !isLabTech}
                                        />
                                    </div>

                                    {!isCompleted && isLabTech && (
                                        <div className="flex justify-end">
                                            <button
                                                type="submit"
                                                disabled={loading}
                                                className="flex items-center px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl hover:from-green-600 hover:to-green-700 transition-all duration-200 transform hover:scale-105 shadow-lg font-medium disabled:opacity-50"
                                            >
                                                <HiSave className="mr-2 h-5 w-5" />
                                                {loading ? 'Enregistrement...' : 'Enregistrer les résultats'}
                                            </button>
                                        </div>
                                    )}
                                </form>
                            </div>
                        )}

                        {activeTab === 'history' && isCompleted && (
                            <div className="space-y-4">
                                <h4 className="font-semibold text-gray-900">Historique du test</h4>
                                <div className="space-y-3">
                                    <div className="flex items-center p-3 bg-blue-50 rounded-lg">
                                        <HiClipboardList className="h-5 w-5 text-blue-500 mr-3" />
                                        <div>
                                            <p className="font-medium text-blue-900">Test prescrit</p>
                                            <p className="text-sm text-blue-700">{new Date(test.createdAt).toLocaleString('fr-FR')}</p>
                                        </div>
                                    </div>
                                    {test.completedAt && (
                                        <div className="flex items-center p-3 bg-green-50 rounded-lg">
                                            <HiCheckCircle className="h-5 w-5 text-green-500 mr-3" />
                                            <div>
                                                <p className="font-medium text-green-900">Résultats validés</p>
                                                <p className="text-sm text-green-700">{new Date(test.completedAt).toLocaleString('fr-FR')}</p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Actions */}
                    <div className="bg-gray-50 px-6 py-4">
                        <div className="flex justify-between items-center">
                            <div className="flex space-x-2">
                                {isCompleted && (
                                    <button
                                        onClick={() => handleAction('print')}
                                        className="flex items-center px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors duration-200"
                                    >
                                        <HiPrinter className="mr-2 h-4 w-4" />
                                        Imprimer
                                    </button>
                                )}
                                <button
                                    onClick={() => handleAction('history')}
                                    className="flex items-center px-3 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors duration-200"
                                >
                                    <HiDocumentText className="mr-2 h-4 w-4" />
                                    Historique complet
                                </button>
                            </div>
                            
                            <button
                                onClick={onClose}
                                className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors duration-200"
                            >
                                Fermer
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TestDetailsModal;
