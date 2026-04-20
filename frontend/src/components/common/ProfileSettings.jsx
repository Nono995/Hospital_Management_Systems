import React, { useState, useEffect } from 'react';
import { HiUser, HiCog, HiBell, HiLockClosed, HiX, HiCamera, HiSave, HiEye, HiEyeOff } from 'react-icons/hi';

const ProfileSettings = ({ isOpen, onClose }) => {
    const [activeTab, setActiveTab] = useState('profile');
    const [profile, setProfile] = useState({});
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [notificationSettings, setNotificationSettings] = useState({
        general: {
            emailNotifications: true,
            pushNotifications: true,
            soundNotifications: true
        },
        categories: {}
    });

    useEffect(() => {
        if (isOpen) {
            fetchProfile();
            fetchNotificationSettings();
        }
    }, [isOpen]);

    const fetchProfile = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('/api/profile', {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            
            const data = await response.json();
            if (data.status === 'success') {
                setProfile(data.profile);
            }
        } catch (error) {
            console.error('Erreur chargement profil:', error);
            // Données de fallback
            setProfile({
                id: 1,
                name: 'Dr. Martin Médecin',
                email: 'martin@hospital.com',
                role: 'doctor',
                phoneNumber: '+243 123 456 789',
                specialization: 'Médecine Générale',
                department: 'Consultation',
                licenseNumber: 'MD-2024-001',
                timezone: 'Africa/Kinshasa',
                language: 'fr',
                theme: 'light',
                stats: {
                    todayActivities: 12,
                    weekActivities: 45,
                    totalActivities: 234,
                    activeSessions: 2
                }
            });
        } finally {
            setLoading(false);
        }
    };

    const fetchNotificationSettings = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('/api/profile/notification-settings', {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            
            const data = await response.json();
            if (data.status === 'success') {
                setNotificationSettings(data.settings);
            }
        } catch (error) {
            console.error('Erreur chargement paramètres notifications:', error);
        }
    };

    const updateProfile = async () => {
        setSaving(true);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('/api/profile', {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(profile)
            });
            
            const data = await response.json();
            if (data.status === 'success') {
                alert('Profil mis à jour avec succès !');
            } else {
                alert('Erreur lors de la mise à jour du profil');
            }
        } catch (error) {
            console.error('Erreur mise à jour profil:', error);
            alert('Erreur lors de la mise à jour du profil');
        } finally {
            setSaving(false);
        }
    };

    const changePassword = async () => {
        if (passwordData.newPassword !== passwordData.confirmPassword) {
            alert('Les mots de passe ne correspondent pas');
            return;
        }

        if (passwordData.newPassword.length < 6) {
            alert('Le mot de passe doit contenir au moins 6 caractères');
            return;
        }

        setSaving(true);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('/api/profile/change-password', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(passwordData)
            });
            
            const data = await response.json();
            if (data.status === 'success') {
                alert('Mot de passe modifié avec succès !');
                setPasswordData({
                    currentPassword: '',
                    newPassword: '',
                    confirmPassword: ''
                });
            } else {
                alert(data.message || 'Erreur lors du changement de mot de passe');
            }
        } catch (error) {
            console.error('Erreur changement mot de passe:', error);
            alert('Erreur lors du changement de mot de passe');
        } finally {
            setSaving(false);
        }
    };

    const updateNotificationSettings = async () => {
        setSaving(true);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('/api/profile/notification-settings', {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(notificationSettings)
            });
            
            const data = await response.json();
            if (data.status === 'success') {
                alert('Paramètres de notification mis à jour avec succès !');
            } else {
                alert('Erreur lors de la mise à jour des paramètres');
            }
        } catch (error) {
            console.error('Erreur mise à jour paramètres notifications:', error);
            alert('Erreur lors de la mise à jour des paramètres');
        } finally {
            setSaving(false);
        }
    };

    const tabs = [
        { id: 'profile', label: 'Profil Médical', icon: HiUser },
        { id: 'practice', label: 'Pratique', icon: HiCog },
        { id: 'notifications', label: 'Notifications', icon: HiBell },
        { id: 'security', label: 'Sécurité', icon: HiLockClosed }
    ];

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 overflow-hidden">
            <div className="absolute inset-0 bg-black bg-opacity-50" onClick={onClose}></div>
            
            <div className="absolute right-0 top-0 h-full w-full max-w-4xl bg-white shadow-2xl">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-indigo-600 to-indigo-700">
                    <h2 className="text-xl font-bold text-white">Profil Médecin</h2>
                    <button
                        onClick={onClose}
                        className="text-white hover:text-gray-200 transition-colors"
                    >
                        <HiX className="text-xl" />
                    </button>
                </div>

                <div className="flex h-full">
                    {/* Sidebar */}
                    <div className="w-64 bg-gray-50 border-r border-gray-200 p-4">
                        <nav className="space-y-2">
                            {tabs.map(tab => {
                                const Icon = tab.icon;
                                return (
                                    <button
                                        key={tab.id}
                                        onClick={() => setActiveTab(tab.id)}
                                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
                                            activeTab === tab.id
                                                ? 'bg-indigo-100 text-indigo-700 font-medium'
                                                : 'text-gray-600 hover:bg-gray-100'
                                        }`}
                                    >
                                        <Icon className="text-lg" />
                                        {tab.label}
                                    </button>
                                );
                            })}
                        </nav>

                        {/* Statistiques médicales */}
                        <div className="mt-8 p-4 bg-white rounded-lg shadow-sm">
                            <h3 className="font-semibold text-gray-800 mb-3">Activité Médicale</h3>
                            <div className="space-y-2 text-sm">
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Consultations aujourd'hui :</span>
                                    <span className="font-medium text-blue-600">{profile.stats?.todayConsultations || 0}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Patients cette semaine :</span>
                                    <span className="font-medium text-green-600">{profile.stats?.weekPatients || 0}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Prescriptions émises :</span>
                                    <span className="font-medium text-purple-600">{profile.stats?.totalPrescriptions || 0}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Années d'expérience :</span>
                                    <span className="font-medium text-orange-600">{profile.stats?.yearsExperience || 0}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Contenu principal */}
                    <div className="flex-1 overflow-y-auto p-6">
                        {loading ? (
                            <div className="flex items-center justify-center py-8">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                                <span className="ml-2 text-gray-600">Chargement...</span>
                            </div>
                        ) : (
                            <>
                                {/* Onglet Profil Médical */}
                                {activeTab === 'profile' && (
                                    <div className="space-y-6">
                                        <h3 className="text-lg font-semibold text-gray-800">Informations Médicales</h3>
                                        
                                        {/* Photo de profil */}
                                        <div className="flex items-center gap-4">
                                            <div className="w-20 h-20 bg-indigo-100 rounded-full flex items-center justify-center">
                                                {profile.avatarUrl ? (
                                                    <img src={profile.avatarUrl} alt="Avatar" className="w-full h-full rounded-full object-cover" />
                                                ) : (
                                                    <HiUser className="text-indigo-600 text-2xl" />
                                                )}
                                            </div>
                                            <button className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                                                <HiCamera className="text-lg" />
                                                Changer la photo
                                            </button>
                                        </div>

                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Dr. Nom complet
                                                </label>
                                                <input
                                                    type="text"
                                                    value={profile.name || ''}
                                                    onChange={(e) => setProfile({...profile, name: e.target.value})}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                                    placeholder="Dr. Martin Médecin"
                                                />
                                            </div>

                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Email professionnel
                                                </label>
                                                <input
                                                    type="email"
                                                    value={profile.email || ''}
                                                    onChange={(e) => setProfile({...profile, email: e.target.value})}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                                    placeholder="dr.martin@hospital.com"
                                                />
                                            </div>

                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Téléphone cabinet
                                                </label>
                                                <input
                                                    type="tel"
                                                    value={profile.phoneNumber || ''}
                                                    onChange={(e) => setProfile({...profile, phoneNumber: e.target.value})}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                                    placeholder="+243 123 456 789"
                                                />
                                            </div>

                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Spécialité médicale
                                                </label>
                                                <select
                                                    value={profile.specialization || ''}
                                                    onChange={(e) => setProfile({...profile, specialization: e.target.value})}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                                >
                                                    <option value="">Sélectionner une spécialité</option>
                                                    <option value="Médecine Générale">Médecine Générale</option>
                                                    <option value="Cardiologie">Cardiologie</option>
                                                    <option value="Pédiatrie">Pédiatrie</option>
                                                    <option value="Gynécologie">Gynécologie</option>
                                                    <option value="Chirurgie">Chirurgie</option>
                                                    <option value="Neurologie">Neurologie</option>
                                                    <option value="Dermatologie">Dermatologie</option>
                                                    <option value="Psychiatrie">Psychiatrie</option>
                                                    <option value="Ophtalmologie">Ophtalmologie</option>
                                                    <option value="ORL">ORL</option>
                                                </select>
                                            </div>

                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Service hospitalier
                                                </label>
                                                <select
                                                    value={profile.department || ''}
                                                    onChange={(e) => setProfile({...profile, department: e.target.value})}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                                >
                                                    <option value="">Sélectionner un service</option>
                                                    <option value="Consultation Externe">Consultation Externe</option>
                                                    <option value="Urgences">Urgences</option>
                                                    <option value="Hospitalisation">Hospitalisation</option>
                                                    <option value="Chirurgie">Chirurgie</option>
                                                    <option value="Maternité">Maternité</option>
                                                    <option value="Pédiatrie">Pédiatrie</option>
                                                    <option value="Cardiologie">Cardiologie</option>
                                                    <option value="Neurologie">Neurologie</option>
                                                </select>
                                            </div>

                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Numéro d'ordre médical
                                                </label>
                                                <input
                                                    type="text"
                                                    value={profile.licenseNumber || ''}
                                                    onChange={(e) => setProfile({...profile, licenseNumber: e.target.value})}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                                    placeholder="MD-2024-001"
                                                />
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Années d'expérience
                                                </label>
                                                <input
                                                    type="number"
                                                    value={profile.yearsExperience || ''}
                                                    onChange={(e) => setProfile({...profile, yearsExperience: e.target.value})}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                                    placeholder="10"
                                                    min="0"
                                                    max="50"
                                                />
                                            </div>

                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Diplôme principal
                                                </label>
                                                <input
                                                    type="text"
                                                    value={profile.mainDegree || ''}
                                                    onChange={(e) => setProfile({...profile, mainDegree: e.target.value})}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                                    placeholder="Doctorat en Médecine"
                                                />
                                            </div>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Signature médicale
                                            </label>
                                            <textarea
                                                value={profile.signature || ''}
                                                onChange={(e) => setProfile({...profile, signature: e.target.value})}
                                                rows="4"
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                                placeholder="Dr. Martin Médecin&#10;Médecin Spécialiste en Médecine Générale&#10;Ordre des Médecins N° MD-2024-001&#10;Hôpital Central de Kinshasa"
                                            />
                                            <p className="text-sm text-gray-500 mt-1">
                                                Cette signature apparaîtra sur vos prescriptions et certificats médicaux
                                            </p>
                                        </div>

                                        <button
                                            onClick={updateProfile}
                                            disabled={saving}
                                            className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
                                        >
                                            <HiSave className="text-lg" />
                                            {saving ? 'Enregistrement...' : 'Enregistrer'}
                                        </button>
                                    </div>
                                )}

                                {/* Onglet Pratique Médicale */}
                                {activeTab === 'practice' && (
                                    <div className="space-y-6">
                                        <h3 className="text-lg font-semibold text-gray-800">Paramètres de Pratique</h3>

                                        <div className="grid grid-cols-2 gap-6">
                                            {/* Horaires de consultation */}
                                            <div className="bg-gray-50 p-4 rounded-lg">
                                                <h4 className="font-medium text-gray-800 mb-4">Horaires de Consultation</h4>
                                                <div className="space-y-3">
                                                    <div className="grid grid-cols-2 gap-2">
                                                        <div>
                                                            <label className="block text-sm text-gray-600 mb-1">Début</label>
                                                            <input
                                                                type="time"
                                                                value={profile.consultationStart || '08:00'}
                                                                onChange={(e) => setProfile({...profile, consultationStart: e.target.value})}
                                                                className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                                                            />
                                                        </div>
                                                        <div>
                                                            <label className="block text-sm text-gray-600 mb-1">Fin</label>
                                                            <input
                                                                type="time"
                                                                value={profile.consultationEnd || '18:00'}
                                                                onChange={(e) => setProfile({...profile, consultationEnd: e.target.value})}
                                                                className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                                                            />
                                                        </div>
                                                    </div>
                                                    <div>
                                                        <label className="block text-sm text-gray-600 mb-1">Jours de consultation</label>
                                                        <div className="flex flex-wrap gap-2">
                                                            {['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map((day, index) => (
                                                                <label key={day} className="flex items-center">
                                                                    <input
                                                                        type="checkbox"
                                                                        defaultChecked={index < 6}
                                                                        className="rounded mr-1"
                                                                    />
                                                                    <span className="text-sm">{day}</span>
                                                                </label>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Préférences de consultation */}
                                            <div className="bg-gray-50 p-4 rounded-lg">
                                                <h4 className="font-medium text-gray-800 mb-4">Préférences de Consultation</h4>
                                                <div className="space-y-3">
                                                    <div>
                                                        <label className="block text-sm text-gray-600 mb-1">Durée consultation (min)</label>
                                                        <select
                                                            value={profile.consultationDuration || '30'}
                                                            onChange={(e) => setProfile({...profile, consultationDuration: e.target.value})}
                                                            className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                                                        >
                                                            <option value="15">15 minutes</option>
                                                            <option value="20">20 minutes</option>
                                                            <option value="30">30 minutes</option>
                                                            <option value="45">45 minutes</option>
                                                            <option value="60">1 heure</option>
                                                        </select>
                                                    </div>
                                                    <div>
                                                        <label className="block text-sm text-gray-600 mb-1">Patients max/jour</label>
                                                        <input
                                                            type="number"
                                                            value={profile.maxPatientsPerDay || '20'}
                                                            onChange={(e) => setProfile({...profile, maxPatientsPerDay: e.target.value})}
                                                            className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                                                            min="1"
                                                            max="50"
                                                        />
                                                    </div>
                                                    <label className="flex items-center">
                                                        <input
                                                            type="checkbox"
                                                            defaultChecked={profile.allowEmergencies !== false}
                                                            className="rounded mr-2"
                                                        />
                                                        <span className="text-sm">Accepter les urgences</span>
                                                    </label>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Modèles de prescription */}
                                        <div className="bg-gray-50 p-4 rounded-lg">
                                            <h4 className="font-medium text-gray-800 mb-4">Modèles de Prescription</h4>
                                            <div className="space-y-3">
                                                <div>
                                                    <label className="block text-sm text-gray-600 mb-1">Médicaments fréquents</label>
                                                    <textarea
                                                        value={profile.commonMedications || ''}
                                                        onChange={(e) => setProfile({...profile, commonMedications: e.target.value})}
                                                        rows="3"
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                                                        placeholder="Paracétamol 500mg&#10;Amoxicilline 500mg&#10;Ibuprofène 400mg"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-sm text-gray-600 mb-1">Instructions standard</label>
                                                    <textarea
                                                        value={profile.standardInstructions || ''}
                                                        onChange={(e) => setProfile({...profile, standardInstructions: e.target.value})}
                                                        rows="2"
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                                                        placeholder="Prendre avec de la nourriture&#10;Repos et hydratation"
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        <button
                                            onClick={updateProfile}
                                            disabled={saving}
                                            className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
                                        >
                                            <HiSave className="text-lg" />
                                            {saving ? 'Enregistrement...' : 'Enregistrer les paramètres'}
                                        </button>
                                    </div>
                                )}

                                {/* Onglet Notifications Médicales */}
                                {activeTab === 'notifications' && (
                                    <div className="space-y-6">
                                        <h3 className="text-lg font-semibold text-gray-800">Notifications Médicales</h3>

                                        <div className="grid grid-cols-2 gap-6">
                                            {/* Notifications générales */}
                                            <div className="bg-gray-50 p-4 rounded-lg">
                                                <h4 className="font-medium text-gray-800 mb-4">Paramètres Généraux</h4>
                                                <div className="space-y-3">
                                                    <label className="flex items-center gap-3">
                                                        <input
                                                            type="checkbox"
                                                            checked={notificationSettings.general.emailNotifications}
                                                            onChange={(e) => setNotificationSettings({
                                                                ...notificationSettings,
                                                                general: {
                                                                    ...notificationSettings.general,
                                                                    emailNotifications: e.target.checked
                                                                }
                                                            })}
                                                            className="rounded"
                                                        />
                                                        <span className="text-sm">Email professionnel</span>
                                                    </label>

                                                    <label className="flex items-center gap-3">
                                                        <input
                                                            type="checkbox"
                                                            checked={notificationSettings.general.pushNotifications}
                                                            onChange={(e) => setNotificationSettings({
                                                                ...notificationSettings,
                                                                general: {
                                                                    ...notificationSettings.general,
                                                                    pushNotifications: e.target.checked
                                                                }
                                                            })}
                                                            className="rounded"
                                                        />
                                                        <span className="text-sm">Notifications push</span>
                                                    </label>

                                                    <label className="flex items-center gap-3">
                                                        <input
                                                            type="checkbox"
                                                            checked={notificationSettings.general.soundNotifications}
                                                            onChange={(e) => setNotificationSettings({
                                                                ...notificationSettings,
                                                                general: {
                                                                    ...notificationSettings.general,
                                                                    soundNotifications: e.target.checked
                                                                }
                                                            })}
                                                            className="rounded"
                                                        />
                                                        <span className="text-sm">Alertes sonores</span>
                                                    </label>
                                                </div>
                                            </div>

                                            {/* Notifications médicales spécifiques */}
                                            <div className="bg-gray-50 p-4 rounded-lg">
                                                <h4 className="font-medium text-gray-800 mb-4">Alertes Médicales</h4>
                                                <div className="space-y-3">
                                                    <label className="flex items-center gap-3">
                                                        <input type="checkbox" defaultChecked className="rounded" />
                                                        <span className="text-sm">Résultats critiques</span>
                                                    </label>

                                                    <label className="flex items-center gap-3">
                                                        <input type="checkbox" defaultChecked className="rounded" />
                                                        <span className="text-sm">Nouveaux patients</span>
                                                    </label>

                                                    <label className="flex items-center gap-3">
                                                        <input type="checkbox" defaultChecked className="rounded" />
                                                        <span className="text-sm">Urgences médicales</span>
                                                    </label>

                                                    <label className="flex items-center gap-3">
                                                        <input type="checkbox" defaultChecked className="rounded" />
                                                        <span className="text-sm">Rappels de suivi</span>
                                                    </label>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Heures de garde */}
                                        <div className="bg-gray-50 p-4 rounded-lg">
                                            <h4 className="font-medium text-gray-800 mb-4">Heures de Garde</h4>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <label className="block text-sm text-gray-600 mb-1">Début garde</label>
                                                    <input
                                                        type="time"
                                                        defaultValue="18:00"
                                                        className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-sm text-gray-600 mb-1">Fin garde</label>
                                                    <input
                                                        type="time"
                                                        defaultValue="08:00"
                                                        className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                                                    />
                                                </div>
                                            </div>
                                            <label className="flex items-center gap-3 mt-3">
                                                <input type="checkbox" defaultChecked className="rounded" />
                                                <span className="text-sm">Recevoir uniquement les urgences pendant la garde</span>
                                            </label>
                                        </div>

                                        <button
                                            onClick={updateNotificationSettings}
                                            disabled={saving}
                                            className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
                                        >
                                            <HiSave className="text-lg" />
                                            {saving ? 'Enregistrement...' : 'Enregistrer les préférences'}
                                        </button>
                                    </div>
                                )}

                                {/* Onglet Sécurité Médicale */}
                                {activeTab === 'security' && (
                                    <div className="space-y-6">
                                        <h3 className="text-lg font-semibold text-gray-800">Sécurité et Confidentialité</h3>
                                        
                                        <div className="bg-gray-50 p-4 rounded-lg">
                                            <h4 className="font-medium text-gray-800 mb-4">Changer le mot de passe</h4>
                                            <div className="space-y-4">
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                                        Mot de passe actuel
                                                    </label>
                                                    <div className="relative">
                                                        <input
                                                            type={showPassword ? 'text' : 'password'}
                                                            value={passwordData.currentPassword}
                                                            onChange={(e) => setPasswordData({...passwordData, currentPassword: e.target.value})}
                                                            className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                                        />
                                                        <button
                                                            type="button"
                                                            onClick={() => setShowPassword(!showPassword)}
                                                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                                        >
                                                            {showPassword ? <HiEyeOff /> : <HiEye />}
                                                        </button>
                                                    </div>
                                                </div>
                                                
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                                        Nouveau mot de passe
                                                    </label>
                                                    <input
                                                        type="password"
                                                        value={passwordData.newPassword}
                                                        onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                                    />
                                                </div>
                                                
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                                        Confirmer le nouveau mot de passe
                                                    </label>
                                                    <input
                                                        type="password"
                                                        value={passwordData.confirmPassword}
                                                        onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                                    />
                                                </div>
                                            </div>
                                            
                                            <button
                                                onClick={changePassword}
                                                disabled={saving || !passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword}
                                                className="mt-4 flex items-center gap-2 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
                                            >
                                                <HiLockClosed className="text-lg" />
                                                {saving ? 'Modification...' : 'Changer le mot de passe'}
                                            </button>
                                        </div>

                                        {/* Sécurité des données médicales */}
                                        <div className="bg-gray-50 p-4 rounded-lg">
                                            <h4 className="font-medium text-gray-800 mb-4">Confidentialité des Données Médicales</h4>
                                            <div className="space-y-3">
                                                <label className="flex items-center gap-3">
                                                    <input type="checkbox" defaultChecked className="rounded" />
                                                    <span className="text-sm">Déconnexion automatique après 30 min d'inactivité</span>
                                                </label>

                                                <label className="flex items-center gap-3">
                                                    <input type="checkbox" defaultChecked className="rounded" />
                                                    <span className="text-sm">Masquer les données sensibles sur l'écran partagé</span>
                                                </label>

                                                <label className="flex items-center gap-3">
                                                    <input type="checkbox" defaultChecked className="rounded" />
                                                    <span className="text-sm">Audit des accès aux dossiers patients</span>
                                                </label>

                                                <label className="flex items-center gap-3">
                                                    <input type="checkbox" className="rounded" />
                                                    <span className="text-sm">Authentification à deux facteurs (2FA)</span>
                                                </label>
                                            </div>
                                        </div>

                                        {/* Sessions actives */}
                                        <div className="bg-gray-50 p-4 rounded-lg">
                                            <h4 className="font-medium text-gray-800 mb-4">Sessions Actives</h4>
                                            <div className="space-y-2">
                                                <div className="flex justify-between items-center p-2 bg-white rounded border">
                                                    <div>
                                                        <div className="text-sm font-medium">Ordinateur de bureau</div>
                                                        <div className="text-xs text-gray-500">Windows • Chrome • IP: 192.168.1.100</div>
                                                    </div>
                                                    <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">Actuelle</span>
                                                </div>
                                                <div className="flex justify-between items-center p-2 bg-white rounded border">
                                                    <div>
                                                        <div className="text-sm font-medium">Tablette cabinet</div>
                                                        <div className="text-xs text-gray-500">iPad • Safari • IP: 192.168.1.105</div>
                                                    </div>
                                                    <button className="text-xs text-red-600 hover:text-red-800">Déconnecter</button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}


                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProfileSettings;
