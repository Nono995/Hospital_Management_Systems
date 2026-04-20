import React, { useState } from 'react';
import {
    HiBeaker,
    HiClipboardList,
    HiDocumentText,
    HiPrinter,
    HiRefresh,
    HiSearch,
    HiChartBar,
    HiExclamation,
    HiCheckCircle,
    HiClock,
    HiDownload,
    HiCog
} from 'react-icons/hi';

const QuickActionsPanel = ({ onAction, stats }) => {
    const [loading, setLoading] = useState(false);

    const handleQuickAction = async (actionType) => {
        setLoading(true);
        try {
            if (onAction) {
                await onAction(actionType);
            }
        } catch (error) {
            console.error('Erreur lors de l\'action:', error);
        } finally {
            setLoading(false);
        }
    };

    const quickActions = [
        {
            id: 'process-urgent',
            title: 'Tests Urgents',
            description: 'Traiter les tests prioritaires',
            icon: HiExclamation,
            color: 'bg-gradient-to-br from-red-500 to-red-600',
            badge: stats?.urgentTests || 0,
            action: () => handleQuickAction('urgent')
        },
        {
            id: 'validate-results',
            title: 'Valider Résultats',
            description: 'Finaliser les analyses',
            icon: HiCheckCircle,
            color: 'bg-gradient-to-br from-green-500 to-green-600',
            badge: stats?.pendingValidation || 0,
            action: () => handleQuickAction('validate')
        },
        {
            id: 'search-test',
            title: 'Rechercher Test',
            description: 'Recherche avancée',
            icon: HiSearch,
            color: 'bg-gradient-to-br from-purple-500 to-purple-600',
            action: () => handleQuickAction('search')
        },
        {
            id: 'generate-report',
            title: 'Rapport Journalier',
            description: 'Statistiques et analyses',
            icon: HiChartBar,
            color: 'bg-gradient-to-br from-indigo-500 to-indigo-600',
            action: () => handleQuickAction('report')
        },
        {
            id: 'print-results',
            title: 'Impression',
            description: 'Fiches et résultats',
            icon: HiPrinter,
            color: 'bg-gradient-to-br from-gray-500 to-gray-600',
            action: () => handleQuickAction('print')
        },
        {
            id: 'quality-control',
            title: 'Contrôle Qualité',
            description: 'Vérifications et calibrage',
            icon: HiCog,
            color: 'bg-gradient-to-br from-orange-500 to-orange-600',
            action: () => handleQuickAction('quality')
        }
    ];

    return (
        <div className="bg-white rounded-2xl shadow-xl p-6">
            <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-900 flex items-center">
                    <div className="p-2 bg-blue-100 rounded-lg mr-3">
                        <HiBeaker className="text-blue-600 text-xl" />
                    </div>
                    Actions Rapides Laboratoire
                </h3>
                <button
                    onClick={() => handleQuickAction('refresh')}
                    className="p-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors duration-200"
                    disabled={loading}
                >
                    <HiRefresh className={`h-5 w-5 text-gray-600 ${loading ? 'animate-spin' : ''}`} />
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {quickActions.map((action) => {
                    const Icon = action.icon;
                    return (
                        <button
                            key={action.id}
                            onClick={action.action}
                            disabled={loading}
                            className={`${action.color} rounded-xl p-4 text-white transform hover:scale-105 transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed`}
                        >
                            <div className="flex items-center justify-between mb-2">
                                <Icon className="text-2xl opacity-80" />
                                {action.badge > 0 && (
                                    <span className="bg-white/20 backdrop-blur-sm text-white text-xs font-bold px-2 py-1 rounded-full">
                                        {action.badge > 99 ? '99+' : action.badge}
                                    </span>
                                )}
                            </div>
                            <h4 className="font-semibold text-sm mb-1">{action.title}</h4>
                            <p className="text-xs opacity-80">{action.description}</p>
                        </button>
                    );
                })}
            </div>

            {/* Alertes rapides spécifiques au laboratoire */}
            <div className="mt-6 space-y-3">
                {stats?.urgentTests > 0 && (
                    <div className="flex items-center p-3 bg-red-50 border-l-4 border-red-400 rounded-lg">
                        <HiExclamation className="h-5 w-5 text-red-600 mr-3" />
                        <div>
                            <p className="text-sm font-medium text-red-800">
                                {stats.urgentTests} test(s) urgent(s) en attente
                            </p>
                            <p className="text-xs text-red-600">
                                Traitement prioritaire recommandé
                            </p>
                        </div>
                        <button
                            onClick={() => handleQuickAction('urgent')}
                            className="ml-auto px-3 py-1 bg-red-600 text-white text-xs rounded-lg hover:bg-red-700 transition-colors duration-200"
                        >
                            Traiter
                        </button>
                    </div>
                )}

                {stats?.pendingValidation > 5 && (
                    <div className="flex items-center p-3 bg-yellow-50 border-l-4 border-yellow-400 rounded-lg">
                        <HiClock className="h-5 w-5 text-yellow-600 mr-3" />
                        <div>
                            <p className="text-sm font-medium text-yellow-800">
                                {stats.pendingValidation} résultats en attente de validation
                            </p>
                            <p className="text-xs text-yellow-600">
                                Validation recommandée pour éviter les retards
                            </p>
                        </div>
                        <button
                            onClick={() => handleQuickAction('validate')}
                            className="ml-auto px-3 py-1 bg-yellow-600 text-white text-xs rounded-lg hover:bg-yellow-700 transition-colors duration-200"
                        >
                            Valider
                        </button>
                    </div>
                )}

                {stats?.completedToday > 20 && (
                    <div className="flex items-center p-3 bg-green-50 border-l-4 border-green-400 rounded-lg">
                        <HiCheckCircle className="h-5 w-5 text-green-600 mr-3" />
                        <div>
                            <p className="text-sm font-medium text-green-800">
                                Excellente productivité ({stats.completedToday} tests traités)
                            </p>
                            <p className="text-xs text-green-600">
                                Performance exceptionnelle aujourd'hui
                            </p>
                        </div>
                    </div>
                )}

                {stats?.equipmentAlerts > 0 && (
                    <div className="flex items-center p-3 bg-orange-50 border-l-4 border-orange-400 rounded-lg">
                        <HiCog className="h-5 w-5 text-orange-600 mr-3" />
                        <div>
                            <p className="text-sm font-medium text-orange-800">
                                {stats.equipmentAlerts} équipement(s) nécessite(nt) attention
                            </p>
                            <p className="text-xs text-orange-600">
                                Vérification de maintenance recommandée
                            </p>
                        </div>
                        <button
                            onClick={() => handleQuickAction('quality')}
                            className="ml-auto px-3 py-1 bg-orange-600 text-white text-xs rounded-lg hover:bg-orange-700 transition-colors duration-200"
                        >
                            Vérifier
                        </button>
                    </div>
                )}
            </div>

            {/* Raccourcis clavier spécifiques au laboratoire */}
            <div className="mt-6 pt-4 border-t border-gray-200">
                <h4 className="text-sm font-semibold text-gray-700 mb-2">Raccourcis clavier</h4>
                <div className="grid grid-cols-2 gap-2 text-xs text-gray-600">
                    <div className="flex justify-between">
                        <span>Tests urgents:</span>
                        <kbd className="px-2 py-1 bg-gray-100 rounded">Ctrl+U</kbd>
                    </div>
                    <div className="flex justify-between">
                        <span>Rechercher:</span>
                        <kbd className="px-2 py-1 bg-gray-100 rounded">Ctrl+F</kbd>
                    </div>
                    <div className="flex justify-between">
                        <span>Valider résultats:</span>
                        <kbd className="px-2 py-1 bg-gray-100 rounded">Ctrl+V</kbd>
                    </div>
                    <div className="flex justify-between">
                        <span>Actualiser:</span>
                        <kbd className="px-2 py-1 bg-gray-100 rounded">F5</kbd>
                    </div>
                    <div className="flex justify-between">
                        <span>Imprimer:</span>
                        <kbd className="px-2 py-1 bg-gray-100 rounded">Ctrl+P</kbd>
                    </div>
                    <div className="flex justify-between">
                        <span>Rapport:</span>
                        <kbd className="px-2 py-1 bg-gray-100 rounded">Ctrl+R</kbd>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default QuickActionsPanel;
