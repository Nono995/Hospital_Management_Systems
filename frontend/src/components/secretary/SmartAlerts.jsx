import React, { useState, useEffect } from 'react';
import {
    HiExclamation,
    HiCheckCircle,
    HiInformationCircle,
    HiX,
    HiClock,
    HiCurrencyDollar,
    HiUsers,
    HiTrendingUp,
    HiTrendingDown,
    HiBell
} from 'react-icons/hi';

const SmartAlerts = ({ stats, onAction }) => {
    const [alerts, setAlerts] = useState([]);
    const [dismissedAlerts, setDismissedAlerts] = useState(new Set());

    useEffect(() => {
        generateSmartAlerts();
    }, [stats]);

    const generateSmartAlerts = () => {
        const newAlerts = [];

        // Alerte paiements en attente
        if (stats.pendingPayments > 5) {
            newAlerts.push({
                id: 'pending-payments',
                type: 'warning',
                title: 'Paiements en attente élevés',
                message: `${stats.pendingPayments} paiements nécessitent un traitement urgent`,
                action: 'payment',
                actionText: 'Traiter maintenant',
                priority: 'high',
                icon: HiCurrencyDollar
            });
        }

        // Alerte temps d'attente
        if (stats.averageWaitTime > 30) {
            newAlerts.push({
                id: 'wait-time',
                type: 'error',
                title: 'Temps d\'attente critique',
                message: `Temps d'attente moyen: ${stats.averageWaitTime} minutes`,
                action: 'optimize',
                actionText: 'Optimiser le flux',
                priority: 'critical',
                icon: HiClock
            });
        }

        // Alerte performance positive
        if (stats.todayRegistrations > 20) {
            newAlerts.push({
                id: 'high-activity',
                type: 'success',
                title: 'Journée très active',
                message: `${stats.todayRegistrations} nouveaux patients aujourd'hui`,
                action: 'view-stats',
                actionText: 'Voir les détails',
                priority: 'info',
                icon: HiUsers
            });
        }

        // Alerte revenus mensuels
        if (stats.monthlyRevenue > 500000) {
            newAlerts.push({
                id: 'revenue-milestone',
                type: 'success',
                title: 'Objectif de revenus atteint',
                message: `Revenus du mois: ${stats.monthlyRevenue.toLocaleString('fr-FR', { style: 'currency', currency: 'XAF' })}`,
                action: 'view-revenue',
                actionText: 'Voir le rapport',
                priority: 'info',
                icon: HiTrendingUp
            });
        }

        // Alerte taux de completion faible
        const completionRate = stats.todayRegistrations > 0 ? (stats.completedToday / stats.todayRegistrations) * 100 : 0;
        if (completionRate < 50 && stats.todayRegistrations > 5) {
            newAlerts.push({
                id: 'low-completion',
                type: 'warning',
                title: 'Taux de completion faible',
                message: `Seulement ${completionRate.toFixed(1)}% des patients ont terminé leur consultation`,
                action: 'check-workflow',
                actionText: 'Vérifier le workflow',
                priority: 'medium',
                icon: HiTrendingDown
            });
        }

        // Alerte système - maintenance recommandée
        const currentHour = new Date().getHours();
        if (currentHour >= 18 && stats.todayRegistrations === 0) {
            newAlerts.push({
                id: 'maintenance-time',
                type: 'info',
                title: 'Période de maintenance',
                message: 'Moment idéal pour effectuer la maintenance du système',
                action: 'maintenance',
                actionText: 'Planifier',
                priority: 'low',
                icon: HiInformationCircle
            });
        }

        // Filtrer les alertes déjà fermées
        const filteredAlerts = newAlerts.filter(alert => !dismissedAlerts.has(alert.id));
        setAlerts(filteredAlerts);
    };

    const handleDismissAlert = (alertId) => {
        setDismissedAlerts(prev => new Set([...prev, alertId]));
        setAlerts(prev => prev.filter(alert => alert.id !== alertId));
    };

    const handleAlertAction = (alert) => {
        if (onAction) {
            onAction(alert.action, alert);
        }
        handleDismissAlert(alert.id);
    };

    const getAlertStyles = (type) => {
        switch (type) {
            case 'error':
                return {
                    container: 'bg-red-50 border-l-4 border-red-400',
                    icon: 'text-red-600',
                    title: 'text-red-800',
                    message: 'text-red-700',
                    button: 'bg-red-600 hover:bg-red-700 text-white'
                };
            case 'warning':
                return {
                    container: 'bg-yellow-50 border-l-4 border-yellow-400',
                    icon: 'text-yellow-600',
                    title: 'text-yellow-800',
                    message: 'text-yellow-700',
                    button: 'bg-yellow-600 hover:bg-yellow-700 text-white'
                };
            case 'success':
                return {
                    container: 'bg-green-50 border-l-4 border-green-400',
                    icon: 'text-green-600',
                    title: 'text-green-800',
                    message: 'text-green-700',
                    button: 'bg-green-600 hover:bg-green-700 text-white'
                };
            case 'info':
            default:
                return {
                    container: 'bg-blue-50 border-l-4 border-blue-400',
                    icon: 'text-blue-600',
                    title: 'text-blue-800',
                    message: 'text-blue-700',
                    button: 'bg-blue-600 hover:bg-blue-700 text-white'
                };
        }
    };

    const getPriorityOrder = (priority) => {
        switch (priority) {
            case 'critical': return 1;
            case 'high': return 2;
            case 'medium': return 3;
            case 'low': return 4;
            case 'info': return 5;
            default: return 6;
        }
    };

    // Trier les alertes par priorité
    const sortedAlerts = alerts.sort((a, b) => getPriorityOrder(a.priority) - getPriorityOrder(b.priority));

    if (sortedAlerts.length === 0) {
        return null;
    }

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                    <HiBell className="mr-2 text-orange-500" />
                    Alertes Intelligentes
                    <span className="ml-2 bg-orange-100 text-orange-800 text-sm font-medium px-2.5 py-0.5 rounded-full">
                        {sortedAlerts.length}
                    </span>
                </h3>
                {sortedAlerts.length > 3 && (
                    <button
                        onClick={() => setDismissedAlerts(new Set(alerts.map(a => a.id)))}
                        className="text-sm text-gray-500 hover:text-gray-700"
                    >
                        Tout masquer
                    </button>
                )}
            </div>

            <div className="space-y-3">
                {sortedAlerts.slice(0, 5).map((alert) => {
                    const styles = getAlertStyles(alert.type);
                    const Icon = alert.icon;

                    return (
                        <div key={alert.id} className={`${styles.container} rounded-lg p-4 shadow-sm`}>
                            <div className="flex items-start">
                                <Icon className={`h-5 w-5 ${styles.icon} mr-3 mt-0.5 flex-shrink-0`} />
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1">
                                            <h4 className={`text-sm font-semibold ${styles.title}`}>
                                                {alert.title}
                                            </h4>
                                            <p className={`text-sm ${styles.message} mt-1`}>
                                                {alert.message}
                                            </p>
                                        </div>
                                        <button
                                            onClick={() => handleDismissAlert(alert.id)}
                                            className="ml-4 text-gray-400 hover:text-gray-600 flex-shrink-0"
                                        >
                                            <HiX className="h-4 w-4" />
                                        </button>
                                    </div>
                                    
                                    {alert.action && (
                                        <div className="mt-3 flex items-center space-x-2">
                                            <button
                                                onClick={() => handleAlertAction(alert)}
                                                className={`px-3 py-1 text-xs font-medium rounded-lg transition-colors duration-200 ${styles.button}`}
                                            >
                                                {alert.actionText}
                                            </button>
                                            {alert.priority === 'critical' && (
                                                <span className="inline-flex items-center px-2 py-1 text-xs font-medium bg-red-100 text-red-800 rounded-full">
                                                    <HiExclamation className="h-3 w-3 mr-1" />
                                                    Urgent
                                                </span>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {sortedAlerts.length > 5 && (
                <div className="text-center">
                    <button
                        onClick={() => alert(`${sortedAlerts.length - 5} autres alertes disponibles`)}
                        className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                    >
                        Voir {sortedAlerts.length - 5} autres alertes
                    </button>
                </div>
            )}
        </div>
    );
};

export default SmartAlerts;
