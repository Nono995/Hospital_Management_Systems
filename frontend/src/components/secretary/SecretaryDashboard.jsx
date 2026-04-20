import React, { useState, useEffect } from 'react';
import {
    HiHome,
    HiUserAdd,
    HiClipboardList,
    HiChartBar,
    HiCog,
    HiBell,
    HiUser,
    HiLogout,
    HiShieldCheck,
    HiMail,
    HiCheckCircle,
    HiExclamationCircle,
    HiX
} from 'react-icons/hi';
import SecretaryDashboardHome from './SecretaryDashboardHome';
import PatientManagement from './PatientManagement';
import SecretaryReports from './SecretaryReports';
import SecretarySettings from './SecretarySettings';
import AppointmentScheduler from './AppointmentScheduler';
import DoctorManagement from './DoctorManagement';

const SecretaryDashboard = () => {
    const [activeSection, setActiveSection] = useState('dashboard'); // 'dashboard', 'patients', 'reports', 'settings'

    // États pour notifications et profil
    const [showNotifications, setShowNotifications] = useState(false);
    const [showProfileSettings, setShowProfileSettings] = useState(false);
    const [unreadNotifications, setUnreadNotifications] = useState(0);
    const [notifications, setNotifications] = useState([]);

    const navigationItems = [
        {
            id: 'dashboard',
            name: 'Dashboard',
            icon: HiHome,
            description: 'Vue d\'ensemble et statistiques'
        },
        {
            id: 'patients',
            name: 'Gestion Patients',
            icon: HiUserAdd,
            description: 'Enregistrement et suivi des patients'
        },
        {
            id: 'planning',
            name: 'Planning',
            icon: HiClipboardList,
            description: 'Gestion des rendez-vous'
        },
        {
            id: 'doctors',
            name: 'Médecins',
            icon: HiUser,
            description: 'Gestion des médecins'
        },
        {
            id: 'reports',
            name: 'Rapports',
            icon: HiChartBar,
            description: 'Rapports et analyses'
        },
        {
            id: 'settings',
            name: 'Paramètres',
            icon: HiCog,
            description: 'Configuration de l\'espace'
        }
    ];

    // Fonctions pour les notifications
    const loadNotifications = async () => {
        try {
            // Simuler des notifications pour la secrétaire
            const mockNotifications = [
                {
                    id: 1,
                    type: 'info',
                    title: 'Nouveau patient enregistré',
                    message: 'KENNE Yannick a été enregistré avec succès',
                    time: new Date(Date.now() - 10 * 60 * 1000),
                    read: false
                },
                {
                    id: 2,
                    type: 'success',
                    title: 'Paiement validé',
                    message: 'Paiement de Sophie Kalala validé - 15,000 XAF',
                    time: new Date(Date.now() - 25 * 60 * 1000),
                    read: false
                },
                {
                    id: 3,
                    type: 'warning',
                    title: 'Patient en attente',
                    message: 'cv attend depuis plus de 30 minutes',
                    time: new Date(Date.now() - 45 * 60 * 1000),
                    read: true
                },
                {
                    id: 4,
                    type: 'info',
                    title: 'Rapport généré',
                    message: 'Rapport mensuel des consultations disponible',
                    time: new Date(Date.now() - 2 * 60 * 60 * 1000),
                    read: true
                }
            ];

            setNotifications(mockNotifications);
            setUnreadNotifications(mockNotifications.filter(n => !n.read).length);
        } catch (error) {
            console.error('Error loading notifications:', error);
        }
    };

    const markNotificationAsRead = (notificationId) => {
        setNotifications(prev =>
            prev.map(notification =>
                notification.id === notificationId
                    ? { ...notification, read: true }
                    : notification
            )
        );
        setUnreadNotifications(prev => Math.max(0, prev - 1));
    };

    const markAllNotificationsAsRead = () => {
        setNotifications(prev =>
            prev.map(notification => ({ ...notification, read: true }))
        );
        setUnreadNotifications(0);
    };

    // Fonctions pour le profil
    const handleLogout = () => {
        if (window.confirm('Êtes-vous sûr de vouloir vous déconnecter ?')) {
            sessionStorage.removeItem('token');
            sessionStorage.removeItem('user');
            window.location.href = '/login';
        }
    };

    const getCurrentUser = () => {
        try {
            return JSON.parse(sessionStorage.getItem('user') || '{}');
        } catch {
            return {};
        }
    };

    // useEffect pour charger les notifications
    useEffect(() => {
        loadNotifications();
    }, []);

    // Fermer les dropdowns quand on clique ailleurs
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (!event.target.closest('.dropdown-container')) {
                setShowNotifications(false);
                setShowProfileSettings(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const renderContent = () => {
        switch (activeSection) {
            case 'dashboard':
                return <SecretaryDashboardHome />;
            case 'patients':
                return <PatientManagement />;
            case 'planning':
                return <AppointmentScheduler />;
            case 'doctors':
                return <DoctorManagement />;
            case 'reports':
                return <SecretaryReports />;
            case 'settings':
                return <SecretarySettings />;
            default:
                return <SecretaryDashboardHome />;
        }
    };

    return (
        <div className="min-h-screen space-y-8" style={{background: 'linear-gradient(135deg, #fdf2f8 0%, #fce7f3 50%, #f0f9ff 100%)'}}>
            {/* En-tête secrétariat rose professionnel */}
            <div className="rounded-3xl shadow-2xl p-8 text-white relative overflow-hidden" 
                 style={{background: 'linear-gradient(135deg, #be185d 0%, #db2777 50%, #ec4899 100%)'}}>
                
                {/* Éléments décoratifs secrétariat */}
                <div className="absolute top-0 right-0 w-32 h-32 rounded-full opacity-10" 
                     style={{background: 'linear-gradient(135deg, #f472b6 0%, #ec4899 100%)', transform: 'translate(25%, -25%)'}}></div>
                <div className="absolute bottom-0 left-0 w-24 h-24 rounded-full opacity-10" 
                     style={{background: 'linear-gradient(135deg, #67e8f9 0%, #06b6d4 100%)', transform: 'translate(-25%, 25%)'}}></div>
                <div className="absolute top-1/3 left-1/4 w-3 h-3 rounded-full opacity-20" 
                     style={{backgroundColor: '#f472b6'}}></div>
                <div className="absolute bottom-1/3 right-1/4 w-2 h-2 rounded-full opacity-30" 
                     style={{backgroundColor: '#67e8f9'}}></div>
                
                <div className="relative z-10 flex items-center justify-between">
                    <div>
                        <h1 className="text-4xl font-bold mb-3 flex items-center gap-4">
                            <div className="w-16 h-16 rounded-2xl flex items-center justify-center" 
                                 style={{background: 'linear-gradient(135deg, #f472b6 0%, #ec4899 100%)'}}>
                                <HiClipboardList className="text-2xl text-white" />
                            </div>
                            <span>Secrétariat Af-MeD</span>
                        </h1>
                        <p className="text-xl font-medium mb-3" style={{color: '#fce7f3'}}>
                            Bienvenue {getCurrentUser().name || 'Secrétaire'} - Accueil & Administration
                        </p>
                        <div className="flex items-center space-x-6">
                            <div className="flex items-center space-x-2">
                                <div className="w-2 h-2 rounded-full" style={{backgroundColor: '#f472b6'}}></div>
                                <span className="text-sm" style={{color: '#fce7f3'}}>Gestion Patients</span>
                            </div>
                            <div className="flex items-center space-x-2">
                                <div className="w-2 h-2 rounded-full" style={{backgroundColor: '#67e8f9'}}></div>
                                <span className="text-sm" style={{color: '#fce7f3'}}>Planning RDV</span>
                            </div>
                            <div className="flex items-center space-x-2">
                                <div className="w-2 h-2 rounded-full" style={{backgroundColor: '#a78bfa'}}></div>
                                <span className="text-sm" style={{color: '#fce7f3'}}>Coordination</span>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        {/* Boutons notifications et profil secrétariat */}
                        <div className="flex items-center gap-4">
                            <button
                                onClick={() => setShowNotifications(!showNotifications)}
                                className="relative p-4 rounded-2xl font-semibold transition-all duration-300 transform hover:scale-105 text-white shadow-lg"
                                style={{background: 'rgba(255, 255, 255, 0.2)', backdropFilter: 'blur(10px)'}}
                                title="Notifications secrétariat"
                            >
                                <HiBell className="text-xl" />
                                {unreadNotifications > 0 && (
                                    <span className="absolute -top-1 -right-1 text-white text-xs rounded-full h-6 w-6 flex items-center justify-center font-bold shadow-lg"
                                          style={{background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)'}}>
                                        {unreadNotifications > 9 ? '9+' : unreadNotifications}
                                    </span>
                                )}
                            </button>

                            <button
                                onClick={() => setShowProfileSettings(!showProfileSettings)}
                                className="p-4 rounded-2xl font-semibold transition-all duration-300 transform hover:scale-105 text-white shadow-lg"
                                style={{background: 'rgba(255, 255, 255, 0.2)', backdropFilter: 'blur(10px)'}}
                                title="Profil secrétaire"
                            >
                                <HiCog className="text-xl" />
                            </button>
                        </div>

                        <div className="hidden md:block">
                            <div className="rounded-2xl p-6 text-center shadow-lg" 
                                 style={{background: 'rgba(255, 255, 255, 0.2)', backdropFilter: 'blur(10px)'}}>
                                <div className="text-sm font-medium" style={{color: '#fce7f3'}}>Aujourd'hui</div>
                                <div className="text-2xl font-bold">{new Date().toLocaleDateString('fr-FR')}</div>
                                <div className="text-sm font-medium" style={{color: '#fce7f3'}}>{new Date().toLocaleTimeString('fr-FR', {hour: '2-digit', minute: '2-digit'})}</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Dropdowns pour notifications et profil */}
            {showNotifications && (
                <div className="fixed top-20 right-4 w-80 bg-white rounded-xl shadow-xl border border-gray-200 z-50">
                    <div className="p-4 border-b border-gray-200">
                        <div className="flex items-center justify-between">
                            <h3 className="text-lg font-semibold text-gray-900">Notifications</h3>
                            {unreadNotifications > 0 && (
                                <button
                                    onClick={markAllNotificationsAsRead}
                                    className="text-sm text-blue-600 hover:text-blue-800"
                                >
                                    Tout marquer comme lu
                                </button>
                            )}
                        </div>
                    </div>
                    <div className="max-h-96 overflow-y-auto">
                        {notifications.length === 0 ? (
                            <div className="p-4 text-center text-gray-500">
                                Aucune notification
                            </div>
                        ) : (
                            notifications.map(notification => (
                                <div
                                    key={notification.id}
                                    onClick={() => markNotificationAsRead(notification.id)}
                                    className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 ${
                                        !notification.read ? 'bg-blue-50' : ''
                                    }`}
                                >
                                    <div className="flex items-start space-x-3">
                                        <div className={`p-2 rounded-full ${
                                            notification.type === 'urgent' ? 'bg-red-100 text-red-600' :
                                            notification.type === 'warning' ? 'bg-orange-100 text-orange-600' :
                                            notification.type === 'success' ? 'bg-green-100 text-green-600' :
                                            'bg-blue-100 text-blue-600'
                                        }`}>
                                            {notification.type === 'urgent' ? <HiExclamationCircle className="h-4 w-4" /> :
                                             notification.type === 'warning' ? <HiExclamationCircle className="h-4 w-4" /> :
                                             notification.type === 'success' ? <HiCheckCircle className="h-4 w-4" /> :
                                             <HiMail className="h-4 w-4" />}
                                        </div>
                                        <div className="flex-1">
                                            <h4 className="text-sm font-medium text-gray-900">{notification.title}</h4>
                                            <p className="text-sm text-gray-600 mt-1">{notification.message}</p>
                                            <p className="text-xs text-gray-400 mt-2">
                                                {notification.time.toLocaleString('fr-FR')}
                                            </p>
                                        </div>
                                        {!notification.read && (
                                            <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                                        )}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}

            {showProfileSettings && (
                <div className="fixed top-20 right-4 w-64 bg-white rounded-xl shadow-xl border border-gray-200 z-50">
                    <div className="p-4 border-b border-gray-200">
                        <div className="flex items-center space-x-3">
                            <div className="h-12 w-12 rounded-2xl flex items-center justify-center" 
                                 style={{background: 'linear-gradient(135deg, #f472b6 0%, #ec4899 100%)'}}>
                                <span className="text-white font-bold text-lg">
                                    {getCurrentUser().name?.charAt(0)?.toUpperCase() || 'S'}
                                </span>
                            </div>
                            <div>
                                <h3 className="text-sm font-medium text-gray-900">
                                    {getCurrentUser().name || 'Secrétaire'}
                                </h3>
                                <p className="text-xs text-gray-500">
                                    {getCurrentUser().email || 'secretaire@hopital.com'}
                                </p>
                            </div>
                        </div>
                    </div>
                    <div className="p-2">
                        <button
                            onClick={() => setShowProfileSettings(false)}
                            className="w-full flex items-center space-x-3 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg"
                        >
                            <HiUser className="h-4 w-4" />
                            <span>Mon profil</span>
                        </button>
                        <button
                            onClick={() => setShowProfileSettings(false)}
                            className="w-full flex items-center space-x-3 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg"
                        >
                            <HiShieldCheck className="h-4 w-4" />
                            <span>Sécurité</span>
                        </button>
                        <hr className="my-2" />
                        <button
                            onClick={handleLogout}
                            className="w-full flex items-center space-x-3 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg"
                        >
                            <HiLogout className="h-4 w-4" />
                            <span>Se déconnecter</span>
                        </button>
                    </div>
                </div>
            )}

            {/* Navigation secrétariat moderne */}
            <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-xl p-4 border border-white/20">
                <div className="flex space-x-3 overflow-x-auto">
                    {navigationItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = activeSection === item.id;
                        
                        // Couleurs spécifiques par section
                        const getColors = () => {
                            switch(item.id) {
                                case 'dashboard':
                                    return {
                                        active: 'linear-gradient(135deg, #f472b6 0%, #ec4899 100%)',
                                        inactive: 'rgba(244, 114, 182, 0.1)'
                                    };
                                case 'patients':
                                    return {
                                        active: 'linear-gradient(135deg, #67e8f9 0%, #06b6d4 100%)',
                                        inactive: 'rgba(103, 232, 249, 0.1)'
                                    };
                                case 'planning':
                                    return {
                                        active: 'linear-gradient(135deg, #a78bfa 0%, #8b5cf6 100%)',
                                        inactive: 'rgba(167, 139, 250, 0.1)'
                                    };
                                case 'doctors':
                                    return {
                                        active: 'linear-gradient(135deg, #34d399 0%, #10b981 100%)',
                                        inactive: 'rgba(52, 211, 153, 0.1)'
                                    };
                                case 'reports':
                                    return {
                                        active: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                                        inactive: 'rgba(245, 158, 11, 0.1)'
                                    };
                                case 'settings':
                                    return {
                                        active: 'linear-gradient(135deg, #6b7280 0%, #4b5563 100%)',
                                        inactive: 'rgba(107, 114, 128, 0.1)'
                                    };
                                default:
                                    return {
                                        active: 'linear-gradient(135deg, #f472b6 0%, #ec4899 100%)',
                                        inactive: 'rgba(244, 114, 182, 0.1)'
                                    };
                            }
                        };
                        
                        const colors = getColors();
                        
                        return (
                            <button
                                key={item.id}
                                onClick={() => setActiveSection(item.id)}
                                className={`px-8 py-4 rounded-2xl font-bold transition-all duration-300 flex items-center gap-3 whitespace-nowrap transform hover:scale-105 shadow-lg ${
                                    isActive
                                        ? 'text-white'
                                        : 'text-gray-600 hover:text-white'
                                }`}
                                style={{
                                    background: isActive ? colors.active : colors.inactive
                                }}
                                title={item.description}
                            >
                                <Icon className="text-xl" />
                                <span>{item.name}</span>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Contenu principal */}
            <div className="space-y-8">
                {renderContent()}
            </div>
        </div>
    );

};

export default SecretaryDashboard;