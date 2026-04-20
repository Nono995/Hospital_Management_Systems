import React, { useState, useEffect } from 'react';
import {
    HiUserGroup,
    HiClipboardList,
    HiHeart,
    HiClock,
    HiCheckCircle,
    HiExclamationCircle,
    HiSearch,
    HiFilter,
    HiRefresh,
    HiUser,
    HiPhone,
    HiCalendar,
    HiTrendingUp,
    HiDocumentText,
    HiBeaker,
    HiEye,
    HiSave,
    HiX,
    HiPlus,
    HiBell,
    HiCog,
    HiLogout,
    HiMail,
    HiShieldCheck,
    HiHome
} from 'react-icons/hi';
import { nurseAPI, visitAPI } from '../../services/api';
import VitalSignsForm from './VitalSignsForm';
import PatientPreparation from './PatientPreparation';
import RoomBedManagement from './RoomBedManagement';

const NurseDashboard = () => {
    // États principaux
    const [patients, setPatients] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [selectedPatient, setSelectedPatient] = useState(null);
    const [activeTab, setActiveTab] = useState('pending');

    // États du formulaire
    const [formData, setFormData] = useState({
        temperature: '',
        bloodPressure: '',
        heartRate: '',
        respiratoryRate: '',
        weight: '',
        height: '',
        symptoms: '',
        preliminaryDiagnosis: '',
        notes: '',
        doctorId: ''
    });

    // États de l'interface
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [priorityFilter, setPriorityFilter] = useState('all');

    // États pour les statistiques
    const [statistics, setStatistics] = useState({
        patientsWaiting: 0,
        patientsProcessed: 0,
        averageProcessingTime: 0,
        urgentCases: 0
    });

    useEffect(() => {
        loadPendingPatients();
        loadAvailableDoctors();
        loadStatistics();
    }, []);

    const loadPendingPatients = async () => {
        try {
            setLoading(true);
            const response = await nurseAPI.getPendingVitals();
            const enrichedPatients = response.patients.map(patient => ({
                ...patient,
                age: calculateAge(patient.dateOfBirth),
                priority: calculatePriority(patient),
                waitingTime: calculateWaitingTime(patient.createdAt)
            }));
            setPatients(enrichedPatients);
        } catch (error) {
            console.error('Error loading patients:', error);
            setError('Erreur lors du chargement des patients');
        } finally {
            setLoading(false);
        }
    };

    const loadAvailableDoctors = async () => {
        try {
            const response = await nurseAPI.getAvailableDoctors();
            setDoctors(response.doctors);
        } catch (error) {
            console.error('Error loading doctors:', error);
        }
    };

    const loadStatistics = async () => {
        try {
            const waitingCount = patients.filter(p => p.status === 'paid').length;
            setStatistics({
                patientsWaiting: waitingCount,
                patientsProcessed: 0,
                averageProcessingTime: 25,
                urgentCases: patients.filter(p => p.priority === 'urgent').length
            });
        } catch (error) {
            console.error('Error loading statistics:', error);
        }
    };

    const calculateAge = (dateOfBirth) => {
        if (!dateOfBirth) return 'N/A';
        const today = new Date();
        const birth = new Date(dateOfBirth);
        const age = Math.floor((today - birth) / (365.25 * 24 * 60 * 60 * 1000));
        return age;
    };

    const calculatePriority = (patient) => {
        if (!patient.dateOfBirth) return 'normal';
        const age = calculateAge(patient.dateOfBirth);
        if (age >= 65 || age <= 2) return 'urgent';
        if (patient.serviceName?.toLowerCase().includes('urgence')) return 'urgent';
        return 'normal';
    };

    const calculateWaitingTime = (createdAt) => {
        if (!createdAt) return 0;
        const now = new Date();
        const created = new Date(createdAt);
        return Math.floor((now - created) / (1000 * 60));
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!selectedPatient) return;

        try {
            setLoading(true);
            setError('');

            const vitalsResponse = await nurseAPI.recordVitalSigns(selectedPatient.visitId, {
                temperature: formData.temperature,
                bloodPressure: formData.bloodPressure,
                heartRate: formData.heartRate,
                respiratoryRate: formData.respiratoryRate,
                weight: formData.weight,
                height: formData.height,
                nurseId: JSON.parse(sessionStorage.getItem('user')).id
            });

            if (vitalsResponse.status === 'success') {
                const diagnosisResponse = await nurseAPI.submitPreliminaryDiagnosis(selectedPatient.visitId, {
                    symptoms: formData.symptoms,
                    preliminaryDiagnosis: formData.preliminaryDiagnosis,
                    notes: formData.notes,
                    doctorId: formData.doctorId
                });

                if (diagnosisResponse.status === 'success') {
                    setFormData({
                        temperature: '',
                        bloodPressure: '',
                        heartRate: '',
                        respiratoryRate: '',
                        weight: '',
                        height: '',
                        symptoms: '',
                        preliminaryDiagnosis: '',
                        notes: '',
                        doctorId: ''
                    });
                    setSelectedPatient(null);
                    setSuccess('Patient traité avec succès !');
                    loadPendingPatients();
                    loadStatistics();
                    setTimeout(() => setSuccess(''), 5000);
                }
            }
        } catch (error) {
            console.error('Error submitting data:', error);
            setError('Erreur lors de l\'enregistrement des données.');
        } finally {
            setLoading(false);
        }
    };

    const handlePatientSelect = (patient) => {
        setSelectedPatient(patient);
        setError('');
        setFormData({
            temperature: '',
            bloodPressure: '',
            heartRate: '',
            respiratoryRate: '',
            weight: '',
            height: '',
            symptoms: '',
            preliminaryDiagnosis: '',
            notes: '',
            doctorId: ''
        });
    };

    const getFilteredPatients = () => {
        return patients.filter(patient => {
            const matchesSearch = patient.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                patient.patientNumber?.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesPriority = priorityFilter === 'all' || patient.priority === priorityFilter;
            return matchesSearch && matchesPriority;
        });
    };

    const getPriorityColor = (priority) => {
        switch (priority) {
            case 'urgent': return 'text-red-600 bg-red-100';
            case 'high': return 'text-orange-600 bg-orange-100';
            default: return 'text-green-600 bg-green-100';
        }
    };

    return (
        <div className="min-h-screen space-y-8" style={{ background: 'linear-gradient(135deg, #fdf2f8 0%, #fce7f3 50%, #f0f9ff 100%)' }}>
            {/* En-tête infirmière rose médical professionnel */}
            <div className="rounded-3xl shadow-2xl p-8 text-white relative overflow-hidden"
                style={{ background: 'linear-gradient(135deg, #ec4899 0%, #be185d 50%, #9d174d 100%)' }}>

                {/* Éléments décoratifs infirmière */}
                <div className="absolute top-0 right-0 w-32 h-32 rounded-full opacity-10"
                    style={{ background: 'linear-gradient(135deg, #f472b6 0%, #ec4899 100%)', transform: 'translate(25%, -25%)' }}></div>
                <div className="absolute bottom-0 left-0 w-24 h-24 rounded-full opacity-10"
                    style={{ background: 'linear-gradient(135deg, #a855f7 0%, #9333ea 100%)', transform: 'translate(-25%, 25%)' }}></div>
                <div className="absolute top-1/3 left-1/4 w-3 h-3 rounded-full opacity-20"
                    style={{ backgroundColor: '#f472b6' }}></div>
                <div className="absolute bottom-1/3 right-1/4 w-2 h-2 rounded-full opacity-30"
                    style={{ backgroundColor: '#a855f7' }}></div>

                <div className="relative z-10 flex items-center justify-between">
                    <div>
                        <h1 className="text-4xl font-bold mb-3 flex items-center gap-4">
                            <div className="w-16 h-16 rounded-2xl flex items-center justify-center"
                                style={{ background: 'linear-gradient(135deg, #f472b6 0%, #ec4899 100%)' }}>
                                <HiHeart className="text-2xl text-white" />
                            </div>
                            <span>Espace Infirmière Af-MeD</span>
                        </h1>
                        <p className="text-xl font-medium mb-3" style={{ color: '#fce7f3' }}>
                            Bienvenue {JSON.parse(sessionStorage.getItem('user') || '{}').name || 'Infirmière'} - Soins & Coordination
                        </p>
                        <div className="flex items-center space-x-6">
                            <div className="flex items-center space-x-2">
                                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: '#f472b6' }}></div>
                                <span className="text-sm" style={{ color: '#fce7f3' }}>Signes Vitaux IA</span>
                            </div>
                            <div className="flex items-center space-x-2">
                                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: '#a855f7' }}></div>
                                <span className="text-sm" style={{ color: '#fce7f3' }}>Suivi Temps Réel</span>
                            </div>
                            <div className="flex items-center space-x-2">
                                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: '#06b6d4' }}></div>
                                <span className="text-sm" style={{ color: '#fce7f3' }}>Coordination</span>
                            </div>
                        </div>
                    </div>

                    <div className="hidden md:block">
                        <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 text-center">
                            <div className="text-sm" style={{ color: '#fce7f3' }}>Aujourd'hui</div>
                            <div className="text-2xl font-bold">{new Date().toLocaleDateString('fr-FR')}</div>
                            <div className="text-sm" style={{ color: '#f9a8d4' }}>{new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Messages infirmière redesignés */}
            {error && (
                <div className="p-6 rounded-3xl border-l-4 shadow-lg animate-pulse"
                    style={{ backgroundColor: '#fef2f2', borderColor: '#ef4444', color: '#dc2626' }}>
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                            <HiExclamationCircle className="text-2xl" style={{ color: '#ef4444' }} />
                            <span className="font-semibold text-lg">{error}</span>
                        </div>
                    </div>
                </div>
            )}

            {success && (
                <div className="p-6 rounded-3xl border-l-4 shadow-lg animate-pulse"
                    style={{ backgroundColor: '#ecfdf5', borderColor: '#10b981', color: '#059669' }}>
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                            <HiCheckCircle className="text-2xl" style={{ color: '#10b981' }} />
                            <span className="font-semibold text-lg">{success}</span>
                        </div>
                    </div>
                </div>
            )}

            {/* Statistiques infirmière redesignées */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-xl p-8 border border-white/20 relative overflow-hidden transform hover:scale-105 transition-all duration-300">
                    <div className="absolute top-0 right-0 w-20 h-20 rounded-full opacity-10"
                        style={{ background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', transform: 'translate(25%, -25%)' }}></div>
                    <div className="relative z-10 flex items-center justify-between">
                        <div>
                            <p className="text-gray-600 text-sm font-semibold mb-2">Patients en Attente</p>
                            <p className="text-4xl font-bold" style={{ color: '#be185d' }}>{statistics.patientsWaiting}</p>
                            <div className="w-12 h-1 rounded-full mt-3"
                                style={{ background: 'linear-gradient(90deg, #f59e0b 0%, #d97706 100%)' }}></div>
                        </div>
                        <div className="w-16 h-16 rounded-2xl flex items-center justify-center"
                            style={{ background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)' }}>
                            <HiClock className="text-2xl text-white" />
                        </div>
                    </div>
                </div>

                <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-xl p-8 border border-white/20 relative overflow-hidden transform hover:scale-105 transition-all duration-300">
                    <div className="absolute top-0 right-0 w-20 h-20 rounded-full opacity-10"
                        style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', transform: 'translate(25%, -25%)' }}></div>
                    <div className="relative z-10 flex items-center justify-between">
                        <div>
                            <p className="text-gray-600 text-sm font-semibold mb-2">Patients Traités</p>
                            <p className="text-4xl font-bold" style={{ color: '#be185d' }}>{statistics.patientsProcessed}</p>
                            <div className="w-12 h-1 rounded-full mt-3"
                                style={{ background: 'linear-gradient(90deg, #10b981 0%, #059669 100%)' }}></div>
                        </div>
                        <div className="w-16 h-16 rounded-2xl flex items-center justify-center"
                            style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}>
                            <HiCheckCircle className="text-2xl text-white" />
                        </div>
                    </div>
                </div>

                <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-xl p-8 border border-white/20 relative overflow-hidden transform hover:scale-105 transition-all duration-300">
                    <div className="absolute top-0 right-0 w-20 h-20 rounded-full opacity-10"
                        style={{ background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)', transform: 'translate(25%, -25%)' }}></div>
                    <div className="relative z-10 flex items-center justify-between">
                        <div>
                            <p className="text-gray-600 text-sm font-semibold mb-2">Temps Moyen</p>
                            <p className="text-4xl font-bold" style={{ color: '#be185d' }}>{statistics.averageProcessingTime} <span className="text-xl">min</span></p>
                            <div className="w-12 h-1 rounded-full mt-3"
                                style={{ background: 'linear-gradient(90deg, #3b82f6 0%, #2563eb 100%)' }}></div>
                        </div>
                        <div className="w-16 h-16 rounded-2xl flex items-center justify-center"
                            style={{ background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)' }}>
                            <HiClock className="text-2xl text-white" />
                        </div>
                    </div>
                </div>

                <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-xl p-8 border border-white/20 relative overflow-hidden transform hover:scale-105 transition-all duration-300">
                    <div className="absolute top-0 right-0 w-20 h-20 rounded-full opacity-10"
                        style={{ background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)', transform: 'translate(25%, -25%)' }}></div>
                    <div className="relative z-10 flex items-center justify-between">
                        <div>
                            <p className="text-gray-600 text-sm font-semibold mb-2">Cas Urgents</p>
                            <p className="text-4xl font-bold" style={{ color: '#be185d' }}>{statistics.urgentCases}</p>
                            <div className="w-12 h-1 rounded-full mt-3"
                                style={{ background: 'linear-gradient(90deg, #ef4444 0%, #dc2626 100%)' }}></div>
                        </div>
                        <div className="w-16 h-16 rounded-2xl flex items-center justify-center"
                            style={{ background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)' }}>
                            <HiExclamationCircle className="text-2xl text-white" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Navigation infirmière moderne */}
            <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-xl p-4 border border-white/20">
                <div className="flex space-x-3 overflow-x-auto">
                    <button
                        onClick={() => setActiveTab('pending')}
                        className={`px-8 py-4 rounded-2xl font-bold transition-all duration-300 flex items-center gap-3 whitespace-nowrap transform hover:scale-105 shadow-lg ${activeTab === 'pending'
                            ? 'text-white'
                            : 'text-gray-600 hover:text-white'
                            }`}
                        style={{
                            background: activeTab === 'pending'
                                ? 'linear-gradient(135deg, #ec4899 0%, #be185d 100%)'
                                : activeTab !== 'pending' ? 'rgba(236, 72, 153, 0.1)' : undefined
                        }}
                    >
                        <HiClipboardList className="text-xl" />
                        <span>Patients en attente</span>
                        {patients.length > 0 && (
                            <span className={`px-3 py-1 rounded-full text-sm font-bold ${activeTab === 'pending' ? 'bg-white/20 text-white' : 'bg-pink-100 text-pink-700'
                                }`}>
                                {patients.length}
                            </span>
                        )}
                    </button>
                    <button
                        onClick={() => setActiveTab('preparation')}
                        className={`px-8 py-4 rounded-2xl font-bold transition-all duration-300 flex items-center gap-3 whitespace-nowrap transform hover:scale-105 shadow-lg ${activeTab === 'preparation'
                            ? 'text-white'
                            : 'text-gray-600 hover:text-white'
                            }`}
                        style={{
                            background: activeTab === 'preparation'
                                ? 'linear-gradient(135deg, #a855f7 0%, #9333ea 100%)'
                                : activeTab !== 'preparation' ? 'rgba(168, 85, 247, 0.1)' : undefined
                        }}
                    >
                        <HiHeart className="text-xl" />
                        <span>Préparation</span>
                    </button>
                    <button
                        onClick={() => setActiveTab('history')}
                        className={`px-8 py-4 rounded-2xl font-bold transition-all duration-300 flex items-center gap-3 whitespace-nowrap transform hover:scale-105 shadow-lg ${activeTab === 'history'
                            ? 'text-white'
                            : 'text-gray-600 hover:text-white'
                            }`}
                        style={{
                            background: activeTab === 'history'
                                ? 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)'
                                : activeTab !== 'history' ? 'rgba(6, 182, 212, 0.1)' : undefined
                        }}
                    >
                        <HiDocumentText className="text-xl" />
                        <span>Historique</span>
                    </button>
                    <button
                        onClick={() => setActiveTab('statistics')}
                        className={`px-8 py-4 rounded-2xl font-bold transition-all duration-300 flex items-center gap-3 whitespace-nowrap transform hover:scale-105 shadow-lg ${activeTab === 'statistics'
                            ? 'text-white'
                            : 'text-gray-600 hover:text-white'
                            }`}
                        style={{
                            background: activeTab === 'statistics'
                                ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
                                : activeTab !== 'statistics' ? 'rgba(16, 185, 129, 0.1)' : undefined
                        }}
                    >
                        <HiTrendingUp className="text-xl" />
                        <span>Statistiques</span>
                    </button>
                    <button
                        onClick={() => setActiveTab('rooms')}
                        className={`px-8 py-4 rounded-2xl font-bold transition-all duration-300 flex items-center gap-3 whitespace-nowrap transform hover:scale-105 shadow-lg ${activeTab === 'rooms'
                            ? 'text-white'
                            : 'text-gray-600 hover:text-white'
                            }`}
                        style={{
                            background: activeTab === 'rooms'
                                ? 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)'
                                : activeTab !== 'rooms' ? 'rgba(245, 158, 11, 0.1)' : undefined
                        }}
                    >
                        <HiHome className="text-xl" />
                        <span>Chambres</span>
                    </button>
                </div>
            </div>

            {/* Contenu des onglets */}
            {activeTab === 'pending' && (
                <div className="space-y-6">
                    {/* Filtres redesignés */}
                    <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-xl p-8 border border-white/20">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold flex items-center gap-3" style={{ color: '#be185d' }}>
                                <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                                    style={{ background: 'linear-gradient(135deg, #ec4899 0%, #be185d 100%)' }}>
                                    <HiSearch className="text-white text-lg" />
                                </div>
                                Filtres & Recherche
                            </h2>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="relative">
                                <HiSearch className="absolute left-4 top-1/2 transform -translate-y-1/2" style={{ color: '#ec4899' }} />
                                <input
                                    type="text"
                                    placeholder="Rechercher un patient..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full pl-12 pr-4 py-4 border-2 rounded-2xl focus:ring-4 focus:border-transparent transition-all duration-200"
                                    style={{
                                        borderColor: '#fce7f3',
                                        focusRingColor: 'rgba(236, 72, 153, 0.2)',
                                        focusBorderColor: '#ec4899'
                                    }}
                                />
                            </div>
                            <select
                                value={priorityFilter}
                                onChange={(e) => setPriorityFilter(e.target.value)}
                                className="px-4 py-4 border-2 rounded-2xl focus:ring-4 focus:border-transparent transition-all duration-200"
                                style={{
                                    borderColor: '#fce7f3',
                                    focusRingColor: 'rgba(236, 72, 153, 0.2)',
                                    focusBorderColor: '#ec4899'
                                }}
                            >
                                <option value="all">Toutes les priorités</option>
                                <option value="urgent">Urgent</option>
                                <option value="high">Prioritaire</option>
                                <option value="normal">Normal</option>
                            </select>
                            <button
                                onClick={loadPendingPatients}
                                className="px-6 py-4 text-white rounded-2xl transition-all duration-300 transform hover:scale-105 shadow-lg flex items-center justify-center font-bold"
                                style={{ background: 'linear-gradient(135deg, #ec4899 0%, #be185d 100%)' }}
                            >
                                <HiRefresh className="mr-2 text-lg" />
                                Actualiser
                            </button>
                        </div>
                    </div>

                    {/* Liste des patients redesignée */}
                    <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-xl border border-white/20 overflow-hidden">
                        <div className="p-8 border-b" style={{ borderColor: '#fce7f3', background: 'linear-gradient(135deg, #fdf2f8 0%, white 100%)' }}>
                            <div className="flex items-center justify-between">
                                <h2 className="text-xl font-bold flex items-center gap-3" style={{ color: '#be185d' }}>
                                    <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                                        style={{ background: 'linear-gradient(135deg, #ec4899 0%, #be185d 100%)' }}>
                                        <HiUserGroup className="text-white text-lg" />
                                    </div>
                                    Patients en attente
                                </h2>
                                <div className="px-4 py-2 rounded-full text-sm font-bold"
                                    style={{ backgroundColor: '#fce7f3', color: '#be185d' }}>
                                    {getFilteredPatients().length} patient{getFilteredPatients().length > 1 ? 's' : ''}
                                </div>
                            </div>
                        </div>
                        <div className="divide-y" style={{ divideColor: '#fce7f3' }}>
                            {getFilteredPatients().length === 0 ? (
                                <div className="text-center py-16">
                                    <div className="w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center"
                                        style={{ background: 'linear-gradient(135deg, #fce7f3 0%, #f9a8d4 100%)' }}>
                                        <HiUserGroup className="text-3xl" style={{ color: '#be185d' }} />
                                    </div>
                                    <h3 className="text-lg font-medium mb-2" style={{ color: '#be185d' }}>Aucun patient en attente</h3>
                                    <p className="text-gray-500">Tous les patients ont été traités</p>
                                </div>
                            ) : (
                                getFilteredPatients().map((patient) => (
                                    <div key={patient.id}
                                        className="p-6 cursor-pointer transition-all duration-200 hover:shadow-lg"
                                        style={{ backgroundColor: 'white' }}
                                        onMouseEnter={(e) => e.target.style.background = 'linear-gradient(135deg, #fdf2f8 0%, white 100%)'}
                                        onMouseLeave={(e) => e.target.style.background = 'white'}
                                        onClick={() => handlePatientSelect(patient)}>
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center space-x-4">
                                                <div className="flex-shrink-0">
                                                    <div className="h-12 w-12 rounded-2xl flex items-center justify-center"
                                                        style={{ background: 'linear-gradient(135deg, #ec4899 0%, #be185d 100%)' }}>
                                                        <span className="text-white font-bold text-lg">
                                                            {patient.name?.charAt(0)?.toUpperCase() || 'P'}
                                                        </span>
                                                    </div>
                                                </div>
                                                <div>
                                                    <h3 className="text-lg font-bold" style={{ color: '#be185d' }}>{patient.name}</h3>
                                                    <p className="text-gray-600 font-medium">{patient.patientNumber}</p>
                                                    {patient.serviceName && (
                                                        <p className="text-sm text-gray-500">{patient.serviceName}</p>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="flex items-center space-x-3">
                                                <span className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-bold border-2 ${getPriorityColor(patient.priority)}`}>
                                                    {patient.priority === 'urgent' ? '🚨 Urgent' :
                                                        patient.priority === 'high' ? '⚠️ Prioritaire' :
                                                            '✅ Normal'}
                                                </span>
                                                <div className="text-right">
                                                    <div className="text-sm font-medium text-gray-600">Attente</div>
                                                    <div className="text-lg font-bold" style={{ color: '#be185d' }}>
                                                        {patient.waitingTime || 0} min
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Formulaire de signes vitaux */}
                    <VitalSignsForm
                        selectedPatient={selectedPatient}
                        formData={formData}
                        doctors={doctors}
                        loading={loading}
                        onInputChange={handleInputChange}
                        onSubmit={handleSubmit}
                        onCancel={() => setSelectedPatient(null)}
                    />
                </div>
            )}

            {activeTab === 'preparation' && <PatientPreparation />}

            {activeTab === 'history' && (
                <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-xl p-8 border border-white/20">
                    <div className="flex items-center justify-between mb-8">
                        <h2 className="text-2xl font-bold flex items-center gap-3" style={{ color: '#be185d' }}>
                            <div className="w-12 h-12 rounded-2xl flex items-center justify-center"
                                style={{ background: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)' }}>
                                <HiDocumentText className="text-white text-xl" />
                            </div>
                            Historique des Patients
                        </h2>
                    </div>
                    <div className="text-center py-16">
                        <div className="w-24 h-24 rounded-full mx-auto mb-6 flex items-center justify-center"
                            style={{ background: 'linear-gradient(135deg, #e0f2fe 0%, #b3e5fc 100%)' }}>
                            <HiDocumentText className="text-4xl" style={{ color: '#0891b2' }} />
                        </div>
                        <h3 className="text-xl font-bold mb-3" style={{ color: '#be185d' }}>Historique des Soins</h3>
                        <p className="text-gray-600 mb-6">Consultez l'historique complet des patients traités</p>
                        <div className="inline-flex items-center px-6 py-3 rounded-2xl font-medium"
                            style={{ backgroundColor: '#e0f2fe', color: '#0891b2' }}>
                            🚧 Fonctionnalité en développement
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'statistics' && (
                <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-xl p-8 border border-white/20">
                    <div className="flex items-center justify-between mb-8">
                        <h2 className="text-2xl font-bold flex items-center gap-3" style={{ color: '#be185d' }}>
                            <div className="w-12 h-12 rounded-2xl flex items-center justify-center"
                                style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}>
                                <HiTrendingUp className="text-white text-xl" />
                            </div>
                            Statistiques Avancées
                        </h2>
                    </div>
                    <div className="text-center py-16">
                        <div className="w-24 h-24 rounded-full mx-auto mb-6 flex items-center justify-center"
                            style={{ background: 'linear-gradient(135deg, #dcfce7 0%, #bbf7d0 100%)' }}>
                            <HiTrendingUp className="text-4xl" style={{ color: '#059669' }} />
                        </div>
                        <h3 className="text-xl font-bold mb-3" style={{ color: '#be185d' }}>Analytics Infirmière</h3>
                        <p className="text-gray-600 mb-6">Analyses détaillées des performances et tendances</p>
                        <div className="inline-flex items-center px-6 py-3 rounded-2xl font-medium"
                            style={{ backgroundColor: '#dcfce7', color: '#059669' }}>
                            📊 Fonctionnalité en développement
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'rooms' && <RoomBedManagement />}
        </div>
    );
};

export default NurseDashboard;