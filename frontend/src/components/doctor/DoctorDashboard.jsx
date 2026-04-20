import React, { useState, useEffect } from 'react';
import { doctorAPI, visitAPI, patientMedicalAPI } from '../../services/api';
import { HiUserGroup, HiClipboardList, HiCheckCircle, HiExclamationCircle, HiBell, HiClock, HiTrendingUp, HiUser, HiDocumentText, HiCog, HiCalendar } from 'react-icons/hi';
import '../../styles/doctor-dashboard.css';

// Nouveaux composants
import NotificationCenter from '../common/NotificationCenter';
import ProfileSettings from '../common/ProfileSettings';

// Composants nécessaires
import HospitalisationManagement from './HospitalisationManagement';
import HospitalisationForm from './HospitalisationForm';
import AllergyAlerts from './AllergyAlerts';
import PatientIdentity from './PatientIdentity';
import PatientAntecedents from './PatientAntecedents';
import PatientTreatments from './PatientTreatments';
import PatientConsultations from './PatientConsultations';
import PatientVaccinations from './PatientVaccinations';
import PatientHospitalizations from './PatientHospitalizations';
import PatientDocuments from './PatientDocuments';
import MedicalHistory from './MedicalHistory';
import LabResults from './LabResults';
import MedicalCertificates from './MedicalCertificates';
import AppointmentCalendar from './AppointmentCalendar';
import AppointmentManagement from './AppointmentManagement';

