import React, { useState, useEffect } from 'react';
import { secretaryAPI, userSettingsAPI } from '../../services/api';
import { 
    HiCog, 
    HiUser, 
    HiBell, 
    HiColorSwatch, 
    HiDatabase,
    HiSave,
    HiRefresh,
    HiEye,
    HiEyeOff,
    HiCheck,
    HiExclamation,
    HiX,
    HiPrinter,
    HiGlobe,
    HiClock,
    HiShieldCheck,
    HiQuestionMarkCircle
} from 'react-icons/hi';

const SecretarySettings = () => {
    const [activeTab, setActiveTab] = useState('profile');
    const [settings, setSettings] = useState({
        profile: {
            name: 'Secrétaire Principal',
            email: 'secretaire@hopital.com',
            phone: '+237 6XX XXX XXX',
            department: 'Accueil et Enregistrement'
        },
        notifications: {
            emailNotifications: true,
            smsNotifications: false,
            desktopNotifications: true,
            soundAlerts: true,
            newPatientAlert: true,
            paymentAlert: true,
            urgencyAlert: true
        },
        display: {
            theme: 'light',
            language: 'fr',
            dateFormat: 'dd/mm/yyyy',
            timeFormat: '24h',
            autoRefresh: true,
            refreshInterval: 5,
            compactMode: false
        },
        system: {
            autoBackup: true,
            backupFrequency: 'daily',
            sessionTimeout: 30,
            printQuality: 'high',
            defaultService: '',
            autoLogout: true
        }
    });
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    useEffect(() => {
        fetchServices();
        loadSettings();
    }, []);

    const fetchServices = async () => {
        try {
            const response = await secretaryAPI.getServices();
            setServices(response.services || []);
        } catch (error) {
            console.error('Erreur lors du chargement des services:', error);
        }
    };

    const loadSettings = async () => {
        try {
            const response = await userSettingsAPI.getSettings();
            if (response.status === 'success') {
                setSettings(response.settings);
            }
        } catch (error) {
            console.error('Erreur lors du chargement des paramètres:', error);
            setError('Impossible de charger les paramètres utilisateur');
        }
    };

    const saveSettings = async () => {
        setLoading(true);
        setError('');
        setSuccess('');

        try {
            const response = await userSettingsAPI.updateSettings(settings);
            if (response.status === 'success') {
                setSuccess('Paramètres sauvegardés avec succès !');
                setTimeout(() => setSuccess(''), 3000);
            } else {
                setError(response.message || 'Erreur lors de la sauvegarde');
            }
        } catch (error) {
            setError('Erreur lors de la sauvegarde des paramètres');
            console.error('Erreur:', error);
        } finally {
            setLoading(false);
        }
    };

    const resetSettings = () => {
        if (window.confirm('Êtes-vous sûr de vouloir réinitialiser tous les paramètres ?')) {
            setSettings({
                profile: {
                    name: 'Secrétaire Principal',
                    email: 'secretaire@hopital.com',
                    phone: '+237 6XX XXX XXX',
                    department: 'Accueil et Enregistrement'
                },
                notifications: {
                    emailNotifications: true,
                    smsNotifications: false,
                    desktopNotifications: true,
                    soundAlerts: true,
                    newPatientAlert: true,
                    paymentAlert: true,
                    urgencyAlert: true
                },
                display: {
                    theme: 'light',
                    language: 'fr',
                    dateFormat: 'dd/mm/yyyy',
                    timeFormat: '24h',
                    autoRefresh: true,
                    refreshInterval: 5,
                    compactMode: false
                },
                system: {
                    autoBackup: true,
                    backupFrequency: 'daily',
                    sessionTimeout: 30,
                    printQuality: 'high',
                    defaultService: '',
                    autoLogout: true
                }
            });
            setSuccess('Paramètres réinitialisés !');
        }
    };

    const updateSetting = (category, key, value) => {
        setSettings(prev => ({
            ...prev,
            [category]: {
                ...prev[category],
                [key]: value
            }
        }));
    };

    const tabs = [
        { id: 'profile', name: 'Profil', icon: HiUser },
        { id: 'notifications', name: 'Notifications', icon: HiBell },
        { id: 'display', name: 'Affichage', icon: HiColorSwatch },
        { id: 'system', name: 'Système', icon: HiDatabase }
    ];

    const renderProfileSettings = () => (
        <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <HiUser className="mr-2 text-blue-600" />
                    Informations Personnelles
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Nom Complet</label>
                        <input
                            type="text"
                            value={settings.profile.name}
                            onChange={(e) => updateSetting('profile', 'name', e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                        <input
                            type="email"
                            value={settings.profile.email}
                            onChange={(e) => updateSetting('profile', 'email', e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Téléphone</label>
                        <input
                            type="tel"
                            value={settings.profile.phone}
                            onChange={(e) => updateSetting('profile', 'phone', e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Département</label>
                        <input
                            type="text"
                            value={settings.profile.department}
                            onChange={(e) => updateSetting('profile', 'department', e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <HiShieldCheck className="mr-2 text-green-600" />
                    Sécurité
                </h3>
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Nouveau Mot de Passe</label>
                        <div className="relative">
                            <input
                                type={showPassword ? "text" : "password"}
                                placeholder="Laisser vide pour ne pas changer"
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-10"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute inset-y-0 right-0 pr-3 flex items-center"
                            >
                                {showPassword ? <HiEyeOff className="text-gray-400" /> : <HiEye className="text-gray-400" />}
                            </button>
                        </div>
                    </div>
                    <div className="flex items-center space-x-2">
                        <input
                            type="checkbox"
                            id="twoFactor"
                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <label htmlFor="twoFactor" className="text-sm text-gray-700">
                            Activer l'authentification à deux facteurs
                        </label>
                    </div>
                </div>
            </div>
        </div>
    );

    const renderNotificationSettings = () => (
        <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <HiBell className="mr-2 text-yellow-600" />
                Préférences de Notification
            </h3>
            <div className="space-y-4">
                {Object.entries(settings.notifications).map(([key, value]) => (
                    <div key={key} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                            <label className="text-sm font-medium text-gray-900">
                                {key === 'emailNotifications' && 'Notifications par Email'}
                                {key === 'smsNotifications' && 'Notifications par SMS'}
                                {key === 'desktopNotifications' && 'Notifications Bureau'}
                                {key === 'soundAlerts' && 'Alertes Sonores'}
                                {key === 'newPatientAlert' && 'Alerte Nouveau Patient'}
                                {key === 'paymentAlert' && 'Alerte Paiement'}
                                {key === 'urgencyAlert' && 'Alerte Urgence'}
                            </label>
                            <p className="text-xs text-gray-500">
                                {key === 'emailNotifications' && 'Recevoir les notifications par email'}
                                {key === 'smsNotifications' && 'Recevoir les notifications par SMS'}
                                {key === 'desktopNotifications' && 'Afficher les notifications sur le bureau'}
                                {key === 'soundAlerts' && 'Jouer un son pour les alertes'}
                                {key === 'newPatientAlert' && 'Notification lors d\'un nouvel enregistrement'}
                                {key === 'paymentAlert' && 'Notification pour les paiements en attente'}
                                {key === 'urgencyAlert' && 'Notification pour les cas urgents'}
                            </p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input
                                type="checkbox"
                                checked={value}
                                onChange={(e) => updateSetting('notifications', key, e.target.checked)}
                                className="sr-only peer"
                            />
                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                        </label>
                    </div>
                ))}
            </div>
        </div>
    );

    const renderDisplaySettings = () => (
        <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <HiColorSwatch className="mr-2 text-purple-600" />
                    Préférences d'Affichage
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Thème</label>
                        <select
                            value={settings.display.theme}
                            onChange={(e) => updateSetting('display', 'theme', e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                            <option value="light">Clair</option>
                            <option value="dark">Sombre</option>
                            <option value="auto">Automatique</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Langue</label>
                        <select
                            value={settings.display.language}
                            onChange={(e) => updateSetting('display', 'language', e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                            <option value="fr">Français</option>
                            <option value="en">English</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Format de Date</label>
                        <select
                            value={settings.display.dateFormat}
                            onChange={(e) => updateSetting('display', 'dateFormat', e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                            <option value="dd/mm/yyyy">DD/MM/YYYY</option>
                            <option value="mm/dd/yyyy">MM/DD/YYYY</option>
                            <option value="yyyy-mm-dd">YYYY-MM-DD</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Format d'Heure</label>
                        <select
                            value={settings.display.timeFormat}
                            onChange={(e) => updateSetting('display', 'timeFormat', e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                            <option value="24h">24 heures</option>
                            <option value="12h">12 heures (AM/PM)</option>
                        </select>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <HiRefresh className="mr-2 text-green-600" />
                    Actualisation Automatique
                </h3>
                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <label className="text-sm font-medium text-gray-900">Actualisation Automatique</label>
                            <p className="text-xs text-gray-500">Actualiser automatiquement les données</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input
                                type="checkbox"
                                checked={settings.display.autoRefresh}
                                onChange={(e) => updateSetting('display', 'autoRefresh', e.target.checked)}
                                className="sr-only peer"
                            />
                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                        </label>
                    </div>
                    {settings.display.autoRefresh && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Intervalle d'actualisation (minutes)
                            </label>
                            <select
                                value={settings.display.refreshInterval}
                                onChange={(e) => updateSetting('display', 'refreshInterval', parseInt(e.target.value))}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            >
                                <option value={1}>1 minute</option>
                                <option value={5}>5 minutes</option>
                                <option value={10}>10 minutes</option>
                                <option value={30}>30 minutes</option>
                            </select>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );

    const renderSystemSettings = () => (
        <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <HiDatabase className="mr-2 text-indigo-600" />
                    Configuration Système
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Service par Défaut</label>
                        <select
                            value={settings.system.defaultService}
                            onChange={(e) => updateSetting('system', 'defaultService', e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                            <option value="">Aucun service par défaut</option>
                            {services.map(service => (
                                <option key={service.id} value={service.id}>
                                    {service.name}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Qualité d'Impression</label>
                        <select
                            value={settings.system.printQuality}
                            onChange={(e) => updateSetting('system', 'printQuality', e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                            <option value="draft">Brouillon</option>
                            <option value="normal">Normal</option>
                            <option value="high">Haute Qualité</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Délai d'expiration de session (minutes)
                        </label>
                        <input
                            type="number"
                            value={settings.system.sessionTimeout}
                            onChange={(e) => updateSetting('system', 'sessionTimeout', parseInt(e.target.value))}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            min="5"
                            max="120"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Fréquence de Sauvegarde</label>
                        <select
                            value={settings.system.backupFrequency}
                            onChange={(e) => updateSetting('system', 'backupFrequency', e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                            <option value="hourly">Toutes les heures</option>
                            <option value="daily">Quotidienne</option>
                            <option value="weekly">Hebdomadaire</option>
                        </select>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <HiShieldCheck className="mr-2 text-red-600" />
                    Sécurité Système
                </h3>
                <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                            <label className="text-sm font-medium text-gray-900">Sauvegarde Automatique</label>
                            <p className="text-xs text-gray-500">Sauvegarder automatiquement les données</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input
                                type="checkbox"
                                checked={settings.system.autoBackup}
                                onChange={(e) => updateSetting('system', 'autoBackup', e.target.checked)}
                                className="sr-only peer"
                            />
                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                        </label>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                            <label className="text-sm font-medium text-gray-900">Déconnexion Automatique</label>
                            <p className="text-xs text-gray-500">Se déconnecter après inactivité</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input
                                type="checkbox"
                                checked={settings.system.autoLogout}
                                onChange={(e) => updateSetting('system', 'autoLogout', e.target.checked)}
                                className="sr-only peer"
                            />
                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                        </label>
                    </div>
                </div>
            </div>
        </div>
    );

    return (
        <div className="space-y-6">
            {/* En-tête */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Paramètres</h1>
                    <p className="text-gray-600 mt-1">Configuration de l'espace secrétaire</p>
                </div>
                <div className="flex space-x-3">
                    <button
                        onClick={resetSettings}
                        className="flex items-center space-x-2 bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors"
                    >
                        <HiRefresh className="text-sm" />
                        <span>Réinitialiser</span>
                    </button>
                    <button
                        onClick={saveSettings}
                        disabled={loading}
                        className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                    >
                        <HiSave className="text-sm" />
                        <span>{loading ? 'Sauvegarde...' : 'Sauvegarder'}</span>
                    </button>
                </div>
            </div>

            {/* Messages */}
            {success && (
                <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-lg flex items-center">
                    <HiCheck className="mr-2" />
                    {success}
                    <button onClick={() => setSuccess('')} className="ml-auto">
                        <HiX />
                    </button>
                </div>
            )}
            {error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg flex items-center">
                    <HiExclamation className="mr-2" />
                    {error}
                    <button onClick={() => setError('')} className="ml-auto">
                        <HiX />
                    </button>
                </div>
            )}

            {/* Navigation par onglets */}
            <div className="bg-white rounded-lg shadow-lg">
                <div className="border-b border-gray-200">
                    <nav className="flex">
                        {tabs.map((tab) => {
                            const Icon = tab.icon;
                            return (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors flex items-center space-x-2 ${
                                        activeTab === tab.id
                                            ? 'border-blue-500 text-blue-600 bg-blue-50'
                                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                                    }`}
                                >
                                    <Icon className="text-lg" />
                                    <span>{tab.name}</span>
                                </button>
                            );
                        })}
                    </nav>
                </div>

                <div className="p-6">
                    {activeTab === 'profile' && renderProfileSettings()}
                    {activeTab === 'notifications' && renderNotificationSettings()}
                    {activeTab === 'display' && renderDisplaySettings()}
                    {activeTab === 'system' && renderSystemSettings()}
                </div>
            </div>

            {/* Section d'aide */}
            <div className="bg-blue-50 rounded-xl shadow-lg p-6 border border-blue-200">
                <h3 className="text-lg font-semibold text-blue-900 mb-4 flex items-center">
                    <HiQuestionMarkCircle className="mr-2 text-blue-600" />
                    Aide et Support
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-white p-4 rounded-lg">
                        <h4 className="font-semibold text-gray-900 mb-2">💡 Conseils d'utilisation</h4>
                        <ul className="text-sm text-gray-600 space-y-1">
                            <li>• Activez les notifications pour ne rien manquer</li>
                            <li>• Configurez un service par défaut pour gagner du temps</li>
                            <li>• Utilisez l'actualisation automatique pour des données à jour</li>
                        </ul>
                    </div>
                    <div className="bg-white p-4 rounded-lg">
                        <h4 className="font-semibold text-gray-900 mb-2">🔧 Support technique</h4>
                        <p className="text-sm text-gray-600 mb-2">
                            En cas de problème, contactez l'équipe support :
                        </p>
                        <p className="text-sm text-blue-600">
                            📧 support@hopital.com<br />
                            📞 +237 XXX XXX XXX
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SecretarySettings;
