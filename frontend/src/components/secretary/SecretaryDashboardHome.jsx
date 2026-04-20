import React, { useState, useEffect } from 'react';
import { secretaryAPI } from '../../services/api';
import {
    HiUsers,
    HiUserAdd,
    HiClipboardCheck,
    HiRefresh,
    HiTrendingUp,
    HiCalendar,
    HiClock,
    HiClipboardList
} from 'react-icons/hi';

const SecretaryDashboardHome = () => {
    const [dashboardData, setDashboardData] = useState({
        totalPatients: 0,
        todayRegistrations: 0,
        completedToday: 0,
        weeklyGrowth: 0,
        pendingConsultations: 0
    });

    const [pendingPatients, setPendingPatients] = useState([]);
    const [recentActivities, setRecentActivities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [lastUpdate, setLastUpdate] = useState(null);

    useEffect(() => {
        loadDashboardData();
        const interval = setInterval(loadDashboardData, 5 * 60 * 1000);
        return () => clearInterval(interval);
    }, []);

    const loadDashboardData = async () => {
        try {
            setLoading(true);

            // Charger les statistiques depuis l'API
            const statsResponse = await secretaryAPI.getStats();
            console.log('Stats Response:', statsResponse);

            // Charger les patients du jour
            const todayPatientsResponse = await secretaryAPI.getTodayPatients();
            const patients = todayPatientsResponse.patients || [];
            console.log('Today Patients:', patients);

            // Charger tous les patients pour les patients récents
            const allPatientsResponse = await secretaryAPI.getPatients();
            const allPatients = allPatientsResponse.patients || allPatientsResponse || [];
            console.log('All Patients Response:', allPatientsResponse);
            console.log('All Patients Array:', allPatients);

            // Charger les patients en attente
            const pendingPatientsResponse = await secretaryAPI.getPendingPatients();
            const pendingPatients = pendingPatientsResponse.patients || pendingPatientsResponse || [];
            console.log('Pending Patients Response:', pendingPatientsResponse);
            console.log('Pending Patients Array:', pendingPatients);

            // Utiliser les statistiques directement de l'API
            setDashboardData({
                totalPatients: statsResponse.totalPatients || 0,
                todayRegistrations: statsResponse.todayRegistrations || 0,
                completedToday: statsResponse.completedToday || 0,
                weeklyGrowth: statsResponse.weeklyGrowth || 0,
                pendingConsultations: statsResponse.pendingConsultations || 0
            });



            // Filtrer les patients en attente (avec statut en attente)
            const validPendingPatients = pendingPatients
                .filter(p => p.name && p.created_at && !isNaN(new Date(p.created_at).getTime()))
                .slice(0, 6)
                .map(p => ({
                    ...p,
                    status: p.status || 'registered',
                    patientNumber: p.patient_number || p.patientNumber || `P${String(p.id).padStart(6, '0')}`,
                    phone: p.phone || 'Non renseigné',
                    serviceName: p.serviceName || p.service_name || 'Service non défini',
                    price: p.price || 0
                }));

            // Générer les activités récentes à partir de tous les patients
            const activities = generateRecentActivities(allPatients, pendingPatients);

            setPendingPatients(validPendingPatients);
            setRecentActivities(activities);
            setLastUpdate(new Date());

        } catch (error) {
            console.error('Erreur lors du chargement des données:', error);
            // Données par défaut en cas d'erreur
            setDashboardData({
                totalPatients: 0,
                todayRegistrations: 0,
                completedToday: 0,
                weeklyGrowth: 0,
                pendingConsultations: 0
            });
            setPendingPatients([]);
            setRecentActivities([]);
        } finally {
            setLoading(false);
        }
    };

    const calculateWeeklyGrowth = (patients) => {
        try {
            const now = new Date();
            const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

            const thisWeekCount = patients.filter(p => {
                const date = new Date(p.created_at);
                return !isNaN(date.getTime()) && date >= oneWeekAgo;
            }).length;

            return thisWeekCount;
        } catch (error) {
            return 0;
        }
    };

    const generateRecentActivities = (allPatients, pendingPatients = []) => {
        const activities = [];

        // Activités des patients récents (dernières 48h pour avoir plus de données)
        const now = new Date();
        const twoDaysAgo = new Date(now.getTime() - 48 * 60 * 60 * 1000);

        // Enregistrements de patients récents
        allPatients
            .filter(p => {
                if (!p.created_at) return false;
                const patientDate = new Date(p.created_at);
                return !isNaN(patientDate.getTime()) && patientDate >= twoDaysAgo;
            })
            .slice(0, 5)
            .forEach(patient => {
                const activityTime = new Date(patient.created_at);
                activities.push({
                    id: `patient-${patient.id}`,
                    type: 'patient_registered',
                    title: 'Patient enregistré',
                    description: `${patient.name} (N° ${patient.patient_number || `P${String(patient.id).padStart(6, '0')}`})`,
                    time: activityTime,
                    icon: HiUserAdd,
                    color: 'text-green-600'
                });
            });

        // Activités simulées basées sur les données réelles
        // Admission aux services (basé sur les patients en attente)
        if (pendingPatients && pendingPatients.length > 0) {
            pendingPatients.slice(0, 3).forEach(patient => {
                const activityTime = new Date(patient.created_at);
                if (!isNaN(activityTime.getTime())) {
                    activities.push({
                        id: `service-${patient.id}`,
                        type: 'service_admission',
                        title: 'Admission au service',
                        description: `${patient.name} admis en ${patient.serviceName || 'Service général'}`,
                        time: activityTime,
                        icon: HiClipboardCheck,
                        color: 'text-blue-600'
                    });
                }
            });
        }

        // Activités de paiement (simulées)
        allPatients
            .filter(p => p.created_at)
            .slice(0, 2)
            .forEach(patient => {
                const activityTime = new Date(patient.created_at);
                // Ajouter quelques minutes pour simuler un paiement après enregistrement
                activityTime.setMinutes(activityTime.getMinutes() + 15);

                if (activityTime <= now) {
                    activities.push({
                        id: `payment-${patient.id}`,
                        type: 'payment_received',
                        title: 'Paiement reçu',
                        description: `Paiement de ${patient.name} traité`,
                        time: activityTime,
                        icon: HiClipboardList,
                        color: 'text-purple-600'
                    });
                }
            });

        return activities
            .sort((a, b) => new Date(b.time) - new Date(a.time))
            .slice(0, 8);
    };

    const formatTimeAgo = (date) => {
        try {
            const now = new Date();
            const diffInMinutes = Math.floor((now - new Date(date)) / (1000 * 60));

            if (diffInMinutes < 1) return 'À l\'instant';
            if (diffInMinutes < 60) return `Il y a ${diffInMinutes} min`;
            if (diffInMinutes < 1440) return `Il y a ${Math.floor(diffInMinutes / 60)}h`;
            return `Il y a ${Math.floor(diffInMinutes / 1440)} jour(s)`;
        } catch (error) {
            return 'Récemment';
        }
    };



    const formatDate = (dateString) => {
        try {
            const date = new Date(dateString);
            if (isNaN(date.getTime())) return 'Date invalide';

            return date.toLocaleDateString('fr-FR', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric'
            });
        } catch (error) {
            return 'Date invalide';
        }
    };

    const formatTime = (dateString) => {
        try {
            const date = new Date(dateString);
            if (isNaN(date.getTime())) return '--:--';

            return date.toLocaleTimeString('fr-FR', {
                hour: '2-digit',
                minute: '2-digit'
            });
        } catch (error) {
            return '--:--';
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-4 border-green-500 border-t-transparent mx-auto"></div>
                    <p className="mt-4 text-gray-600 font-medium">Chargement du dashboard...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            {/* En-tête secrétariat moderne */}
            <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-xl p-8 border border-white/20 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 rounded-full opacity-10"
                    style={{ background: 'linear-gradient(135deg, #f472b6 0%, #ec4899 100%)', transform: 'translate(25%, -25%)' }}></div>

                <div className="relative z-10 flex justify-between items-start">
                    <div>
                        <h1 className="text-4xl font-bold mb-3 flex items-center gap-4" style={{ color: '#be185d' }}>
                            <div className="w-16 h-16 rounded-2xl flex items-center justify-center"
                                style={{ background: 'linear-gradient(135deg, #f472b6 0%, #ec4899 100%)' }}>
                                <HiClipboardList className="text-2xl text-white" />
                            </div>
                            <span>Dashboard Secrétariat</span>
                        </h1>
                        <p className="text-xl text-gray-600 font-medium mb-3">
                            Centre de coordination et gestion hospitalière
                        </p>
                        {lastUpdate && (
                            <div className="flex items-center space-x-2">
                                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: '#34d399' }}></div>
                                <p className="text-sm text-gray-500 font-medium">
                                    Dernière synchronisation: {formatTime(lastUpdate)}
                                </p>
                            </div>
                        )}
                    </div>
                    <button
                        onClick={loadDashboardData}
                        className="flex items-center space-x-3 px-8 py-4 rounded-2xl font-bold text-white transition-all duration-300 transform hover:scale-105 shadow-lg"
                        style={{ background: 'linear-gradient(135deg, #f472b6 0%, #ec4899 100%)' }}
                    >
                        <HiRefresh className="text-xl" />
                        <span>Actualiser</span>
                    </button>
                </div>
            </div>

            {/* Statistiques secrétariat modernes */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-8">
                {/* Total Patients */}
                <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-xl p-8 border border-white/20 relative overflow-hidden transform hover:scale-105 transition-all duration-300">
                    <div className="absolute top-0 right-0 w-20 h-20 rounded-full opacity-10"
                        style={{ background: 'linear-gradient(135deg, #f472b6 0%, #ec4899 100%)', transform: 'translate(25%, -25%)' }}></div>
                    <div className="relative z-10 flex items-center justify-between">
                        <div>
                            <p className="text-gray-600 text-sm font-semibold mb-2">Total Patients</p>
                            <p className="text-4xl font-bold" style={{ color: '#be185d' }}>{dashboardData.totalPatients.toLocaleString()}</p>
                            <div className="w-12 h-1 rounded-full mt-3"
                                style={{ background: 'linear-gradient(90deg, #f472b6 0%, #ec4899 100%)' }}></div>
                        </div>
                        <div className="w-16 h-16 rounded-2xl flex items-center justify-center"
                            style={{ background: 'linear-gradient(135deg, #f472b6 0%, #ec4899 100%)' }}>
                            <HiUsers className="text-2xl text-white" />
                        </div>
                    </div>
                </div>

                {/* Patients Aujourd'hui */}
                <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-xl p-8 border border-white/20 relative overflow-hidden transform hover:scale-105 transition-all duration-300">
                    <div className="absolute top-0 right-0 w-20 h-20 rounded-full opacity-10"
                        style={{ background: 'linear-gradient(135deg, #67e8f9 0%, #06b6d4 100%)', transform: 'translate(25%, -25%)' }}></div>
                    <div className="relative z-10 flex items-center justify-between">
                        <div>
                            <p className="text-gray-600 text-sm font-semibold mb-2">Aujourd'hui</p>
                            <p className="text-4xl font-bold" style={{ color: '#be185d' }}>{dashboardData.todayRegistrations}</p>
                            <div className="w-12 h-1 rounded-full mt-3"
                                style={{ background: 'linear-gradient(90deg, #67e8f9 0%, #06b6d4 100%)' }}></div>
                        </div>
                        <div className="w-16 h-16 rounded-2xl flex items-center justify-center"
                            style={{ background: 'linear-gradient(135deg, #67e8f9 0%, #06b6d4 100%)' }}>
                            <HiUserAdd className="text-2xl text-white" />
                        </div>
                    </div>
                </div>

                {/* Consultations en Attente */}
                <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-xl p-8 border border-white/20 relative overflow-hidden transform hover:scale-105 transition-all duration-300">
                    <div className="absolute top-0 right-0 w-20 h-20 rounded-full opacity-10"
                        style={{ background: 'linear-gradient(135deg, #a78bfa 0%, #8b5cf6 100%)', transform: 'translate(25%, -25%)' }}></div>
                    <div className="relative z-10 flex items-center justify-between">
                        <div>
                            <p className="text-gray-600 text-sm font-semibold mb-2">En Attente</p>
                            <p className="text-4xl font-bold" style={{ color: '#be185d' }}>{dashboardData.pendingConsultations}</p>
                            <div className="w-12 h-1 rounded-full mt-3"
                                style={{ background: 'linear-gradient(90deg, #a78bfa 0%, #8b5cf6 100%)' }}></div>
                        </div>
                        <div className="w-16 h-16 rounded-2xl flex items-center justify-center"
                            style={{ background: 'linear-gradient(135deg, #a78bfa 0%, #8b5cf6 100%)' }}>
                            <HiClock className="text-2xl text-white" />
                        </div>
                    </div>
                </div>

                {/* Consultations Terminées */}
                <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-xl p-8 border border-white/20 relative overflow-hidden transform hover:scale-105 transition-all duration-300">
                    <div className="absolute top-0 right-0 w-20 h-20 rounded-full opacity-10"
                        style={{ background: 'linear-gradient(135deg, #34d399 0%, #10b981 100%)', transform: 'translate(25%, -25%)' }}></div>
                    <div className="relative z-10 flex items-center justify-between">
                        <div>
                            <p className="text-gray-600 text-sm font-semibold mb-2">Terminées</p>
                            <p className="text-4xl font-bold" style={{ color: '#be185d' }}>{dashboardData.completedToday}</p>
                            <div className="w-12 h-1 rounded-full mt-3"
                                style={{ background: 'linear-gradient(90deg, #34d399 0%, #10b981 100%)' }}></div>
                        </div>
                        <div className="w-16 h-16 rounded-2xl flex items-center justify-center"
                            style={{ background: 'linear-gradient(135deg, #34d399 0%, #10b981 100%)' }}>
                            <HiClipboardCheck className="text-2xl text-white" />
                        </div>
                    </div>
                </div>

                {/* Croissance Hebdomadaire */}
                <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-xl p-8 border border-white/20 relative overflow-hidden transform hover:scale-105 transition-all duration-300">
                    <div className="absolute top-0 right-0 w-20 h-20 rounded-full opacity-10"
                        style={{ background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', transform: 'translate(25%, -25%)' }}></div>
                    <div className="relative z-10 flex items-center justify-between">
                        <div>
                            <p className="text-gray-600 text-sm font-semibold mb-2">Cette Semaine</p>
                            <p className="text-4xl font-bold" style={{ color: '#be185d' }}>{dashboardData.weeklyGrowth}</p>
                            <div className="w-12 h-1 rounded-full mt-3"
                                style={{ background: 'linear-gradient(90deg, #f59e0b 0%, #d97706 100%)' }}></div>
                        </div>
                        <div className="w-16 h-16 rounded-2xl flex items-center justify-center"
                            style={{ background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)' }}>
                            <HiTrendingUp className="text-2xl text-white" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Section principale secrétariat */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

                {/* Patients en Attente - Design Secrétariat */}
                <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl border border-white/20 overflow-hidden">
                    {/* En-tête rose secrétariat */}
                    <div className="p-8 text-white relative overflow-hidden"
                        style={{ background: 'linear-gradient(135deg, #f472b6 0%, #ec4899 100%)' }}>
                        <div className="absolute top-0 right-0 w-24 h-24 rounded-full opacity-20"
                            style={{ background: 'linear-gradient(135deg, #67e8f9 0%, #06b6d4 100%)', transform: 'translate(25%, -25%)' }}></div>

                        <div className="relative z-10 flex items-center justify-between">
                            <div className="flex items-center space-x-4">
                                <div className="w-16 h-16 rounded-2xl flex items-center justify-center"
                                    style={{ background: 'rgba(255, 255, 255, 0.2)', backdropFilter: 'blur(10px)' }}>
                                    <HiClock className="text-2xl text-white" />
                                </div>
                                <div>
                                    <h2 className="text-3xl font-bold mb-1">File d'Attente</h2>
                                    <p className="text-lg font-medium" style={{ color: '#fce7f3' }}>
                                        Coordination des patients
                                    </p>
                                </div>
                            </div>
                            <div className="px-6 py-3 rounded-2xl font-bold text-xl"
                                style={{ background: 'rgba(255, 255, 255, 0.2)', backdropFilter: 'blur(10px)' }}>
                                {pendingPatients.length}
                            </div>
                        </div>
                    </div>

                    {/* Contenu patients */}
                    <div className="p-8">
                        {pendingPatients.length === 0 ? (
                            <div className="text-center py-16">
                                <div className="w-24 h-24 mx-auto mb-6 rounded-3xl flex items-center justify-center"
                                    style={{ background: 'linear-gradient(135deg, rgba(244, 114, 182, 0.1) 0%, rgba(236, 72, 153, 0.1) 100%)' }}>
                                    <HiClock className="text-4xl" style={{ color: '#f472b6' }} />
                                </div>
                                <h3 className="text-2xl font-bold mb-2" style={{ color: '#be185d' }}>File d'attente vide</h3>
                                <p className="text-gray-600 font-medium">Tous les patients ont été pris en charge avec succès.</p>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                {pendingPatients.map((patient, index) => (
                                    <div key={patient.id || index} className="relative">
                                        {/* Numéro de position */}
                                        <div className="absolute -left-4 top-1/2 transform -translate-y-1/2 text-white rounded-full w-10 h-10 flex items-center justify-center text-sm font-bold shadow-lg z-10"
                                            style={{ background: 'linear-gradient(135deg, #f472b6 0%, #ec4899 100%)' }}>
                                            {index + 1}
                                        </div>

                                        {/* Carte patient secrétariat */}
                                        <div className="rounded-3xl p-6 border-l-4 hover:shadow-xl transition-all duration-300 ml-6 relative overflow-hidden"
                                            style={{
                                                background: 'linear-gradient(135deg, rgba(244, 114, 182, 0.05) 0%, rgba(236, 72, 153, 0.05) 100%)',
                                                borderColor: '#f472b6'
                                            }}>
                                            <div className="absolute top-0 right-0 w-16 h-16 rounded-full opacity-5"
                                                style={{ background: 'linear-gradient(135deg, #f472b6 0%, #ec4899 100%)', transform: 'translate(25%, -25%)' }}></div>

                                            <div className="relative z-10 flex items-center justify-between">
                                                <div className="flex items-center space-x-4">
                                                    <div className="relative">
                                                        <div className="text-white rounded-2xl w-16 h-16 flex items-center justify-center shadow-lg"
                                                            style={{ background: 'linear-gradient(135deg, #f472b6 0%, #ec4899 100%)' }}>
                                                            <span className="font-bold text-xl">
                                                                {patient.name ? patient.name.charAt(0).toUpperCase() : 'P'}
                                                            </span>
                                                        </div>
                                                        <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full border-2 border-white flex items-center justify-center shadow-lg"
                                                            style={{ backgroundColor: '#f59e0b' }}>
                                                            <span className="text-xs">⏰</span>
                                                        </div>
                                                    </div>
                                                    <div className="flex-1">
                                                        <h4 className="font-bold text-xl mb-2" style={{ color: '#be185d' }}>
                                                            {patient.name || 'Patient sans nom'}
                                                        </h4>
                                                        <div className="flex items-center space-x-4 mb-3">
                                                            <div className="flex items-center space-x-2">
                                                                <span className="text-sm text-gray-500 font-medium">N°</span>
                                                                <span className="px-4 py-2 rounded-2xl text-sm font-bold text-white shadow-lg"
                                                                    style={{ background: 'linear-gradient(135deg, #f472b6 0%, #ec4899 100%)' }}>
                                                                    {patient.patientNumber || 'Non défini'}
                                                                </span>
                                                            </div>
                                                            <div className="flex items-center space-x-2">
                                                                <span className="text-sm text-gray-500">🏥</span>
                                                                <span className="px-4 py-2 rounded-2xl text-sm font-bold text-white shadow-lg"
                                                                    style={{ background: 'linear-gradient(135deg, #67e8f9 0%, #06b6d4 100%)' }}>
                                                                    {patient.serviceName || 'Service non défini'}
                                                                </span>
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center space-x-6">
                                                            {patient.phone && (
                                                                <div className="flex items-center space-x-2">
                                                                    <span className="text-sm text-gray-500">📞</span>
                                                                    <span className="text-sm text-gray-700 font-semibold">{patient.phone}</span>
                                                                </div>
                                                            )}
                                                            {patient.price > 0 && (
                                                                <div className="flex items-center space-x-2">
                                                                    <span className="text-sm text-gray-500">💰</span>
                                                                    <span className="text-sm font-bold" style={{ color: '#059669' }}>
                                                                        {patient.price.toLocaleString()} XAF
                                                                    </span>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 shadow-lg border border-white/20">
                                                        <p className="text-sm text-gray-500 font-medium mb-1">Arrivée</p>
                                                        <p className="text-lg font-bold" style={{ color: '#be185d' }}>
                                                            {formatTime(patient.created_at)}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Activités Récentes - Design Secrétariat */}
            <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl border border-white/20 overflow-hidden">
                {/* En-tête violet secrétariat */}
                <div className="p-8 text-white relative overflow-hidden"
                    style={{ background: 'linear-gradient(135deg, #a78bfa 0%, #8b5cf6 100%)' }}>
                    <div className="absolute top-0 right-0 w-24 h-24 rounded-full opacity-20"
                        style={{ background: 'linear-gradient(135deg, #f472b6 0%, #ec4899 100%)', transform: 'translate(25%, -25%)' }}></div>

                    <div className="relative z-10 flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                            <div className="w-16 h-16 rounded-2xl flex items-center justify-center"
                                style={{ background: 'rgba(255, 255, 255, 0.2)', backdropFilter: 'blur(10px)' }}>
                                <HiClipboardList className="text-2xl text-white" />
                            </div>
                            <div>
                                <h2 className="text-3xl font-bold mb-1">Activités Récentes</h2>
                                <p className="text-lg font-medium" style={{ color: '#e9d5ff' }}>
                                    Journal des opérations
                                </p>
                            </div>
                        </div>
                        <div className="px-6 py-3 rounded-2xl font-bold text-xl"
                            style={{ background: 'rgba(255, 255, 255, 0.2)', backdropFilter: 'blur(10px)' }}>
                            {recentActivities.length}
                        </div>
                    </div>
                </div>

                {/* Contenu activités */}
                <div className="p-8">
                    {recentActivities.length === 0 ? (
                        <div className="text-center py-16">
                            <div className="w-24 h-24 mx-auto mb-6 rounded-3xl flex items-center justify-center"
                                style={{ background: 'linear-gradient(135deg, rgba(167, 139, 250, 0.1) 0%, rgba(139, 92, 246, 0.1) 100%)' }}>
                                <HiClipboardList className="text-4xl" style={{ color: '#a78bfa' }} />
                            </div>
                            <h3 className="text-2xl font-bold mb-2" style={{ color: '#be185d' }}>Aucune activité récente</h3>
                            <p className="text-gray-600 font-medium">Les activités apparaîtront ici au fur et à mesure.</p>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {recentActivities.map((activity, index) => (
                                <div key={activity.id} className="relative">
                                    {/* Ligne de connexion */}
                                    {index < recentActivities.length - 1 && (
                                        <div className="absolute left-8 top-20 w-1 h-8 rounded-full opacity-30"
                                            style={{ background: 'linear-gradient(to bottom, #a78bfa, #f472b6)' }}></div>
                                    )}

                                    {/* Activité secrétariat */}
                                    <div className="flex items-start space-x-6">
                                        <div className="relative">
                                            <div className={`p-4 rounded-2xl shadow-lg ${activity.type === 'patient_registered' ? '' :
                                                activity.type === 'service_admission' ? '' :
                                                    activity.type === 'payment_received' ? '' :
                                                        ''
                                                }`}
                                                style={{
                                                    background: activity.type === 'patient_registered' ? 'linear-gradient(135deg, #34d399 0%, #10b981 100%)' :
                                                        activity.type === 'service_admission' ? 'linear-gradient(135deg, #67e8f9 0%, #06b6d4 100%)' :
                                                            activity.type === 'payment_received' ? 'linear-gradient(135deg, #f472b6 0%, #ec4899 100%)' :
                                                                'linear-gradient(135deg, #6b7280 0%, #4b5563 100%)'
                                                }}>
                                                <activity.icon className="h-6 w-6 text-white" />
                                            </div>
                                            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-white rounded-full border-2 border-gray-200 flex items-center justify-center">
                                                <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                                            </div>
                                        </div>

                                        <div className="flex-1 bg-gradient-to-r from-gray-50 to-indigo-50 rounded-2xl p-4 border border-gray-100">
                                            <div className="flex items-center justify-between mb-2">
                                                <h4 className="font-bold text-gray-900 text-base">{activity.title}</h4>
                                                <span className={`px-3 py-1 rounded-full text-xs font-medium ${activity.type === 'patient_registered' ? 'bg-green-100 text-green-800' :
                                                    activity.type === 'service_admission' ? 'bg-blue-100 text-blue-800' :
                                                        activity.type === 'payment_received' ? 'bg-purple-100 text-purple-800' :
                                                            'bg-gray-100 text-gray-800'
                                                    }`}>
                                                    {activity.type === 'patient_registered' ? '👤 Enregistrement' :
                                                        activity.type === 'service_admission' ? '🏥 Admission' :
                                                            activity.type === 'payment_received' ? '💳 Paiement' :
                                                                '📋 Activité'}
                                                </span>
                                            </div>
                                            <p className="text-gray-700 text-sm mb-2">{activity.description}</p>
                                            <div className="flex items-center justify-between">
                                                <p className="text-xs text-gray-500 font-medium">{formatTimeAgo(activity.time)}</p>
                                                <div className="flex items-center space-x-1">
                                                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                                                    <span className="text-xs text-green-600 font-medium">Récent</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default SecretaryDashboardHome;