// Ajout d'un composant Modal simple
function Modal({ open, onClose, title, children }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
      <div className="bg-white rounded-lg shadow-lg max-w-lg w-full p-6 relative">
        <button onClick={onClose} className="absolute top-2 right-2 text-gray-500 hover:text-gray-700 text-xl">&times;</button>
        <h3 className="text-lg font-bold mb-4">{title}</h3>
        <div className="whitespace-pre-line text-gray-800 max-h-96 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

const DoctorDashboard = () => {
    const [assignedPatients, setAssignedPatients] = useState([]);
    const [selectedPatient, setSelectedPatient] = useState(null);
    const [stats, setStats] = useState({
        monthlyConsultations: 0,
        averageConsultationTime: 0,
        commonDiagnoses: [],
        totalPendingConsultations: 0
    });
    const [consultation, setConsultation] = useState({
        diagnosis: '',
        prescription: '',
        labTests: '',
        notes: ''
    });
    const [error, setError] = useState('');
    const [showHospitalForm, setShowHospitalForm] = useState(null);
    const [hospitalForm, setHospitalForm] = useState({ service: '', bed: '', notes: '', roomId: '', bedId: '' });
    const [rooms, setRooms] = useState([]);
    const [freeBeds, setFreeBeds] = useState([]);
    const [activeTab, setActiveTab] = useState('consultation'); // 'consultation', 'hospitalisation', 'dossier', 'planning', 'appointments'
    const [selectedPatientForDossier, setSelectedPatientForDossier] = useState(null);
    const [allPatients, setAllPatients] = useState([]);
    const [loadingAllPatients, setLoadingAllPatients] = useState(false);

    const [diagnosisModal, setDiagnosisModal] = useState({ open: false, text: '' });
    const [showPrescriptionForm, setShowPrescriptionForm] = useState(false);
    const [showLaboForm, setShowLaboForm] = useState(false);
    const [hospitalisationPatient, setHospitalisationPatient] = useState(null);

    // Nouveaux états pour notifications et profil
    const [showNotifications, setShowNotifications] = useState(false);
    const [showProfileSettings, setShowProfileSettings] = useState(false);
    const [unreadNotifications, setUnreadNotifications] = useState(0);

    useEffect(() => {
        fetchAssignedPatients();
        fetchConsultationStats();
        fetchUnreadNotifications();
        // Charger les chambres et lits libres pour hospitalisation
        doctorAPI.getRooms().then(data => setRooms(data.rooms || []));
        doctorAPI.getFreeBeds().then(data => setFreeBeds(data.beds || []));
    }, []);

    // Charger tous les patients quand on accède à l'onglet dossier
    useEffect(() => {
        if (activeTab === 'dossier') {
            fetchAllPatients();
        }
    }, [activeTab, assignedPatients]);

    const fetchUnreadNotifications = async () => {
        try {
            // Pour l'instant, simuler des notifications
            // TODO: Implémenter l'API des notifications quand elle sera disponible
            setUnreadNotifications(2);
        } catch (error) {
            console.error('Erreur chargement notifications:', error);
            setUnreadNotifications(0);
        }
    };



    const fetchConsultationStats = async () => {
        const user = JSON.parse(sessionStorage.getItem('user'));
        try {
            const response = await doctorAPI.getConsultationStats(user.id);
            setStats(response.data);
        } catch (error) {
            console.error('Erreur lors du chargement des statistiques:', error);
        }
    };

    const fetchAssignedPatients = async () => {
        const user = JSON.parse(sessionStorage.getItem('user'));
        try {
            const response = await doctorAPI.getPatients(user.id);
            setAssignedPatients(response.patients);
        } catch (error) {
            console.error('Erreur lors du chargement des patients:', error);
            setError('Erreur lors du chargement des patients');
        }
    };

    const fetchAllPatients = async () => {
        setLoadingAllPatients(true);
        try {
            console.log('🔍 Chargement de TOUS les patients (consultation + hospitalisation)...');

            // 1. Récupérer TOUS les patients en consultation (pas seulement assignés au médecin)
            let allConsultationPatients = [];
            try {
                const response = await fetch('http://localhost:5000/api/patients/in-consultation', {
                    headers: {
                        'Authorization': `Bearer ${sessionStorage.getItem('token')}`,
                        'Content-Type': 'application/json'
                    }
                });

                if (response.ok) {
                    const data = await response.json();
                    allConsultationPatients = (data.patients || []).map(patient => ({
                        ...patient,
                        status: 'consultation',
                        statusLabel: 'En consultation',
                        statusColor: 'bg-blue-100 text-blue-800'
                    }));
                }
            } catch (error) {
                console.warn('⚠️ Erreur API patients en consultation, utilisation des patients assignés:', error);
                // Fallback vers les patients assignés au médecin
                allConsultationPatients = assignedPatients.map(patient => ({
                    ...patient,
                    status: 'consultation',
                    statusLabel: 'En consultation',
                    statusColor: 'bg-blue-100 text-blue-800'
                }));
            }

            // 2. Récupérer TOUS les patients hospitalisés (pas seulement du médecin)
            let allHospitalisedPatients = [];
            try {
                const response = await fetch('http://localhost:5000/api/patients/hospitalised', {
                    headers: {
                        'Authorization': `Bearer ${sessionStorage.getItem('token')}`,
                        'Content-Type': 'application/json'
                    }
                });

                if (response.ok) {
                    const data = await response.json();
                    allHospitalisedPatients = (data.patients || []).map(patient => ({
                        ...patient,
                        status: 'hospitalised',
                        statusLabel: 'Hospitalisé',
                        statusColor: 'bg-green-100 text-green-800'
                    }));
                }
            } catch (error) {
                console.warn('⚠️ Erreur API patients hospitalisés:', error);
            }

            // 3. Combiner tous les patients
            const combined = [...allConsultationPatients, ...allHospitalisedPatients];

            // 4. Supprimer les doublons basés sur l'ID patient
            const uniquePatients = combined.filter((patient, index, self) =>
                index === self.findIndex(p => p.id === patient.id)
            );

            setAllPatients(uniquePatients);
            console.log(`✅ ${uniquePatients.length} patients chargés au total:`);
            console.log(`   - ${allConsultationPatients.length} en consultation`);
            console.log(`   - ${allHospitalisedPatients.length} hospitalisés`);

        } catch (error) {
            console.error('❌ Erreur lors du chargement des patients:', error);
            setAllPatients([]);
        } finally {
            setLoadingAllPatients(false);
        }
    };

    const handlePatientSelect = async (patient) => {
        try {
            const response = await doctorAPI.getVitalSigns(patient.id);
            setSelectedPatient({
                ...patient,
                vitalSigns: response.vitalSigns
            });
            setConsultation({
                diagnosis: '',
                prescription: '',
                labTests: '',
                notes: ''
            });
            setError('');
        } catch (error) {
            if (error.response && error.response.status === 404) {
                setSelectedPatient({ ...patient, vitalSigns: null });
                setError('');
            } else {
                console.error('Erreur lors du chargement des paramètres vitaux:', error);
                setError('Erreur lors du chargement des paramètres vitaux');
            }
        }
    };

    const handleConsultationSubmit = async (e) => {
        e.preventDefault();
        if (!selectedPatient) return;

        try {
            // Appel unique à la nouvelle route full consultation
            const payload = {
                visitId: selectedPatient.visitId,
                diagnosis: consultation.diagnosis,
                notes: consultation.notes,
                prescriptionText: consultation.prescription,
                testTypes: consultation.labTests
                    ? consultation.labTests.split(',').map(t => t.trim()).filter(Boolean)
                    : undefined,
                prescriptionNotes: '', // Peut être ajouté via un champ si besoin
            };
            const consultationResponse = await doctorAPI.createFullConsultation(payload);

            if (consultationResponse.status === 'success') {
                setAssignedPatients(assignedPatients.filter(p => p.id !== selectedPatient.id));
                setSelectedPatient(null);
                setError('');
            } else {
                setError(consultationResponse.message || 'Erreur lors de la consultation');
            }
        } catch (error) {
            setError('Erreur lors de l\'enregistrement de la consultation');
            console.error('Erreur:', error);
        }
    };

    const handleDiagnosisAction = (diagnosis) => {
        // Exemple d'action : afficher une alerte ou ouvrir une modale
        alert(`Détails pour le diagnostic : ${diagnosis.name}`);
    };

    return (
        <div className="min-h-screen space-y-8" style={{background: 'linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 50%, #f0f9ff 100%)'}}>
            {/* En-tête médical vert professionnel */}
            <div className="rounded-3xl shadow-2xl p-8 text-white relative overflow-hidden" 
                 style={{background: 'linear-gradient(135deg, #065f46 0%, #047857 50%, #059669 100%)'}}>
                
                {/* Éléments décoratifs médicaux */}
                <div className="absolute top-0 right-0 w-32 h-32 rounded-full opacity-10" 
                     style={{background: 'linear-gradient(135deg, #34d399 0%, #10b981 100%)', transform: 'translate(25%, -25%)'}}></div>
                <div className="absolute bottom-0 left-0 w-24 h-24 rounded-full opacity-10" 
                     style={{background: 'linear-gradient(135deg, #60a5fa 0%, #3b82f6 100%)', transform: 'translate(-25%, 25%)'}}></div>
                <div className="absolute top-1/3 left-1/3 w-3 h-3 rounded-full opacity-20" 
                     style={{backgroundColor: '#34d399'}}></div>
                <div className="absolute bottom-1/3 right-1/3 w-2 h-2 rounded-full opacity-30" 
                     style={{backgroundColor: '#60a5fa'}}></div>
                
                <div className="relative z-10 flex items-center justify-between">
                    <div>
                        <h1 className="text-4xl font-bold mb-3 flex items-center gap-4">
                            <div className="w-16 h-16 rounded-2xl flex items-center justify-center" 
                                 style={{background: 'linear-gradient(135deg, #34d399 0%, #10b981 100%)'}}>
                                <HiClipboardList className="text-2xl text-white" />
                            </div>
                            <span>Espace Médical Af-MeD</span>
                        </h1>
                        <p className="text-xl font-medium mb-3" style={{color: '#a7f3d0'}}>
                            Bienvenue Dr. {JSON.parse(sessionStorage.getItem('user') || '{}').name || 'Médecin'}
                        </p>
                        <div className="flex items-center space-x-6">
                            <div className="flex items-center space-x-2">
                                <div className="w-2 h-2 rounded-full" style={{backgroundColor: '#34d399'}}></div>
                                <span className="text-sm" style={{color: '#d1fae5'}}>Diagnostic IA</span>
                            </div>
                            <div className="flex items-center space-x-2">
                                <div className="w-2 h-2 rounded-full" style={{backgroundColor: '#60a5fa'}}></div>
                                <span className="text-sm" style={{color: '#d1fae5'}}>Suivi Patient</span>
                            </div>
                            <div className="flex items-center space-x-2">
                                <div className="w-2 h-2 rounded-full" style={{backgroundColor: '#f59e0b'}}></div>
                                <span className="text-sm" style={{color: '#d1fae5'}}>Temps Réel</span>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        {/* Boutons notifications et profil médicaux */}
                        <div className="flex items-center gap-4">
                            <button
                                onClick={() => setShowNotifications(true)}
                                className="relative p-4 rounded-2xl font-semibold transition-all duration-300 transform hover:scale-105 text-white shadow-lg"
                                style={{background: 'rgba(255, 255, 255, 0.2)', backdropFilter: 'blur(10px)'}}
                                title="Notifications médicales"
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
                                onClick={() => setShowProfileSettings(true)}
                                className="p-4 rounded-2xl font-semibold transition-all duration-300 transform hover:scale-105 text-white shadow-lg"
                                style={{background: 'rgba(255, 255, 255, 0.2)', backdropFilter: 'blur(10px)'}}
                                title="Profil médecin"
                            >
                                <HiCog className="text-xl" />
                            </button>
                        </div>

                        <div className="hidden md:block">
                            <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 text-center">
                                <div className="text-sm text-blue-100">Aujourd'hui</div>
                                <div className="text-2xl font-bold">{new Date().toLocaleDateString('fr-FR')}</div>
                                <div className="text-sm text-blue-200">{new Date().toLocaleTimeString('fr-FR', {hour: '2-digit', minute: '2-digit'})}</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Statistiques médicales vertes */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-xl p-8 border border-white/20 relative overflow-hidden transform hover:scale-105 transition-all duration-300">
                    <div className="absolute top-0 right-0 w-20 h-20 rounded-full opacity-10" 
                         style={{background: 'linear-gradient(135deg, #34d399 0%, #10b981 100%)', transform: 'translate(25%, -25%)'}}></div>
                    <div className="relative z-10 flex items-center justify-between">
                        <div>
                            <p className="text-gray-600 text-sm font-semibold mb-2">Consultations du Mois</p>
                            <p className="text-4xl font-bold" style={{color: '#065f46'}}>{stats.monthlyConsultations}</p>
                            <div className="w-12 h-1 rounded-full mt-3" 
                                 style={{background: 'linear-gradient(90deg, #34d399 0%, #10b981 100%)'}}></div>
                        </div>
                        <div className="w-16 h-16 rounded-2xl flex items-center justify-center" 
                             style={{background: 'linear-gradient(135deg, #34d399 0%, #10b981 100%)'}}>
                            <HiUserGroup className="text-2xl text-white" />
                        </div>
                    </div>
                </div>

                <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-xl p-8 border border-white/20 relative overflow-hidden transform hover:scale-105 transition-all duration-300">
                    <div className="absolute top-0 right-0 w-20 h-20 rounded-full opacity-10" 
                         style={{background: 'linear-gradient(135deg, #60a5fa 0%, #3b82f6 100%)', transform: 'translate(25%, -25%)'}}></div>
                    <div className="relative z-10 flex items-center justify-between">
                        <div>
                            <p className="text-gray-600 text-sm font-semibold mb-2">Temps Moyen</p>
                            <p className="text-4xl font-bold" style={{color: '#065f46'}}>{stats.averageConsultationTime} <span className="text-xl">min</span></p>
                            <div className="w-12 h-1 rounded-full mt-3" 
                                 style={{background: 'linear-gradient(90deg, #60a5fa 0%, #3b82f6 100%)'}}></div>
                        </div>
                        <div className="w-16 h-16 rounded-2xl flex items-center justify-center" 
                             style={{background: 'linear-gradient(135deg, #60a5fa 0%, #3b82f6 100%)'}}>
                            <HiClock className="text-2xl text-white" />
                        </div>
                    </div>
                </div>

                <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-xl p-8 border border-white/20 relative overflow-hidden transform hover:scale-105 transition-all duration-300">
                    <div className="absolute top-0 right-0 w-20 h-20 rounded-full opacity-10" 
                         style={{background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', transform: 'translate(25%, -25%)'}}></div>
                    <div className="relative z-10 flex items-center justify-between">
                        <div>
                            <p className="text-gray-600 text-sm font-semibold mb-2">En Attente</p>
                            <p className="text-4xl font-bold" style={{color: '#065f46'}}>{stats.totalPendingConsultations}</p>
                            <div className="w-12 h-1 rounded-full mt-3" 
                                 style={{background: 'linear-gradient(90deg, #f59e0b 0%, #d97706 100%)'}}></div>
                        </div>
                        <div className="w-16 h-16 rounded-2xl flex items-center justify-center" 
                             style={{background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)'}}>
                            <HiExclamationCircle className="text-2xl text-white" />
                        </div>
                    </div>
                </div>

                <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-xl p-8 border border-white/20 relative overflow-hidden transform hover:scale-105 transition-all duration-300">
                    <div className="absolute top-0 right-0 w-20 h-20 rounded-full opacity-10" 
                         style={{background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)', transform: 'translate(25%, -25%)'}}></div>
                    <div className="relative z-10 flex items-center justify-between">
                        <div>
                            <p className="text-gray-600 text-sm font-semibold mb-2">Diagnostics IA</p>
                            <p className="text-4xl font-bold" style={{color: '#065f46'}}>{Math.floor(stats.monthlyConsultations * 0.8)}</p>
                            <div className="w-12 h-1 rounded-full mt-3" 
                                 style={{background: 'linear-gradient(90deg, #8b5cf6 0%, #7c3aed 100%)'}}></div>
                        </div>
                        <div className="w-16 h-16 rounded-2xl flex items-center justify-center" 
                             style={{background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)'}}>
                            <HiTrendingUp className="text-2xl text-white" />
                        </div>
                    </div>
                </div>
            </div>

            {selectedPatient && (
                <>
                    {selectedPatient.preliminaryDiagnosis && (
                        <PreliminaryDiagnosisEditor
                            diagnosis={selectedPatient.preliminaryDiagnosis}
                            visitId={selectedPatient.visitId}
                            onUpdate={updated => {
                                setSelectedPatient(prev => ({
                                    ...prev,
                                    preliminaryDiagnosis: updated
                                }));
                            }}
                        />
                    )}
                    {/* Affichage et modification des paramètres vitaux */}
                    {selectedPatient.vitalSigns ? (
                        <VitalSignsEditor
                            vitalSigns={selectedPatient.vitalSigns}
                            visitId={selectedPatient.visitId}
                            onUpdate={updated => {
                                setSelectedPatient(prev => ({
                                    ...prev,
                                    vitalSigns: updated
                                }));
                            }}
                        />
                    ) : (
                        <div className="mb-6 p-4 bg-yellow-50 rounded border border-yellow-200 text-yellow-800">
                            Aucun paramètre vital enregistré pour cette visite.
                        </div>
                    )}

                    <div className="bg-white rounded-2xl shadow-xl p-8 border-l-4 border-blue-500">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                                🩺 Consultation en cours
                            </h3>
                            <div className="bg-blue-50 px-3 py-1 rounded-lg">
                                <span className="text-blue-600 font-medium text-sm">Patient: {selectedPatient.name}</span>
                            </div>
                        </div>

                        <form onSubmit={handleConsultationSubmit} className="space-y-6">
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        📋 Diagnostic médical
                                    </label>
                                    <textarea
                                        value={consultation.diagnosis}
                                        onChange={(e) => setConsultation({...consultation, diagnosis: e.target.value})}
                                        className="w-full rounded-xl border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 transition-all duration-200"
                                        rows="4"
                                        placeholder="Saisissez le diagnostic médical..."
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        📝 Notes additionnelles
                                    </label>
                                    <textarea
                                        value={consultation.notes}
                                        onChange={(e) => setConsultation({...consultation, notes: e.target.value})}
                                        className="w-full rounded-xl border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 transition-all duration-200"
                                        rows="4"
                                        placeholder="Observations, recommandations..."
                                    />
                                </div>
                            </div>

                            <div className="flex justify-end space-x-4 pt-4 border-t border-gray-200">
                                <button
                                    type="button"
                                    onClick={() => setSelectedPatient(null)}
                                    className="px-6 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-all duration-200 font-medium"
                                >
                                    ❌ Annuler
                                </button>
                                <button
                                    type="submit"
                                    className="px-8 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl hover:from-green-600 hover:to-green-700 transition-all duration-200 transform hover:scale-105 shadow-lg font-medium"
                                >
                                    ✅ Terminer la consultation
                                </button>
                            </div>
                        </form>
                    </div>
                </>
            )}

            {/* Navigation médicale moderne */}
            <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-xl p-4 border border-white/20">
                <div className="flex space-x-3 overflow-x-auto">
                    <button
                        onClick={() => setActiveTab('consultation')}
                        className={`px-8 py-4 rounded-2xl font-bold transition-all duration-300 flex items-center gap-3 whitespace-nowrap transform hover:scale-105 shadow-lg ${
                            activeTab === 'consultation'
                                ? 'text-white'
                                : 'text-gray-600 hover:text-white'
                        }`}
                        style={{
                            background: activeTab === 'consultation' 
                                ? 'linear-gradient(135deg, #34d399 0%, #10b981 100%)' 
                                : activeTab !== 'consultation' ? 'rgba(52, 211, 153, 0.1)' : undefined
                        }}
                    >
                        <HiUserGroup className="text-xl" />
                        <span>Consultations</span>
                        {assignedPatients.length > 0 && (
                            <span className={`px-3 py-1 rounded-full text-sm font-bold ${
                                activeTab === 'consultation' ? 'bg-white/20 text-white' : 'bg-green-100 text-green-700'
                            }`}>
                                {assignedPatients.length}
                            </span>
                        )}
                    </button>
                    
                    <button
                        onClick={() => setActiveTab('hospitalisation')}
                        className={`px-8 py-4 rounded-2xl font-bold transition-all duration-300 flex items-center gap-3 whitespace-nowrap transform hover:scale-105 shadow-lg ${
                            activeTab === 'hospitalisation'
                                ? 'text-white'
                                : 'text-gray-600 hover:text-white'
                        }`}
                        style={{
                            background: activeTab === 'hospitalisation' 
                                ? 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)' 
                                : activeTab !== 'hospitalisation' ? 'rgba(139, 92, 246, 0.1)' : undefined
                        }}
                    >
                        <HiClipboardList className="text-xl" />
                        <span>Hospitalisations</span>
                    </button>

                    <button
                        onClick={() => setActiveTab('planning')}
                        className={`px-8 py-4 rounded-2xl font-bold transition-all duration-300 flex items-center gap-3 whitespace-nowrap transform hover:scale-105 shadow-lg ${
                            activeTab === 'planning'
                                ? 'text-white'
                                : 'text-gray-600 hover:text-white'
                        }`}
                        style={{
                            background: activeTab === 'planning' 
                                ? 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)' 
                                : activeTab !== 'planning' ? 'rgba(245, 158, 11, 0.1)' : undefined
                        }}
                    >
                        <HiClock className="text-xl" />
                        <span>Planning</span>
                    </button>

                    <button
                        onClick={() => setActiveTab('appointments')}
                        className={`px-8 py-4 rounded-2xl font-bold transition-all duration-300 flex items-center gap-3 whitespace-nowrap transform hover:scale-105 shadow-lg ${
                            activeTab === 'appointments'
                                ? 'text-white'
                                : 'text-gray-600 hover:text-white'
                        }`}
                        style={{
                            background: activeTab === 'appointments' 
                                ? 'linear-gradient(135deg, #60a5fa 0%, #3b82f6 100%)' 
                                : activeTab !== 'appointments' ? 'rgba(96, 165, 250, 0.1)' : undefined
                        }}
                    >
                        <HiCalendar className="text-xl" />
                        <span>Rendez-vous</span>
                    </button>

                    <button
                        onClick={() => setActiveTab('dossier')}
                        className={`px-8 py-4 rounded-2xl font-bold transition-all duration-300 flex items-center gap-3 whitespace-nowrap transform hover:scale-105 shadow-lg ${
                            activeTab === 'dossier'
                                ? 'bg-gradient-to-r from-teal-500 to-teal-600 text-white shadow-lg transform scale-105'
                                : 'text-gray-600 hover:bg-teal-50 hover:text-teal-600'
                        }`}
                    >
                        <HiUser className="text-lg" />
                        Dossier Patient
                    </button>
                </div>
            </div>

            {/* Contenu des onglets */}
            {activeTab === 'consultation' && (
                <section className="bg-white rounded-2xl shadow-xl p-8">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
                            <div className="p-2 bg-blue-100 rounded-lg">
                                <HiUserGroup className="text-blue-600 text-xl" />
                            </div>
                            Patients en attente de consultation
                        </h2>
                        {assignedPatients.length > 0 && (
                            <div className="bg-blue-50 px-4 py-2 rounded-lg">
                                <span className="text-blue-600 font-medium">{assignedPatients.length} patient(s) en attente</span>
                            </div>
                        )}
                    </div>

                    {error && (
                        <div className="bg-red-50 border-l-4 border-red-400 p-4 mb-6 rounded-lg">
                            <div className="flex">
                                <div className="ml-3">
                                    <p className="text-red-700">{error}</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {assignedPatients.length === 0 ? (
                        <div className="text-center py-16">
                            <div className="mx-auto w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                                <HiUserGroup className="text-gray-400 text-4xl" />
                            </div>
                            <h3 className="text-lg font-medium text-gray-900 mb-2">Aucun patient en attente</h3>
                            <p className="text-gray-500">Tous les patients ont été consultés pour le moment.</p>
                        </div>
                    ) : (
                        <div className="overflow-hidden rounded-xl border border-gray-200">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                                    <tr>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Patient</th>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Informations</th>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Contact</th>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Service</th>
                                        <th className="px-6 py-4 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-100">
                                    {assignedPatients.map((patient, index) => (
                                        <tr key={patient.id} className="hover:bg-blue-50 transition-colors duration-150">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center">
                                                    <div className="flex-shrink-0 h-12 w-12">
                                                        <div className="h-12 w-12 rounded-full bg-gradient-to-r from-blue-400 to-blue-600 flex items-center justify-center">
                                                            <span className="text-white font-bold text-lg">
                                                                {patient.name?.charAt(0)?.toUpperCase() || 'P'}
                                                            </span>
                                                        </div>
                                                    </div>
                                                    <div className="ml-4">
                                                        <div className="text-sm font-bold text-gray-900">{patient.name}</div>
                                                        <div className="text-sm text-gray-500">#{patient.patientNumber || patient.patientId}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="text-sm text-gray-900">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                                            patient.gender === 'male' ? 'bg-blue-100 text-blue-800' :
                                                            patient.gender === 'female' ? 'bg-pink-100 text-pink-800' :
                                                            'bg-gray-100 text-gray-800'
                                                        }`}>
                                                            {patient.gender === 'male' ? '👨' : patient.gender === 'female' ? '👩' : '👤'}
                                                            {patient.gender || 'Non spécifié'}
                                                        </span>
                                                    </div>
                                                    <div className="text-xs text-gray-500">
                                                        Né(e) le {patient.dateOfBirth ? new Date(patient.dateOfBirth).toLocaleDateString('fr-FR') : 'Non spécifié'}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="text-sm text-gray-900">
                                                    <div className="mb-1">📞 {patient.phone || 'Non renseigné'}</div>
                                                    <div className="text-xs text-gray-500">📧 {patient.email || 'Non renseigné'}</div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="inline-flex px-3 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                                                    {patient.serviceName || patient.service_name || 'Service général'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                <div className="flex flex-col gap-2">
                                                    <button
                                                        onClick={() => handlePatientSelect(patient)}
                                                        className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-4 py-2 rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all duration-200 transform hover:scale-105 shadow-md text-sm font-medium"
                                                    >
                                                        🩺 Consulter
                                                    </button>
                                                    <button
                                                        onClick={() => setHospitalisationPatient(patient)}
                                                        className="bg-gradient-to-r from-purple-500 to-purple-600 text-white px-4 py-2 rounded-lg hover:from-purple-600 hover:to-purple-700 transition-all duration-200 transform hover:scale-105 shadow-md text-sm font-medium"
                                                    >
                                                        🏥 Hospitaliser
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            )}

            {activeTab === 'hospitalisation' && (
                <HospitalisationManagement statusFilter="active" />
            )}





            {hospitalisationPatient && (
                <div className="fixed inset-0 z-50 overflow-y-auto">
                    <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center">
                        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
                        <HospitalisationForm
                            patient={hospitalisationPatient}
                            onClose={() => {
                                setHospitalisationPatient(null);
                                console.log('Fermeture du modal'); // Pour debug
                            }}
                            onSuccess={() => {
                                setActiveTab('hospitalisation');
                                setHospitalisationPatient(null);
                            }}
                        />
                    </div>
                </div>
            )}

            {/* Onglet Planning */}
            {activeTab === 'planning' && (
                <section className="bg-white rounded-2xl shadow-xl p-8">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
                            <div className="p-2 bg-orange-100 rounded-lg">
                                <HiClock className="text-orange-600 text-xl" />
                            </div>
                            Planning des Rendez-vous
                        </h2>
                    </div>
                    <AppointmentCalendar />
                </section>
            )}

            {/* Onglet Rendez-vous Global */}
            {activeTab === 'appointments' && (
                <section className="space-y-6">
                    <AppointmentManagement />
                </section>
            )}

            {/* Onglet Dossier Patient */}
            {activeTab === 'dossier' && (
                <section className="bg-white rounded-2xl shadow-xl p-8">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
                            <div className="p-2 bg-teal-100 rounded-lg">
                                <HiUser className="text-teal-600 text-xl" />
                            </div>
                            Dossier Patient Complet
                        </h2>

                        {/* Sélecteur de patient */}
                        <div className="flex items-center gap-4">
                            {loadingAllPatients ? (
                                <div className="flex items-center gap-2 text-gray-600">
                                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-teal-500"></div>
                                    <span>Chargement des patients...</span>
                                </div>
                            ) : (
                                <select
                                    value={selectedPatientForDossier?.id || ''}
                                    onChange={async (e) => {
                                        const patientId = e.target.value;
                                        if (patientId) {
                                            try {
                                                // Récupérer les informations complètes du patient
                                                const response = await patientMedicalAPI.getCompletePatientInfo(patientId);
                                                if (response.status === 'success') {
                                                    setSelectedPatientForDossier(response.patient);
                                                } else {
                                                    // Fallback vers les données existantes
                                                    const patient = allPatients.find(p => p.id.toString() === patientId);
                                                    setSelectedPatientForDossier(patient);
                                                }
                                            } catch (error) {
                                                console.error('Erreur chargement patient:', error);
                                                // Fallback vers les données existantes
                                                const patient = allPatients.find(p => p.id.toString() === patientId);
                                                setSelectedPatientForDossier(patient);
                                            }
                                        } else {
                                            setSelectedPatientForDossier(null);
                                        }
                                    }}
                                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent min-w-80"
                                >
                                    <option value="">Sélectionner un patient</option>
                                    {allPatients.map(patient => (
                                        <option key={`${patient.id}-${patient.status}`} value={patient.id}>
                                            {patient.name} - #{patient.patientNumber || patient.patientId} ({patient.statusLabel})
                                        </option>
                                    ))}
                                </select>
                            )}

                            {/* Statistiques rapides */}
                            <div className="flex items-center gap-4 text-sm">
                                <div className="flex items-center gap-1">
                                    <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                                    <span className="text-gray-600">
                                        {allPatients.filter(p => p.status === 'consultation').length} en consultation
                                    </span>
                                </div>
                                <div className="flex items-center gap-1">
                                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                                    <span className="text-gray-600">
                                        {allPatients.filter(p => p.status === 'hospitalised').length} hospitalisés
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {selectedPatientForDossier ? (
                        <div className="space-y-8">
                            {/* Informations patient */}
                            <div className="bg-gradient-to-r from-teal-50 to-blue-50 p-6 rounded-xl border border-teal-200">
                                <h3 className="text-lg font-bold text-teal-800 mb-4 flex items-center gap-2">
                                    👤 Informations Patient
                                </h3>
                                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                                    <div>
                                        <span className="text-sm text-teal-600 font-medium">Nom :</span>
                                        <div className="font-bold text-gray-800">{selectedPatientForDossier.name}</div>
                                    </div>
                                    <div>
                                        <span className="text-sm text-teal-600 font-medium">N° Patient :</span>
                                        <div className="font-bold text-gray-800">#{selectedPatientForDossier.patientNumber || selectedPatientForDossier.patientId}</div>
                                    </div>
                                    <div>
                                        <span className="text-sm text-teal-600 font-medium">Âge :</span>
                                        <div className="font-bold text-gray-800">
                                            {selectedPatientForDossier.dateOfBirth
                                                ? `${Math.floor((new Date() - new Date(selectedPatientForDossier.dateOfBirth)) / (365.25 * 24 * 60 * 60 * 1000))} ans`
                                                : 'Non spécifié'
                                            }
                                        </div>
                                    </div>
                                    <div>
                                        <span className="text-sm text-teal-600 font-medium">Genre :</span>
                                        <div className="font-bold text-gray-800">{selectedPatientForDossier.gender || 'Non spécifié'}</div>
                                    </div>
                                    <div>
                                        <span className="text-sm text-teal-600 font-medium">Statut :</span>
                                        <div className="flex items-center gap-2">
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${selectedPatientForDossier.statusColor || 'bg-gray-100 text-gray-800'}`}>
                                                {selectedPatientForDossier.statusLabel || 'Non défini'}
                                            </span>
                                        </div>
                                    </div>
                                    <div>
                                        <span className="text-sm text-teal-600 font-medium">Médecin :</span>
                                        <div className="font-bold text-gray-800">
                                            {selectedPatientForDossier.doctorName || 'Non assigné'}
                                        </div>
                                    </div>
                                </div>

                                {/* Informations supplémentaires selon le statut */}
                                {selectedPatientForDossier.status === 'hospitalised' && selectedPatientForDossier.service && (
                                    <div className="mt-4 p-3 bg-green-50 rounded-lg border border-green-200">
                                        <div className="flex items-center gap-4 text-sm">
                                            <div>
                                                <span className="text-green-700 font-medium">Service :</span>
                                                <span className="ml-1 text-green-800 font-semibold">{selectedPatientForDossier.service}</span>
                                            </div>
                                            {selectedPatientForDossier.admissionDate && (
                                                <div>
                                                    <span className="text-green-700 font-medium">Admission :</span>
                                                    <span className="ml-1 text-green-800">
                                                        {new Date(selectedPatientForDossier.admissionDate).toLocaleDateString('fr-FR')}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {selectedPatientForDossier.status === 'consultation' && selectedPatientForDossier.visitDate && (
                                    <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                                        <div className="flex items-center gap-4 text-sm">
                                            <div>
                                                <span className="text-blue-700 font-medium">Consultation depuis :</span>
                                                <span className="ml-1 text-blue-800">
                                                    {new Date(selectedPatientForDossier.visitDate).toLocaleDateString('fr-FR')} à {new Date(selectedPatientForDossier.visitDate).toLocaleTimeString('fr-FR', {hour: '2-digit', minute: '2-digit'})}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Onglets du dossier */}
                            <div className="border-b border-gray-200">
                                <nav className="-mb-px flex space-x-8">
                                    {[
                                        { id: 'identity', label: 'Identité', icon: '👤' },
                                        { id: 'allergies', label: 'Allergies', icon: '🚨' },
                                        { id: 'antecedents', label: 'Antécédents', icon: '📚' },
                                        { id: 'treatments', label: 'Traitements', icon: '💊' },
                                        { id: 'consultations', label: 'Consultations', icon: '👨‍⚕️' },
                                        { id: 'results', label: 'Examens', icon: '🧪' },
                                        { id: 'vaccinations', label: 'Vaccins', icon: '💉' },
                                        { id: 'hospitalizations', label: 'Hospitalisations', icon: '🏥' },
                                        { id: 'documents', label: 'Documents', icon: '📄' }
                                    ].map(tab => (
                                        <button
                                            key={tab.id}
                                            onClick={() => setSelectedPatientForDossier({...selectedPatientForDossier, activeSubTab: tab.id})}
                                            className={`py-2 px-4 border-b-2 font-medium text-sm flex items-center gap-2 ${
                                                (selectedPatientForDossier.activeSubTab || 'identity') === tab.id
                                                    ? 'border-teal-500 text-teal-600'
                                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                            }`}
                                        >
                                            <span>{tab.icon}</span>
                                            {tab.label}
                                        </button>
                                    ))}
                                </nav>
                            </div>

                            {/* Contenu des sous-onglets */}
                            <div className="mt-6">
                                {(!selectedPatientForDossier.activeSubTab || selectedPatientForDossier.activeSubTab === 'identity') && (
                                    <PatientIdentity
                                        patient={selectedPatientForDossier}
                                        onUpdate={(updatedPatient) => setSelectedPatientForDossier(updatedPatient)}
                                    />
                                )}

                                {selectedPatientForDossier.activeSubTab === 'allergies' && (
                                    <AllergyAlerts
                                        patient={selectedPatientForDossier}
                                        onUpdate={(updatedPatient) => setSelectedPatientForDossier(updatedPatient)}
                                    />
                                )}

                                {selectedPatientForDossier.activeSubTab === 'antecedents' && (
                                    <PatientAntecedents
                                        patient={selectedPatientForDossier}
                                    />
                                )}

                                {selectedPatientForDossier.activeSubTab === 'treatments' && (
                                    <PatientTreatments
                                        patient={selectedPatientForDossier}
                                    />
                                )}

                                {selectedPatientForDossier.activeSubTab === 'consultations' && (
                                    <PatientConsultations
                                        patient={selectedPatientForDossier}
                                    />
                                )}

                                {selectedPatientForDossier.activeSubTab === 'results' && (
                                    <div className="bg-white p-6 rounded-lg border border-gray-200">
                                        <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                            <span className="text-2xl">🧪</span>
                                            Résultats d'Examens et Analyses
                                        </h4>
                                        <div className="space-y-4">
                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                                    <h5 className="font-medium text-blue-900 mb-2">Analyses de sang</h5>
                                                    <p className="text-sm text-blue-700">Dernière: 15/06/2025</p>
                                                    <p className="text-xs text-blue-600">Hémoglobine: 12.5 g/dL</p>
                                                </div>
                                                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                                                    <h5 className="font-medium text-green-900 mb-2">Radiologie</h5>
                                                    <p className="text-sm text-green-700">Dernière: 10/06/2025</p>
                                                    <p className="text-xs text-green-600">Radio thorax: Normal</p>
                                                </div>
                                                <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                                                    <h5 className="font-medium text-purple-900 mb-2">Cardiologie</h5>
                                                    <p className="text-sm text-purple-700">Dernière: 05/06/2025</p>
                                                    <p className="text-xs text-purple-600">ECG: Rythme sinusal</p>
                                                </div>
                                            </div>
                                            <div className="text-center py-4">
                                                <button className="px-4 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700">
                                                    Voir tous les résultats
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {selectedPatientForDossier.activeSubTab === 'vaccinations' && (
                                    <PatientVaccinations
                                        patient={selectedPatientForDossier}
                                    />
                                )}

                                {selectedPatientForDossier.activeSubTab === 'hospitalizations' && (
                                    <PatientHospitalizations
                                        patient={selectedPatientForDossier}
                                    />
                                )}

                                {selectedPatientForDossier.activeSubTab === 'documents' && (
                                    <PatientDocuments
                                        patient={selectedPatientForDossier}
                                    />
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="text-center py-16">
                            <div className="mx-auto w-24 h-24 bg-teal-100 rounded-full flex items-center justify-center mb-4">
                                <HiUser className="text-teal-500 text-4xl" />
                            </div>
                            <h3 className="text-lg font-medium text-gray-900 mb-2">Sélectionnez un patient</h3>
                            <p className="text-gray-500 mb-4">
                                Choisissez un patient parmi <strong>TOUS</strong> ceux actuellement en consultation ou hospitalisés dans l'établissement pour accéder à son dossier médical complet.
                            </p>

                            {/* Statistiques des patients disponibles */}
                            <div className="flex justify-center gap-6 text-sm">
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                                    <span className="text-gray-600">
                                        {allPatients.filter(p => p.status === 'consultation').length} patients en consultation
                                    </span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                                    <span className="text-gray-600">
                                        {allPatients.filter(p => p.status === 'hospitalised').length} patients hospitalisés
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}
                </section>
            )}

            {/* Composants modaux */}
            <NotificationCenter
                isOpen={showNotifications}
                onClose={() => {
                    setShowNotifications(false);
                    fetchUnreadNotifications(); // Rafraîchir le compteur
                }}
            />

            <ProfileSettings
                isOpen={showProfileSettings}
                onClose={() => setShowProfileSettings(false)}
            />
        </div>
    );
};

export default DoctorDashboard;

// Ajout du composant d'édition du diagnostic préliminaire
function PreliminaryDiagnosisEditor({ diagnosis, visitId, onUpdate }) {
    const [form, setForm] = React.useState({
        symptoms: diagnosis.symptoms || '',
        preliminaryDiagnosis: diagnosis.diagnosis || '',
        notes: diagnosis.notes || ''
    });
    const [editMode, setEditMode] = React.useState(false);
    const [loading, setLoading] = React.useState(false);
    const [error, setError] = React.useState('');
    const [success, setSuccess] = React.useState('');

    const handleChange = e => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async e => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess('');
        try {
            // Appel API à créer côté backend
            const res = await window.fetch(
                `http://localhost:5000/api/preliminary_diagnosis/${visitId}`,
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${sessionStorage.getItem('token')}`
                    },
                    body: JSON.stringify(form)
                }
            );
            const data = await res.json();
            if (res.ok && data.status === 'success') {
                setSuccess('Diagnostic préliminaire mis à jour.');
                setEditMode(false);
                onUpdate({
                    ...diagnosis,
                    symptoms: form.symptoms,
                    diagnosis: form.preliminaryDiagnosis,
                    notes: form.notes
                });
            } else {
                setError(data.message || 'Erreur lors de la mise à jour');
            }
        } catch (err) {
            setError('Erreur réseau');
        } finally {
            setLoading(false);
        }
    };

    if (!editMode) {
        return (
            <div className="mb-6 p-6 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-2xl border-l-4 border-yellow-400 shadow-lg">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-yellow-800 text-lg flex items-center gap-2">
                        🩺 Diagnostic préliminaire (infirmier)
                    </h3>
                    <button
                        className="px-4 py-2 bg-gradient-to-r from-yellow-500 to-yellow-600 text-white rounded-lg hover:from-yellow-600 hover:to-yellow-700 transition-all duration-200 transform hover:scale-105 shadow-md font-medium"
                        onClick={() => setEditMode(true)}
                    >
                        ✏️ Modifier
                    </button>
                </div>
                <div className="space-y-3">
                    <div className="bg-white/60 p-3 rounded-lg">
                        <span className="font-semibold text-yellow-800">🔍 Symptômes :</span>
                        <p className="text-gray-700 mt-1">{diagnosis.symptoms}</p>
                    </div>
                    <div className="bg-white/60 p-3 rounded-lg">
                        <span className="font-semibold text-yellow-800">📋 Diagnostic :</span>
                        <p className="text-gray-700 mt-1">{diagnosis.diagnosis}</p>
                    </div>
                    {diagnosis.notes && (
                        <div className="bg-white/60 p-3 rounded-lg">
                            <span className="font-semibold text-yellow-800">📝 Notes :</span>
                            <p className="text-gray-700 mt-1">{diagnosis.notes}</p>
                        </div>
                    )}
                    {diagnosis.nurseName && (
                        <div className="text-sm text-yellow-700 mt-3 bg-white/40 p-2 rounded-lg">
                            👩‍⚕️ Infirmier(ère) : <span className="font-medium">{diagnosis.nurseName}</span>
                        </div>
                    )}
                </div>
            </div>
        );
    }
    return (
        <form onSubmit={handleSubmit} className="mb-6 p-4 bg-yellow-50 rounded border border-yellow-200 space-y-3">
            <h3 className="font-medium text-yellow-700 mb-2">Modifier le diagnostic préliminaire</h3>
            {error && <div className="text-red-600">{error}</div>}
            {success && <div className="text-green-600">{success}</div>}
            <div>
                <label className="block text-sm font-medium">Symptômes</label>
                <textarea name="symptoms" value={form.symptoms} onChange={handleChange} className="w-full rounded border p-2" rows={2} required />
            </div>
            <div>
                <label className="block text-sm font-medium">Diagnostic</label>
                <textarea name="preliminaryDiagnosis" value={form.preliminaryDiagnosis} onChange={handleChange} className="w-full rounded border p-2" rows={2} required />
            </div>
            <div>
                <label className="block text-sm font-medium">Notes</label>
                <textarea name="notes" value={form.notes} onChange={handleChange} className="w-full rounded border p-2" rows={2} />
            </div>
            <div className="flex gap-2">
                <button type="button" className="px-4 py-2 bg-gray-400 text-white rounded" onClick={() => setEditMode(false)} disabled={loading}>Annuler</button>
                <button type="submit" className="px-4 py-2 bg-yellow-600 text-white rounded" disabled={loading}>{loading ? 'Enregistrement...' : 'Enregistrer'}</button>
            </div>
        </form>
    );
}

// Ajout du composant d'édition des paramètres vitaux
function VitalSignsEditor({ vitalSigns, visitId, onUpdate }) {
    const [form, setForm] = React.useState({
        temperature: vitalSigns.temperature || '',
        bloodPressure: vitalSigns.bloodPressure || '',
        heartRate: vitalSigns.heartRate || '',
        respiratoryRate: vitalSigns.respiratoryRate || '',
        weight: vitalSigns.weight || '',
        height: vitalSigns.height || ''
    });
    const [editMode, setEditMode] = React.useState(false);
    const [loading, setLoading] = React.useState(false);
    const [error, setError] = React.useState('');
    const [success, setSuccess] = React.useState('');

    const handleChange = e => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async e => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess('');
        try {
            // Appel API à créer côté backend
            const res = await window.fetch(
                `http://localhost:5000/api/vitals/${visitId}`,
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${sessionStorage.getItem('token')}`
                    },
                    body: JSON.stringify(form)
                }
            );
            const data = await res.json();
            if (res.ok && data.status === 'success') {
                setSuccess('Paramètres vitaux mis à jour.');
                setEditMode(false);
                onUpdate({ ...form });
            } else {
                setError(data.message || 'Erreur lors de la mise à jour');
            }
        } catch (err) {
            setError('Erreur réseau');
        } finally {
            setLoading(false);
        }
    };

    if (!editMode) {
        return (
            <div className="mb-6 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl border-l-4 border-blue-400 shadow-lg">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-blue-800 text-lg flex items-center gap-2">
                        💓 Paramètres vitaux
                    </h3>
                    <button
                        className="px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all duration-200 transform hover:scale-105 shadow-md font-medium"
                        onClick={() => setEditMode(true)}
                    >
                        ✏️ Modifier
                    </button>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    <div className="bg-white/60 p-3 rounded-lg text-center">
                        <div className="text-2xl mb-1">🌡️</div>
                        <div className="text-sm text-blue-600 font-medium">Température</div>
                        <div className="text-lg font-bold text-blue-800">{vitalSigns.temperature}°C</div>
                    </div>
                    <div className="bg-white/60 p-3 rounded-lg text-center">
                        <div className="text-2xl mb-1">🩸</div>
                        <div className="text-sm text-blue-600 font-medium">Tension</div>
                        <div className="text-lg font-bold text-blue-800">{vitalSigns.bloodPressure}</div>
                    </div>
                    <div className="bg-white/60 p-3 rounded-lg text-center">
                        <div className="text-2xl mb-1">💓</div>
                        <div className="text-sm text-blue-600 font-medium">Fréq. cardiaque</div>
                        <div className="text-lg font-bold text-blue-800">{vitalSigns.heartRate} bpm</div>
                    </div>
                    <div className="bg-white/60 p-3 rounded-lg text-center">
                        <div className="text-2xl mb-1">🫁</div>
                        <div className="text-sm text-blue-600 font-medium">Fréq. respiratoire</div>
                        <div className="text-lg font-bold text-blue-800">{vitalSigns.respiratoryRate}</div>
                    </div>
                    <div className="bg-white/60 p-3 rounded-lg text-center">
                        <div className="text-2xl mb-1">⚖️</div>
                        <div className="text-sm text-blue-600 font-medium">Poids</div>
                        <div className="text-lg font-bold text-blue-800">{vitalSigns.weight} kg</div>
                    </div>
                    <div className="bg-white/60 p-3 rounded-lg text-center">
                        <div className="text-2xl mb-1">📏</div>
                        <div className="text-sm text-blue-600 font-medium">Taille</div>
                        <div className="text-lg font-bold text-blue-800">{vitalSigns.height} cm</div>
                    </div>
                </div>
            </div>
        );
    }
    return (
        <form onSubmit={handleSubmit} className="mb-6 p-4 bg-blue-50 rounded border border-blue-200 space-y-3">
            <h3 className="font-medium text-blue-700 mb-2">Modifier les paramètres vitaux</h3>
            {error && <div className="text-red-600">{error}</div>}
            {success && <div className="text-green-600">{success}</div>}
            <div>
                <label className="block text-sm font-medium">Température (°C)</label>
                <input type="number" step="0.1" name="temperature" value={form.temperature} onChange={handleChange} className="w-full rounded border p-2" required />
            </div>
            <div>
                <label className="block text-sm font-medium">Tension</label>
                <input type="text" name="bloodPressure" value={form.bloodPressure} onChange={handleChange} className="w-full rounded border p-2" required />
            </div>
            <div>
                <label className="block text-sm font-medium">Fréquence cardiaque (bpm)</label>
                <input type="number" name="heartRate" value={form.heartRate} onChange={handleChange} className="w-full rounded border p-2" required />
            </div>
            <div>
                <label className="block text-sm font-medium">Fréquence respiratoire</label>
                <input type="number" name="respiratoryRate" value={form.respiratoryRate} onChange={handleChange} className="w-full rounded border p-2" required />
            </div>
            <div>
                <label className="block text-sm font-medium">Poids (kg)</label>
                <input type="number" step="0.01" name="weight" value={form.weight} onChange={handleChange} className="w-full rounded border p-2" required />
            </div>
            <div>
                <label className="block text-sm font-medium">Taille (cm)</label>
                <input type="number" name="height" value={form.height} onChange={handleChange} className="w-full rounded border p-2" required />
            </div>
            <div className="flex gap-2">
                <button type="button" className="px-4 py-2 bg-gray-400 text-white rounded" onClick={() => setEditMode(false)} disabled={loading}>Annuler</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded" disabled={loading}>{loading ? 'Enregistrement...' : 'Enregistrer'}</button>
            </div>
        </form>
    );
}

