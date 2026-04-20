import React, { useState, useEffect } from 'react';
import {
    HiCalendar, HiClock, HiUser, HiPhone, HiExclamationCircle,
    HiCheckCircle, HiXCircle, HiPencil, HiEye, HiFilter,
    HiChevronLeft, HiChevronRight, HiViewGrid, HiViewList,
    HiTrendingUp, HiUsers, HiClipboardList
} from 'react-icons/hi';

const AppointmentManagement = () => {
    // États principaux
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedPeriod, setSelectedPeriod] = useState('today'); // today, week, month, custom
    const [viewMode, setViewMode] = useState('list'); // list, calendar, stats
    const [filterStatus, setFilterStatus] = useState('all');
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [dateRange, setDateRange] = useState({
        start: new Date(),
        end: new Date()
    });

    // États pour les modals et actions
    const [selectedAppointment, setSelectedAppointment] = useState(null);
    const [showDetailModal, setShowDetailModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [editForm, setEditForm] = useState({
        status: '',
        notes: '',
        reason: ''
    });

    // États pour les statistiques
    const [stats, setStats] = useState({
        total: 0,
        scheduled: 0,
        confirmed: 0,
        completed: 0,
        cancelled: 0,
        inProgress: 0
    });

    useEffect(() => {
        updateDateRange();
    }, [selectedPeriod, selectedDate]);

    useEffect(() => {
        fetchAppointments();
    }, [dateRange, filterStatus]);

    // Mise à jour de la plage de dates selon la période sélectionnée
    const updateDateRange = () => {
        const today = new Date();
        let start, end;

        switch (selectedPeriod) {
            case 'today':
                start = new Date(today);
                end = new Date(today);
                break;
            case 'week':
                start = new Date(today);
                start.setDate(today.getDate() - today.getDay()); // Début de semaine
                end = new Date(start);
                end.setDate(start.getDate() + 6); // Fin de semaine
                break;
            case 'month':
                start = new Date(today.getFullYear(), today.getMonth(), 1);
                end = new Date(today.getFullYear(), today.getMonth() + 1, 0);
                break;
            case 'custom':
                start = selectedDate;
                end = selectedDate;
                break;
            default:
                start = today;
                end = today;
        }

        setDateRange({ start, end });
    };

    // Récupération des rendez-vous
    const fetchAppointments = async () => {
        setLoading(true);
        try {
            const user = JSON.parse(sessionStorage.getItem('user'));
            if (!user) return;

            const startDate = dateRange.start.toISOString().split('T')[0];
            const endDate = dateRange.end.toISOString().split('T')[0];

            console.log(`📅 Chargement rendez-vous du ${startDate} au ${endDate}`);

            const response = await fetch(`http://localhost:5000/api/doctor/${user.id}/appointments?start=${startDate}&end=${endDate}&status=${filterStatus}`, {
                headers: {
                    'Authorization': `Bearer ${sessionStorage.getItem('token')}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.ok) {
                const data = await response.json();
                const appointmentsList = data.appointments || [];
                setAppointments(appointmentsList);
                calculateStats(appointmentsList);
                console.log(`✅ ${appointmentsList.length} rendez-vous chargés`);
            } else {
                console.error('❌ Erreur lors du chargement des rendez-vous');
                setAppointments([]);
            }
        } catch (error) {
            console.error('❌ Erreur:', error);
            setAppointments([]);
        } finally {
            setLoading(false);
        }
    };

    // Calcul des statistiques
    const calculateStats = (appointmentsList) => {
        const stats = {
            total: appointmentsList.length,
            scheduled: appointmentsList.filter(apt => apt.status === 'scheduled').length,
            confirmed: appointmentsList.filter(apt => apt.status === 'confirmed').length,
            completed: appointmentsList.filter(apt => apt.status === 'completed').length,
            cancelled: appointmentsList.filter(apt => apt.status === 'cancelled').length,
            inProgress: appointmentsList.filter(apt => apt.status === 'in_progress').length
        };
        setStats(stats);
    };

    // Fonctions utilitaires
    const formatTime = (timeString) => {
        if (!timeString) return '';
        return timeString.slice(0, 5);
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('fr-FR', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'scheduled': return 'bg-blue-100 text-blue-800 border-blue-200';
            case 'confirmed': return 'bg-green-100 text-green-800 border-green-200';
            case 'in_progress': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
            case 'completed': return 'bg-gray-100 text-gray-800 border-gray-200';
            case 'cancelled': return 'bg-red-100 text-red-800 border-red-200';
            default: return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'scheduled': return <HiClock className="w-4 h-4" />;
            case 'confirmed': return <HiCheckCircle className="w-4 h-4" />;
            case 'in_progress': return <HiExclamationCircle className="w-4 h-4" />;
            case 'completed': return <HiCheckCircle className="w-4 h-4" />;
            case 'cancelled': return <HiXCircle className="w-4 h-4" />;
            default: return <HiClock className="w-4 h-4" />;
        }
    };

    const getStatusLabel = (status) => {
        switch (status) {
            case 'scheduled': return 'Programmé';
            case 'confirmed': return 'Confirmé';
            case 'in_progress': return 'En cours';
            case 'completed': return 'Terminé';
            case 'cancelled': return 'Annulé';
            default: return status;
        }
    };

    const getPeriodLabel = () => {
        switch (selectedPeriod) {
            case 'today': return 'Aujourd\'hui';
            case 'week': return 'Cette semaine';
            case 'month': return 'Ce mois';
            case 'custom': return formatDate(selectedDate.toISOString());
            default: return 'Période';
        }
    };

    // Navigation entre les périodes
    const navigatePeriod = (direction) => {
        const newDate = new Date(selectedDate);

        switch (selectedPeriod) {
            case 'today':
            case 'custom':
                newDate.setDate(newDate.getDate() + direction);
                break;
            case 'week':
                newDate.setDate(newDate.getDate() + (direction * 7));
                break;
            case 'month':
                newDate.setMonth(newDate.getMonth() + direction);
                break;
        }

        setSelectedDate(newDate);
    };

    // Actions sur les rendez-vous
    const handleViewAppointment = (appointment) => {
        setSelectedAppointment(appointment);
        setShowDetailModal(true);
    };

    const handleEditAppointment = (appointment) => {
        setSelectedAppointment(appointment);
        setEditForm({
            status: appointment.status,
            notes: appointment.notes || '',
            reason: appointment.reason || ''
        });
        setShowEditModal(true);
    };

    const handleUpdateAppointment = async () => {
        if (!selectedAppointment) return;

        try {
            const response = await fetch(`http://localhost:5000/appointments/${selectedAppointment.id}`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${sessionStorage.getItem('token')}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    status: editForm.status,
                    notes: editForm.notes,
                    reason: editForm.reason
                })
            });

            if (response.ok) {
                console.log('✅ Rendez-vous mis à jour');
                setShowEditModal(false);
                setSelectedAppointment(null);
                fetchAppointments(); // Recharger la liste
            } else {
                console.error('❌ Erreur lors de la mise à jour');
            }
        } catch (error) {
            console.error('❌ Erreur:', error);
        }
    };

    const handleCancelAppointment = async (appointmentId) => {
        if (!window.confirm('Êtes-vous sûr de vouloir annuler ce rendez-vous ?')) {
            return;
        }

        try {
            const response = await fetch(`http://localhost:5000/appointments/${appointmentId}`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${sessionStorage.getItem('token')}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ status: 'cancelled' })
            });

            if (response.ok) {
                console.log('✅ Rendez-vous annulé');
                fetchAppointments(); // Recharger la liste
            } else {
                console.error('❌ Erreur lors de l\'annulation');
            }
        } catch (error) {
            console.error('❌ Erreur:', error);
        }
    };

    // Actions rapides pour changer le statut
    const handleQuickStatusChange = async (appointmentId, newStatus) => {
        try {
            const response = await fetch(`http://localhost:5000/appointments/${appointmentId}`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${sessionStorage.getItem('token')}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ status: newStatus })
            });

            if (response.ok) {
                console.log(`✅ Statut changé vers ${newStatus}`);
                fetchAppointments(); // Recharger la liste
            } else {
                console.error('❌ Erreur lors du changement de statut');
            }
        } catch (error) {
            console.error('❌ Erreur:', error);
        }
    };

    return (
        <div className="space-y-6">
            {/* En-tête avec contrôles */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                            <HiCalendar className="text-teal-600" />
                            Gestion des Rendez-vous
                        </h2>
                        <p className="text-gray-600 mt-1">
                            Vue globale de vos rendez-vous sur différentes périodes
                        </p>
                    </div>

                    {/* Contrôles de vue */}
                    <div className="flex flex-wrap items-center gap-3">
                        {/* Sélecteur de période */}
                        <select
                            value={selectedPeriod}
                            onChange={(e) => setSelectedPeriod(e.target.value)}
                            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                        >
                            <option value="today">Aujourd'hui</option>
                            <option value="week">Cette semaine</option>
                            <option value="month">Ce mois</option>
                            <option value="custom">Date personnalisée</option>
                        </select>

                        {/* Navigation */}
                        <div className="flex items-center gap-1">
                            <button
                                onClick={() => navigatePeriod(-1)}
                                className="p-2 text-gray-600 hover:text-teal-600 hover:bg-teal-50 rounded-lg transition-colors"
                            >
                                <HiChevronLeft className="w-5 h-5" />
                            </button>
                            <span className="px-3 py-1 text-sm font-medium text-gray-700 min-w-[120px] text-center">
                                {getPeriodLabel()}
                            </span>
                            <button
                                onClick={() => navigatePeriod(1)}
                                className="p-2 text-gray-600 hover:text-teal-600 hover:bg-teal-50 rounded-lg transition-colors"
                            >
                                <HiChevronRight className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Mode de vue */}
                        <div className="flex bg-gray-100 rounded-lg p-1">
                            <button
                                onClick={() => setViewMode('list')}
                                className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                                    viewMode === 'list' 
                                        ? 'bg-white text-teal-600 shadow-sm' 
                                        : 'text-gray-600 hover:text-gray-900'
                                }`}
                            >
                                <HiViewList className="w-4 h-4" />
                            </button>
                            <button
                                onClick={() => setViewMode('calendar')}
                                className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                                    viewMode === 'calendar' 
                                        ? 'bg-white text-teal-600 shadow-sm' 
                                        : 'text-gray-600 hover:text-gray-900'
                                }`}
                            >
                                <HiViewGrid className="w-4 h-4" />
                            </button>
                            <button
                                onClick={() => setViewMode('stats')}
                                className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                                    viewMode === 'stats' 
                                        ? 'bg-white text-teal-600 shadow-sm' 
                                        : 'text-gray-600 hover:text-gray-900'
                                }`}
                            >
                                <HiTrendingUp className="w-4 h-4" />
                            </button>
                        </div>

                        {/* Filtre par statut */}
                        <select
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                        >
                            <option value="all">Tous les statuts</option>
                            <option value="scheduled">Programmés</option>
                            <option value="confirmed">Confirmés</option>
                            <option value="in_progress">En cours</option>
                            <option value="completed">Terminés</option>
                            <option value="cancelled">Annulés</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Statistiques rapides */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600">Total</p>
                            <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
                        </div>
                        <HiClipboardList className="w-8 h-8 text-gray-400" />
                    </div>
                </div>

                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-blue-600">Programmés</p>
                            <p className="text-2xl font-bold text-blue-900">{stats.scheduled}</p>
                        </div>
                        <HiClock className="w-8 h-8 text-blue-400" />
                    </div>
                </div>

                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-green-600">Confirmés</p>
                            <p className="text-2xl font-bold text-green-900">{stats.confirmed}</p>
                        </div>
                        <HiCheckCircle className="w-8 h-8 text-green-400" />
                    </div>
                </div>

                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-yellow-600">En cours</p>
                            <p className="text-2xl font-bold text-yellow-900">{stats.inProgress}</p>
                        </div>
                        <HiExclamationCircle className="w-8 h-8 text-yellow-400" />
                    </div>
                </div>

                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600">Terminés</p>
                            <p className="text-2xl font-bold text-gray-900">{stats.completed}</p>
                        </div>
                        <HiCheckCircle className="w-8 h-8 text-gray-400" />
                    </div>
                </div>

                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-red-600">Annulés</p>
                            <p className="text-2xl font-bold text-red-900">{stats.cancelled}</p>
                        </div>
                        <HiXCircle className="w-8 h-8 text-red-400" />
                    </div>
                </div>
            </div>

            {/* Contenu principal selon le mode de vue */}
            {loading ? (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
                    <div className="flex items-center justify-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
                        <span className="ml-3 text-gray-600">Chargement des rendez-vous...</span>
                    </div>
                </div>
            ) : (
                <>
                    {viewMode === 'list' && (
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
                            {/* En-tête du tableau */}
                            <div className="px-6 py-4 border-b border-gray-200">
                                <h3 className="text-lg font-semibold text-gray-900">
                                    Liste des rendez-vous ({appointments.length})
                                </h3>
                            </div>

                            {/* Tableau des rendez-vous */}
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Patient
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Date & Heure
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Type
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Statut
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Motif
                                            </th>
                                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {appointments.length === 0 ? (
                                            <tr>
                                                <td colSpan="6" className="px-6 py-12 text-center">
                                                    <div className="flex flex-col items-center">
                                                        <HiCalendar className="w-12 h-12 text-gray-400 mb-4" />
                                                        <h3 className="text-lg font-medium text-gray-900 mb-2">
                                                            Aucun rendez-vous
                                                        </h3>
                                                        <p className="text-gray-500">
                                                            Aucun rendez-vous trouvé pour la période sélectionnée.
                                                        </p>
                                                    </div>
                                                </td>
                                            </tr>
                                        ) : (
                                            appointments.map((appointment) => (
                                                <tr key={appointment.id} className="hover:bg-gray-50">
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="flex items-center">
                                                            <div className="flex-shrink-0 h-10 w-10">
                                                                <div className="h-10 w-10 rounded-full bg-teal-100 flex items-center justify-center">
                                                                    <HiUser className="h-6 w-6 text-teal-600" />
                                                                </div>
                                                            </div>
                                                            <div className="ml-4">
                                                                <div className="text-sm font-medium text-gray-900">
                                                                    {appointment.patientName}
                                                                </div>
                                                                <div className="text-sm text-gray-500">
                                                                    {appointment.patientPhone}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="text-sm text-gray-900">
                                                            {formatDate(appointment.appointmentDate)}
                                                        </div>
                                                        <div className="text-sm text-gray-500">
                                                            {formatTime(appointment.appointmentTime)}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                                            {appointment.type || 'Consultation'}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="flex items-center gap-2">
                                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(appointment.status)}`}>
                                                                {getStatusIcon(appointment.status)}
                                                                <span className="ml-1">{getStatusLabel(appointment.status)}</span>
                                                            </span>

                                                            {/* Actions rapides selon le statut */}
                                                            {appointment.status === 'scheduled' && (
                                                                <button
                                                                    onClick={() => handleQuickStatusChange(appointment.id, 'confirmed')}
                                                                    className="text-green-600 hover:text-green-800 text-xs px-2 py-1 rounded hover:bg-green-50"
                                                                    title="Confirmer"
                                                                >
                                                                    ✓
                                                                </button>
                                                            )}

                                                            {appointment.status === 'confirmed' && (
                                                                <button
                                                                    onClick={() => handleQuickStatusChange(appointment.id, 'in_progress')}
                                                                    className="text-blue-600 hover:text-blue-800 text-xs px-2 py-1 rounded hover:bg-blue-50"
                                                                    title="Démarrer"
                                                                >
                                                                    ▶
                                                                </button>
                                                            )}

                                                            {appointment.status === 'in_progress' && (
                                                                <button
                                                                    onClick={() => handleQuickStatusChange(appointment.id, 'completed')}
                                                                    className="text-gray-600 hover:text-gray-800 text-xs px-2 py-1 rounded hover:bg-gray-50"
                                                                    title="Terminer"
                                                                >
                                                                    ✓✓
                                                                </button>
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div className="text-sm text-gray-900 max-w-xs truncate">
                                                            {appointment.reason || 'Non spécifié'}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                        <div className="flex items-center justify-end space-x-2">
                                                            <button
                                                                onClick={() => handleViewAppointment(appointment)}
                                                                className="text-teal-600 hover:text-teal-900 p-2 rounded-lg hover:bg-teal-50 transition-colors"
                                                                title="Voir les détails"
                                                            >
                                                                <HiEye className="w-4 h-4" />
                                                            </button>
                                                            <button
                                                                onClick={() => handleEditAppointment(appointment)}
                                                                className="text-blue-600 hover:text-blue-900 p-2 rounded-lg hover:bg-blue-50 transition-colors"
                                                                title="Modifier"
                                                            >
                                                                <HiPencil className="w-4 h-4" />
                                                            </button>
                                                            {appointment.status !== 'cancelled' && appointment.status !== 'completed' && (
                                                                <button
                                                                    onClick={() => handleCancelAppointment(appointment.id)}
                                                                    className="text-red-600 hover:text-red-900 p-2 rounded-lg hover:bg-red-50 transition-colors"
                                                                    title="Annuler"
                                                                >
                                                                    <HiXCircle className="w-4 h-4" />
                                                                </button>
                                                            )}
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {viewMode === 'calendar' && (
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                            <h3 className="text-lg font-semibold text-gray-900 mb-6">Vue Calendrier</h3>

                            {/* Grille calendrier simple */}
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {appointments.reduce((acc, appointment) => {
                                    const date = appointment.appointmentDate;
                                    if (!acc[date]) {
                                        acc[date] = [];
                                    }
                                    acc[date].push(appointment);
                                    return acc;
                                }, {}) && Object.entries(appointments.reduce((acc, appointment) => {
                                    const date = appointment.appointmentDate;
                                    if (!acc[date]) {
                                        acc[date] = [];
                                    }
                                    acc[date].push(appointment);
                                    return acc;
                                }, {})).map(([date, dayAppointments]) => (
                                    <div key={date} className="border border-gray-200 rounded-lg p-4">
                                        <div className="font-semibold text-gray-900 mb-3">
                                            {formatDate(date)}
                                        </div>
                                        <div className="space-y-2">
                                            {dayAppointments.map((apt) => (
                                                <div key={apt.id} className="flex items-center justify-between p-2 bg-gray-50 rounded text-sm">
                                                    <div>
                                                        <div className="font-medium">{formatTime(apt.appointmentTime)}</div>
                                                        <div className="text-gray-600">{apt.patientName}</div>
                                                    </div>
                                                    <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(apt.status)}`}>
                                                        {getStatusLabel(apt.status)}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {Object.keys(appointments.reduce((acc, appointment) => {
                                const date = appointment.appointmentDate;
                                if (!acc[date]) {
                                    acc[date] = [];
                                }
                                acc[date].push(appointment);
                                return acc;
                            }, {})).length === 0 && (
                                <div className="text-center py-12">
                                    <HiCalendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                                    <h3 className="text-lg font-medium text-gray-900 mb-2">Aucun rendez-vous</h3>
                                    <p className="text-gray-500">Aucun rendez-vous trouvé pour la période sélectionnée.</p>
                                </div>
                            )}
                        </div>
                    )}

                    {viewMode === 'stats' && (
                        <div className="space-y-6">
                            {/* Graphiques de répartition */}
                            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                                <h3 className="text-lg font-semibold text-gray-900 mb-6">Répartition par Statut</h3>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* Graphique en barres simple */}
                                    <div>
                                        <h4 className="font-medium text-gray-700 mb-4">Nombre de rendez-vous par statut</h4>
                                        <div className="space-y-3">
                                            {[
                                                { key: 'scheduled', label: 'Programmés', color: 'bg-blue-500' },
                                                { key: 'confirmed', label: 'Confirmés', color: 'bg-green-500' },
                                                { key: 'inProgress', label: 'En cours', color: 'bg-yellow-500' },
                                                { key: 'completed', label: 'Terminés', color: 'bg-gray-500' },
                                                { key: 'cancelled', label: 'Annulés', color: 'bg-red-500' }
                                            ].map(({ key, label, color }) => (
                                                <div key={key} className="flex items-center justify-between">
                                                    <div className="flex items-center gap-2">
                                                        <div className={`w-3 h-3 rounded-full ${color}`}></div>
                                                        <span className="text-sm text-gray-600">{label}</span>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-32 bg-gray-200 rounded-full h-2">
                                                            <div
                                                                className={`h-2 rounded-full ${color}`}
                                                                style={{
                                                                    width: stats.total > 0 ? `${(stats[key] / stats.total) * 100}%` : '0%'
                                                                }}
                                                            ></div>
                                                        </div>
                                                        <span className="text-sm font-medium text-gray-900 w-8 text-right">
                                                            {stats[key] || 0}
                                                        </span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Pourcentages */}
                                    <div>
                                        <h4 className="font-medium text-gray-700 mb-4">Pourcentages</h4>
                                        <div className="space-y-3">
                                            {[
                                                { key: 'scheduled', label: 'Programmés', color: 'text-blue-600' },
                                                { key: 'confirmed', label: 'Confirmés', color: 'text-green-600' },
                                                { key: 'inProgress', label: 'En cours', color: 'text-yellow-600' },
                                                { key: 'completed', label: 'Terminés', color: 'text-gray-600' },
                                                { key: 'cancelled', label: 'Annulés', color: 'text-red-600' }
                                            ].map(({ key, label, color }) => (
                                                <div key={key} className="flex items-center justify-between">
                                                    <span className="text-sm text-gray-600">{label}</span>
                                                    <span className={`text-sm font-medium ${color}`}>
                                                        {stats.total > 0 ? Math.round((stats[key] / stats.total) * 100) : 0}%
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Répartition par jour */}
                            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                                <h3 className="text-lg font-semibold text-gray-900 mb-6">Répartition par Jour</h3>

                                <div className="space-y-3">
                                    {Object.entries(appointments.reduce((acc, appointment) => {
                                        const date = appointment.appointmentDate;
                                        if (!acc[date]) {
                                            acc[date] = 0;
                                        }
                                        acc[date]++;
                                        return acc;
                                    }, {})).sort(([a], [b]) => new Date(a) - new Date(b)).map(([date, count]) => (
                                        <div key={date} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                            <span className="font-medium text-gray-900">
                                                {formatDate(date)}
                                            </span>
                                            <div className="flex items-center gap-2">
                                                <div className="w-24 bg-gray-200 rounded-full h-2">
                                                    <div
                                                        className="h-2 rounded-full bg-teal-500"
                                                        style={{
                                                            width: stats.total > 0 ? `${(count / stats.total) * 100}%` : '0%'
                                                        }}
                                                    ></div>
                                                </div>
                                                <span className="text-sm font-medium text-gray-900 w-8 text-right">
                                                    {count}
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {appointments.length === 0 && (
                                    <div className="text-center py-8">
                                        <HiTrendingUp className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                                        <p className="text-gray-500">Aucune donnée à afficher pour la période sélectionnée.</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </>
            )}

            {/* Modal de détails du rendez-vous */}
            {showDetailModal && selectedAppointment && (
                <div className="fixed inset-0 z-50 overflow-y-auto">
                    <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center">
                        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={() => setShowDetailModal(false)}></div>

                        <div className="relative bg-white rounded-lg max-w-lg w-full mx-auto shadow-xl">
                            <div className="px-6 py-4 border-b border-gray-200">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-lg font-medium text-gray-900">
                                        Détails du Rendez-vous
                                    </h3>
                                    <button
                                        onClick={() => setShowDetailModal(false)}
                                        className="text-gray-400 hover:text-gray-600"
                                    >
                                        <HiXCircle className="w-6 h-6" />
                                    </button>
                                </div>
                            </div>

                            <div className="px-6 py-4 space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Patient</label>
                                        <p className="text-gray-900">{selectedAppointment.patientName}</p>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Téléphone</label>
                                        <p className="text-gray-900">{selectedAppointment.patientPhone || 'Non renseigné'}</p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Date</label>
                                        <p className="text-gray-900">{formatDate(selectedAppointment.appointmentDate)}</p>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Heure</label>
                                        <p className="text-gray-900">{formatTime(selectedAppointment.appointmentTime)}</p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Type</label>
                                        <p className="text-gray-900">{selectedAppointment.type || 'Consultation'}</p>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Statut</label>
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(selectedAppointment.status)}`}>
                                            {getStatusIcon(selectedAppointment.status)}
                                            <span className="ml-1">{getStatusLabel(selectedAppointment.status)}</span>
                                        </span>
                                    </div>
                                </div>

                                {selectedAppointment.reason && (
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Motif</label>
                                        <p className="text-gray-900">{selectedAppointment.reason}</p>
                                    </div>
                                )}

                                {selectedAppointment.notes && (
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Notes</label>
                                        <p className="text-gray-900">{selectedAppointment.notes}</p>
                                    </div>
                                )}
                            </div>

                            <div className="px-6 py-4 border-t border-gray-200 flex justify-end space-x-3">
                                <button
                                    onClick={() => setShowDetailModal(false)}
                                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                                >
                                    Fermer
                                </button>
                                <button
                                    onClick={() => {
                                        setShowDetailModal(false);
                                        handleEditAppointment(selectedAppointment);
                                    }}
                                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
                                >
                                    Modifier
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal de modification du rendez-vous */}
            {showEditModal && selectedAppointment && (
                <div className="fixed inset-0 z-50 overflow-y-auto">
                    <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center">
                        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={() => setShowEditModal(false)}></div>

                        <div className="relative bg-white rounded-lg max-w-lg w-full mx-auto shadow-xl">
                            <div className="px-6 py-4 border-b border-gray-200">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-lg font-medium text-gray-900">
                                        Modifier le Rendez-vous
                                    </h3>
                                    <button
                                        onClick={() => setShowEditModal(false)}
                                        className="text-gray-400 hover:text-gray-600"
                                    >
                                        <HiXCircle className="w-6 h-6" />
                                    </button>
                                </div>
                            </div>

                            <div className="px-6 py-4 space-y-4">
                                <div className="bg-gray-50 p-3 rounded-lg">
                                    <p className="text-sm text-gray-600">
                                        <strong>Patient:</strong> {selectedAppointment.patientName}
                                    </p>
                                    <p className="text-sm text-gray-600">
                                        <strong>Date:</strong> {formatDate(selectedAppointment.appointmentDate)} à {formatTime(selectedAppointment.appointmentTime)}
                                    </p>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Statut
                                    </label>
                                    <select
                                        value={editForm.status}
                                        onChange={(e) => setEditForm({...editForm, status: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    >
                                        <option value="scheduled">Programmé</option>
                                        <option value="confirmed">Confirmé</option>
                                        <option value="in_progress">En cours</option>
                                        <option value="completed">Terminé</option>
                                        <option value="cancelled">Annulé</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Motif
                                    </label>
                                    <input
                                        type="text"
                                        value={editForm.reason}
                                        onChange={(e) => setEditForm({...editForm, reason: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        placeholder="Motif du rendez-vous"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Notes
                                    </label>
                                    <textarea
                                        value={editForm.notes}
                                        onChange={(e) => setEditForm({...editForm, notes: e.target.value})}
                                        rows={3}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        placeholder="Notes additionnelles"
                                    />
                                </div>
                            </div>

                            <div className="px-6 py-4 border-t border-gray-200 flex justify-end space-x-3">
                                <button
                                    onClick={() => setShowEditModal(false)}
                                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                                >
                                    Annuler
                                </button>
                                <button
                                    onClick={handleUpdateAppointment}
                                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
                                >
                                    Sauvegarder
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AppointmentManagement;
