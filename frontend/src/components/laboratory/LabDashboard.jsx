import { useState, useEffect } from 'react';
import { labAPI, visitAPI } from '../../services/api';
import {
    HiClipboardList,
    HiBeaker,
    HiCheckCircle,
    HiRefresh,
    HiUser,
    HiCalendar,
    HiClock,
    HiEye,
    HiPencil,
    HiPrinter,
    HiDocumentText,
    HiUserCircle,
    HiCash,
    HiExclamation,
    HiCheck,
    HiX
} from 'react-icons/hi';
import FicheLaboPrint from './FicheLaboPrint';

const LabDashboard = () => {
    const [pendingTests, setPendingTests] = useState([]);
    const [selectedTest, setSelectedTest] = useState(null);
    const [results, setResults] = useState({
        findings: '',
        observations: '',
        conclusion: ''
    });
    const [error, setError] = useState('');
    const [completedTest, setCompletedTest] = useState(null);
    const [validatedTests, setValidatedTests] = useState([]);
    const [activeTab, setActiveTab] = useState('pending');
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [typeFilter, setTypeFilter] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [toast, setToast] = useState({ message: '', type: '' });
    const [fichePrintTest, setFichePrintTest] = useState(null);
    const [fichePrintHistory, setFichePrintHistory] = useState([]);
    const itemsPerPage = 10;

    useEffect(() => {
        fetchPendingTests();
        fetchValidatedTests();
    }, []);

    const fetchPendingTests = async () => {
        try {
            const response = await labAPI.getPendingTests();
            setPendingTests(response.tests || response.data?.tests || []);
        } catch (error) {
            console.error('Erreur lors du chargement des tests:', error);
            setError('Erreur lors du chargement des tests');
        }
    };

    const fetchValidatedTests = async () => {
        try {
            const response = await labAPI.getValidatedTests();
            setValidatedTests(response.tests || response.data?.tests || []);
        } catch (error) {
            console.error('Erreur lors du chargement des tests validés:', error);
        }
    };



    // Ajout du prix au state du test sélectionné
    const handleTestSelect = (test) => {
        if (test.status === 'completed') {
            setSelectedTest(null);
        } else {
            setSelectedTest(test);
        }
    };

    const showToast = (message, type = 'success') => {
        setToast({ message, type });
        setTimeout(() => setToast({ message: '', type: '' }), 3000);
    };

    const user = JSON.parse(sessionStorage.getItem('user'));
    const userRole = user?.role || '';
    const isLabTech = userRole === 'lab_technician' || userRole === 'labtech';

    const handleResultSubmit = async (e) => {
        e.preventDefault();
        if (!selectedTest || !selectedTest.status) {
            setError("Aucun test sélectionné ou données incomplètes.");
            return;
        }
        // Vérification du rôle
        if (!isLabTech) {
            setError("Seul un technicien de laboratoire peut valider les résultats.");
            return;
        }
        try {
            const response = await labAPI.submitResults(selectedTest.id, {
                ...results,
                technicianId: user.id,
                testTypeIds: selectedTest.testTypeIds,
                visitId: selectedTest.visitId
            });

            const status = response.data?.status || response.status;
            if (status === 'success') {
                const nextStatus = selectedTest.hasPrescription ? 'pharmacy' : 'completed';
                await visitAPI.updateStatus(selectedTest.visitId, nextStatus);
                setPendingTests(pendingTests.filter(test => test.id !== selectedTest.id));
                setSelectedTest(null);
                setResults({ findings: '', observations: '', conclusion: '' });
                setError('');
                showToast('Résultats enregistrés avec succès', 'success');
                fetchValidatedTests();
                fetchPendingTests();
            }
        } catch (error) {
            setError('Erreur lors de l\'enregistrement des résultats');
            showToast('Erreur lors de l\'enregistrement des résultats', 'error');
            console.error('Erreur:', error);
        }
    };

    // Liste des types de tests disponibles (extrait dynamiquement)
    const testTypesList = Array.from(new Set(pendingTests.map(t => t.testType))).filter(Boolean);

    // Filtrage des tests selon recherche et filtres
    const filteredTests = pendingTests.filter(test => {
        const matchesSearch = test.patientName?.toLowerCase().includes(search.toLowerCase());
        const matchesStatus = statusFilter ? test.status === statusFilter : true;
        const matchesType = typeFilter ? test.testType === typeFilter : true;
        return matchesSearch && matchesStatus && matchesType;
    });

    // Remettre à la première page si filtres changent
    useEffect(() => {
        setCurrentPage(1);
    }, [search, statusFilter, typeFilter]);

    // Calculate total pages
    const totalPages = Math.ceil(filteredTests.length / itemsPerPage);

    // Tests paginés
    const paginatedTests = filteredTests.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    // Traduction des statuts pour affichage lisible
    const statusLabel = (status) => {
        switch (status) {
            case 'pending': return 'En attente';
            case 'in_progress': return 'En cours';
            case 'completed': return 'Terminé';
            case 'validated': return 'Validé';
            default: return status || '-';
        }
    };



    return (
        <div className="space-y-8">
            {/* En-tête océan professionnel */}
            <div className="rounded-3xl shadow-2xl p-8 text-white relative overflow-hidden"
                style={{ background: 'linear-gradient(135deg, #0c4a6e 0%, #164e63 50%, #155e75 100%)' }}>

                {/* Éléments décoratifs */}
                <div className="absolute top-0 right-0 w-32 h-32 rounded-full opacity-10"
                    style={{ background: 'linear-gradient(135deg, #67e8f9 0%, #06b6d4 100%)', transform: 'translate(25%, -25%)' }}></div>
                <div className="absolute bottom-0 left-0 w-24 h-24 rounded-full opacity-10"
                    style={{ background: 'linear-gradient(135deg, #ff6b6b 0%, #ff5252 100%)', transform: 'translate(-25%, 25%)' }}></div>

                <div className="relative z-10 flex justify-between items-center">
                    <div>
                        <h1 className="text-4xl font-bold mb-3 flex items-center gap-4">
                            <div className="w-16 h-16 rounded-2xl flex items-center justify-center"
                                style={{ background: 'linear-gradient(135deg, #67e8f9 0%, #06b6d4 100%)' }}>
                                <HiBeaker className="text-2xl text-white" />
                            </div>
                            <span>Laboratoire Af-MeD</span>
                        </h1>
                        <p className="text-xl font-medium" style={{ color: '#bae6fd' }}>
                            Analyses médicales & diagnostics avancés
                        </p>
                        <div className="flex items-center mt-3 space-x-4">
                            <div className="flex items-center space-x-2">
                                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: '#67e8f9' }}></div>
                                <span className="text-sm" style={{ color: '#e0f2fe' }}>IA Intégrée</span>
                            </div>
                            <div className="flex items-center space-x-2">
                                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: '#ff6b6b' }}></div>
                                <span className="text-sm" style={{ color: '#e0f2fe' }}>Temps Réel</span>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center space-x-4">
                        {/* Navigation moderne */}
                        <div className="flex space-x-3">
                            <button
                                onClick={() => setActiveTab('pending')}
                                className={`px-6 py-3 rounded-2xl font-semibold transition-all duration-300 transform hover:scale-105 ${activeTab === 'pending'
                                    ? 'text-white shadow-lg'
                                    : 'text-white/70 hover:text-white hover:bg-white/10'
                                    }`}
                                style={{
                                    background: activeTab === 'pending'
                                        ? 'linear-gradient(135deg, #67e8f9 0%, #06b6d4 100%)'
                                        : 'rgba(255, 255, 255, 0.1)',
                                    backdropFilter: 'blur(10px)'
                                }}
                            >
                                <div className="flex items-center space-x-2">
                                    <HiClock className="w-5 h-5" />
                                    <span>En Attente</span>
                                </div>
                            </button>
                            <button
                                onClick={() => setActiveTab('validated')}
                                className={`px-6 py-3 rounded-2xl font-semibold transition-all duration-300 transform hover:scale-105 ${activeTab === 'validated'
                                    ? 'text-white shadow-lg'
                                    : 'text-white/70 hover:text-white hover:bg-white/10'
                                    }`}
                                style={{
                                    background: activeTab === 'validated'
                                        ? 'linear-gradient(135deg, #ff6b6b 0%, #ff5252 100%)'
                                        : 'rgba(255, 255, 255, 0.1)',
                                    backdropFilter: 'blur(10px)'
                                }}
                            >
                                <div className="flex items-center space-x-2">
                                    <HiCheckCircle className="w-5 h-5" />
                                    <span>Validés</span>
                                </div>
                            </button>
                        </div>
                        <button
                            onClick={() => { fetchPendingTests(); fetchValidatedTests(); }}
                            className="flex items-center space-x-3 px-6 py-3 rounded-2xl font-semibold transition-all duration-300 transform hover:scale-105 text-white shadow-lg"
                            style={{ background: 'rgba(255, 255, 255, 0.2)', backdropFilter: 'blur(10px)' }}
                        >
                            <HiRefresh className="text-xl" />
                            <span>Actualiser</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* Statistiques océan */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-xl p-8 border border-white/20 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-20 h-20 rounded-full opacity-10"
                        style={{ background: 'linear-gradient(135deg, #67e8f9 0%, #06b6d4 100%)', transform: 'translate(25%, -25%)' }}></div>
                    <div className="relative z-10 flex flex-col items-center text-center">
                        <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
                            style={{ background: 'linear-gradient(135deg, #67e8f9 0%, #06b6d4 100%)' }}>
                            <HiClock className="text-2xl text-white" />
                        </div>
                        <span className="text-gray-600 text-lg font-medium">Tests en Attente</span>
                        <span className="text-4xl font-bold mt-2" style={{ color: '#0c4a6e' }}>{pendingTests.length}</span>
                        <div className="w-12 h-1 rounded-full mt-3"
                            style={{ background: 'linear-gradient(90deg, #67e8f9 0%, #06b6d4 100%)' }}></div>
                    </div>
                </div>

                <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-xl p-8 border border-white/20 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-20 h-20 rounded-full opacity-10"
                        style={{ background: 'linear-gradient(135deg, #ff6b6b 0%, #ff5252 100%)', transform: 'translate(25%, -25%)' }}></div>
                    <div className="relative z-10 flex flex-col items-center text-center">
                        <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
                            style={{ background: 'linear-gradient(135deg, #ff6b6b 0%, #ff5252 100%)' }}>
                            <HiCheckCircle className="text-2xl text-white" />
                        </div>
                        <span className="text-gray-600 text-lg font-medium">Tests Validés</span>
                        <span className="text-4xl font-bold mt-2" style={{ color: '#0c4a6e' }}>{validatedTests.length}</span>
                        <div className="w-12 h-1 rounded-full mt-3"
                            style={{ background: 'linear-gradient(90deg, #ff6b6b 0%, #ff5252 100%)' }}></div>
                    </div>
                </div>

                <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-xl p-8 border border-white/20 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-20 h-20 rounded-full opacity-10"
                        style={{ background: 'linear-gradient(135deg, #1e40af 0%, #3730a3 100%)', transform: 'translate(25%, -25%)' }}></div>
                    <div className="relative z-10 flex flex-col items-center text-center">
                        <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
                            style={{ background: 'linear-gradient(135deg, #1e40af 0%, #3730a3 100%)' }}>
                            <HiBeaker className="text-2xl text-white" />
                        </div>
                        <span className="text-gray-600 text-lg font-medium">Total Analyses</span>
                        <span className="text-4xl font-bold mt-2" style={{ color: '#0c4a6e' }}>{pendingTests.length + validatedTests.length}</span>
                        <div className="w-12 h-1 rounded-full mt-3"
                            style={{ background: 'linear-gradient(90deg, #1e40af 0%, #3730a3 100%)' }}></div>
                    </div>
                </div>
            </div>

            {activeTab === 'pending' && (
                <div>
                    {/* Section tests océan */}
                    <div className="bg-white/95 backdrop-blur-sm shadow-2xl rounded-3xl p-8 border border-white/20 mt-6 w-full">
                        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8 gap-4">
                            <div className="flex items-center space-x-4">
                                <div className="w-12 h-12 rounded-2xl flex items-center justify-center"
                                    style={{ background: 'linear-gradient(135deg, #67e8f9 0%, #06b6d4 100%)' }}>
                                    <HiClipboardList className="text-xl text-white" />
                                </div>
                                <div>
                                    <h2 className="text-3xl font-bold" style={{ color: '#0c4a6e' }}>Tests en Attente</h2>
                                    <p className="text-gray-600 font-medium">Analyses à traiter et valider</p>
                                </div>
                            </div>
                            <button
                                onClick={fetchPendingTests}
                                className="px-6 py-3 rounded-2xl font-semibold text-white transition-all duration-300 transform hover:scale-105 shadow-lg"
                                style={{ background: 'linear-gradient(135deg, #67e8f9 0%, #06b6d4 100%)' }}
                                title="Rafraîchir la liste"
                            >
                                <div className="flex items-center space-x-2">
                                    <HiRefresh className="w-5 h-5" />
                                    <span>Rafraîchir</span>
                                </div>
                            </button>
                        </div>
                        {/* Filtres océan */}
                        <div className="flex flex-wrap gap-4 mb-8">
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                    <HiUser className="w-5 h-5" style={{ color: '#67e8f9' }} />
                                </div>
                                <input
                                    type="text"
                                    placeholder="Rechercher un patient..."
                                    value={search}
                                    onChange={e => setSearch(e.target.value)}
                                    className="pl-12 pr-4 py-3 rounded-2xl border-2 border-gray-200 focus:border-transparent focus:outline-none focus:ring-2 text-base bg-gray-50/50 w-72 transition-all duration-300"
                                    style={{ focusRingColor: '#67e8f9' }}
                                />
                            </div>
                            <select
                                value={statusFilter}
                                onChange={e => setStatusFilter(e.target.value)}
                                className="px-4 py-3 rounded-2xl border-2 border-gray-200 focus:border-transparent focus:outline-none focus:ring-2 text-base bg-gray-50/50 transition-all duration-300"
                                style={{ focusRingColor: '#67e8f9' }}
                            >
                                <option value="">📋 Tous statuts</option>
                                <option value="pending">⏳ En attente</option>
                                <option value="in_progress">🔄 En cours</option>
                                <option value="completed">✅ Terminé</option>
                            </select>
                            <select
                                value={typeFilter}
                                onChange={e => setTypeFilter(e.target.value)}
                                className="px-4 py-3 rounded-2xl border-2 border-gray-200 focus:border-transparent focus:outline-none focus:ring-2 text-base bg-gray-50/50 transition-all duration-300"
                                style={{ focusRingColor: '#67e8f9' }}
                            >
                                <option value="">🧪 Tous types</option>
                                {testTypesList.map(type => (
                                    <option key={type} value={type}>🔬 {type}</option>
                                ))}
                            </select>
                        </div>
                        {error && (
                            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
                                {error}
                            </div>
                        )}
                        {/* Cartes océan modernes */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
                            {paginatedTests.map(test => (
                                <div key={test.id} className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-xl border border-white/20 hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 relative overflow-hidden">

                                    {/* Élément décoratif */}
                                    <div className="absolute top-0 right-0 w-24 h-24 rounded-full opacity-5"
                                        style={{ background: 'linear-gradient(135deg, #67e8f9 0%, #06b6d4 100%)', transform: 'translate(25%, -25%)' }}></div>

                                    {/* En-tête de la carte océan */}
                                    <div className="p-6 border-b border-gray-100/50 relative z-10">
                                        <div className="flex items-center justify-between mb-4">
                                            <div className="flex items-center space-x-4">
                                                <div className="w-14 h-14 rounded-2xl flex items-center justify-center"
                                                    style={{ background: 'linear-gradient(135deg, #67e8f9 0%, #06b6d4 100%)' }}>
                                                    <HiBeaker className="text-white text-xl" />
                                                </div>
                                                <div>
                                                    <h3 className="font-bold text-xl" style={{ color: '#0c4a6e' }}>{test.patientName}</h3>
                                                    <p className="text-sm font-medium text-gray-500">ID: {test.patientId}</p>
                                                </div>
                                            </div>
                                            <div className="flex flex-col items-end space-y-3">
                                                {test.is_paid ? (
                                                    <span className="inline-flex items-center px-4 py-2 rounded-2xl text-sm font-semibold text-white shadow-lg"
                                                        style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}>
                                                        <HiCheck className="w-4 h-4 mr-2" />
                                                        Payé
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center px-4 py-2 rounded-2xl text-sm font-semibold text-white shadow-lg"
                                                        style={{ background: 'linear-gradient(135deg, #ff6b6b 0%, #ff5252 100%)' }}>
                                                        <HiX className="w-4 h-4 mr-2" />
                                                        Non payé
                                                    </span>
                                                )}
                                                <span className={`inline-flex items-center px-4 py-2 rounded-2xl text-sm font-semibold shadow-lg ${test.status === 'pending' ? 'text-white' :
                                                    test.status === 'in_progress' ? 'text-white' :
                                                        test.status === 'completed' ? 'text-white' :
                                                            'text-white'
                                                    }`}
                                                    style={{
                                                        background: test.status === 'pending' ? 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)' :
                                                            test.status === 'in_progress' ? 'linear-gradient(135deg, #67e8f9 0%, #06b6d4 100%)' :
                                                                test.status === 'completed' ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)' :
                                                                    'linear-gradient(135deg, #6b7280 0%, #4b5563 100%)'
                                                    }}>
                                                    {statusLabel(test.status)}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="rounded-2xl p-4 relative overflow-hidden"
                                            style={{ background: 'linear-gradient(135deg, rgba(103, 232, 249, 0.1) 0%, rgba(6, 182, 212, 0.1) 100%)' }}>
                                            <div className="absolute top-0 right-0 w-16 h-16 rounded-full opacity-10"
                                                style={{ background: 'linear-gradient(135deg, #67e8f9 0%, #06b6d4 100%)', transform: 'translate(25%, -25%)' }}></div>
                                            <h4 className="font-bold text-lg mb-2 flex items-center relative z-10" style={{ color: '#0c4a6e' }}>
                                                <HiDocumentText className="w-5 h-5 mr-3" style={{ color: '#67e8f9' }} />
                                                {test.testType}
                                            </h4>
                                        </div>
                                    </div>

                                    {/* Corps de la carte */}
                                    <div className="p-6 space-y-4">
                                        <div className="grid grid-cols-2 gap-4 text-sm">
                                            <div className="flex items-center space-x-2">
                                                <HiUserCircle className="w-4 h-4 text-gray-400" />
                                                <div>
                                                    <p className="text-gray-500">Médecin</p>
                                                    <p className="font-medium text-gray-900">Dr. {test.doctorName}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center space-x-2">
                                                <HiUser className="w-4 h-4 text-gray-400" />
                                                <div>
                                                    <p className="text-gray-500">Technicien</p>
                                                    <p className="font-medium text-gray-900">{test.technicianName || 'Non assigné'}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center space-x-2">
                                                <HiCalendar className="w-4 h-4 text-gray-400" />
                                                <div>
                                                    <p className="text-gray-500">Créé le</p>
                                                    <p className="font-medium text-gray-900">
                                                        {test.createdAt ? new Date(test.createdAt).toLocaleDateString('fr-FR') : '-'}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex items-center space-x-2">
                                                <HiClock className="w-4 h-4 text-gray-400" />
                                                <div>
                                                    <p className="text-gray-500">Complété le</p>
                                                    <p className="font-medium text-gray-900">
                                                        {test.completedAt ? new Date(test.completedAt).toLocaleDateString('fr-FR') : 'En cours'}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="p-6 pt-0">
                                        <div className="flex space-x-3">
                                            <button
                                                onClick={() => handleTestSelect(test)}
                                                disabled={!test.is_paid}
                                                className={`flex-1 inline-flex items-center justify-center px-6 py-4 rounded-2xl font-bold transition-all duration-300 transform hover:scale-105 shadow-lg ${test.is_paid
                                                    ? 'text-white hover:shadow-xl'
                                                    : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                                    }`}
                                                style={{
                                                    background: test.is_paid
                                                        ? 'linear-gradient(135deg, #67e8f9 0%, #06b6d4 100%)'
                                                        : undefined
                                                }}
                                                title={!test.is_paid ? 'Test non payé' : ''}
                                            >
                                                <HiPencil className="w-5 h-5 mr-2" />
                                                {test.status === 'completed' ? 'Voir résultats' : 'Saisir résultats'}
                                            </button>
                                            <button
                                                onClick={() => setCompletedTest(test)}
                                                className="inline-flex items-center justify-center px-6 py-4 rounded-2xl font-bold transition-all duration-300 transform hover:scale-105 shadow-lg text-white"
                                                style={{ background: 'linear-gradient(135deg, #ff6b6b 0%, #ff5252 100%)' }}
                                            >
                                                <HiEye className="w-5 h-5 mr-2" />
                                                Détails
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Message si aucun test */}
                        {paginatedTests.length === 0 && (
                            <div className="text-center py-12">
                                <HiBeaker className="mx-auto h-12 w-12 text-gray-400" />
                                <h3 className="mt-2 text-sm font-medium text-gray-900">Aucun test trouvé</h3>
                                <p className="mt-1 text-sm text-gray-500">
                                    {search || statusFilter || typeFilter
                                        ? 'Aucun test ne correspond aux critères de recherche.'
                                        : 'Il n\'y a actuellement aucun test en attente.'
                                    }
                                </p>
                            </div>
                        )}
                        {/* Pagination */}
                        {totalPages > 1 && (
                            <div className="flex justify-center items-center gap-2 mt-6">
                                <button
                                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                    disabled={currentPage === 1}
                                    className="px-4 py-2 rounded-lg border bg-gray-100 disabled:opacity-50 font-medium"
                                >
                                    Précédent
                                </button>
                                <span className="text-base">Page {currentPage} / {totalPages}</span>
                                <button
                                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                    disabled={currentPage === totalPages}
                                    className="px-4 py-2 rounded-lg border bg-gray-100 disabled:opacity-50 font-medium"
                                >
                                    Suivant
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Modal de saisie des résultats moderne */}
                    {selectedTest && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
                            <div className="bg-white shadow-2xl rounded-3xl w-full max-w-5xl mx-auto border border-gray-200 relative animate-fade-in max-h-[90vh] overflow-y-auto">
                                {/* En-tête du modal */}
                                <div className="bg-gradient-to-r from-blue-500 to-indigo-500 rounded-t-3xl p-6 text-white relative">
                                    <button
                                        type="button"
                                        onClick={() => setSelectedTest(null)}
                                        className="absolute top-4 right-4 text-white hover:text-gray-200 text-2xl font-bold w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/20 transition-all"
                                        title="Fermer"
                                    >
                                        <HiX />
                                    </button>
                                    <div className="flex items-center space-x-4">
                                        <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center">
                                            <HiPencil className="text-3xl" />
                                        </div>
                                        <div>
                                            <h2 className="text-2xl font-bold mb-1">
                                                {selectedTest.status === 'completed' ? 'Résultats de l\'analyse' : 'Saisie des résultats'}
                                            </h2>
                                            <p className="text-blue-100 text-lg">{selectedTest.testType}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Corps du modal */}
                                <div className="p-8">
                                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                        {/* Colonne gauche : infos patient */}
                                        <div className="space-y-6">
                                            <div className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-2xl p-6">
                                                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
                                                    <HiUserCircle className="w-5 h-5 mr-2 text-blue-500" />
                                                    Informations Patient
                                                </h3>
                                                <div className="space-y-4">
                                                    <div className="flex items-center space-x-3">
                                                        <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                                                            <HiUser className="w-5 h-5 text-blue-600" />
                                                        </div>
                                                        <div>
                                                            <p className="text-sm text-gray-500">Patient</p>
                                                            <p className="font-semibold text-gray-900">{selectedTest.patientName}</p>
                                                            <p className="text-xs text-gray-400">ID: {selectedTest.patientId}</p>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center space-x-3">
                                                        <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                                                            <HiUserCircle className="w-5 h-5 text-green-600" />
                                                        </div>
                                                        <div>
                                                            <p className="text-sm text-gray-500">Médecin prescripteur</p>
                                                            <p className="font-semibold text-gray-900">Dr. {selectedTest.doctorName}</p>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center space-x-3">
                                                        <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center">
                                                            <HiCalendar className="w-5 h-5 text-indigo-600" />
                                                        </div>
                                                        <div>
                                                            <p className="text-sm text-gray-500">Date de demande</p>
                                                            <p className="font-semibold text-gray-900">
                                                                {selectedTest.createdAt ? new Date(selectedTest.createdAt).toLocaleDateString('fr-FR') : '-'}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Statut */}
                                            <div className="bg-white border-2 border-gray-100 rounded-2xl p-6">
                                                <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                                                    <HiDocumentText className="w-4 h-4 mr-2 text-gray-500" />
                                                    Statut actuel
                                                </h4>
                                                <span className={`inline-flex items-center px-4 py-2 rounded-xl text-sm font-medium ${selectedTest.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                                    selectedTest.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                                                        selectedTest.status === 'completed' ? 'bg-green-100 text-green-800' :
                                                            'bg-gray-100 text-gray-800'
                                                    }`}>
                                                    {statusLabel(selectedTest.status)}
                                                </span>
                                            </div>

                                            {/* Notes additionnelles */}
                                            {selectedTest.notes && (
                                                <div className="bg-yellow-50 rounded-2xl p-6">
                                                    <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                                                        <HiExclamation className="w-4 h-4 mr-2 text-yellow-500" />
                                                        Notes du médecin
                                                    </h4>
                                                    <p className="text-gray-700">{selectedTest.notes}</p>
                                                </div>
                                            )}
                                        </div>

                                        {/* Colonne droite : saisie des résultats */}
                                        <div>
                                            <form onSubmit={handleResultSubmit} className="space-y-6">
                                                <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl p-6">
                                                    <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center">
                                                        <HiDocumentText className="w-5 h-5 mr-2 text-green-500" />
                                                        Résultats de l'analyse
                                                    </h3>

                                                    <div className="space-y-6">
                                                        <div>
                                                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                                                Résultats trouvés *
                                                            </label>
                                                            <textarea
                                                                value={results.findings}
                                                                onChange={(e) => setResults({ ...results, findings: e.target.value })}
                                                                className="block w-full rounded-xl border-2 border-green-200 bg-white p-4 focus:ring-2 focus:ring-green-400 focus:border-green-400 shadow-sm text-base resize-none min-h-[100px] transition placeholder:text-gray-400"
                                                                rows="4"
                                                                required
                                                                disabled={selectedTest.status === 'completed'}
                                                                placeholder="Décrivez en détail les résultats observés lors de l'analyse..."
                                                            />
                                                        </div>

                                                        <div>
                                                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                                                Observations
                                                            </label>
                                                            <textarea
                                                                value={results.observations}
                                                                onChange={(e) => setResults({ ...results, observations: e.target.value })}
                                                                className="block w-full rounded-xl border-2 border-green-200 bg-white p-4 focus:ring-2 focus:ring-green-400 focus:border-green-400 shadow-sm text-base resize-none min-h-[100px] transition placeholder:text-gray-400"
                                                                rows="4"
                                                                disabled={selectedTest.status === 'completed'}
                                                                placeholder="Ajoutez vos observations complémentaires..."
                                                            />
                                                        </div>

                                                        <div>
                                                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                                                Conclusion *
                                                            </label>
                                                            <textarea
                                                                value={results.conclusion}
                                                                onChange={(e) => setResults({ ...results, conclusion: e.target.value })}
                                                                className="block w-full rounded-xl border-2 border-green-200 bg-white p-4 focus:ring-2 focus:ring-green-400 focus:border-green-400 shadow-sm text-base resize-none min-h-[100px] transition placeholder:text-gray-400"
                                                                rows="4"
                                                                required
                                                                disabled={selectedTest.status === 'completed'}
                                                                placeholder="Rédigez votre conclusion médicale..."
                                                            />
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Boutons d'action */}
                                                {selectedTest.status !== 'completed' && (
                                                    <div className="flex justify-end space-x-4 pt-4">
                                                        <button
                                                            type="button"
                                                            onClick={() => setSelectedTest(null)}
                                                            className="px-6 py-3 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 font-medium transition-all duration-200"
                                                        >
                                                            Annuler
                                                        </button>
                                                        <button
                                                            type="submit"
                                                            className="px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl hover:from-green-600 hover:to-emerald-600 font-bold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 flex items-center"
                                                        >
                                                            <HiCheck className="w-5 h-5 mr-2" />
                                                            Enregistrer les résultats
                                                        </button>
                                                    </div>
                                                )}
                                            </form>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                    {completedTest && (
                        <div key={completedTest.id} className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
                            <div className="bg-white shadow-2xl rounded-3xl w-full max-w-4xl mx-auto border border-gray-200 relative animate-fade-in max-h-[90vh] overflow-y-auto">
                                {/* En-tête du modal */}
                                <div className="bg-gradient-to-r from-blue-500 to-indigo-500 rounded-t-3xl p-6 text-white relative">
                                    <button
                                        type="button"
                                        onClick={() => setCompletedTest(null)}
                                        className="absolute top-4 right-4 text-white hover:text-gray-200 text-2xl font-bold w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/20 transition-all"
                                        title="Fermer"
                                    >
                                        <HiX />
                                    </button>
                                    <div className="flex items-center space-x-4">
                                        <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center">
                                            <HiBeaker className="text-3xl" />
                                        </div>
                                        <div>
                                            <h2 className="text-2xl font-bold mb-1">Détails de l'examen</h2>
                                            <p className="text-blue-100 text-lg">{completedTest.testType}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Corps du modal */}
                                <div className="p-8">
                                    {/* Informations patient */}
                                    <div className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-2xl p-6 mb-8">
                                        <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
                                            <HiUserCircle className="w-5 h-5 mr-2 text-blue-500" />
                                            Informations Patient
                                        </h3>
                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                            <div className="flex items-center space-x-3">
                                                <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                                                    <HiUser className="w-5 h-5 text-blue-600" />
                                                </div>
                                                <div>
                                                    <p className="text-sm text-gray-500">Patient</p>
                                                    <p className="font-semibold text-gray-900">{completedTest.patientName}</p>
                                                    <p className="text-xs text-gray-400">ID: {completedTest.patientId}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center space-x-3">
                                                <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                                                    <HiUserCircle className="w-5 h-5 text-green-600" />
                                                </div>
                                                <div>
                                                    <p className="text-sm text-gray-500">Médecin prescripteur</p>
                                                    <p className="font-semibold text-gray-900">Dr. {completedTest.doctorName}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center space-x-3">
                                                <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
                                                    <HiUser className="w-5 h-5 text-purple-600" />
                                                </div>
                                                <div>
                                                    <p className="text-sm text-gray-500">Technicien</p>
                                                    <p className="font-semibold text-gray-900">{completedTest.technicianName || 'Non assigné'}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Informations temporelles */}
                                    <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-2xl p-6 mb-8">
                                        <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
                                            <HiClock className="w-5 h-5 mr-2 text-indigo-500" />
                                            Chronologie
                                        </h3>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div className="flex items-center space-x-3">
                                                <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center">
                                                    <HiCalendar className="w-5 h-5 text-indigo-600" />
                                                </div>
                                                <div>
                                                    <p className="text-sm text-gray-500">Date de demande</p>
                                                    <p className="font-semibold text-gray-900">
                                                        {completedTest.createdAt ? new Date(completedTest.createdAt).toLocaleDateString('fr-FR', {
                                                            weekday: 'long',
                                                            year: 'numeric',
                                                            month: 'long',
                                                            day: 'numeric'
                                                        }) : '-'}
                                                    </p>
                                                    <p className="text-xs text-gray-400">
                                                        {completedTest.createdAt ? new Date(completedTest.createdAt).toLocaleTimeString('fr-FR') : ''}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex items-center space-x-3">
                                                <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                                                    <HiCheck className="w-5 h-5 text-green-600" />
                                                </div>
                                                <div>
                                                    <p className="text-sm text-gray-500">Date de completion</p>
                                                    <p className="font-semibold text-gray-900">
                                                        {completedTest.completedAt ? new Date(completedTest.completedAt).toLocaleDateString('fr-FR', {
                                                            weekday: 'long',
                                                            year: 'numeric',
                                                            month: 'long',
                                                            day: 'numeric'
                                                        }) : 'En cours'}
                                                    </p>
                                                    <p className="text-xs text-gray-400">
                                                        {completedTest.completedAt ? new Date(completedTest.completedAt).toLocaleTimeString('fr-FR') : ''}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Statut et paiement */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                                        <div className="bg-white border-2 border-gray-100 rounded-2xl p-6">
                                            <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                                                <HiDocumentText className="w-4 h-4 mr-2 text-gray-500" />
                                                Statut du test
                                            </h4>
                                            <span className={`inline-flex items-center px-4 py-2 rounded-xl text-sm font-medium ${completedTest.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                                completedTest.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                                                    completedTest.status === 'completed' ? 'bg-green-100 text-green-800' :
                                                        'bg-gray-100 text-gray-800'
                                                }`}>
                                                {statusLabel(completedTest.status)}
                                            </span>
                                        </div>
                                        <div className="bg-white border-2 border-gray-100 rounded-2xl p-6">
                                            <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                                                <HiCash className="w-4 h-4 mr-2 text-gray-500" />
                                                Statut de paiement
                                            </h4>
                                            {completedTest.is_paid ? (
                                                <span className="inline-flex items-center px-4 py-2 rounded-xl text-sm font-medium bg-green-100 text-green-800">
                                                    <HiCheck className="w-4 h-4 mr-2" />
                                                    Payé
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center px-4 py-2 rounded-xl text-sm font-medium bg-red-100 text-red-800">
                                                    <HiX className="w-4 h-4 mr-2" />
                                                    Non payé
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {/* Résultats */}
                                    {(completedTest.findings || completedTest.observations || completedTest.conclusion) && (
                                        <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl p-6">
                                            <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center">
                                                <HiDocumentText className="w-5 h-5 mr-2 text-green-500" />
                                                Résultats de l'analyse
                                            </h3>
                                            <div className="space-y-6">
                                                {completedTest.findings && (
                                                    <div>
                                                        <label className="block text-sm font-semibold text-gray-700 mb-2">Résultats trouvés</label>
                                                        <div className="bg-white rounded-xl border border-gray-200 p-4">
                                                            <p className="text-gray-900 whitespace-pre-wrap">{completedTest.findings}</p>
                                                        </div>
                                                    </div>
                                                )}
                                                {completedTest.observations && (
                                                    <div>
                                                        <label className="block text-sm font-semibold text-gray-700 mb-2">Observations</label>
                                                        <div className="bg-white rounded-xl border border-gray-200 p-4">
                                                            <p className="text-gray-900 whitespace-pre-wrap">{completedTest.observations}</p>
                                                        </div>
                                                    </div>
                                                )}
                                                {completedTest.conclusion && (
                                                    <div>
                                                        <label className="block text-sm font-semibold text-gray-700 mb-2">Conclusion</label>
                                                        <div className="bg-white rounded-xl border border-gray-200 p-4">
                                                            <p className="text-gray-900 whitespace-pre-wrap">{completedTest.conclusion}</p>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    )}

                                    {/* Notes additionnelles */}
                                    {completedTest.notes && (
                                        <div className="bg-yellow-50 rounded-2xl p-6 mt-6">
                                            <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                                                <HiExclamation className="w-4 h-4 mr-2 text-yellow-500" />
                                                Notes additionnelles
                                            </h4>
                                            <p className="text-gray-700">{completedTest.notes}</p>
                                        </div>
                                    )}
                                </div>

                                {/* Pied du modal */}
                                <div className="bg-gray-50 rounded-b-3xl p-6 flex justify-end space-x-4">
                                    <button
                                        onClick={() => setCompletedTest(null)}
                                        className="px-6 py-3 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 font-medium transition-all duration-200"
                                    >
                                        Fermer
                                    </button>
                                    <button
                                        onClick={() => {
                                            // Fonction d'impression à implémenter
                                            window.print();
                                        }}
                                        className="px-6 py-3 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-xl hover:from-blue-600 hover:to-indigo-600 font-medium transition-all duration-200 flex items-center"
                                    >
                                        <HiPrinter className="w-4 h-4 mr-2" />
                                        Imprimer
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}
            {activeTab === 'validated' && (
                <div className="space-y-8">
                    <div className="flex items-center justify-between">
                        <h2 className="text-2xl font-bold text-green-700 flex items-center">
                            <HiCheckCircle className="w-8 h-8 mr-3" />
                            Tests validés
                        </h2>
                        <div className="text-sm text-gray-500">
                            {validatedTests.length} test{validatedTests.length > 1 ? 's' : ''} validé{validatedTests.length > 1 ? 's' : ''}
                        </div>
                    </div>

                    {/* Groupement par patient avec design moderne */}
                    {Object.entries(
                        validatedTests.reduce((acc, test) => {
                            if (!acc[test.patientId]) acc[test.patientId] = [];
                            acc[test.patientId].push(test);
                            return acc;
                        }, {})
                    ).map(([patientId, tests]) => (
                        <div key={patientId} className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
                            {/* En-tête patient */}
                            <div className="bg-gradient-to-r from-green-500 to-emerald-500 p-6 text-white">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-4">
                                        <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                                            <HiUserCircle className="text-2xl" />
                                        </div>
                                        <div>
                                            <h3 className="text-xl font-bold">{tests[0].patientName}</h3>
                                            <p className="text-green-100">ID Patient: {patientId}</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-2xl font-bold">{tests.length}</div>
                                        <div className="text-green-100 text-sm">test{tests.length > 1 ? 's' : ''}</div>
                                    </div>
                                </div>
                            </div>

                            {/* Liste des tests */}
                            <div className="p-6">
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                                    {tests.map(test => {
                                        // Badge si validé aujourd'hui
                                        let isToday = false;
                                        if (test.validatedAt) {
                                            const validatedDate = new Date(test.validatedAt);
                                            const now = new Date();
                                            isToday = validatedDate.getFullYear() === now.getFullYear() &&
                                                validatedDate.getMonth() === now.getMonth() &&
                                                validatedDate.getDate() === now.getDate();
                                        }
                                        return (
                                            <div key={test.id} className="bg-gradient-to-r from-gray-50 to-green-50 rounded-xl p-4 border border-gray-100 hover:shadow-md transition-all duration-200">
                                                <div className="flex items-start justify-between mb-3">
                                                    <div className="flex items-center space-x-3">
                                                        <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                                                            <HiBeaker className="w-5 h-5 text-green-600" />
                                                        </div>
                                                        <div>
                                                            <h4 className="font-semibold text-gray-900">{test.testType}</h4>
                                                            {isToday && (
                                                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 animate-pulse">
                                                                    <div className="w-2 h-2 bg-green-400 rounded-full mr-1"></div>
                                                                    Nouveau aujourd'hui
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="space-y-2 text-sm">
                                                    <div className="flex items-center space-x-2">
                                                        <HiUserCircle className="w-4 h-4 text-gray-400" />
                                                        <span className="text-gray-600">Médecin:</span>
                                                        <span className="font-medium text-gray-900">Dr. {test.doctorName}</span>
                                                    </div>
                                                    <div className="flex items-center space-x-2">
                                                        <HiUser className="w-4 h-4 text-gray-400" />
                                                        <span className="text-gray-600">Technicien:</span>
                                                        <span className="font-medium text-gray-900">{test.technicianName || 'Non assigné'}</span>
                                                    </div>
                                                    <div className="flex items-center space-x-2">
                                                        <HiCalendar className="w-4 h-4 text-gray-400" />
                                                        <span className="text-gray-600">Validé le:</span>
                                                        <span className="font-medium text-gray-900">
                                                            {test.validatedAt ? new Date(test.validatedAt).toLocaleDateString('fr-FR') : '-'}
                                                        </span>
                                                    </div>
                                                </div>

                                                <div className="mt-4 flex space-x-2">
                                                    <button
                                                        onClick={() => setCompletedTest(test)}
                                                        className="flex-1 inline-flex items-center justify-center px-3 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 text-sm font-medium transition-all duration-200"
                                                    >
                                                        <HiEye className="w-4 h-4 mr-1" />
                                                        Voir détails
                                                    </button>
                                                    <button
                                                        className="inline-flex items-center justify-center px-3 py-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 text-sm font-medium transition-all duration-200"
                                                        onClick={() => {
                                                            setFichePrintTest(test);
                                                            setFichePrintHistory(tests.filter(t => t.id !== test.id));
                                                        }}
                                                    >
                                                        <HiPrinter className="w-4 h-4 mr-1" />
                                                        Fiche
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    ))}

                    {/* Message si aucun test validé */}
                    {validatedTests.length === 0 && (
                        <div className="text-center py-12">
                            <HiCheckCircle className="mx-auto h-12 w-12 text-gray-400" />
                            <h3 className="mt-2 text-sm font-medium text-gray-900">Aucun test validé</h3>
                            <p className="mt-1 text-sm text-gray-500">
                                Les tests validés apparaîtront ici une fois les analyses terminées.
                            </p>
                        </div>
                    )}
                    {/* Modal fiche imprimable */}
                    {fichePrintTest && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-30 print:bg-transparent">
                            <div className="w-full max-w-2xl mx-auto animate-fade-in">
                                <FicheLaboPrint test={fichePrintTest} testsHistory={fichePrintHistory} onClose={() => setFichePrintTest(null)} />
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Toast notifications */}
            {toast.message && (
                <div className={`fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg ${toast.type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
                    }`}>
                    {toast.message}
                </div>
            )}
        </div>
    );
};

export default LabDashboard;