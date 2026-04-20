import React, { useState, useEffect } from 'react';
import {
    HiUserGroup,
    HiCalendar,
    HiClipboardList,
    HiChartBar,
    HiRefresh,
    HiEye,
    HiPhone,
    HiMail,
    HiClock,
    HiCheckCircle,
    HiExclamationCircle,
    HiLocationMarker,
    HiAcademicCap,
    HiIdentification,
    HiChatAlt2,
    HiVideoCamera,
    HiDocumentText,
    HiStar,
    HiUsers,
    HiTrendingUp,
    HiUser
} from 'react-icons/hi';

const DoctorManagement = () => {
    const [doctors, setDoctors] = useState([]);
    const [doctorStats, setDoctorStats] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [selectedDoctor, setSelectedDoctor] = useState(null);
    const [showDoctorModal, setShowDoctorModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [editingDoctor, setEditingDoctor] = useState(null);
    const [lastUpdate, setLastUpdate] = useState(new Date());
    const [autoRefresh, setAutoRefresh] = useState(true);

    // Fonction de rechargement des données
    const refreshData = async () => {
        console.log('🔄 Rechargement des données médecins...');
        setLoading(true);
        await Promise.all([fetchDoctors(), fetchDoctorStats()]);
        setLastUpdate(new Date());
        setLoading(false);
    };

    useEffect(() => {
        refreshData();
    }, []);

    // Rechargement automatique toutes les 30 secondes
    useEffect(() => {
        if (!autoRefresh) return;

        const interval = setInterval(() => {
            console.log('⏰ Rechargement automatique des données médecins');
            refreshData();
        }, 30000); // 30 secondes

        return () => clearInterval(interval);
    }, [autoRefresh]);

    // Rechargement lors du focus de la fenêtre
    useEffect(() => {
        const handleFocus = () => {
            console.log('👁️ Fenêtre en focus - Rechargement des données');
            refreshData();
        };

        window.addEventListener('focus', handleFocus);
        return () => window.removeEventListener('focus', handleFocus);
    }, []);

    // Écoute des événements personnalisés (création de rendez-vous)
    useEffect(() => {
        const handleAppointmentCreated = (event) => {
            console.log('📅 Rendez-vous créé - Rechargement des données médecins', event.detail);
            refreshData();
        };

        const handleAppointmentUpdated = (event) => {
            console.log('📝 Rendez-vous modifié - Rechargement des données médecins', event.detail);
            refreshData();
        };

        window.addEventListener('appointmentCreated', handleAppointmentCreated);
        window.addEventListener('appointmentUpdated', handleAppointmentUpdated);

        return () => {
            window.removeEventListener('appointmentCreated', handleAppointmentCreated);
            window.removeEventListener('appointmentUpdated', handleAppointmentUpdated);
        };
    }, []);

    const fetchDoctors = async () => {
        try {
            const token = sessionStorage.getItem('token');
            const response = await fetch('http://localhost:5000/api/doctors/available', {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (response.ok) {
                const data = await response.json();
                setDoctors(data.doctors || []);
            } else {
                setError('Erreur lors du chargement des médecins');
            }
        } catch (error) {
            console.error('Erreur:', error);
            setError('Erreur de connexion');
        }
    };

    const fetchDoctorStats = async () => {
        try {
            const token = sessionStorage.getItem('token');
            const response = await fetch('http://localhost:5000/api/nurse/doctor-stats', {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (response.ok) {
                const data = await response.json();
                setDoctorStats(data.doctors || []);
            }
        } catch (error) {
            console.error('Erreur stats:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleViewDoctor = (doctor) => {
        setSelectedDoctor(doctor);
        setShowDoctorModal(true);
    };

    const handleEditDoctor = (doctor) => {
        setEditingDoctor({
            id: doctor.id,
            name: doctor.name,
            email: doctor.email,
            specialization: doctor.specialization || '',
            department: doctor.department || '',
            license_number: doctor.license_number || '',
            phone_number: doctor.phone_number || '',
            working_hours: doctor.working_hours || { start: '08:00', end: '18:00', days: [1,2,3,4,5] }
        });
        setShowEditModal(true);
    };

    const handleSaveDoctor = async () => {
        if (!editingDoctor) return;

        try {
            const token = sessionStorage.getItem('token');
            const response = await fetch(`http://localhost:5000/api/doctors/${editingDoctor.id}`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(editingDoctor)
            });

            if (response.ok) {
                alert('Informations du médecin mises à jour avec succès !');
                setShowEditModal(false);
                setEditingDoctor(null);
                refreshData(); // Recharger les données
            } else {
                const errorData = await response.json();
                alert(`Erreur: ${errorData.message}`);
            }
        } catch (error) {
            console.error('Erreur lors de la mise à jour:', error);
            alert('Erreur lors de la mise à jour du médecin');
        }
    };

    const getDoctorStats = (doctorId) => {
        return doctorStats.find(stat => stat.id === doctorId) || {
            assigned_patients: 0,
            consultations_today: 0,
            avg_consultation_time: 0
        };
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* En-tête amélioré */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                            <HiUserGroup className="text-blue-600" />
                            Gestion des Médecins
                            {loading && (
                                <div className="animate-spin">
                                    <HiRefresh className="w-5 h-5 text-blue-500" />
                                </div>
                            )}
                        </h2>
                        <div className="flex items-center space-x-4 mt-1">
                            <p className="text-gray-600">
                                Vue d'ensemble et gestion des médecins disponibles
                            </p>
                            <div className="flex items-center space-x-2 text-sm text-gray-500">
                                <HiClock className="w-4 h-4" />
                                <span>Dernière mise à jour: {lastUpdate.toLocaleTimeString()}</span>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center space-x-3">
                        {/* Toggle auto-refresh */}
                        <button
                            onClick={() => setAutoRefresh(!autoRefresh)}
                            className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                                autoRefresh
                                    ? 'bg-green-100 text-green-700 hover:bg-green-200'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                        >
                            <HiCheckCircle className="w-4 h-4" />
                            <span>{autoRefresh ? 'Auto ON' : 'Auto OFF'}</span>
                        </button>

                        {/* Bouton actualiser manuel */}
                        <button
                            onClick={refreshData}
                            disabled={loading}
                            className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <HiRefresh className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                            <span>Actualiser</span>
                        </button>
                    </div>
                </div>

                {/* Indicateur de statut */}
                <div className="mt-4 flex items-center justify-between text-sm">
                    <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-2">
                            <div className={`w-2 h-2 rounded-full ${autoRefresh ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                            <span className="text-gray-600">
                                {autoRefresh ? 'Mise à jour automatique activée (30s)' : 'Mise à jour manuelle uniquement'}
                            </span>
                        </div>
                    </div>

                    <div className="flex items-center space-x-6 text-xs text-gray-500">
                        <span>Total: {doctors.length} médecins</span>
                        <span>Disponibles: {doctors.filter(d => d.is_available).length}</span>
                        <span>Indisponibles: {doctors.filter(d => !d.is_available).length}</span>
                    </div>
                </div>
            </div>

            {/* Statistiques globales */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-blue-100">Médecins Disponibles</p>
                            <p className="text-3xl font-bold">{doctors.length}</p>
                        </div>
                        <HiUserGroup className="w-12 h-12 text-blue-200" />
                    </div>
                </div>

                <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-6 text-white">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-green-100">Patients Assignés</p>
                            <p className="text-3xl font-bold">
                                {doctors.reduce((sum, doctor) => sum + (doctor.unique_patients_with_appointments || 0), 0)}
                            </p>
                        </div>
                        <HiClipboardList className="w-12 h-12 text-green-200" />
                    </div>
                </div>

                <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-6 text-white">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-purple-100">RDV Aujourd'hui</p>
                            <p className="text-3xl font-bold">
                                {doctors.reduce((sum, doctor) => sum + (doctor.today_appointments || 0), 0)}
                            </p>
                        </div>
                        <HiChartBar className="w-12 h-12 text-purple-200" />
                    </div>
                </div>
            </div>

            {/* Liste des médecins */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200">
                <div className="p-6 border-b border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-900">Liste des Médecins</h3>
                    <p className="text-gray-600">Cliquez sur un médecin pour voir les détails</p>
                </div>

                {error && (
                    <div className="p-4 bg-red-50 border-l-4 border-red-500">
                        <div className="flex items-center">
                            <HiExclamationCircle className="w-5 h-5 text-red-500 mr-2" />
                            <span className="text-red-700">{error}</span>
                        </div>
                    </div>
                )}

                <div className="divide-y divide-gray-200">
                    {doctors.length === 0 ? (
                        <div className="p-8 text-center">
                            <HiUserGroup className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                            <p className="text-gray-500">Aucun médecin disponible</p>
                        </div>
                    ) : (
                        doctors.map((doctor) => {
                            const getAvailabilityColor = (status) => {
                                switch (status) {
                                    case 'available': return 'bg-green-100 text-green-800';
                                    case 'unavailable': return 'bg-red-100 text-red-800';
                                    default: return 'bg-gray-100 text-gray-800';
                                }
                            };

                            const getAvailabilityIcon = (status) => {
                                return status === 'available' ? HiCheckCircle : HiExclamationCircle;
                            };

                            const AvailabilityIcon = getAvailabilityIcon(doctor.availability_status);

                            return (
                                <div
                                    key={doctor.id}
                                    className="p-6 hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-b-0"
                                >
                                    <div className="flex items-start justify-between">
                                        {/* Informations principales */}
                                        <div className="flex items-start space-x-4 flex-1">
                                            {/* Avatar */}
                                            <div className="relative">
                                                {doctor.avatar_url ? (
                                                    <img
                                                        src={doctor.avatar_url}
                                                        alt={doctor.name}
                                                        className="w-16 h-16 rounded-full object-cover"
                                                    />
                                                ) : (
                                                    <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center">
                                                        <span className="text-white font-bold text-xl">
                                                            {doctor.name.charAt(0)}
                                                        </span>
                                                    </div>
                                                )}
                                                {/* Indicateur de disponibilité */}
                                                <div className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-2 border-white ${
                                                    doctor.is_available ? 'bg-green-500' : 'bg-red-500'
                                                }`}></div>
                                            </div>

                                            {/* Informations détaillées */}
                                            <div className="flex-1">
                                                <div className="flex items-center space-x-3 mb-2">
                                                    <h4 className="text-xl font-bold text-gray-900">
                                                        Dr. {doctor.name}
                                                    </h4>
                                                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getAvailabilityColor(doctor.availability_status)}`}>
                                                        <AvailabilityIcon className="w-3 h-3 mr-1" />
                                                        {doctor.is_available ? 'Disponible' : 'Indisponible'}
                                                    </span>
                                                </div>

                                                {/* Spécialisation et département */}
                                                <div className="flex items-center space-x-4 mb-3">
                                                    {doctor.specialization && (
                                                        <div className="flex items-center space-x-1">
                                                            <HiAcademicCap className="w-4 h-4 text-blue-500" />
                                                            <span className="text-sm font-medium text-blue-600">
                                                                {doctor.specialization}
                                                            </span>
                                                        </div>
                                                    )}
                                                    {doctor.department && (
                                                        <div className="flex items-center space-x-1">
                                                            <HiLocationMarker className="w-4 h-4 text-gray-500" />
                                                            <span className="text-sm text-gray-600">
                                                                {doctor.department}
                                                            </span>
                                                        </div>
                                                    )}
                                                </div>

                                                {/* Contact et licence */}
                                                <div className="flex items-center space-x-4 mb-3">
                                                    {doctor.phone_number && (
                                                        <div className="flex items-center space-x-1">
                                                            <HiPhone className="w-4 h-4 text-green-500" />
                                                            <span className="text-sm text-gray-600">
                                                                {doctor.phone_number}
                                                            </span>
                                                        </div>
                                                    )}
                                                    {doctor.email && (
                                                        <div className="flex items-center space-x-1">
                                                            <HiMail className="w-4 h-4 text-purple-500" />
                                                            <span className="text-sm text-gray-600">
                                                                {doctor.email}
                                                            </span>
                                                        </div>
                                                    )}
                                                    {doctor.license_number && (
                                                        <div className="flex items-center space-x-1">
                                                            <HiIdentification className="w-4 h-4 text-orange-500" />
                                                            <span className="text-sm text-gray-600">
                                                                {doctor.license_number}
                                                            </span>
                                                        </div>
                                                    )}
                                                </div>

                                                {/* Heures de travail */}
                                                {doctor.working_hours && (
                                                    <div className="flex items-center space-x-1 mb-3">
                                                        <HiClock className="w-4 h-4 text-indigo-500" />
                                                        <span className="text-sm text-gray-600">
                                                            {doctor.working_hours.start} - {doctor.working_hours.end}
                                                        </span>
                                                        <span className="text-xs text-gray-500">
                                                            ({doctor.working_hours.days?.length || 5} jours/semaine)
                                                        </span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Statistiques et actions */}
                                        <div className="flex items-start space-x-6">
                                            {/* Statistiques */}
                                            <div className="grid grid-cols-2 gap-4 text-center">
                                                <div>
                                                    <p className="text-xs text-gray-500">Aujourd'hui</p>
                                                    <p className="text-lg font-bold text-blue-600">
                                                        {doctor.today_appointments || 0}
                                                    </p>
                                                </div>
                                                <div>
                                                    <p className="text-xs text-gray-500">Cette semaine</p>
                                                    <p className="text-lg font-bold text-green-600">
                                                        {doctor.current_week_appointments || 0}
                                                    </p>
                                                </div>
                                                <div>
                                                    <p className="text-xs text-gray-500">Patients consultés</p>
                                                    <p className="text-lg font-bold text-purple-600">
                                                        {doctor.patients_consulted || 0}
                                                    </p>
                                                </div>
                                                <div>
                                                    <p className="text-xs text-gray-500">RDV à venir</p>
                                                    <p className="text-lg font-bold text-orange-600">
                                                        {doctor.upcoming_appointments || 0}
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Boutons d'actions */}
                                            <div className="flex flex-col space-y-2">
                                                <button
                                                    onClick={() => handleViewDoctor(doctor)}
                                                    className="flex items-center space-x-1 px-3 py-1 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors text-sm"
                                                >
                                                    <HiEye className="w-4 h-4" />
                                                    <span>Détails</span>
                                                </button>

                                                <button
                                                    onClick={() => handleEditDoctor(doctor)}
                                                    className="flex items-center space-x-1 px-3 py-1 bg-yellow-100 text-yellow-700 rounded-lg hover:bg-yellow-200 transition-colors text-sm"
                                                >
                                                    <HiDocumentText className="w-4 h-4" />
                                                    <span>Modifier</span>
                                                </button>

                                                <button
                                                    onClick={() => window.open(`tel:${doctor.phone_number}`)}
                                                    disabled={!doctor.phone_number}
                                                    className="flex items-center space-x-1 px-3 py-1 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                                                >
                                                    <HiPhone className="w-4 h-4" />
                                                    <span>Appeler</span>
                                                </button>

                                                <button
                                                    onClick={() => window.open(`mailto:${doctor.email}`)}
                                                    disabled={!doctor.email}
                                                    className="flex items-center space-x-1 px-3 py-1 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                                                >
                                                    <HiMail className="w-4 h-4" />
                                                    <span>Email</span>
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>

            {/* Modal détails médecin amélioré */}
            {showDoctorModal && selectedDoctor && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                        {/* En-tête du modal */}
                        <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-t-xl">
                            <div className="flex items-center space-x-4">
                                {selectedDoctor.avatar_url ? (
                                    <img
                                        src={selectedDoctor.avatar_url}
                                        alt={selectedDoctor.name}
                                        className="w-16 h-16 rounded-full object-cover border-4 border-white"
                                    />
                                ) : (
                                    <div className="w-16 h-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center border-4 border-white">
                                        <span className="text-white font-bold text-2xl">
                                            {selectedDoctor.name.charAt(0)}
                                        </span>
                                    </div>
                                )}
                                <div>
                                    <h3 className="text-2xl font-bold">
                                        Dr. {selectedDoctor.name}
                                    </h3>
                                    <p className="text-blue-100">
                                        {selectedDoctor.specialization || 'Médecin Généraliste'}
                                    </p>
                                    <div className="flex items-center space-x-2 mt-1">
                                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                                            selectedDoctor.is_available
                                                ? 'bg-green-100 text-green-800'
                                                : 'bg-red-100 text-red-800'
                                        }`}>
                                            {selectedDoctor.is_available ? '🟢 Disponible' : '🔴 Indisponible'}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="p-6">
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                {/* Informations personnelles */}
                                <div className="space-y-6">
                                    <div>
                                        <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                                            <HiUser className="w-5 h-5 mr-2 text-blue-500" />
                                            Informations Personnelles
                                        </h4>
                                        <div className="space-y-3">
                                            {selectedDoctor.email && (
                                                <div className="flex items-center space-x-3">
                                                    <HiMail className="w-5 h-5 text-purple-500" />
                                                    <div>
                                                        <p className="text-sm text-gray-500">Email</p>
                                                        <p className="text-gray-900">{selectedDoctor.email}</p>
                                                    </div>
                                                </div>
                                            )}

                                            {selectedDoctor.phone_number && (
                                                <div className="flex items-center space-x-3">
                                                    <HiPhone className="w-5 h-5 text-green-500" />
                                                    <div>
                                                        <p className="text-sm text-gray-500">Téléphone</p>
                                                        <p className="text-gray-900">{selectedDoctor.phone_number}</p>
                                                    </div>
                                                </div>
                                            )}

                                            {selectedDoctor.department && (
                                                <div className="flex items-center space-x-3">
                                                    <HiLocationMarker className="w-5 h-5 text-orange-500" />
                                                    <div>
                                                        <p className="text-sm text-gray-500">Département</p>
                                                        <p className="text-gray-900">{selectedDoctor.department}</p>
                                                    </div>
                                                </div>
                                            )}

                                            {selectedDoctor.license_number && (
                                                <div className="flex items-center space-x-3">
                                                    <HiIdentification className="w-5 h-5 text-indigo-500" />
                                                    <div>
                                                        <p className="text-sm text-gray-500">Numéro de licence</p>
                                                        <p className="text-gray-900">{selectedDoctor.license_number}</p>
                                                    </div>
                                                </div>
                                            )}

                                            {selectedDoctor.years_experience !== undefined && (
                                                <div className="flex items-center space-x-3">
                                                    <HiAcademicCap className="w-5 h-5 text-blue-500" />
                                                    <div>
                                                        <p className="text-sm text-gray-500">Expérience</p>
                                                        <p className="text-gray-900">{selectedDoctor.years_experience} années</p>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Horaires de travail */}
                                    {selectedDoctor.working_hours && (
                                        <div>
                                            <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                                                <HiClock className="w-5 h-5 mr-2 text-indigo-500" />
                                                Horaires de Travail
                                            </h4>
                                            <div className="bg-gray-50 rounded-lg p-4">
                                                <div className="flex items-center space-x-4 mb-2">
                                                    <span className="text-sm font-medium text-gray-700">Heures:</span>
                                                    <span className="text-gray-900">
                                                        {selectedDoctor.working_hours.start} - {selectedDoctor.working_hours.end}
                                                    </span>
                                                </div>
                                                <div className="flex items-center space-x-4">
                                                    <span className="text-sm font-medium text-gray-700">Jours:</span>
                                                    <span className="text-gray-900">
                                                        {selectedDoctor.working_hours.days?.length || 5} jours par semaine
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Statistiques détaillées */}
                                <div className="space-y-6">
                                    <div>
                                        <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                                            <HiChartBar className="w-5 h-5 mr-2 text-green-500" />
                                            Statistiques Médicales
                                        </h4>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="bg-blue-50 rounded-lg p-4 text-center">
                                                <div className="text-2xl font-bold text-blue-600">
                                                    {selectedDoctor.today_appointments || 0}
                                                </div>
                                                <div className="text-sm text-blue-600">RDV aujourd'hui</div>
                                            </div>

                                            <div className="bg-green-50 rounded-lg p-4 text-center">
                                                <div className="text-2xl font-bold text-green-600">
                                                    {selectedDoctor.current_week_appointments || 0}
                                                </div>
                                                <div className="text-sm text-green-600">RDV cette semaine</div>
                                            </div>

                                            <div className="bg-purple-50 rounded-lg p-4 text-center">
                                                <div className="text-2xl font-bold text-purple-600">
                                                    {selectedDoctor.month_appointments || 0}
                                                </div>
                                                <div className="text-sm text-purple-600">RDV ce mois</div>
                                            </div>

                                            <div className="bg-orange-50 rounded-lg p-4 text-center">
                                                <div className="text-2xl font-bold text-orange-600">
                                                    {selectedDoctor.total_appointments || 0}
                                                </div>
                                                <div className="text-sm text-orange-600">Total RDV</div>
                                            </div>

                                            <div className="bg-indigo-50 rounded-lg p-4 text-center">
                                                <div className="text-2xl font-bold text-indigo-600">
                                                    {selectedDoctor.total_prescriptions || 0}
                                                </div>
                                                <div className="text-sm text-indigo-600">Prescriptions</div>
                                            </div>

                                            <div className="bg-red-50 rounded-lg p-4 text-center">
                                                <div className="text-2xl font-bold text-red-600">
                                                    {selectedDoctor.upcoming_appointments || 0}
                                                </div>
                                                <div className="text-sm text-red-600">RDV à venir</div>
                                            </div>

                                            <div className="bg-teal-50 rounded-lg p-4 text-center">
                                                <div className="text-2xl font-bold text-teal-600">
                                                    {selectedDoctor.patients_consulted || 0}
                                                </div>
                                                <div className="text-sm text-teal-600">Patients consultés</div>
                                            </div>

                                            <div className="bg-pink-50 rounded-lg p-4 text-center">
                                                <div className="text-2xl font-bold text-pink-600">
                                                    {selectedDoctor.unique_patients_with_appointments || 0}
                                                </div>
                                                <div className="text-sm text-pink-600">Patients avec RDV</div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Actions rapides */}
                                    <div>
                                        <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                                            <HiChatAlt2 className="w-5 h-5 mr-2 text-purple-500" />
                                            Actions Rapides
                                        </h4>
                                        <div className="grid grid-cols-1 gap-3">
                                            <button
                                                onClick={() => window.open(`tel:${selectedDoctor.phone_number}`)}
                                                disabled={!selectedDoctor.phone_number}
                                                className="flex items-center justify-center space-x-2 w-full px-4 py-3 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                <HiPhone className="w-5 h-5" />
                                                <span>Appeler le médecin</span>
                                            </button>

                                            <button
                                                onClick={() => window.open(`mailto:${selectedDoctor.email}`)}
                                                disabled={!selectedDoctor.email}
                                                className="flex items-center justify-center space-x-2 w-full px-4 py-3 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                <HiMail className="w-5 h-5" />
                                                <span>Envoyer un email</span>
                                            </button>

                                            <button
                                                onClick={() => {
                                                    // Naviguer vers le planning avec ce médecin sélectionné
                                                    setShowDoctorModal(false);
                                                    // Ici vous pourriez ajouter la logique pour naviguer vers le planning
                                                }}
                                                className="flex items-center justify-center space-x-2 w-full px-4 py-3 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors"
                                            >
                                                <HiCalendar className="w-5 h-5" />
                                                <span>Voir le planning</span>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="p-6 border-t border-gray-200 flex justify-end space-x-3 bg-gray-50 rounded-b-xl">
                            <button
                                onClick={() => setShowDoctorModal(false)}
                                className="px-6 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                            >
                                Fermer
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal d'édition des informations du médecin */}
            {showEditModal && editingDoctor && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                        {/* En-tête du modal */}
                        <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-yellow-500 to-yellow-600 text-white rounded-t-xl">
                            <h3 className="text-2xl font-bold">
                                Modifier les informations - Dr. {editingDoctor.name}
                            </h3>
                            <p className="text-yellow-100 mt-1">
                                Mettre à jour les informations professionnelles
                            </p>
                        </div>

                        <div className="p-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Informations de base */}
                                <div className="space-y-4">
                                    <h4 className="text-lg font-semibold text-gray-900 mb-4">
                                        Informations de base
                                    </h4>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Nom complet
                                        </label>
                                        <input
                                            type="text"
                                            value={editingDoctor.name}
                                            onChange={(e) => setEditingDoctor({...editingDoctor, name: e.target.value})}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Email
                                        </label>
                                        <input
                                            type="email"
                                            value={editingDoctor.email}
                                            onChange={(e) => setEditingDoctor({...editingDoctor, email: e.target.value})}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Spécialité *
                                        </label>
                                        <select
                                            value={editingDoctor.specialization}
                                            onChange={(e) => setEditingDoctor({...editingDoctor, specialization: e.target.value})}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                                        >
                                            <option value="">Sélectionner une spécialité</option>
                                            <option value="Médecine Générale">Médecine Générale</option>
                                            <option value="Cardiologie">Cardiologie</option>
                                            <option value="Dermatologie">Dermatologie</option>
                                            <option value="Neurologie">Neurologie</option>
                                            <option value="Pédiatrie">Pédiatrie</option>
                                            <option value="Gynécologie">Gynécologie</option>
                                            <option value="Orthopédie">Orthopédie</option>
                                            <option value="Psychiatrie">Psychiatrie</option>
                                            <option value="Radiologie">Radiologie</option>
                                            <option value="Anesthésie">Anesthésie</option>
                                            <option value="Chirurgie Générale">Chirurgie Générale</option>
                                            <option value="Ophtalmologie">Ophtalmologie</option>
                                            <option value="ORL">ORL</option>
                                            <option value="Urologie">Urologie</option>
                                            <option value="Pneumologie">Pneumologie</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Téléphone
                                        </label>
                                        <input
                                            type="tel"
                                            value={editingDoctor.phone_number}
                                            onChange={(e) => setEditingDoctor({...editingDoctor, phone_number: e.target.value})}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                                            placeholder="+33 1 23 45 67 89"
                                        />
                                    </div>
                                </div>

                                {/* Informations professionnelles */}
                                <div className="space-y-4">
                                    <h4 className="text-lg font-semibold text-gray-900 mb-4">
                                        Informations professionnelles
                                    </h4>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Département/Service
                                        </label>
                                        <input
                                            type="text"
                                            value={editingDoctor.department}
                                            onChange={(e) => setEditingDoctor({...editingDoctor, department: e.target.value})}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                                            placeholder="ex: Service de Cardiologie"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Numéro de licence
                                        </label>
                                        <input
                                            type="text"
                                            value={editingDoctor.license_number}
                                            onChange={(e) => setEditingDoctor({...editingDoctor, license_number: e.target.value})}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                                            placeholder="ex: 123456789"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Horaires de travail
                                        </label>
                                        <div className="grid grid-cols-2 gap-3">
                                            <div>
                                                <label className="block text-xs text-gray-500 mb-1">Début</label>
                                                <input
                                                    type="time"
                                                    value={editingDoctor.working_hours?.start || '08:00'}
                                                    onChange={(e) => setEditingDoctor({
                                                        ...editingDoctor,
                                                        working_hours: {
                                                            ...editingDoctor.working_hours,
                                                            start: e.target.value
                                                        }
                                                    })}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-xs text-gray-500 mb-1">Fin</label>
                                                <input
                                                    type="time"
                                                    value={editingDoctor.working_hours?.end || '18:00'}
                                                    onChange={(e) => setEditingDoctor({
                                                        ...editingDoctor,
                                                        working_hours: {
                                                            ...editingDoctor.working_hours,
                                                            end: e.target.value
                                                        }
                                                    })}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="p-6 border-t border-gray-200 flex justify-end space-x-3 bg-gray-50 rounded-b-xl">
                            <button
                                onClick={() => {
                                    setShowEditModal(false);
                                    setEditingDoctor(null);
                                }}
                                className="px-6 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                            >
                                Annuler
                            </button>
                            <button
                                onClick={handleSaveDoctor}
                                className="px-6 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors"
                            >
                                Enregistrer
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DoctorManagement;
