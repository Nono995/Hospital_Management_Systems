import React, { useState, useEffect } from 'react';
import {
    HiChartBar,
    HiTrendingUp,
    HiCash,
    HiClipboardList,
    HiCube,
    HiCalendar,
    HiRefresh
} from 'react-icons/hi';

const PharmacyStats = () => {
    const [stats, setStats] = useState({
        prescriptions: { pending_prescriptions: 0, dispensed_today: 0, dispensed_week: 0, dispensed_month: 0 },
        inventory: { total_medications: 0, total_stock: 0, low_stock_items: 0, expiring_soon: 0 },
        revenue: { revenue_today: 0, revenue_week: 0, revenue_month: 0 },
        top_medications: []
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            setLoading(true);
            const response = await fetch('http://localhost:5000/pharmacy/stats', {
                headers: {
                    'Authorization': `Bearer ${sessionStorage.getItem('token')}`
                }
            });
            const data = await response.json();
            if (data.status === 'success') {
                setStats(data.stats);
            }
        } catch (error) {
            console.error('Erreur chargement statistiques:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* En-tête */}
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900 flex items-center">
                    <HiChartBar className="text-green-500 mr-2" />
                    Statistiques Pharmacie
                </h2>
                <button
                    onClick={fetchStats}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center"
                >
                    <HiRefresh className="mr-2" />
                    Actualiser
                </button>
            </div>

            {/* Statistiques principales */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg p-6 text-white">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium opacity-90">Prescriptions en attente</p>
                            <p className="text-3xl font-bold">{stats.prescriptions.pending_prescriptions}</p>
                        </div>
                        <HiClipboardList className="text-4xl opacity-60" />
                    </div>
                </div>

                <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg p-6 text-white">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium opacity-90">Dispensées aujourd'hui</p>
                            <p className="text-3xl font-bold">{stats.prescriptions.dispensed_today}</p>
                        </div>
                        <HiTrendingUp className="text-4xl opacity-60" />
                    </div>
                </div>

                <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl shadow-lg p-6 text-white">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium opacity-90">Médicaments en stock</p>
                            <p className="text-3xl font-bold">{stats.inventory.total_medications}</p>
                        </div>
                        <HiCube className="text-4xl opacity-60" />
                    </div>
                </div>

                <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl shadow-lg p-6 text-white">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium opacity-90">Revenus du jour</p>
                            <p className="text-2xl font-bold">{stats.revenue.revenue_today?.toLocaleString('fr-FR')} FCFA</p>
                        </div>
                        <HiCash className="text-4xl opacity-60" />
                    </div>
                </div>
            </div>

            {/* Graphiques et détails */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Performance temporelle */}
                <div className="bg-white rounded-xl shadow-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                        <HiCalendar className="text-blue-500 mr-2" />
                        Performance Temporelle
                    </h3>
                    <div className="space-y-4">
                        <div className="flex justify-between items-center p-4 bg-blue-50 rounded-lg">
                            <div>
                                <p className="text-sm text-gray-600">Prescriptions cette semaine</p>
                                <p className="text-2xl font-bold text-blue-600">{stats.prescriptions.dispensed_week}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-sm text-gray-600">Revenus</p>
                                <p className="text-lg font-semibold text-blue-600">
                                    {stats.revenue.revenue_week?.toLocaleString('fr-FR')} FCFA
                                </p>
                            </div>
                        </div>

                        <div className="flex justify-between items-center p-4 bg-green-50 rounded-lg">
                            <div>
                                <p className="text-sm text-gray-600">Prescriptions ce mois</p>
                                <p className="text-2xl font-bold text-green-600">{stats.prescriptions.dispensed_month}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-sm text-gray-600">Revenus</p>
                                <p className="text-lg font-semibold text-green-600">
                                    {stats.revenue.revenue_month?.toLocaleString('fr-FR')} FCFA
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Top médicaments */}
                <div className="bg-white rounded-xl shadow-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                        <HiTrendingUp className="text-green-500 mr-2" />
                        Top Médicaments (30 jours)
                    </h3>
                    <div className="space-y-3">
                        {stats.top_medications && stats.top_medications.length > 0 ? (
                            stats.top_medications.map((med, index) => (
                                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                    <div className="flex items-center">
                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm ${
                                            index === 0 ? 'bg-yellow-500' :
                                            index === 1 ? 'bg-gray-400' :
                                            index === 2 ? 'bg-orange-500' : 'bg-blue-500'
                                        }`}>
                                            {index + 1}
                                        </div>
                                        <div className="ml-3">
                                            <p className="font-medium text-gray-900">{med.name}</p>
                                            <p className="text-sm text-gray-500">{med.dispensation_count} dispensations</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-bold text-green-600">{med.total_dispensed}</p>
                                        <p className="text-xs text-gray-500">unités</p>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="text-center py-8">
                                <HiChartBar className="mx-auto h-12 w-12 text-gray-400" />
                                <p className="mt-2 text-sm text-gray-500">Aucune donnée disponible</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Alertes inventaire */}
            <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <HiCube className="text-orange-500 mr-2" />
                    État de l'Inventaire
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-4 bg-red-50 rounded-lg border border-red-200">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-red-800">Stock faible</p>
                                <p className="text-2xl font-bold text-red-600">{stats.inventory.low_stock_items}</p>
                            </div>
                            <div className="text-red-500">
                                <HiCube className="text-2xl" />
                            </div>
                        </div>
                        <p className="text-xs text-red-600 mt-1">Nécessite réapprovisionnement</p>
                    </div>

                    <div className="p-4 bg-orange-50 rounded-lg border border-orange-200">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-orange-800">Expire bientôt</p>
                                <p className="text-2xl font-bold text-orange-600">{stats.inventory.expiring_soon}</p>
                            </div>
                            <div className="text-orange-500">
                                <HiCalendar className="text-2xl" />
                            </div>
                        </div>
                        <p className="text-xs text-orange-600 mt-1">Dans les 30 prochains jours</p>
                    </div>

                    <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-green-800">Stock total</p>
                                <p className="text-2xl font-bold text-green-600">{stats.inventory.total_stock}</p>
                            </div>
                            <div className="text-green-500">
                                <HiTrendingUp className="text-2xl" />
                            </div>
                        </div>
                        <p className="text-xs text-green-600 mt-1">Unités disponibles</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PharmacyStats;
