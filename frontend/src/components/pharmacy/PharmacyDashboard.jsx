import React, { useState, useEffect } from 'react';
import { pharmacyAPI } from '../../services/api';
import PrescriptionDispenseList from './PrescriptionDispenseList';
import MedicationInventory from './MedicationInventory';
import PharmacyStats from './PharmacyStats';
import {
    HiClipboardList,
    HiCheckCircle,
    HiBeaker,
    HiRefresh,
    HiCube,
    HiChartBar,
    HiExclamationCircle,
    HiShieldCheck,
    HiCash,
    HiTrendingUp,
    HiClock,
    HiDocumentText
} from 'react-icons/hi';

const PharmacyDashboard = () => {
    const [pendingCount, setPendingCount] = useState(0);
    const [validatedCount, setValidatedCount] = useState(0);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [activeTab, setActiveTab] = useState('dashboard');
    const [stats, setStats] = useState({
        prescriptions: { pending_prescriptions: 0, dispensed_today: 0, dispensed_week: 0, dispensed_month: 0 },
        inventory: { total_medications: 0, total_stock: 0, low_stock_items: 0, expiring_soon: 0 },
        revenue: { revenue_today: 0, revenue_week: 0, revenue_month: 0 },
        top_medications: []
    });
    const [inventoryStats, setInventoryStats] = useState({
        total_items: 0,
        low_stock: 0,
        expiring_soon: 0,
        expired: 0
    });

    const fetchPrescriptionCounts = async () => {
        try {
            // Récupérer les prescriptions en attente
            const pendingResponse = await fetch('http://localhost:5000/prescriptions?status=pending', {
                headers: {
                    'Authorization': `Bearer ${sessionStorage.getItem('token')}`
                }
            });
            const pendingData = await pendingResponse.json();
            setPendingCount(pendingData.prescriptions ? pendingData.prescriptions.length : 0);

            // Récupérer les prescriptions validées
            const validatedResponse = await fetch('http://localhost:5000/prescriptions?status=dispensed', {
                headers: {
                    'Authorization': `Bearer ${sessionStorage.getItem('token')}`
                }
            });
            const validatedData = await validatedResponse.json();
            setValidatedCount(validatedData.prescriptions ? validatedData.prescriptions.length : 0);
        } catch (error) {
            console.error('Erreur lors du chargement des compteurs:', error);
            setError('Erreur lors du chargement des données');
        }
    };

    const fetchPharmacyStats = async () => {
        try {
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
            console.error('Erreur lors du chargement des statistiques:', error);
        }
    };

    const fetchInventoryStats = async () => {
        try {
            const response = await fetch('http://localhost:5000/pharmacy/inventory', {
                headers: {
                    'Authorization': `Bearer ${sessionStorage.getItem('token')}`
                }
            });
            const data = await response.json();
            if (data.status === 'success') {
                setInventoryStats(data.stats);
            }
        } catch (error) {
            console.error('Erreur lors du chargement de l\'inventaire:', error);
        }
    };

    useEffect(() => {
        fetchPrescriptionCounts();
        fetchPharmacyStats();
        fetchInventoryStats();
        // Rafraîchir les données toutes les 30 secondes
        const interval = setInterval(() => {
            fetchPrescriptionCounts();
            fetchPharmacyStats();
            fetchInventoryStats();
        }, 30000);
        return () => clearInterval(interval);
    }, []);

    // Fonction pour mettre à jour les compteurs après une action
    const handlePrescriptionUpdate = () => {
        fetchPrescriptionCounts();
        fetchPharmacyStats();
        fetchInventoryStats();
    };

    const handleRefresh = () => {
        fetchPrescriptionCounts();
        fetchPharmacyStats();
        fetchInventoryStats();
        setSuccess('Données actualisées');
        setTimeout(() => setSuccess(''), 3000);
    };

    const StatCard = ({ icon: Icon, title, value, subtitle, color, trend }) => (
        <div className={`${color} rounded-2xl shadow-lg p-6 text-white transform hover:scale-105 transition-transform duration-200`}>
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm font-medium opacity-90">{title}</p>
                    <p className="text-3xl font-bold">{value}</p>
                    {subtitle && <p className="text-xs opacity-75">{subtitle}</p>}
                </div>
                <Icon className="text-4xl opacity-60" />
            </div>
            {trend && (
                <div className="mt-2 flex items-center">
                    <HiTrendingUp className={`text-sm ${trend < 0 ? 'transform rotate-180' : ''}`} />
                    <span className="text-sm font-medium ml-1">{Math.abs(trend)}%</span>
                </div>
            )}
        </div>
    );

    return (
        <div className="space-y-8" style={{background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 50%, #f0f9ff 100%)', minHeight: '100vh', padding: '2rem'}}>
            {/* En-tête pharmacie bleue professionnelle */}
            <div className="rounded-3xl shadow-2xl p-8 text-white relative overflow-hidden" 
                 style={{background: 'linear-gradient(135deg, #1e40af 0%, #3730a3 50%, #1e3a8a 100%)'}}>
                
                {/* Éléments décoratifs pharmaceutiques */}
                <div className="absolute top-0 right-0 w-32 h-32 rounded-full opacity-10" 
                     style={{background: 'linear-gradient(135deg, #60a5fa 0%, #3b82f6 100%)', transform: 'translate(25%, -25%)'}}></div>
                <div className="absolute bottom-0 left-0 w-24 h-24 rounded-full opacity-10" 
                     style={{background: 'linear-gradient(135deg, #34d399 0%, #10b981 100%)', transform: 'translate(-25%, 25%)'}}></div>
                <div className="absolute top-1/3 left-1/4 w-3 h-3 rounded-full opacity-20" 
                     style={{backgroundColor: '#60a5fa'}}></div>
                <div className="absolute bottom-1/3 right-1/4 w-2 h-2 rounded-full opacity-30" 
                     style={{backgroundColor: '#34d399'}}></div>
                
                <div className="relative z-10 flex justify-between items-center">
                    <div>
                        <h1 className="text-4xl font-bold mb-3 flex items-center gap-4">
                            <div className="w-16 h-16 rounded-2xl flex items-center justify-center" 
                                 style={{background: 'linear-gradient(135deg, #60a5fa 0%, #3b82f6 100%)'}}>
                                <HiBeaker className="text-2xl text-white" />
                            </div>
                            <span>Pharmacie Af-MeD</span>
                        </h1>
                        <p className="text-xl font-medium mb-3" style={{color: '#bfdbfe'}}>
                            Dispensation pharmaceutique & gestion des médicaments
                        </p>
                        <div className="flex items-center space-x-6">
                            <div className="flex items-center space-x-2">
                                <div className="w-2 h-2 rounded-full" style={{backgroundColor: '#60a5fa'}}></div>
                                <span className="text-sm" style={{color: '#dbeafe'}}>Dispensation IA</span>
                            </div>
                            <div className="flex items-center space-x-2">
                                <div className="w-2 h-2 rounded-full" style={{backgroundColor: '#34d399'}}></div>
                                <span className="text-sm" style={{color: '#dbeafe'}}>Stock Temps Réel</span>
                            </div>
                            <div className="flex items-center space-x-2">
                                <div className="w-2 h-2 rounded-full" style={{backgroundColor: '#f59e0b'}}></div>
                                <span className="text-sm" style={{color: '#dbeafe'}}>Traçabilité</span>
                            </div>
                        </div>
                    </div>

                    {/* Navigation pharmaceutique moderne */}
                    <div className="flex items-center space-x-4">
                        <div className="flex space-x-3">
                            <button
                                onClick={() => setActiveTab('dashboard')}
                                className={`px-8 py-4 rounded-2xl font-bold transition-all duration-300 transform hover:scale-105 shadow-lg ${
                                    activeTab === 'dashboard'
                                        ? 'text-white'
                                        : 'text-white/70 hover:text-white hover:bg-white/10'
                                }`}
                                style={{
                                    background: activeTab === 'dashboard' 
                                        ? 'linear-gradient(135deg, #60a5fa 0%, #3b82f6 100%)' 
                                        : 'rgba(255, 255, 255, 0.1)',
                                    backdropFilter: 'blur(10px)'
                                }}
                            >
                                <div className="flex items-center space-x-2">
                                    <HiChartBar className="w-5 h-5" />
                                    <span>Dashboard</span>
                                </div>
                            </button>
                            <button
                                onClick={() => setActiveTab('prescriptions')}
                                className={`px-8 py-4 rounded-2xl font-bold transition-all duration-300 transform hover:scale-105 shadow-lg ${
                                    activeTab === 'prescriptions'
                                        ? 'text-white'
                                        : 'text-white/70 hover:text-white hover:bg-white/10'
                                }`}
                                style={{
                                    background: activeTab === 'prescriptions' 
                                        ? 'linear-gradient(135deg, #34d399 0%, #10b981 100%)' 
                                        : 'rgba(255, 255, 255, 0.1)',
                                    backdropFilter: 'blur(10px)'
                                }}
                            >
                                <div className="flex items-center space-x-2">
                                    <HiClipboardList className="w-5 h-5" />
                                    <span>Prescriptions</span>
                                    {pendingCount > 0 && (
                                        <span className="px-3 py-1 rounded-full text-sm font-bold text-white shadow-lg"
                                              style={{background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)'}}>
                                            {pendingCount}
                                        </span>
                                    )}
                                </div>
                            </button>
                            <button
                                onClick={() => setActiveTab('inventory')}
                                className={`px-8 py-4 rounded-2xl font-bold transition-all duration-300 transform hover:scale-105 shadow-lg ${
                                    activeTab === 'inventory'
                                        ? 'text-white'
                                        : 'text-white/70 hover:text-white hover:bg-white/10'
                                }`}
                                style={{
                                    background: activeTab === 'inventory' 
                                        ? 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)' 
                                        : 'rgba(255, 255, 255, 0.1)',
                                    backdropFilter: 'blur(10px)'
                                }}
                            >
                                <div className="flex items-center space-x-2">
                                    <HiCube className="w-5 h-5" />
                                    <span>Inventaire</span>
                                    {inventoryStats.low_stock > 0 && (
                                        <span className="px-3 py-1 rounded-full text-sm font-bold text-white shadow-lg"
                                              style={{background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)'}}>
                                            {inventoryStats.low_stock}
                                        </span>
                                    )}
                                </div>
                            </button>
                        </div>

                        <button
                            onClick={handleRefresh}
                            className="flex items-center space-x-3 px-6 py-3 rounded-2xl font-semibold transition-all duration-300 transform hover:scale-105 text-white shadow-lg"
                            style={{background: 'rgba(255, 255, 255, 0.2)', backdropFilter: 'blur(10px)'}}
                            title="Actualiser les données pharmaceutiques"
                        >
                            <HiRefresh className="text-xl" />
                            <span>Actualiser</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* Messages pharmaceutiques */}
            {error && (
                <div className="p-6 rounded-3xl border-l-4 shadow-lg animate-pulse" 
                     style={{backgroundColor: '#fef2f2', borderColor: '#60a5fa', color: '#dc2626'}}>
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                            <HiExclamationCircle className="text-2xl" style={{color: '#60a5fa'}} />
                            <span className="font-semibold text-lg">{error}</span>
                        </div>
                    </div>
                </div>
            )}

            {success && (
                <div className="p-6 rounded-3xl border-l-4 shadow-lg animate-pulse" 
                     style={{backgroundColor: '#f0fdf4', borderColor: '#34d399', color: '#059669'}}>
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                            <HiCheckCircle className="text-2xl" style={{color: '#34d399'}} />
                            <span className="font-semibold text-lg">{success}</span>
                        </div>
                    </div>
                </div>
            )}

            {/* Contenu selon l'onglet actif */}
            {activeTab === 'dashboard' && (
                <div className="space-y-8">
                    {/* Statistiques principales */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <StatCard
                            icon={HiClipboardList}
                            title="Prescriptions en attente"
                            value={pendingCount}
                            subtitle="À traiter"
                            color="bg-gradient-to-br from-blue-500 to-blue-600"
                        />
                        <StatCard
                            icon={HiCheckCircle}
                            title="Dispensées aujourd'hui"
                            value={stats.prescriptions.dispensed_today || 0}
                            subtitle="Validées"
                            color="bg-gradient-to-br from-green-500 to-green-600"
                        />
                        <StatCard
                            icon={HiCube}
                            title="Stock total"
                            value={stats.inventory.total_stock || 0}
                            subtitle="Unités"
                            color="bg-gradient-to-br from-purple-500 to-purple-600"
                        />
                        <StatCard
                            icon={HiCash}
                            title="Revenus du jour"
                            value={`${(stats.revenue.revenue_today || 0).toLocaleString('fr-FR')} FCFA`}
                            subtitle="Dispensations"
                            color="bg-gradient-to-br from-emerald-500 to-emerald-600"
                        />
                    </div>

                    {/* Alertes importantes */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="bg-white rounded-xl shadow-lg p-6">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                                <HiExclamationCircle className="text-orange-500 mr-2" />
                                Alertes Stock
                            </h3>
                            <div className="space-y-3">
                                <div className="flex justify-between items-center p-3 bg-red-50 rounded-lg">
                                    <span className="text-sm font-medium text-red-800">Stock faible</span>
                                    <span className="text-lg font-bold text-red-600">{inventoryStats.low_stock}</span>
                                </div>
                                <div className="flex justify-between items-center p-3 bg-orange-50 rounded-lg">
                                    <span className="text-sm font-medium text-orange-800">Expire bientôt</span>
                                    <span className="text-lg font-bold text-orange-600">{inventoryStats.expiring_soon}</span>
                                </div>
                                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                                    <span className="text-sm font-medium text-gray-800">Expiré</span>
                                    <span className="text-lg font-bold text-gray-600">{inventoryStats.expired}</span>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-xl shadow-lg p-6">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                                <HiChartBar className="text-blue-500 mr-2" />
                                Performance
                            </h3>
                            <div className="space-y-3">
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-gray-600">Cette semaine</span>
                                    <span className="font-bold text-blue-600">{stats.prescriptions.dispensed_week || 0}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-gray-600">Ce mois</span>
                                    <span className="font-bold text-green-600">{stats.prescriptions.dispensed_month || 0}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-gray-600">Revenus mois</span>
                                    <span className="font-bold text-emerald-600">
                                        {(stats.revenue.revenue_month || 0).toLocaleString('fr-FR')} FCFA
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-xl shadow-lg p-6">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                                <HiTrendingUp className="text-green-500 mr-2" />
                                Top Médicaments
                            </h3>
                            <div className="space-y-2">
                                {stats.top_medications && stats.top_medications.length > 0 ? (
                                    stats.top_medications.slice(0, 3).map((med, index) => (
                                        <div key={index} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                                            <span className="text-sm font-medium text-gray-800">{med.name}</span>
                                            <span className="text-sm font-bold text-green-600">{med.total_dispensed}</span>
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-sm text-gray-500">Aucune donnée disponible</p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'prescriptions' && (
                <PrescriptionDispenseList onPrescriptionUpdate={handlePrescriptionUpdate} />
            )}

            {activeTab === 'inventory' && (
                <MedicationInventory />
            )}
        </div>
    );
};

export default PharmacyDashboard;