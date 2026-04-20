import React, { useState, useEffect } from 'react';
import {
  HiUserGroup, HiClipboardList, HiCog, HiHome, HiDatabase, HiShieldCheck,
  HiChartBar, HiDocumentReport, HiServer, HiUsers, HiKey, HiCube,
  HiRefresh, HiDownload, HiUpload, HiTrash, HiPencil, HiEye,
  HiPlus, HiX, HiCheck, HiExclamation, HiInformationCircle, HiCheckCircle
} from 'react-icons/hi';
import { adminAPI } from '../../services/api';
import UserStatsChart from './UserStatsChart';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalPatients: 0,
    totalDoctors: 0,
    totalSecretaries: 0,
    totalNurses: 0,
    totalCashiers: 0,
    totalAdmins: 0,
    totalOthers: 0,
    usersByRole: {},
    patientsByGender: {},
    totalRevenue: 0,
    todayRevenue: 0,
    newPatientsThisMonth: 0,
    monthlyVisits: 0,
    activeHospitalizations: 0,
    systemHealth: 'good',
    activeUsers: 0,
    todayVisits: 0,
    pendingTasks: 0,
    lastActivity: ''
  });

  // États pour la gestion des utilisateurs
  const [users, setUsers] = useState([]);
  const [showUserModal, setShowUserModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [userForm, setUserForm] = useState({
    name: '',
    email: '',
    role: 'secretary',
    password: ''
  });

  // États pour les logs système
  const [systemLogs, setSystemLogs] = useState([]);
  const [systemInfo, setSystemInfo] = useState({
    version: '1.0.0',
    uptime: '0 jours',
    dbStatus: 'connected',
    lastBackup: 'Jamais'
  });

  // États pour les fonctionnalités système
  const [backups, setBackups] = useState([]);
  const [systemHealth, setSystemHealth] = useState(null);
  const [systemOperations, setSystemOperations] = useState({
    backup: { loading: false, message: '' },
    cleanup: { loading: false, message: '' },
    restart: { loading: false, message: '' }
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        fetchStats(),
        fetchUsers(),
        fetchSystemLogs(),
        fetchSystemInfo(),
        fetchBackups(),
        fetchSystemHealth()
      ]);
    } catch (error) {
      console.error('Erreur lors du chargement des données admin:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const data = await adminAPI.getStats();
      setStats(data);
    } catch (error) {
      console.error('Erreur stats:', error);
    }
  };

  const fetchUsers = async () => {
    try {
      const data = await adminAPI.getUsers();
      setUsers(data.users || []);
    } catch (error) {
      console.error('Erreur utilisateurs:', error);
    }
  };

  const fetchSystemLogs = async () => {
    try {
      const data = await adminAPI.getSystemLogs();
      setSystemLogs(data.logs || []);
    } catch (error) {
      console.error('Erreur logs:', error);
    }
  };

  const fetchSystemInfo = async () => {
    try {
      const data = await adminAPI.getSystemInfo();
      setSystemInfo(data);
    } catch (error) {
      console.error('Erreur info système:', error);
    }
  };

  const fetchBackups = async () => {
    try {
      const data = await adminAPI.listBackups();
      setBackups(data.backups || []);
    } catch (error) {
      console.error('Erreur liste sauvegardes:', error);
    }
  };

  const fetchSystemHealth = async () => {
    try {
      const data = await adminAPI.checkSystemHealth();
      setSystemHealth(data);
    } catch (error) {
      console.error('Erreur santé système:', error);
    }
  };

  // Fonctions pour les opérations système
  const handleCreateBackup = async () => {
    setSystemOperations(prev => ({
      ...prev,
      backup: { loading: true, message: 'Création de la sauvegarde...' }
    }));

    try {
      const result = await adminAPI.createBackup();
      setSystemOperations(prev => ({
        ...prev,
        backup: { loading: false, message: result.message }
      }));

      // Rafraîchir la liste des sauvegardes
      await fetchBackups();

      // Effacer le message après 3 secondes
      setTimeout(() => {
        setSystemOperations(prev => ({
          ...prev,
          backup: { loading: false, message: '' }
        }));
      }, 3000);
    } catch (error) {
      setSystemOperations(prev => ({
        ...prev,
        backup: { loading: false, message: 'Erreur lors de la sauvegarde' }
      }));
    }
  };

  const handleCleanupSystem = async () => {
    setSystemOperations(prev => ({
      ...prev,
      cleanup: { loading: true, message: 'Nettoyage en cours...' }
    }));

    try {
      const result = await adminAPI.cleanupSystem();
      setSystemOperations(prev => ({
        ...prev,
        cleanup: { loading: false, message: result.message }
      }));

      // Rafraîchir les logs
      await fetchSystemLogs();

      setTimeout(() => {
        setSystemOperations(prev => ({
          ...prev,
          cleanup: { loading: false, message: '' }
        }));
      }, 3000);
    } catch (error) {
      setSystemOperations(prev => ({
        ...prev,
        cleanup: { loading: false, message: 'Erreur lors du nettoyage' }
      }));
    }
  };

  const handleRestartServices = async () => {
    setSystemOperations(prev => ({
      ...prev,
      restart: { loading: true, message: 'Redémarrage des services...' }
    }));

    try {
      const result = await adminAPI.restartServices();
      setSystemOperations(prev => ({
        ...prev,
        restart: { loading: false, message: result.message }
      }));

      setTimeout(() => {
        setSystemOperations(prev => ({
          ...prev,
          restart: { loading: false, message: '' }
        }));
      }, 3000);
    } catch (error) {
      setSystemOperations(prev => ({
        ...prev,
        restart: { loading: false, message: 'Erreur lors du redémarrage' }
      }));
    }
  };

  const handleRestoreBackup = async (backupFile) => {
    if (!window.confirm('Êtes-vous sûr de vouloir restaurer cette sauvegarde ? Cette action est irréversible.')) {
      return;
    }

    try {
      const result = await adminAPI.restoreBackup(backupFile);
      alert(result.message);
      // Rafraîchir les données
      await loadData();
    } catch (error) {
      alert('Erreur lors de la restauration');
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      await adminAPI.createUser(userForm);
      setShowUserModal(false);
      setUserForm({ name: '', email: '', role: 'secretary', password: '' });
      fetchUsers();
    } catch (error) {
      console.error('Erreur création utilisateur:', error);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cet utilisateur ?')) {
      try {
        await adminAPI.deleteUser(userId);
        fetchUsers();
      } catch (error) {
        console.error('Erreur suppression utilisateur:', error);
      }
    }
  };

  const StatCard = ({ icon: Icon, title, value, subtitle, color, trend }) => (
    <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
          {trend && (
            <p className={`text-sm font-medium ${trend.startsWith('+') ? 'text-green-600' : 'text-red-600'}`}>
              {trend}
            </p>
          )}
        </div>
        <div className={`p-3 rounded-full ${color}`}>
          <Icon className="h-6 w-6 text-white" />
        </div>
      </div>
    </div>
  );

  const TabButton = ({ id, label, icon: Icon, isActive, onClick }) => (
    <button
      onClick={() => onClick(id)}
      className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
        isActive
          ? 'bg-blue-600 text-white'
          : 'text-gray-600 hover:bg-gray-100'
      }`}
    >
      <Icon className="h-5 w-5" />
      {label}
    </button>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 space-y-8">
      {/* En-tête avec design uniforme - pleine largeur */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl shadow-xl p-8 text-white mx-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold mb-2 flex items-center gap-3">
              <HiServer className="text-blue-200 text-3xl" />
              Administration Système AF-MED
            </h1>
            <p className="text-blue-100 text-lg">
              Gestion complète et monitoring du système hospitalier
            </p>
          </div>
          <div className="text-right">
            <div className="bg-white/20 backdrop-blur-sm px-6 py-3 rounded-xl">
              <span className="text-white font-medium text-lg">🔐 Administrateur connecté</span>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation par onglets - Pleine largeur */}
      <div className="bg-white rounded-2xl shadow-lg p-2 mx-6">
        <div className="flex space-x-2 overflow-x-auto">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`px-6 py-3 rounded-xl font-medium transition-all duration-200 flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'dashboard'
                ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg transform scale-105'
                : 'text-gray-600 hover:bg-blue-50 hover:text-blue-600'
            }`}
          >
            <HiHome className="text-lg" />
            Tableau de bord
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`px-6 py-3 rounded-xl font-medium transition-all duration-200 flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'users'
                ? 'bg-gradient-to-r from-green-500 to-green-600 text-white shadow-lg transform scale-105'
                : 'text-gray-600 hover:bg-green-50 hover:text-green-600'
            }`}
          >
            <HiUserGroup className="text-lg" />
            Utilisateurs
            {users.length > 0 && (
              <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                activeTab === 'users' ? 'bg-white/20' : 'bg-green-100 text-green-600'
              }`}>
                {users.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('system')}
            className={`px-6 py-3 rounded-xl font-medium transition-all duration-200 flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'system'
                ? 'bg-gradient-to-r from-purple-500 to-purple-600 text-white shadow-lg transform scale-105'
                : 'text-gray-600 hover:bg-purple-50 hover:text-purple-600'
            }`}
          >
            <HiServer className="text-lg" />
            Système
          </button>
          <button
            onClick={() => setActiveTab('reports')}
            className={`px-6 py-3 rounded-xl font-medium transition-all duration-200 flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'reports'
                ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg transform scale-105'
                : 'text-gray-600 hover:bg-orange-50 hover:text-orange-600'
            }`}
          >
            <HiChartBar className="text-lg" />
            Rapports
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`px-6 py-3 rounded-xl font-medium transition-all duration-200 flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'settings'
                ? 'bg-gradient-to-r from-indigo-500 to-indigo-600 text-white shadow-lg transform scale-105'
                : 'text-gray-600 hover:bg-indigo-50 hover:text-indigo-600'
            }`}
          >
            <HiCog className="text-lg" />
            Paramètres
          </button>
        </div>
      </div>

      {/* Contenu des onglets - Pleine largeur */}
      {activeTab === 'dashboard' && (
        <section className="bg-white rounded-2xl shadow-xl p-8 mx-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <HiChartBar className="text-blue-600 text-xl" />
              </div>
              Tableau de Bord Administrateur
            </h2>
            <div className="bg-blue-50 px-4 py-2 rounded-lg">
              <span className="text-blue-600 font-medium">Données en temps réel</span>
            </div>
          </div>

            {/* Statistiques principales avec design uniforme */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-2xl p-6 border-l-4 border-blue-500 hover:shadow-lg transition-all duration-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-blue-600 mb-1">Total Utilisateurs</p>
                    <p className="text-3xl font-bold text-blue-900">{stats.totalUsers}</p>
                    <p className="text-sm text-blue-700">{stats.activeUsers} actifs aujourd'hui</p>
                  </div>
                  <div className="p-3 bg-blue-500 rounded-xl">
                    <HiUserGroup className="h-6 w-6 text-white" />
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-r from-green-50 to-green-100 rounded-2xl p-6 border-l-4 border-green-500 hover:shadow-lg transition-all duration-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-green-600 mb-1">Patients</p>
                    <p className="text-3xl font-bold text-green-900">{stats.totalPatients}</p>
                    <p className="text-sm text-green-700">{stats.newPatientsThisMonth} nouveaux ce mois</p>
                  </div>
                  <div className="p-3 bg-green-500 rounded-xl">
                    <HiUsers className="h-6 w-6 text-white" />
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-r from-purple-50 to-purple-100 rounded-2xl p-6 border-l-4 border-purple-500 hover:shadow-lg transition-all duration-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-purple-600 mb-1">Visites</p>
                    <p className="text-3xl font-bold text-purple-900">{stats.todayVisits}</p>
                    <p className="text-sm text-purple-700">{stats.monthlyVisits} ce mois</p>
                  </div>
                  <div className="p-3 bg-purple-500 rounded-xl">
                    <HiChartBar className="h-6 w-6 text-white" />
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-r from-orange-50 to-orange-100 rounded-2xl p-6 border-l-4 border-orange-500 hover:shadow-lg transition-all duration-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-orange-600 mb-1">Revenus du Jour</p>
                    <p className="text-3xl font-bold text-orange-900">{stats.todayRevenue.toLocaleString()} FCFA</p>
                    <p className="text-sm text-orange-700">{stats.totalRevenue.toLocaleString()} FCFA ce mois</p>
                  </div>
                  <div className="p-3 bg-orange-500 rounded-xl">
                    <HiCube className="h-6 w-6 text-white" />
                  </div>
                </div>
              </div>
            </div>

            {/* Statistiques détaillées par catégorie */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Utilisateurs par rôle - Composant amélioré */}
              <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <HiUserGroup className="text-blue-600 text-lg" />
                  </div>
                  👥 Utilisateurs par Rôle
                </h3>
                <UserStatsChart stats={stats} />
              </div>

              {/* Statistiques patients */}
              <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <HiUsers className="text-green-600 text-lg" />
                  </div>
                  🏥 Statistiques Patients
                </h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Total patients</span>
                  <span className="text-2xl font-bold text-gray-900">{stats.totalPatients}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Nouveaux ce mois</span>
                  <span className="text-xl font-bold text-green-600">{stats.newPatientsThisMonth}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Hospitalisations actives</span>
                  <span className="text-xl font-bold text-blue-600">{stats.activeHospitalizations}</span>
                </div>

                {/* Répartition par genre */}
                {Object.keys(stats.patientsByGender).length > 0 && (
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <h4 className="text-sm font-medium text-gray-700 mb-2">Répartition par genre:</h4>
                    <div className="space-y-2">
                      {Object.entries(stats.patientsByGender).map(([gender, count]) => (
                        <div key={gender} className="flex items-center justify-between">
                          <span className="text-sm text-gray-600">{gender}</span>
                          <span className="text-sm font-medium text-gray-900">{count}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Métriques système et activité */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                ⚙️ État du Système
              </h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Base de données</span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    systemInfo.dbStatus === 'connected'
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {systemInfo.dbStatus === 'connected' ? 'Connectée' : 'Déconnectée'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Version</span>
                  <span className="text-gray-900 font-medium">{systemInfo.version}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Temps de fonctionnement</span>
                  <span className="text-gray-900 font-medium">{systemInfo.uptime}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Dernière sauvegarde</span>
                  <span className="text-gray-900 font-medium">{systemInfo.lastBackup}</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                📊 Activité Aujourd'hui
              </h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-sm text-gray-600">
                    {stats.todayVisits} nouvelles visites
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span className="text-sm text-gray-600">
                    {stats.activeUsers} utilisateurs connectés
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                  <span className="text-sm text-gray-600">
                    {stats.pendingTasks} tâches en attente
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                  <span className="text-sm text-gray-600">
                    {stats.todayRevenue.toLocaleString()} FCFA de revenus
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                📈 Résumé Mensuel
              </h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Visites</span>
                  <span className="font-bold text-blue-600">{stats.monthlyVisits}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Nouveaux patients</span>
                  <span className="font-bold text-green-600">{stats.newPatientsThisMonth}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Revenus</span>
                  <span className="font-bold text-orange-600">{stats.totalRevenue.toLocaleString()} FCFA</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Hospitalisations</span>
                  <span className="font-bold text-purple-600">{stats.activeHospitalizations} actives</span>
                </div>
              </div>
            </div>
          </div>

          {/* Actions rapides */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Actions Rapides
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button
                onClick={() => setActiveTab('users')}
                className="flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <HiUserGroup className="h-6 w-6 text-blue-500" />
                <div className="text-left">
                  <p className="font-medium text-gray-900">Gérer les utilisateurs</p>
                  <p className="text-sm text-gray-600">Créer, modifier, supprimer</p>
                </div>
              </button>
              <button
                onClick={fetchDashboardData}
                className="flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <HiRefresh className="h-6 w-6 text-green-500" />
                <div className="text-left">
                  <p className="font-medium text-gray-900">Actualiser les données</p>
                  <p className="text-sm text-gray-600">Recharger les statistiques</p>
                </div>
              </button>
              <button
                onClick={() => setActiveTab('system')}
                className="flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <HiServer className="h-6 w-6 text-purple-500" />
                <div className="text-left">
                  <p className="font-medium text-gray-900">Maintenance système</p>
                  <p className="text-sm text-gray-600">Logs et diagnostics</p>
                </div>
              </button>
            </div>
          </div>
          </section>
        )}

      {/* Onglet Gestion des Utilisateurs - Pleine largeur */}
      {activeTab === 'users' && (
        <section className="bg-white rounded-2xl shadow-xl p-8 mx-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <HiUserGroup className="text-green-600 text-xl" />
              </div>
              Gestion des Utilisateurs
            </h2>
            <button
              onClick={() => setShowUserModal(true)}
              className="px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl hover:from-green-600 hover:to-green-700 transition-all duration-200 transform hover:scale-105 shadow-lg font-medium flex items-center gap-2"
            >
              <HiPlus className="text-lg" />
              Nouvel Utilisateur
            </button>
          </div>

            {/* Statistiques utilisateurs avec design uniforme */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-2xl p-6 border-l-4 border-blue-500 hover:shadow-lg transition-all duration-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-blue-600 mb-1">Total Utilisateurs</p>
                    <p className="text-3xl font-bold text-blue-900">{users.length}</p>
                  </div>
                  <div className="p-3 bg-blue-500 rounded-xl">
                    <HiUserGroup className="h-6 w-6 text-white" />
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-r from-green-50 to-green-100 rounded-2xl p-6 border-l-4 border-green-500 hover:shadow-lg transition-all duration-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-green-600 mb-1">Médecins</p>
                    <p className="text-3xl font-bold text-green-900">
                      {users.filter(u => u.role === 'doctor').length}
                    </p>
                  </div>
                  <div className="p-3 bg-green-500 rounded-xl">
                    <HiShieldCheck className="h-6 w-6 text-white" />
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-r from-purple-50 to-purple-100 rounded-2xl p-6 border-l-4 border-purple-500 hover:shadow-lg transition-all duration-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-purple-600 mb-1">Personnel</p>
                    <p className="text-3xl font-bold text-purple-900">
                      {users.filter(u => ['secretary', 'nurse', 'cashier'].includes(u.role)).length}
                    </p>
                  </div>
                  <div className="p-3 bg-purple-500 rounded-xl">
                    <HiUsers className="h-6 w-6 text-white" />
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-r from-orange-50 to-orange-100 rounded-2xl p-6 border-l-4 border-orange-500 hover:shadow-lg transition-all duration-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-orange-600 mb-1">Administrateurs</p>
                    <p className="text-3xl font-bold text-orange-900">
                      {users.filter(u => u.role === 'admin').length}
                    </p>
                  </div>
                  <div className="p-3 bg-orange-500 rounded-xl">
                    <HiKey className="h-6 w-6 text-white" />
                  </div>
                </div>
              </div>
            </div>

            {/* Table des utilisateurs avec design uniforme */}
            <div className="overflow-hidden rounded-xl border border-gray-200">
              <div className="px-6 py-4 bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <HiUsers className="text-gray-600" />
                  Liste des Utilisateurs ({users.length})
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Utilisateur
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Rôle
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Email
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Créé le
                      </th>
                      <th className="px-6 py-4 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {users.map((user) => (
                    <tr key={user.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10">
                            <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
                              <span className="text-sm font-medium text-gray-700">
                                {user.name?.charAt(0)?.toUpperCase()}
                              </span>
                            </div>
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">{user.name}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          user.role === 'admin' ? 'bg-red-100 text-red-800' :
                          user.role === 'doctor' ? 'bg-blue-100 text-blue-800' :
                          user.role === 'secretary' ? 'bg-green-100 text-green-800' :
                          user.role === 'nurse' ? 'bg-purple-100 text-purple-800' :
                          user.role === 'cashier' ? 'bg-orange-100 text-orange-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {user.role === 'admin' ? 'Administrateur' :
                           user.role === 'doctor' ? 'Médecin' :
                           user.role === 'secretary' ? 'Secrétaire' :
                           user.role === 'nurse' ? 'Infirmière' :
                           user.role === 'cashier' ? 'Caissier' :
                           user.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {user.email}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(user.created_at).toLocaleDateString('fr-FR')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              setSelectedUser(user);
                              setUserForm({
                                name: user.name,
                                email: user.email,
                                role: user.role,
                                password: ''
                              });
                              setShowUserModal(true);
                            }}
                            className="text-blue-600 hover:text-blue-900"
                          >
                            <HiPencil className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteUser(user.id)}
                            className="text-red-600 hover:text-red-900"
                          >
                            <HiTrash className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          </section>
        )}

      {/* Onglet Système - Pleine largeur */}
      {activeTab === 'system' && (
        <section className="bg-white rounded-2xl shadow-xl p-8 mx-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <HiServer className="text-purple-600 text-xl" />
              </div>
              Administration Système
            </h2>
            <div className="bg-purple-50 px-4 py-2 rounded-lg">
              <span className="text-purple-600 font-medium">Monitoring en temps réel</span>
            </div>
          </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              {/* Informations système avec design uniforme */}
              <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-2xl p-6 border-l-4 border-blue-500">
                <h3 className="text-lg font-semibold text-blue-900 mb-4 flex items-center gap-2">
                  <div className="p-2 bg-blue-500 rounded-lg">
                    <HiInformationCircle className="text-white text-lg" />
                  </div>
                  ℹ️ Informations Système
                </h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center bg-white/60 p-3 rounded-lg">
                    <span className="text-blue-700 font-medium">Version de l'application</span>
                    <span className="font-bold text-blue-900">{systemInfo.version}</span>
                  </div>
                  <div className="flex justify-between items-center bg-white/60 p-3 rounded-lg">
                    <span className="text-blue-700 font-medium">Base de données</span>
                    <span className={`px-3 py-1 rounded-full text-sm font-bold ${
                      systemInfo.dbStatus === 'connected' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {systemInfo.dbStatus === 'connected' ? '✅ Connectée' : '❌ Déconnectée'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center bg-white/60 p-3 rounded-lg">
                    <span className="text-blue-700 font-medium">Temps de fonctionnement</span>
                    <span className="font-bold text-blue-900">{systemInfo.uptime}</span>
                  </div>
                  <div className="flex justify-between items-center bg-white/60 p-3 rounded-lg">
                    <span className="text-blue-700 font-medium">Dernière sauvegarde</span>
                    <span className="font-bold text-blue-900">{systemInfo.lastBackup}</span>
                  </div>
                </div>
              </div>

              {/* Actions système avec design uniforme */}
              <div className="bg-gradient-to-r from-purple-50 to-purple-100 rounded-2xl p-6 border-l-4 border-purple-500">
                <h3 className="text-lg font-semibold text-purple-900 mb-4 flex items-center gap-2">
                  <div className="p-2 bg-purple-500 rounded-lg">
                    <HiCog className="text-white text-lg" />
                  </div>
                  ⚙️ Actions Système
                </h3>
                <div className="space-y-4">
                  <button
                    onClick={handleCreateBackup}
                    disabled={systemOperations.backup.loading}
                    className="w-full flex items-center gap-3 p-4 bg-white/60 rounded-xl hover:bg-white/80 transition-all duration-200 disabled:opacity-50 border border-blue-200 hover:border-blue-300"
                  >
                    <div className="p-2 bg-blue-500 rounded-lg">
                      <HiDownload className="h-5 w-5 text-white" />
                    </div>
                    <div className="text-left">
                      <p className="font-medium text-gray-900">
                        {systemOperations.backup.loading ? '⏳ Sauvegarde en cours...' : '💾 Sauvegarder la base'}
                      </p>
                      <p className="text-sm text-gray-600">Créer une sauvegarde complète</p>
                    </div>
                  </button>
                  {systemOperations.backup.message && (
                    <div className="text-sm text-green-700 bg-green-100 p-3 rounded-lg border border-green-200">
                      ✅ {systemOperations.backup.message}
                    </div>
                  )}

                  <button
                    onClick={handleRestartServices}
                    disabled={systemOperations.restart.loading}
                    className="w-full flex items-center gap-3 p-4 bg-white/60 rounded-xl hover:bg-white/80 transition-all duration-200 disabled:opacity-50 border border-purple-200 hover:border-purple-300"
                  >
                    <div className="p-2 bg-purple-500 rounded-lg">
                      <HiRefresh className="h-5 w-5 text-white" />
                    </div>
                    <div className="text-left">
                      <p className="font-medium text-gray-900">
                        {systemOperations.restart.loading ? '⏳ Redémarrage...' : '🔄 Redémarrer services'}
                      </p>
                      <p className="text-sm text-gray-600">Redémarrer tous les services</p>
                    </div>
                  </button>
                  {systemOperations.restart.message && (
                    <div className="text-sm text-green-700 bg-green-100 p-3 rounded-lg border border-green-200">
                      ✅ {systemOperations.restart.message}
                    </div>
                  )}

                  <button
                    onClick={handleCleanupSystem}
                    disabled={systemOperations.cleanup.loading}
                    className="w-full flex items-center gap-3 p-4 bg-white/60 rounded-xl hover:bg-white/80 transition-all duration-200 disabled:opacity-50 border border-red-200 hover:border-red-300"
                  >
                    <div className="p-2 bg-red-500 rounded-lg">
                      <HiTrash className="h-5 w-5 text-white" />
                    </div>
                    <div className="text-left">
                      <p className="font-medium text-gray-900">
                        {systemOperations.cleanup.loading ? '⏳ Nettoyage...' : '🧹 Nettoyer logs anciens'}
                      </p>
                      <p className="text-sm text-gray-600">Supprimer les anciens logs</p>
                    </div>
                  </button>
                  {systemOperations.cleanup.message && (
                    <div className="text-sm text-green-700 bg-green-100 p-3 rounded-lg border border-green-200">
                      ✅ {systemOperations.cleanup.message}
                    </div>
                  )}

                  <button
                    onClick={() => window.location.reload()}
                    className="w-full flex items-center gap-3 p-4 bg-white/60 rounded-xl hover:bg-white/80 transition-all duration-200 border border-indigo-200 hover:border-indigo-300"
                  >
                    <div className="p-2 bg-indigo-500 rounded-lg">
                      <HiCheckCircle className="h-5 w-5 text-white" />
                    </div>
                    <div className="text-left">
                      <p className="font-medium text-gray-900">📊 Vérifier santé système</p>
                      <p className="text-sm text-gray-600">Actualiser les informations</p>
                    </div>
                  </button>
                </div>
              </div>
            </div>

            {/* Santé du système et sauvegardes */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Santé du système */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                🏥 Santé du Système
              </h3>
              {systemHealth ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">État général</span>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      systemHealth.overall === 'healthy' ? 'bg-green-100 text-green-800' :
                      systemHealth.overall === 'warning' ? 'bg-orange-100 text-orange-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {systemHealth.overall === 'healthy' ? 'Sain' :
                       systemHealth.overall === 'warning' ? 'Attention' : 'Erreur'}
                    </span>
                  </div>

                  <div className="space-y-2">
                    {systemHealth.checks?.map((check, index) => (
                      <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${
                            check.status === 'healthy' ? 'bg-green-500' :
                            check.status === 'warning' ? 'bg-orange-500' :
                            'bg-red-500'
                          }`}></div>
                          <span className="text-sm font-medium">{check.name}</span>
                        </div>
                        <span className="text-xs text-gray-600">{check.message}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center text-gray-500 py-4">
                  Chargement de l'état du système...
                </div>
              )}
            </div>

            {/* Sauvegardes disponibles */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                💾 Sauvegardes Disponibles
              </h3>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {backups.length > 0 ? backups.slice(0, 5).map((backup, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{backup.name}</div>
                      <div className="text-xs text-gray-500">
                        {backup.created_at} • {backup.size_mb} MB
                      </div>
                    </div>
                    <button
                      onClick={() => handleRestoreBackup(backup.path)}
                      className="px-3 py-1 text-xs bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors"
                    >
                      Restaurer
                    </button>
                  </div>
                )) : (
                  <div className="text-center text-gray-500 py-4">
                    Aucune sauvegarde disponible
                  </div>
                )}

                {backups.length > 5 && (
                  <div className="text-center text-sm text-gray-500 pt-2">
                    +{backups.length - 5} autres sauvegardes
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Logs système */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              📝 Logs Système Récents
            </h3>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {systemLogs.length > 0 ? systemLogs.map((log, index) => (
                <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <div className={`w-2 h-2 rounded-full ${
                    log.level === 'error' ? 'bg-red-500' :
                    log.level === 'warning' ? 'bg-orange-500' :
                    'bg-green-500'
                  }`}></div>
                  <div className="flex-1">
                    <div className="text-sm text-gray-900">{log.message}</div>
                    <div className="text-xs text-gray-500">{log.timestamp}</div>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    log.level === 'error' ? 'bg-red-100 text-red-800' :
                    log.level === 'warning' ? 'bg-orange-100 text-orange-800' :
                    'bg-green-100 text-green-800'
                  }`}>
                    {log.level}
                  </span>
                </div>
              )) : (
                <p className="text-gray-500 text-center py-4">Aucun log récent</p>
              )}
            </div>
          </div>
          </section>
        )}

      {/* Onglet Rapports - Pleine largeur */}
      {activeTab === 'reports' && (
        <section className="bg-white rounded-2xl shadow-xl p-8 mx-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
              <div className="p-2 bg-orange-100 rounded-lg">
                <HiChartBar className="text-orange-600 text-xl" />
              </div>
              Rapports et Analyses
            </h2>
            <div className="bg-orange-50 px-4 py-2 rounded-lg">
              <span className="text-orange-600 font-medium">Génération de rapports</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-2xl p-6 border-l-4 border-blue-500 hover:shadow-lg transition-all duration-200">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-blue-500 rounded-lg">
                  <HiDocumentReport className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-blue-900">Rapport d'Activité</h3>
              </div>
              <p className="text-blue-700 mb-4">Activité quotidienne, hebdomadaire et mensuelle</p>
              <button className="w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white py-3 rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-200 transform hover:scale-105 shadow-lg font-medium">
                Générer
              </button>
            </div>

            <div className="bg-gradient-to-r from-green-50 to-green-100 rounded-2xl p-6 border-l-4 border-green-500 hover:shadow-lg transition-all duration-200">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-green-500 rounded-lg">
                  <HiChartBar className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-green-900">Rapport Financier</h3>
              </div>
              <p className="text-green-700 mb-4">Revenus, paiements et statistiques financières</p>
              <button className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white py-3 rounded-xl hover:from-green-600 hover:to-green-700 transition-all duration-200 transform hover:scale-105 shadow-lg font-medium">
                Générer
              </button>
            </div>

            <div className="bg-gradient-to-r from-purple-50 to-purple-100 rounded-2xl p-6 border-l-4 border-purple-500 hover:shadow-lg transition-all duration-200">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-purple-500 rounded-lg">
                  <HiUserGroup className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-purple-900">Rapport Utilisateurs</h3>
              </div>
              <p className="text-purple-700 mb-4">Activité des utilisateurs et connexions</p>
              <button className="w-full bg-gradient-to-r from-purple-500 to-purple-600 text-white py-3 rounded-xl hover:from-purple-600 hover:to-purple-700 transition-all duration-200 transform hover:scale-105 shadow-lg font-medium">
                Générer
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Onglet Paramètres - Pleine largeur */}
      {activeTab === 'settings' && (
        <section className="bg-white rounded-2xl shadow-xl p-8 mx-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
              <div className="p-2 bg-indigo-100 rounded-lg">
                <HiCog className="text-indigo-600 text-xl" />
              </div>
              Paramètres Système
            </h2>
            <div className="bg-indigo-50 px-4 py-2 rounded-lg">
              <span className="text-indigo-600 font-medium">Configuration système</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-2xl p-6 border-l-4 border-blue-500">
              <h3 className="text-lg font-semibold text-blue-900 mb-4 flex items-center gap-2">
                <div className="p-2 bg-blue-500 rounded-lg">
                  <HiInformationCircle className="text-white text-lg" />
                </div>
                Configuration Générale
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-blue-700 mb-2">
                    Nom de l'hôpital
                  </label>
                  <input
                    type="text"
                    defaultValue="AF-MED Hospital"
                    className="w-full px-3 py-2 border border-blue-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/60"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-blue-700 mb-2">
                    Adresse
                  </label>
                  <textarea
                    defaultValue="Yaoundé, Cameroun"
                    className="w-full px-3 py-2 border border-blue-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/60"
                    rows="3"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-blue-700 mb-2">
                    Téléphone
                  </label>
                  <input
                    type="text"
                    defaultValue="+237 XXX XXX XXX"
                    className="w-full px-3 py-2 border border-blue-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/60"
                  />
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-r from-indigo-50 to-indigo-100 rounded-2xl p-6 border-l-4 border-indigo-500">
              <h3 className="text-lg font-semibold text-indigo-900 mb-4 flex items-center gap-2">
                <div className="p-2 bg-indigo-500 rounded-lg">
                  <HiShieldCheck className="text-white text-lg" />
                </div>
                Paramètres de Sécurité
              </h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between bg-white/60 p-3 rounded-lg">
                  <span className="text-indigo-700 font-medium">Authentification à deux facteurs</span>
                  <button className="relative inline-flex h-6 w-11 items-center rounded-full bg-gray-200 hover:bg-gray-300 transition-colors">
                    <span className="inline-block h-4 w-4 transform rounded-full bg-white transition" />
                  </button>
                </div>
                <div className="flex items-center justify-between bg-white/60 p-3 rounded-lg">
                  <span className="text-indigo-700 font-medium">Expiration de session (minutes)</span>
                  <input
                    type="number"
                    defaultValue="60"
                    className="w-20 px-2 py-1 border border-indigo-300 rounded text-center focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div className="flex items-center justify-between bg-white/60 p-3 rounded-lg">
                  <span className="text-indigo-700 font-medium">Logs détaillés</span>
                  <button className="relative inline-flex h-6 w-11 items-center rounded-full bg-indigo-600 hover:bg-indigo-700 transition-colors">
                    <span className="inline-block h-4 w-4 transform translate-x-6 rounded-full bg-white transition" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button className="bg-gradient-to-r from-indigo-500 to-indigo-600 text-white px-8 py-3 rounded-xl hover:from-indigo-600 hover:to-indigo-700 transition-all duration-200 transform hover:scale-105 shadow-lg font-medium flex items-center gap-2">
              <HiCheckCircle className="text-lg" />
              Sauvegarder les Paramètres
            </button>
          </div>
        </section>
      )}

      {/* Modal de création/modification d'utilisateur */}
      {showUserModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md mx-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                {selectedUser ? 'Modifier l\'utilisateur' : 'Nouvel utilisateur'}
              </h3>
              <button
                onClick={() => {
                  setShowUserModal(false);
                  setSelectedUser(null);
                  setUserForm({ name: '', email: '', role: 'secretary', password: '' });
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <HiX className="h-6 w-6" />
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nom complet
                </label>
                <input
                  type="text"
                  required
                  value={userForm.name}
                  onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Ex: Dr. Jean Dupont"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={userForm.email}
                  onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="jean.dupont@afmed.cm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Rôle
                </label>
                <select
                  value={userForm.role}
                  onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="secretary">Secrétaire</option>
                  <option value="doctor">Médecin</option>
                  <option value="nurse">Infirmière</option>
                  <option value="cashier">Caissier</option>
                  <option value="laboratory">Laborantin</option>
                  <option value="pharmacy">Pharmacien</option>
                  <option value="admin">Administrateur</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Mot de passe {selectedUser && '(laisser vide pour ne pas changer)'}
                </label>
                <input
                  type="password"
                  required={!selectedUser}
                  value={userForm.password}
                  onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Mot de passe sécurisé"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowUserModal(false);
                    setSelectedUser(null);
                    setUserForm({ name: '', email: '', role: 'secretary', password: '' });
                  }}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  {selectedUser ? 'Modifier' : 'Créer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Indicateur de chargement */}
      {loading && (
        <div className="fixed inset-0 bg-black bg-opacity-25 flex items-center justify-center z-40">
          <div className="bg-white rounded-lg p-6 flex items-center gap-3">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
            <span className="text-gray-700">Chargement...</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
