import React, { useState, useEffect } from 'react';
import {
    HiExclamation,
    HiCheckCircle,
    HiInformationCircle,
    HiX,
    HiClock,
    HiBeaker,
    HiShieldCheck,
    HiTrendingUp,
    HiTrendingDown,
    HiBell,
    HiCog,
    HiDocumentText
} from 'react-icons/hi';

const SmartAlerts = ({ stats, onAction }) => {
    const [alerts, setAlerts] = useState([]);
    const [dismissedAlerts, setDismissedAlerts] = useState(new Set());

    useEffect(() => {
        generateLabAlerts();
    }, [stats]);

    const generateLabAlerts = () => {
        const newAlerts = [];

        // Alerte tests urgents
        if (stats.urgentTests > 0) {
            newAlerts.push({
                id: 'urgent-tests',
                type: 'error',
                title: 'Tests urgents en attente',
                message: `${stats.urgentTests} test(s) urgent(s) nécessitent un traitement immédiat`,
                action: 'urgent',
                actionText: 'Traiter maintenant',
                priority: 'critical',
                icon: HiExclamation
            });
        }

        // Alerte validation en retard
        if (stats.pendingValidation > 10) {
            newAlerts.push({
                id: 'pending-validation',
                type: 'warning',
                title: 'Validation en retard',
                message: `${stats.pendingValidation} résultats en attente de validation depuis plus de 2h`,
                action: 'validate',
                actionText: 'Valider les résultats',
                priority: 'high',
                icon: HiClock
            });
        }

        // Alerte équipement
        if (stats.equipmentAlerts > 0) {
            newAlerts.push({
                id: 'equipment-maintenance',
                type: 'warning',
                title: 'Maintenance équipement',
                message: `${stats.equipmentAlerts} équipement(s) nécessite(nt) une vérification`,
                action: 'quality',
                actionText: 'Vérifier équipements',
                priority: 'medium',
                icon: HiCog
            });
        }

        // Alerte performance positive
        if (stats.completedToday > 30) {
            newAlerts.push({
                id: 'high-productivity',
                type: 'success',
                title: 'Productivité exceptionnelle',
                message: `${stats.completedToday} tests traités aujourd'hui - Record battu !`,
                action: 'view-stats',
                actionText: 'Voir les détails',
                priority: 'info',
                icon: HiTrendingUp
            });
        }

        // Alerte qualité
        if (stats.qualityScore < 95 && stats.completedToday > 5) {
            newAlerts.push({
                id: 'quality-concern',
                type: 'warning',
                title: 'Score qualité en baisse',
                message: `Score qualité: ${stats.qualityScore}% - Vérification recommandée`,
                action: 'quality-check',
                actionText: 'Contrôle qualité',
                priority: 'medium',
                icon: HiShieldCheck
            });
        }

        // Alerte temps de traitement
        if (stats.averageProcessingTime > 45) {
            newAlerts.push({
                id: 'slow-processing',
                type: 'warning',
                title: 'Temps de traitement élevé',
                message: `Temps moyen: ${stats.averageProcessingTime} min - Optimisation nécessaire`,
                action: 'optimize',
                actionText: 'Optimiser workflow',
                priority: 'medium',
                icon: HiTrendingDown
            });
        }

        // Alerte stock réactifs
        if (stats.lowStockReagents > 0) {
            newAlerts.push({
                id: 'low-stock',
                type: 'warning',
                title: 'Stock réactifs faible',
                message: `${stats.lowStockReagents} réactif(s) en stock faible`,
                action: 'inventory',
                actionText: 'Gérer stock',
                priority: 'medium',
                icon: HiBeaker
            });
        }

        // Alerte rapport journalier
        const currentHour = new Date().getHours();
        if (currentHour >= 17 && stats.completedToday > 0 && !stats.dailyReportGenerated) {
            newAlerts.push({
                id: 'daily-report',
                type: 'info',
                title: 'Rapport journalier',
                message: 'Moment idéal pour générer le rapport de la journée',
                action: 'generate-report',
                actionText: 'Générer rapport',
                priority: 'low',
                icon: HiDocumentText
            });
        }

        // Alerte calibrage
        if (stats.calibrationDue > 0) {
            newAlerts.push({
                id: 'calibration-due',
                type: 'error',
                title: 'Calibrage requis',
                message: `${stats.calibrationDue} équipement(s) nécessite(nt) un calibrage`,
                action: 'calibration',
                actionText: 'Programmer calibrage',
                priority: 'high',
                icon: HiCog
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
                    <HiBell className="mr-2 text-blue-500" />
                    Alertes Laboratoire
                    <span className="ml-2 bg-blue-100 text-blue-800 text-sm font-medium px-2.5 py-0.5 rounded-full">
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
                                                    Critique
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
