import React, { useState } from 'react';
import {
    HiUserAdd,
    HiCurrencyDollar,
    HiDocumentText,
    HiPrinter,
    HiClipboardList,
    HiCalendar,
    HiSearch,
    HiRefresh,
    HiDownload,
    HiChartBar,
    HiCog,
    HiExclamation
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
            id: 'register',
            title: 'Nouveau Patient',
            description: 'Enregistrer un nouveau patient',
            icon: HiUserAdd,
            color: 'bg-gradient-to-br from-blue-500 to-blue-600',
            action: () => handleQuickAction('register')
        },
        {
            id: 'payment',
            title: 'Valider Paiement',
            description: 'Traiter les paiements en attente',
            icon: HiCurrencyDollar,
            color: 'bg-gradient-to-br from-green-500 to-green-600',
            badge: stats?.pendingPayments || 0,
            action: () => handleQuickAction('payment')
        },
        {
            id: 'search',
            title: 'Rechercher Patient',
            description: 'Recherche avancée dans la base',
            icon: HiSearch,
            color: 'bg-gradient-to-br from-purple-500 to-purple-600',
            action: () => handleQuickAction('search')
        },
        {
            id: 'reports',
            title: 'Générer Rapport',
            description: 'Rapports et statistiques',
            icon: HiChartBar,
            color: 'bg-gradient-to-br from-indigo-500 to-indigo-600',
            action: () => handleQuickAction('reports')
        },
        {
            id: 'print',
            title: 'Impression',
            description: 'Cartes patients, factures',
            icon: HiPrinter,
            color: 'bg-gradient-to-br from-gray-500 to-gray-600',
            action: () => handleQuickAction('print')
        },
        {
            id: 'calendar',
            title: 'Planning',
            description: 'Rendez-vous et planning',
            icon: HiCalendar,
            color: 'bg-gradient-to-br from-orange-500 to-orange-600',
            action: () => handleQuickAction('calendar')
        }
    ];

    return (
        <div className="bg-white rounded-2xl shadow-xl p-6">
            <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-900 flex items-center">
                    <div className="p-2 bg-green-100 rounded-lg mr-3">
                        <HiClipboardList className="text-green-600 text-xl" />
                    </div>
                    Actions Rapides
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

            {/* Alertes rapides */}
            <div className="mt-6 space-y-3">
                {stats?.pendingPayments > 5 && (
                    <div className="flex items-center p-3 bg-yellow-50 border-l-4 border-yellow-400 rounded-lg">
                        <HiExclamation className="h-5 w-5 text-yellow-600 mr-3" />
                        <div>
                            <p className="text-sm font-medium text-yellow-800">
                                {stats.pendingPayments} paiements en attente
                            </p>
                            <p className="text-xs text-yellow-600">
                                Traitement recommandé pour éviter les retards
                            </p>
                        </div>
                        <button
                            onClick={() => handleQuickAction('payment')}
                            className="ml-auto px-3 py-1 bg-yellow-600 text-white text-xs rounded-lg hover:bg-yellow-700 transition-colors duration-200"
                        >
                            Traiter
                        </button>
                    </div>
                )}

                {stats?.averageWaitTime > 30 && (
                    <div className="flex items-center p-3 bg-red-50 border-l-4 border-red-400 rounded-lg">
                        <HiExclamation className="h-5 w-5 text-red-600 mr-3" />
                        <div>
                            <p className="text-sm font-medium text-red-800">
                                Temps d'attente élevé ({stats.averageWaitTime} min)
                            </p>
                            <p className="text-xs text-red-600">
                                Optimisation du flux recommandée
                            </p>
                        </div>
                    </div>
                )}

                {stats?.todayRegistrations > 20 && (
                    <div className="flex items-center p-3 bg-green-50 border-l-4 border-green-400 rounded-lg">
                        <HiClipboardList className="h-5 w-5 text-green-600 mr-3" />
                        <div>
                            <p className="text-sm font-medium text-green-800">
                                Journée très active ({stats.todayRegistrations} patients)
                            </p>
                            <p className="text-xs text-green-600">
                                Excellente performance aujourd'hui
                            </p>
                        </div>
                    </div>
                )}
            </div>

            {/* Raccourcis clavier */}
            <div className="mt-6 pt-4 border-t border-gray-200">
                <h4 className="text-sm font-semibold text-gray-700 mb-2">Raccourcis clavier</h4>
                <div className="grid grid-cols-2 gap-2 text-xs text-gray-600">
                    <div className="flex justify-between">
                        <span>Nouveau patient:</span>
                        <kbd className="px-2 py-1 bg-gray-100 rounded">Ctrl+N</kbd>
                    </div>
                    <div className="flex justify-between">
                        <span>Rechercher:</span>
                        <kbd className="px-2 py-1 bg-gray-100 rounded">Ctrl+F</kbd>
                    </div>
                    <div className="flex justify-between">
                        <span>Paiements:</span>
                        <kbd className="px-2 py-1 bg-gray-100 rounded">Ctrl+P</kbd>
                    </div>
                    <div className="flex justify-between">
                        <span>Actualiser:</span>
                        <kbd className="px-2 py-1 bg-gray-100 rounded">F5</kbd>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default QuickActionsPanel;
