import React, { useState, useEffect } from 'react';
import { secretaryAPI } from '../../services/api';
import { toast } from 'react-toastify';
import {
    HiUserAdd,
    HiClipboardList,
    HiSearch,
    HiEye,
    HiPencil,
    HiPrinter,
    HiX,
    HiCheck,
    HiExclamation,
    HiCash,
    HiFilter,
    HiDownload,
    HiRefresh,
    HiCurrencyDollar,
    HiUser,
    HiHeart,
    HiClipboard,
    HiBeaker,
    HiClipboardCheck
} from 'react-icons/hi';
import EditPatientModal from './EditPatientModal';

const PatientManagement = () => {
    const [patients, setPatients] = useState([]);
    const [admittedPatients, setAdmittedPatients] = useState([]);
    const [services, setServices] = useState([]);
    const [newPatient, setNewPatient] = useState({
        name: '', dateOfBirth: '', gender: '', email: '', phone: '',
        address: '', bloodGroup: '', emergencyContactName: '',
        emergencyContactPhone: '', serviceId: ''
    });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [activeTab, setActiveTab] = useState('register');

    // États pour la recherche et les filtres
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [dateFilter, setDateFilter] = useState('');
    const [serviceFilter, setServiceFilter] = useState('');

    // États pour les modals
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [registeredPatient, setRegisteredPatient] = useState(null);
    const [selectedPatient, setSelectedPatient] = useState(null);
    const [showPatientModal, setShowPatientModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showAdmissionModal, setShowAdmissionModal] = useState(false);
    const [patientToAdmit, setPatientToAdmit] = useState(null);

    // États pour les onglets du modal patient
    const [activeModalTab, setActiveModalTab] = useState('informations');
    const [medicalData, setMedicalData] = useState(null);
    const [paymentData, setPaymentData] = useState(null);
    const [loadingMedical, setLoadingMedical] = useState(false);
    const [loadingPayment, setLoadingPayment] = useState(false);

    // État pour le mode d'enregistrement
    const [registrationMode, setRegistrationMode] = useState('with_service');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchServices();
        fetchPendingPatients();
        fetchAdmittedPatients();
    }, []);

    const fetchServices = async () => {
        try {
            const response = await secretaryAPI.getServices();
            setServices(response.services || []);
        } catch (error) {
            console.error('Erreur lors du chargement des services:', error);
            setError('Impossible de charger les services');
        }
    };

    const fetchPendingPatients = async () => {
        try {
            setLoading(true);
            const response = await secretaryAPI.getPendingPatients();
            setPatients(response.patients || []);
        } catch (error) {
            console.error('Erreur lors du chargement des patients:', error);
            setError('Impossible de charger les patients en attente');
        } finally {
            setLoading(false);
        }
    };

    const fetchAdmittedPatients = async () => {
        try {
            setLoading(true);
            const response = await secretaryAPI.getAdmittedPatients();
            setAdmittedPatients(response.patients || []);
        } catch (error) {
            console.error('Erreur lors du chargement des patients admis:', error);
            setError('Impossible de charger les patients admis');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setLoading(true);

        try {
            if (registrationMode === 'patient_only') {
                const patientData = { ...newPatient };
                delete patientData.serviceId;
                const response = await secretaryAPI.registerPatientOnly(patientData);
                setRegisteredPatient(response);
                setShowSuccessModal(true);
            } else {
                const response = await secretaryAPI.registerPatient(newPatient);
                setRegisteredPatient(response);
                setShowSuccessModal(true);
                setPatients([...patients, response.patient]);
            }

            setNewPatient({
                name: '', dateOfBirth: '', gender: '', email: '', phone: '',
                address: '', bloodGroup: '', emergencyContactName: '',
                emergencyContactPhone: '', serviceId: ''
            });
            fetchPendingPatients();
        } catch (error) {
            setError('Erreur lors de l\'enregistrement du patient');
            console.error('Erreur:', error);
        } finally {
            setLoading(false);
        }
    };

    // Fonction pour récupérer les données médicales
    const fetchMedicalData = async (patientId) => {
        setLoadingMedical(true);
        try {
            const token = sessionStorage.getItem('token');
            const response = await fetch(`http://localhost:5000/api/secretary/patient/${patientId}/medical-details`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.ok) {
                const data = await response.json();
                setMedicalData(data.medical_data);
            } else {
                console.error('Erreur lors de la récupération des données médicales');
            }
        } catch (error) {
            console.error('Erreur:', error);
        } finally {
            setLoadingMedical(false);
        }
    };

    // Fonction pour récupérer les données de paiement
    const fetchPaymentData = async (patientId) => {
        setLoadingPayment(true);
        try {
            const token = sessionStorage.getItem('token');
            const response = await fetch(`http://localhost:5000/api/secretary/patient/${patientId}/payment-details`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.ok) {
                const data = await response.json();
                setPaymentData(data.payment_data);
            } else {
                console.error('Erreur lors de la récupération des données de paiement');
            }
        } catch (error) {
            console.error('Erreur:', error);
        } finally {
            setLoadingPayment(false);
        }
    };

    // Fonction pour changer d'onglet dans le modal
    const handleModalTabChange = (tab) => {
        setActiveModalTab(tab);

        if (tab === 'medical' && !medicalData && selectedPatient?.id) {
            fetchMedicalData(selectedPatient.id);
        } else if (tab === 'payment' && !paymentData && selectedPatient?.id) {
            fetchPaymentData(selectedPatient.id);
        }
    };

    // Fonction pour générer le PDF de la liste des patients admis
    const generateAdmittedPatientsPDF = () => {
        // Créer une nouvelle fenêtre pour l'impression
        const printWindow = window.open('', '_blank');

        // Obtenir la date actuelle
        const currentDate = new Date().toLocaleDateString('fr-FR', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });

        // Générer le contenu HTML pour l'impression
        const htmlContent = `
            <!DOCTYPE html>
            <html lang="fr">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Liste des Patients Admis - AF-MED</title>
                <style>
                    @page {
                        size: A4;
                        margin: 20mm;
                    }

                    * {
                        margin: 0;
                        padding: 0;
                        box-sizing: border-box;
                    }

                    body {
                        font-family: 'Arial', sans-serif;
                        font-size: 12px;
                        line-height: 1.4;
                        color: #333;
                        position: relative;
                        background-image: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 100"><text x="50%" y="50%" font-family="Arial" font-size="24" fill="rgba(0,128,0,0.1)" text-anchor="middle" transform="rotate(-45 100 50)">AF-MED</text></svg>');
                        background-repeat: repeat;
                        background-size: 200px 100px;
                    }

                    .watermark {
                        position: fixed;
                        top: 50%;
                        left: 50%;
                        transform: translate(-50%, -50%) rotate(-45deg);
                        font-size: 120px;
                        font-weight: bold;
                        color: rgba(0, 128, 0, 0.05);
                        z-index: -1;
                        pointer-events: none;
                        user-select: none;
                    }

                    .header {
                        text-align: center;
                        margin-bottom: 30px;
                        border-bottom: 3px solid #059669;
                        padding-bottom: 20px;
                    }

                    .logo {
                        font-size: 28px;
                        font-weight: bold;
                        color: #059669;
                        margin-bottom: 5px;
                    }

                    .subtitle {
                        font-size: 16px;
                        color: #6b7280;
                        margin-bottom: 10px;
                    }

                    .date-info {
                        font-size: 12px;
                        color: #9ca3af;
                    }

                    .title {
                        font-size: 20px;
                        font-weight: bold;
                        color: #1f2937;
                        margin: 20px 0;
                        text-align: center;
                    }

                    .stats-summary {
                        display: flex;
                        justify-content: space-around;
                        margin: 20px 0;
                        padding: 15px;
                        background-color: #f3f4f6;
                        border-radius: 8px;
                        border: 1px solid #d1d5db;
                    }

                    .stat-item {
                        text-align: center;
                    }

                    .stat-number {
                        font-size: 24px;
                        font-weight: bold;
                        color: #059669;
                    }

                    .stat-label {
                        font-size: 11px;
                        color: #6b7280;
                        margin-top: 5px;
                    }

                    .table-container {
                        margin-top: 20px;
                    }

                    table {
                        width: 100%;
                        border-collapse: collapse;
                        margin-top: 10px;
                        background-color: white;
                    }

                    th {
                        background-color: #059669;
                        color: white;
                        padding: 12px 8px;
                        text-align: left;
                        font-weight: bold;
                        font-size: 11px;
                        border: 1px solid #047857;
                    }

                    td {
                        padding: 10px 8px;
                        border: 1px solid #d1d5db;
                        font-size: 10px;
                        vertical-align: top;
                    }

                    tr:nth-child(even) {
                        background-color: #f9fafb;
                    }

                    tr:hover {
                        background-color: #ecfdf5;
                    }

                    .status-badge {
                        padding: 4px 8px;
                        border-radius: 12px;
                        font-size: 9px;
                        font-weight: bold;
                        text-align: center;
                        display: inline-block;
                        min-width: 80px;
                    }

                    .status-admitted {
                        background-color: #dcfce7;
                        color: #166534;
                        border: 1px solid #bbf7d0;
                    }

                    .status-waiting {
                        background-color: #fef3c7;
                        color: #92400e;
                        border: 1px solid #fde68a;
                    }

                    .status-consultation {
                        background-color: #dbeafe;
                        color: #1e40af;
                        border: 1px solid #bfdbfe;
                    }

                    .footer {
                        margin-top: 40px;
                        padding-top: 20px;
                        border-top: 1px solid #d1d5db;
                        text-align: center;
                        font-size: 10px;
                        color: #6b7280;
                    }

                    .signature-section {
                        margin-top: 30px;
                        display: flex;
                        justify-content: space-between;
                    }

                    .signature-box {
                        text-align: center;
                        width: 200px;
                    }

                    .signature-line {
                        border-top: 1px solid #000;
                        margin-top: 40px;
                        padding-top: 5px;
                        font-size: 10px;
                    }

                    @media print {
                        body {
                            -webkit-print-color-adjust: exact;
                            print-color-adjust: exact;
                        }

                        .no-print {
                            display: none;
                        }
                    }
                </style>
            </head>
            <body>
                <div class="watermark">AF-MED</div>

                <div class="header">
                    <div class="logo">AF-MED</div>
                    <div class="subtitle">Centre Médical Avancé</div>
                    <div class="date-info">Généré le ${currentDate}</div>
                </div>

                <div class="title">LISTE DES PATIENTS ADMIS</div>

                <div class="stats-summary">
                    <div class="stat-item">
                        <div class="stat-number">${admittedPatients.length}</div>
                        <div class="stat-label">Total Patients</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-number">${admittedPatients.filter(p => p.status === 'admitted').length}</div>
                        <div class="stat-label">Admis</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-number">${admittedPatients.filter(p => p.status === 'waiting').length}</div>
                        <div class="stat-label">En Attente</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-number">${new Set(admittedPatients.map(p => p.serviceName)).size}</div>
                        <div class="stat-label">Services</div>
                    </div>
                </div>

                <div class="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th style="width: 8%">N°</th>
                                <th style="width: 20%">Nom du Patient</th>
                                <th style="width: 12%">N° Patient</th>
                                <th style="width: 15%">Service</th>
                                <th style="width: 12%">Téléphone</th>
                                <th style="width: 15%">Date d'admission</th>
                                <th style="width: 18%">Statut</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${admittedPatients.map((patient, index) => `
                                <tr>
                                    <td>${index + 1}</td>
                                    <td><strong>${patient.name || 'N/A'}</strong></td>
                                    <td>${patient.patientNumber || 'N/A'}</td>
                                    <td>${patient.serviceName || 'Non assigné'}</td>
                                    <td>${patient.phone || 'N/A'}</td>
                                    <td>${patient.created_at ? new Date(patient.created_at).toLocaleDateString('fr-FR') : 'N/A'}</td>
                                    <td>
                                        <span class="status-badge ${
                                            patient.status === 'admitted' ? 'status-admitted' :
                                            patient.status === 'waiting' ? 'status-waiting' :
                                            'status-consultation'
                                        }">
                                            ${
                                                patient.status === 'admitted' ? 'Admis' :
                                                patient.status === 'waiting' ? 'En attente' :
                                                patient.status === 'consultation' ? 'Consultation' :
                                                'Inconnu'
                                            }
                                        </span>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>

                <div class="signature-section">
                    <div class="signature-box">
                        <div>Secrétaire</div>
                        <div class="signature-line">Signature et cachet</div>
                    </div>
                    <div class="signature-box">
                        <div>Médecin Chef</div>
                        <div class="signature-line">Signature et cachet</div>
                    </div>
                </div>

                <div class="footer">
                    <p><strong>AF-MED</strong> - Centre Médical Avancé</p>
                    <p>Adresse: [Votre adresse] | Téléphone: [Votre téléphone] | Email: [Votre email]</p>
                    <p>Document généré automatiquement le ${currentDate}</p>
                </div>
            </body>
            </html>
        `;

        // Écrire le contenu dans la nouvelle fenêtre
        printWindow.document.write(htmlContent);
        printWindow.document.close();

        // Attendre que le contenu soit chargé puis imprimer
        printWindow.onload = () => {
            setTimeout(() => {
                printWindow.print();
                printWindow.close();
            }, 500);
        };

        // Afficher un message de succès
        toast.success('Génération du PDF en cours...', {
            position: "top-right",
            autoClose: 3000,
        });
    };

    // Fonction pour exporter en CSV (alternative)
    const exportAdmittedPatientsCSV = () => {
        if (admittedPatients.length === 0) {
            toast.warning('Aucun patient admis à exporter');
            return;
        }

        const headers = ['N°', 'Nom du Patient', 'N° Patient', 'Service', 'Téléphone', 'Date d\'admission', 'Statut'];
        const csvContent = [
            headers.join(','),
            ...admittedPatients.map((patient, index) => [
                index + 1,
                `"${patient.name || 'N/A'}"`,
                `"${patient.patientNumber || 'N/A'}"`,
                `"${patient.serviceName || 'Non assigné'}"`,
                `"${patient.phone || 'N/A'}"`,
                `"${patient.created_at ? new Date(patient.created_at).toLocaleDateString('fr-FR') : 'N/A'}"`,
                `"${patient.status === 'admitted' ? 'Admis' :
                    patient.status === 'waiting' ? 'En attente' :
                    patient.status === 'consultation' ? 'Consultation' : 'Inconnu'}"`
            ].join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `patients_admis_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        toast.success('Export CSV téléchargé avec succès!');
    };

    // Fonction pour générer un rapport détaillé PDF
    const generateDetailedAdmittedPatientsPDF = () => {
        if (admittedPatients.length === 0) {
            toast.warning('Aucun patient admis à imprimer');
            return;
        }

        const printWindow = window.open('', '_blank');
        const currentDate = new Date().toLocaleDateString('fr-FR', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });

        // Grouper les patients par service
        const patientsByService = admittedPatients.reduce((acc, patient) => {
            const service = patient.serviceName || 'Non assigné';
            if (!acc[service]) {
                acc[service] = [];
            }
            acc[service].push(patient);
            return acc;
        }, {});

        const htmlContent = `
            <!DOCTYPE html>
            <html lang="fr">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Rapport Détaillé - Patients Admis - AF-MED</title>
                <style>
                    @page {
                        size: A4;
                        margin: 15mm;
                    }

                    * {
                        margin: 0;
                        padding: 0;
                        box-sizing: border-box;
                    }

                    body {
                        font-family: 'Arial', sans-serif;
                        font-size: 11px;
                        line-height: 1.4;
                        color: #333;
                        position: relative;
                    }

                    .watermark {
                        position: fixed;
                        top: 50%;
                        left: 50%;
                        transform: translate(-50%, -50%) rotate(-45deg);
                        font-size: 100px;
                        font-weight: bold;
                        color: rgba(0, 128, 0, 0.03);
                        z-index: -1;
                        pointer-events: none;
                        user-select: none;
                    }

                    .header {
                        text-align: center;
                        margin-bottom: 25px;
                        border-bottom: 3px solid #059669;
                        padding-bottom: 15px;
                        background: linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 100%);
                        padding: 20px;
                        border-radius: 8px;
                    }

                    .logo {
                        font-size: 32px;
                        font-weight: bold;
                        color: #059669;
                        margin-bottom: 8px;
                        text-shadow: 1px 1px 2px rgba(0,0,0,0.1);
                    }

                    .subtitle {
                        font-size: 16px;
                        color: #374151;
                        margin-bottom: 8px;
                        font-weight: 500;
                    }

                    .date-info {
                        font-size: 12px;
                        color: #6b7280;
                        font-style: italic;
                    }

                    .title {
                        font-size: 22px;
                        font-weight: bold;
                        color: #1f2937;
                        margin: 25px 0;
                        text-align: center;
                        text-transform: uppercase;
                        letter-spacing: 1px;
                    }

                    .summary-grid {
                        display: grid;
                        grid-template-columns: repeat(4, 1fr);
                        gap: 15px;
                        margin: 20px 0;
                    }

                    .summary-card {
                        background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
                        padding: 15px;
                        border-radius: 8px;
                        border: 1px solid #e2e8f0;
                        text-align: center;
                        box-shadow: 0 2px 4px rgba(0,0,0,0.05);
                    }

                    .summary-number {
                        font-size: 28px;
                        font-weight: bold;
                        color: #059669;
                        margin-bottom: 5px;
                    }

                    .summary-label {
                        font-size: 10px;
                        color: #6b7280;
                        text-transform: uppercase;
                        letter-spacing: 0.5px;
                    }

                    .service-section {
                        margin: 25px 0;
                        page-break-inside: avoid;
                    }

                    .service-header {
                        background: linear-gradient(135deg, #059669 0%, #047857 100%);
                        color: white;
                        padding: 12px 15px;
                        border-radius: 6px 6px 0 0;
                        font-weight: bold;
                        font-size: 14px;
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                    }

                    .service-count {
                        background: rgba(255,255,255,0.2);
                        padding: 4px 8px;
                        border-radius: 12px;
                        font-size: 12px;
                    }

                    .service-table {
                        width: 100%;
                        border-collapse: collapse;
                        background: white;
                        border-radius: 0 0 6px 6px;
                        overflow: hidden;
                        box-shadow: 0 2px 8px rgba(0,0,0,0.1);
                    }

                    .service-table th {
                        background: #f8fafc;
                        color: #374151;
                        padding: 10px 8px;
                        text-align: left;
                        font-weight: 600;
                        font-size: 10px;
                        border-bottom: 2px solid #e5e7eb;
                    }

                    .service-table td {
                        padding: 8px;
                        border-bottom: 1px solid #f3f4f6;
                        font-size: 10px;
                        vertical-align: top;
                    }

                    .service-table tr:hover {
                        background-color: #f9fafb;
                    }

                    .status-badge {
                        padding: 3px 8px;
                        border-radius: 10px;
                        font-size: 9px;
                        font-weight: 600;
                        text-align: center;
                        display: inline-block;
                        min-width: 70px;
                    }

                    .status-admitted {
                        background: #dcfce7;
                        color: #166534;
                        border: 1px solid #bbf7d0;
                    }

                    .status-waiting {
                        background: #fef3c7;
                        color: #92400e;
                        border: 1px solid #fde68a;
                    }

                    .status-consultation {
                        background: #dbeafe;
                        color: #1e40af;
                        border: 1px solid #bfdbfe;
                    }

                    .footer {
                        margin-top: 30px;
                        padding-top: 15px;
                        border-top: 2px solid #e5e7eb;
                        text-align: center;
                        font-size: 9px;
                        color: #6b7280;
                        background: #f9fafb;
                        padding: 15px;
                        border-radius: 6px;
                    }

                    .signature-section {
                        margin-top: 25px;
                        display: grid;
                        grid-template-columns: 1fr 1fr;
                        gap: 40px;
                    }

                    .signature-box {
                        text-align: center;
                        padding: 15px;
                        border: 1px solid #e5e7eb;
                        border-radius: 6px;
                        background: #fafafa;
                    }

                    .signature-title {
                        font-weight: bold;
                        margin-bottom: 30px;
                        color: #374151;
                    }

                    .signature-line {
                        border-top: 1px solid #374151;
                        margin-top: 30px;
                        padding-top: 5px;
                        font-size: 9px;
                        color: #6b7280;
                    }

                    @media print {
                        body {
                            -webkit-print-color-adjust: exact;
                            print-color-adjust: exact;
                        }
                    }
                </style>
            </head>
            <body>
                <div class="watermark">AF-MED</div>

                <div class="header">
                    <div class="logo">AF-MED</div>
                    <div class="subtitle">Centre Médical Avancé</div>
                    <div class="date-info">Rapport généré le ${currentDate}</div>
                </div>

                <div class="title">Rapport Détaillé - Patients Admis</div>

                <div class="summary-grid">
                    <div class="summary-card">
                        <div class="summary-number">${admittedPatients.length}</div>
                        <div class="summary-label">Total Patients</div>
                    </div>
                    <div class="summary-card">
                        <div class="summary-number">${Object.keys(patientsByService).length}</div>
                        <div class="summary-label">Services</div>
                    </div>
                    <div class="summary-card">
                        <div class="summary-number">${admittedPatients.filter(p => p.status === 'admitted').length}</div>
                        <div class="summary-label">Admis</div>
                    </div>
                    <div class="summary-card">
                        <div class="summary-number">${admittedPatients.filter(p => p.status === 'waiting').length}</div>
                        <div class="summary-label">En Attente</div>
                    </div>
                </div>

                ${Object.entries(patientsByService).map(([serviceName, patients]) => `
                    <div class="service-section">
                        <div class="service-header">
                            <span>${serviceName}</span>
                            <span class="service-count">${patients.length} patient${patients.length > 1 ? 's' : ''}</span>
                        </div>
                        <table class="service-table">
                            <thead>
                                <tr>
                                    <th style="width: 8%">N°</th>
                                    <th style="width: 25%">Nom du Patient</th>
                                    <th style="width: 15%">N° Patient</th>
                                    <th style="width: 15%">Téléphone</th>
                                    <th style="width: 17%">Date d'admission</th>
                                    <th style="width: 20%">Statut</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${patients.map((patient, index) => `
                                    <tr>
                                        <td>${index + 1}</td>
                                        <td><strong>${patient.name || 'N/A'}</strong></td>
                                        <td>${patient.patientNumber || 'N/A'}</td>
                                        <td>${patient.phone || 'N/A'}</td>
                                        <td>${patient.created_at ? new Date(patient.created_at).toLocaleDateString('fr-FR') : 'N/A'}</td>
                                        <td>
                                            <span class="status-badge ${
                                                patient.status === 'admitted' ? 'status-admitted' :
                                                patient.status === 'waiting' ? 'status-waiting' :
                                                'status-consultation'
                                            }">
                                                ${
                                                    patient.status === 'admitted' ? 'Admis' :
                                                    patient.status === 'waiting' ? 'En attente' :
                                                    patient.status === 'consultation' ? 'Consultation' :
                                                    'Inconnu'
                                                }
                                            </span>
                                        </td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                `).join('')}

                <div class="signature-section">
                    <div class="signature-box">
                        <div class="signature-title">Secrétaire Médical</div>
                        <div class="signature-line">Signature et cachet</div>
                    </div>
                    <div class="signature-box">
                        <div class="signature-title">Médecin Chef de Service</div>
                        <div class="signature-line">Signature et cachet</div>
                    </div>
                </div>

                <div class="footer">
                    <p><strong>AF-MED - Centre Médical Avancé</strong></p>
                    <p>Adresse: [Votre adresse complète] | Téléphone: [Votre numéro] | Email: [Votre email]</p>
                    <p>Document confidentiel généré automatiquement le ${currentDate}</p>
                    <p>Ce document contient des informations médicales confidentielles</p>
                </div>
            </body>
            </html>
        `;

        printWindow.document.write(htmlContent);
        printWindow.document.close();

        printWindow.onload = () => {
            setTimeout(() => {
                printWindow.print();
                printWindow.close();
            }, 500);
        };

        toast.success('Génération du rapport détaillé en cours...', {
            position: "top-right",
            autoClose: 3000,
        });
    };

    // Fonctions pour les actions sur les patients
    const handleViewPatient = (patient) => {
        setSelectedPatient(patient);
        setShowPatientModal(true);
        setActiveModalTab('informations');
        setMedicalData(null);
        setPaymentData(null);

        // Charger les données médicales par défaut
        if (patient.id) {
            fetchMedicalData(patient.id);
        }
    };

    const handleEditPatient = (patient) => {
        setSelectedPatient(patient);
        setShowEditModal(true);
    };

    const handleSendToCashier = (patient) => {
        window.location.href = `/dashboard/cashier?patient=${patient.id}`;
    };

    const handlePrintPatientCard = (patient) => {
        const printContent = `
            <div style="padding: 20px; font-family: Arial, sans-serif;">
                <h2 style="text-align: center; color: #1e40af;">Carte Patient</h2>
                <hr style="margin: 20px 0;">
                <p><strong>N° Patient:</strong> ${patient.patientNumber}</p>
                <p><strong>Nom:</strong> ${patient.name}</p>
                <p><strong>Service:</strong> ${patient.serviceName || 'Non assigné'}</p>
                <p><strong>Date d'enregistrement:</strong> ${new Date().toLocaleDateString('fr-FR')}</p>
                <p><strong>Heure:</strong> ${new Date().toLocaleTimeString('fr-FR')}</p>
                <hr style="margin: 20px 0;">
                <p style="text-align: center; font-size: 12px;">Hôpital Central - Système de Gestion</p>
            </div>
        `;

        const printWindow = window.open('', '_blank');
        printWindow.document.write(`
            <html>
                <head><title>Carte Patient - ${patient.name}</title></head>
                <body>${printContent}</body>
            </html>
        `);
        printWindow.print();
        printWindow.close();
    };

    const handleAdmitPatient = (patient) => {
        setPatientToAdmit(patient);
        setShowAdmissionModal(true);
    };

    const handleAdmissionSubmit = async (serviceId) => {
        try {
            await secretaryAPI.admitPatientToService(patientToAdmit.id, serviceId);
            setShowAdmissionModal(false);
            setPatientToAdmit(null);
            fetchPendingPatients();
            setSuccess(`Patient ${patientToAdmit.name} admis au service avec succès`);
        } catch (error) {
            setError('Erreur lors de l\'admission du patient');
            console.error('Erreur:', error);
        }
    };

    // Filtrer les patients selon la recherche et les filtres
    const filteredPatients = patients.filter(patient => {
        const matchesSearch = patient.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            patient.patientNumber?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = !statusFilter || patient.status === statusFilter;
        const matchesService = !serviceFilter || patient.serviceName?.includes(serviceFilter);
        const matchesDate = !dateFilter || new Date(patient.created_at).toDateString() === new Date(dateFilter).toDateString();

        return matchesSearch && matchesStatus && matchesService && matchesDate;
    });

    // Fonction pour obtenir le statut avec couleur
    const getStatusBadge = (status) => {
        const statusConfig = {
            'registered': { label: 'En attente paiement', color: 'bg-yellow-100 text-yellow-800' },
            'paid': { label: 'Payé', color: 'bg-green-100 text-green-800' },
            'vitals_recorded': { label: 'Constantes prises', color: 'bg-blue-100 text-blue-800' },
            'with_doctor': { label: 'Chez le médecin', color: 'bg-purple-100 text-purple-800' },
            'consulted': { label: 'Consulté', color: 'bg-indigo-100 text-indigo-800' },
            'lab_test': { label: 'Examens labo', color: 'bg-cyan-100 text-cyan-800' },
            'pharmacy': { label: 'Pharmacie', color: 'bg-pink-100 text-pink-800' },
            'completed': { label: 'Terminé', color: 'bg-gray-100 text-gray-800' },
            'cancelled': { label: 'Annulé', color: 'bg-red-100 text-red-800' },
            'no_service': { label: 'Sans service', color: 'bg-orange-100 text-orange-800' }
        };

        const config = statusConfig[status] || statusConfig['registered'];
        return (
            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${config.color}`}>
                {config.label}
            </span>
        );
    };

    const exportPatients = () => {
        const csvContent = "data:text/csv;charset=utf-8,"
            + "Numéro,Nom,Téléphone,Service,Statut,Date\n"
            + filteredPatients.map(p =>
                `${p.patientNumber},${p.name},${p.phone || ''},${p.serviceName || ''},${p.status},${new Date(p.created_at).toLocaleDateString('fr-FR')}`
            ).join("\n");

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `patients_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="space-y-8">
            {/* En-tête secrétariat */}
            <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-xl p-8 border border-white/20 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 rounded-full opacity-10" 
                     style={{background: 'linear-gradient(135deg, #f472b6 0%, #ec4899 100%)', transform: 'translate(25%, -25%)'}}></div>
                
                <div className="relative z-10 flex justify-between items-center">
                    <div className="flex items-center space-x-4">
                        <div className="w-16 h-16 rounded-2xl flex items-center justify-center" 
                             style={{background: 'linear-gradient(135deg, #f472b6 0%, #ec4899 100%)'}}>
                            <HiUserAdd className="text-2xl text-white" />
                        </div>
                        <div>
                            <h1 className="text-4xl font-bold mb-2" style={{color: '#be185d'}}>Gestion des Patients</h1>
                            <p className="text-xl text-gray-600 font-medium">Enregistrement et coordination des soins</p>
                        </div>
                    </div>
                    <div className="flex space-x-4">
                        <button
                            onClick={fetchPendingPatients}
                            className="flex items-center space-x-3 px-6 py-3 rounded-2xl font-bold text-white transition-all duration-300 transform hover:scale-105 shadow-lg"
                            style={{background: 'linear-gradient(135deg, #67e8f9 0%, #06b6d4 100%)'}}
                        >
                            <HiRefresh className="text-xl" />
                            <span>Actualiser</span>
                        </button>
                        <button
                            onClick={exportPatients}
                            className="flex items-center space-x-3 px-6 py-3 rounded-2xl font-bold text-white transition-all duration-300 transform hover:scale-105 shadow-lg"
                            style={{background: 'linear-gradient(135deg, #34d399 0%, #10b981 100%)'}}
                        >
                            <HiDownload className="text-xl" />
                            <span>Exporter</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* Messages secrétariat */}
            {error && (
                <div className="p-6 rounded-3xl border-l-4 shadow-lg animate-pulse" 
                     style={{backgroundColor: '#fef2f2', borderColor: '#f472b6', color: '#dc2626'}}>
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                            <HiExclamation className="text-2xl" style={{color: '#f472b6'}} />
                            <span className="font-semibold text-lg">{error}</span>
                        </div>
                        <button 
                            onClick={() => setError('')} 
                            className="p-2 rounded-xl hover:bg-red-100 transition-colors"
                        >
                            <HiX className="text-xl" />
                        </button>
                    </div>
                </div>
            )}
            {success && (
                <div className="p-6 rounded-3xl border-l-4 shadow-lg animate-pulse" 
                     style={{backgroundColor: '#f0fdf4', borderColor: '#34d399', color: '#059669'}}>
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                            <HiCheck className="text-2xl" style={{color: '#34d399'}} />
                            <span className="font-semibold text-lg">{success}</span>
                        </div>
                        <button 
                            onClick={() => setSuccess('')} 
                            className="p-2 rounded-xl hover:bg-green-100 transition-colors"
                        >
                            <HiX className="text-xl" />
                        </button>
                    </div>
                </div>
            )}

            {/* Navigation secrétariat moderne */}
            <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-xl p-4 border border-white/20">
                <div className="flex space-x-3 overflow-x-auto">
                    <button
                        onClick={() => setActiveTab('register')}
                        className={`px-8 py-4 rounded-2xl font-bold transition-all duration-300 flex items-center gap-3 whitespace-nowrap transform hover:scale-105 shadow-lg ${
                            activeTab === 'register'
                                ? 'text-white'
                                : 'text-gray-600 hover:text-white'
                        }`}
                        style={{
                            background: activeTab === 'register' 
                                ? 'linear-gradient(135deg, #f472b6 0%, #ec4899 100%)' 
                                : 'rgba(244, 114, 182, 0.1)'
                        }}
                    >
                        <HiUserAdd className="text-xl" />
                        <span>Nouveau Patient</span>
                    </button>
                    <button
                        onClick={() => setActiveTab('list')}
                        className={`px-8 py-4 rounded-2xl font-bold transition-all duration-300 flex items-center gap-3 whitespace-nowrap transform hover:scale-105 shadow-lg ${
                            activeTab === 'list'
                                ? 'text-white'
                                : 'text-gray-600 hover:text-white'
                        }`}
                        style={{
                            background: activeTab === 'list' 
                                ? 'linear-gradient(135deg, #67e8f9 0%, #06b6d4 100%)' 
                                : 'rgba(103, 232, 249, 0.1)'
                        }}
                    >
                        <HiClipboardList className="text-xl" />
                        <span>Liste Patients</span>
                        <span className={`px-3 py-1 rounded-full text-sm font-bold ${
                            activeTab === 'list' ? 'bg-white/20 text-white' : 'bg-cyan-100 text-cyan-700'
                        }`}>
                            {filteredPatients.length}
                        </span>
                    </button>
                    <button
                        onClick={() => setActiveTab('admitted')}
                        className={`px-8 py-4 rounded-2xl font-bold transition-all duration-300 flex items-center gap-3 whitespace-nowrap transform hover:scale-105 shadow-lg ${
                            activeTab === 'admitted'
                                ? 'text-white'
                                : 'text-gray-600 hover:text-white'
                        }`}
                        style={{
                            background: activeTab === 'admitted' 
                                ? 'linear-gradient(135deg, #34d399 0%, #10b981 100%)' 
                                : 'rgba(52, 211, 153, 0.1)'
                        }}
                    >
                        <HiCheck className="text-xl" />
                        <span>Patients Admis</span>
                        <span className={`px-3 py-1 rounded-full text-sm font-bold ${
                            activeTab === 'admitted' ? 'bg-white/20 text-white' : 'bg-green-100 text-green-700'
                        }`}>
                            {admittedPatients.length}
                        </span>
                    </button>
                </div>
            
            <div className="p-6">
                    {activeTab === 'register' ? (
                        /* Formulaire d'enregistrement */
                        <div className="max-w-4xl">
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-xl font-semibold text-gray-900">Enregistrer un Nouveau Patient</h2>
                                <div className="text-sm text-gray-500">
                                    Champs obligatoires marqués d'un *
                                </div>
                            </div>

                            {/* Sélecteur de mode d'enregistrement */}
                            <div className="mb-8 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200">
                                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                                    <HiClipboardList className="mr-2 text-blue-600" />
                                    Mode d'enregistrement
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <label className="flex items-start space-x-3 p-4 bg-white rounded-lg border-2 border-gray-200 hover:border-blue-300 cursor-pointer transition-colors">
                                        <input
                                            type="radio"
                                            name="registrationMode"
                                            value="with_service"
                                            checked={registrationMode === 'with_service'}
                                            onChange={(e) => setRegistrationMode(e.target.value)}
                                            className="mt-1"
                                        />
                                        <div>
                                            <div className="font-semibold text-gray-900">Enregistrement avec service</div>
                                            <div className="text-sm text-gray-600 mt-1">
                                                Patient + admission directe à un service
                                            </div>
                                            <div className="text-xs text-blue-600 mt-1">
                                                ✓ Processus complet en une étape
                                            </div>
                                        </div>
                                    </label>
                                    <label className="flex items-start space-x-3 p-4 bg-white rounded-lg border-2 border-gray-200 hover:border-blue-300 cursor-pointer transition-colors">
                                        <input
                                            type="radio"
                                            name="registrationMode"
                                            value="patient_only"
                                            checked={registrationMode === 'patient_only'}
                                            onChange={(e) => setRegistrationMode(e.target.value)}
                                            className="mt-1"
                                        />
                                        <div>
                                            <div className="font-semibold text-gray-900">Enregistrement patient seulement</div>
                                            <div className="text-sm text-gray-600 mt-1">
                                                Patient sans service (admission ultérieure)
                                            </div>
                                            <div className="text-xs text-orange-600 mt-1">
                                                ⚡ Enregistrement rapide pour urgences
                                            </div>
                                        </div>
                                    </label>
                                </div>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-8">
                                {/* Informations personnelles */}
                                <div className="bg-gray-50 p-6 rounded-xl">
                                    <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                                        <HiUserAdd className="mr-2 text-blue-600" />
                                        Informations Personnelles
                                    </h4>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Nom Complet *
                                            </label>
                                            <input
                                                type="text"
                                                value={newPatient.name}
                                                onChange={(e) => setNewPatient({...newPatient, name: e.target.value})}
                                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                                placeholder="Nom et prénom du patient"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Date de Naissance *
                                            </label>
                                            <input
                                                type="date"
                                                value={newPatient.dateOfBirth}
                                                onChange={(e) => setNewPatient({...newPatient, dateOfBirth: e.target.value})}
                                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Genre *
                                            </label>
                                            <select
                                                value={newPatient.gender}
                                                onChange={(e) => setNewPatient({...newPatient, gender: e.target.value})}
                                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                                required
                                            >
                                                <option value="">Sélectionner le genre</option>
                                                <option value="male">Masculin</option>
                                                <option value="female">Féminin</option>
                                                <option value="other">Autre</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Groupe Sanguin
                                            </label>
                                            <select
                                                value={newPatient.bloodGroup}
                                                onChange={(e) => setNewPatient({...newPatient, bloodGroup: e.target.value})}
                                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                            >
                                                <option value="">Sélectionner</option>
                                                <option value="A+">A+</option>
                                                <option value="A-">A-</option>
                                                <option value="B+">B+</option>
                                                <option value="B-">B-</option>
                                                <option value="AB+">AB+</option>
                                                <option value="AB-">AB-</option>
                                                <option value="O+">O+</option>
                                                <option value="O-">O-</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>

                                {/* Informations de contact */}
                                <div className="bg-gray-50 p-6 rounded-xl">
                                    <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                                        <HiClipboardList className="mr-2 text-green-600" />
                                        Informations de Contact
                                    </h4>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Téléphone *
                                            </label>
                                            <input
                                                type="tel"
                                                value={newPatient.phone}
                                                onChange={(e) => setNewPatient({...newPatient, phone: e.target.value})}
                                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                                placeholder="Ex: +237 6XX XXX XXX"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Email
                                            </label>
                                            <input
                                                type="email"
                                                value={newPatient.email}
                                                onChange={(e) => setNewPatient({...newPatient, email: e.target.value})}
                                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                                placeholder="email@exemple.com"
                                            />
                                        </div>
                                        <div className="md:col-span-2">
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Adresse
                                            </label>
                                            <textarea
                                                value={newPatient.address}
                                                onChange={(e) => setNewPatient({...newPatient, address: e.target.value})}
                                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                                rows="3"
                                                placeholder="Adresse complète du patient"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Contact d'urgence */}
                                <div className="bg-gray-50 p-6 rounded-xl">
                                    <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                                        <HiExclamation className="mr-2 text-red-600" />
                                        Contact d'Urgence
                                    </h4>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Nom du Contact d'Urgence
                                            </label>
                                            <input
                                                type="text"
                                                value={newPatient.emergencyContactName}
                                                onChange={(e) => setNewPatient({...newPatient, emergencyContactName: e.target.value})}
                                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                                placeholder="Nom de la personne à contacter"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Téléphone du Contact d'Urgence
                                            </label>
                                            <input
                                                type="tel"
                                                value={newPatient.emergencyContactPhone}
                                                onChange={(e) => setNewPatient({...newPatient, emergencyContactPhone: e.target.value})}
                                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                                placeholder="Numéro d'urgence"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Service (conditionnel) */}
                                {registrationMode === 'with_service' && (
                                    <div className="bg-blue-50 p-6 rounded-xl border border-blue-200">
                                        <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                                            <HiCurrencyDollar className="mr-2 text-blue-600" />
                                            Service Médical
                                        </h4>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Service *
                                            </label>
                                            <select
                                                value={newPatient.serviceId}
                                                onChange={(e) => setNewPatient({...newPatient, serviceId: e.target.value})}
                                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                                required={registrationMode === 'with_service'}
                                            >
                                                <option value="">Sélectionner un service</option>
                                                {services.map(service => (
                                                    <option key={service.id} value={service.id}>
                                                        {service.name} - {service.price ? service.price.toLocaleString('fr-FR', { style: 'currency', currency: 'XAF' }) : '0 XAF'}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>
                                )}

                                {registrationMode === 'patient_only' && (
                                    <div className="bg-orange-50 p-6 rounded-xl border border-orange-200">
                                        <div className="flex items-start space-x-3">
                                            <HiExclamation className="text-orange-500 mt-1" />
                                            <div>
                                                <h4 className="font-semibold text-orange-900">Mode patient seulement</h4>
                                                <p className="text-sm text-orange-800 mt-1">
                                                    Le patient sera enregistré sans service assigné. Vous pourrez l'admettre à un service
                                                    ultérieurement depuis la liste des patients.
                                                </p>
                                                <p className="text-xs text-orange-700 mt-2">
                                                    ✓ Idéal pour les urgences ou quand le service n'est pas encore déterminé
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Boutons d'action */}
                                <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setNewPatient({
                                                name: '', dateOfBirth: '', gender: '', email: '', phone: '',
                                                address: '', bloodGroup: '', emergencyContactName: '',
                                                emergencyContactPhone: '', serviceId: ''
                                            });
                                            setError('');
                                            setSuccess('');
                                        }}
                                        className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 transition-colors"
                                    >
                                        Réinitialiser
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2 transition-colors"
                                    >
                                        {loading ? (
                                            <>
                                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                                <span>Enregistrement...</span>
                                            </>
                                        ) : (
                                            <>
                                                <HiCheck />
                                                <span>Enregistrer le Patient</span>
                                            </>
                                        )}
                                    </button>
                                </div>
                            </form>
                        </div>
                    ) : activeTab === 'list' ? (
                        /* Liste des patients */
                        <div>
                            {/* Filtres avancés */}
                            <div className="mb-6 p-4 bg-gray-50 rounded-xl">
                                <div className="flex flex-wrap gap-4 items-center">
                                    <div className="flex-1 min-w-64">
                                        <div className="relative">
                                            <HiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                            <input
                                                type="text"
                                                placeholder="Rechercher par nom ou numéro patient..."
                                                value={searchTerm}
                                                onChange={(e) => setSearchTerm(e.target.value)}
                                                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                            />
                                        </div>
                                    </div>
                                    <select
                                        value={statusFilter}
                                        onChange={(e) => setStatusFilter(e.target.value)}
                                        className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    >
                                        <option value="">Tous les statuts</option>
                                        <option value="no_service">Sans service</option>
                                        <option value="registered">En attente paiement</option>
                                        <option value="paid">Payé</option>
                                        <option value="vitals_recorded">Constantes prises</option>
                                        <option value="with_doctor">Chez le médecin</option>
                                        <option value="completed">Terminé</option>
                                        <option value="cancelled">Annulé</option>
                                    </select>
                                    <input
                                        type="date"
                                        value={dateFilter}
                                        onChange={(e) => setDateFilter(e.target.value)}
                                        className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        title="Filtrer par date"
                                    />
                                    <select
                                        value={serviceFilter}
                                        onChange={(e) => setServiceFilter(e.target.value)}
                                        className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    >
                                        <option value="">Tous les services</option>
                                        {services.map(service => (
                                            <option key={service.id} value={service.name}>
                                                {service.name}
                                            </option>
                                        ))}
                                    </select>
                                    <button
                                        onClick={() => {
                                            setSearchTerm('');
                                            setStatusFilter('');
                                            setDateFilter('');
                                            setServiceFilter('');
                                        }}
                                        className="px-4 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors flex items-center space-x-2"
                                    >
                                        <HiX className="text-sm" />
                                        <span>Effacer</span>
                                    </button>
                                </div>
                            </div>

                            {/* Résultats et statistiques */}
                            <div className="mb-4 flex justify-between items-center">
                                <div className="text-sm text-gray-600">
                                    {filteredPatients.length} patient(s) trouvé(s) sur {patients.length} total
                                </div>
                                <div className="flex space-x-2">
                                    <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">
                                        {patients.filter(p => p.status === 'registered').length} en attente
                                    </span>
                                    <span className="px-3 py-1 bg-orange-100 text-orange-800 rounded-full text-xs">
                                        {patients.filter(p => !p.serviceName).length} sans service
                                    </span>
                                </div>
                            </div>

                            {/* Table des patients */}
                            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                                {loading ? (
                                    <div className="flex items-center justify-center h-64">
                                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
                                    </div>
                                ) : (
                                    <div className="overflow-x-auto">
                                        <table className="min-w-full divide-y divide-gray-200">
                                            <thead className="bg-gray-50">
                                                <tr>
                                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Patient
                                                    </th>
                                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Contact
                                                    </th>
                                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Service
                                                    </th>
                                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Statut
                                                    </th>
                                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Date
                                                    </th>
                                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Actions
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody className="bg-white divide-y divide-gray-200">
                                                {filteredPatients.length === 0 ? (
                                                    <tr>
                                                        <td colSpan="6" className="px-6 py-12 text-center text-gray-500">
                                                            <HiClipboardList className="mx-auto text-6xl mb-4 text-gray-300" />
                                                            <p className="text-lg font-medium">Aucun patient trouvé</p>
                                                            <p className="text-sm">Essayez de modifier vos critères de recherche</p>
                                                        </td>
                                                    </tr>
                                                ) : (
                                                    filteredPatients.map(patient => (
                                                        <tr key={patient.id} className="hover:bg-gray-50 transition-colors">
                                                            <td className="px-6 py-4 whitespace-nowrap">
                                                                <div>
                                                                    <div className="text-sm font-medium text-gray-900">
                                                                        {patient.name}
                                                                    </div>
                                                                    <div className="text-sm text-gray-500">
                                                                        {patient.patientNumber}
                                                                    </div>
                                                                </div>
                                                            </td>
                                                            <td className="px-6 py-4 whitespace-nowrap">
                                                                <div className="text-sm text-gray-900">{patient.phone || 'N/A'}</div>
                                                                <div className="text-sm text-gray-500">{patient.email || 'N/A'}</div>
                                                            </td>
                                                            <td className="px-6 py-4 whitespace-nowrap">
                                                                <div className="text-sm text-gray-900">
                                                                    {patient.serviceName || (
                                                                        <span className="text-orange-600 font-medium">Non assigné</span>
                                                                    )}
                                                                </div>
                                                                {patient.price && (
                                                                    <div className="text-sm text-gray-500">
                                                                        {patient.price.toLocaleString('fr-FR', { style: 'currency', currency: 'XAF' })}
                                                                    </div>
                                                                )}
                                                            </td>
                                                            <td className="px-6 py-4 whitespace-nowrap">
                                                                {getStatusBadge(patient.status || 'no_service')}
                                                            </td>
                                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                                {patient.created_at ? new Date(patient.created_at).toLocaleDateString('fr-FR') : 'N/A'}
                                                            </td>
                                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                                <div className="flex space-x-2">
                                                                    <button
                                                                        onClick={() => handleViewPatient(patient)}
                                                                        className="group relative bg-gradient-to-r from-green-500 to-green-600 text-white px-4 py-2 rounded-lg hover:from-green-600 hover:to-green-700 transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center space-x-2"
                                                                        title="Voir détails du patient"
                                                                    >
                                                                        <HiEye className="text-sm" />
                                                                        <span className="text-xs font-medium">Voir</span>
                                                                        <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-20 rounded-lg transition-opacity duration-200"></div>
                                                                    </button>
                                                                    <button
                                                                        onClick={() => handleEditPatient(patient)}
                                                                        className="text-green-600 hover:text-green-900 p-2 rounded-lg border border-green-300 hover:bg-green-50 transition-colors"
                                                                        title="Modifier"
                                                                    >
                                                                        <HiPencil className="text-sm" />
                                                                    </button>
                                                                    {!patient.serviceName ? (
                                                                        <button
                                                                            onClick={() => handleAdmitPatient(patient)}
                                                                            className="text-indigo-600 hover:text-indigo-900 p-2 rounded-lg border border-indigo-300 hover:bg-indigo-50 transition-colors"
                                                                            title="Admettre à un service"
                                                                        >
                                                                            <HiUserAdd className="text-sm" />
                                                                        </button>
                                                                    ) : patient.status === 'registered' && (
                                                                        <button
                                                                            onClick={() => handleSendToCashier(patient)}
                                                                            className="text-purple-600 hover:text-purple-900 p-2 rounded-lg border border-purple-300 hover:bg-purple-50 transition-colors"
                                                                            title="Envoyer à la caisse"
                                                                        >
                                                                            <HiCash className="text-sm" />
                                                                        </button>
                                                                    )}
                                                                    <button
                                                                        onClick={() => handlePrintPatientCard(patient)}
                                                                        className="text-gray-600 hover:text-gray-900 p-2 rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors"
                                                                        title="Imprimer carte"
                                                                    >
                                                                        <HiPrinter className="text-sm" />
                                                                    </button>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    ))
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : activeTab === 'admitted' ? (
                        /* Liste des patients admis */
                        <div>
                            <div className="mb-6 flex justify-between items-center">
                                <div>
                                    <h2 className="text-xl font-semibold text-gray-900">Patients Admis</h2>
                                    <p className="text-gray-600 mt-1">Patients dont l'admission a été validée et le paiement effectué</p>
                                </div>
                                <div className="flex space-x-3">
                                    {/* Menu déroulant pour l'impression */}
                                    <div className="relative group">
                                        <button
                                            className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors shadow-md"
                                            disabled={admittedPatients.length === 0}
                                        >
                                            <HiPrinter className="text-sm" />
                                            <span>Imprimer</span>
                                            <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                            </svg>
                                        </button>

                                        {/* Menu déroulant */}
                                        <div className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-xl border border-gray-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                                            <div className="py-2">
                                                <button
                                                    onClick={generateAdmittedPatientsPDF}
                                                    className="w-full text-left px-4 py-3 hover:bg-blue-50 flex items-center space-x-3 transition-colors"
                                                    disabled={admittedPatients.length === 0}
                                                >
                                                    <HiPrinter className="text-blue-600" />
                                                    <div>
                                                        <div className="font-medium text-gray-900">PDF Simple</div>
                                                        <div className="text-sm text-gray-500">Liste basique avec filigrane AF-MED</div>
                                                    </div>
                                                </button>

                                                <button
                                                    onClick={generateDetailedAdmittedPatientsPDF}
                                                    className="w-full text-left px-4 py-3 hover:bg-green-50 flex items-center space-x-3 transition-colors"
                                                    disabled={admittedPatients.length === 0}
                                                >
                                                    <HiClipboardList className="text-green-600" />
                                                    <div>
                                                        <div className="font-medium text-gray-900">Rapport Détaillé</div>
                                                        <div className="text-sm text-gray-500">Groupé par service avec statistiques</div>
                                                    </div>
                                                </button>

                                                <div className="border-t border-gray-100 my-1"></div>

                                                <button
                                                    onClick={exportAdmittedPatientsCSV}
                                                    className="w-full text-left px-4 py-3 hover:bg-purple-50 flex items-center space-x-3 transition-colors"
                                                    disabled={admittedPatients.length === 0}
                                                >
                                                    <HiDownload className="text-purple-600" />
                                                    <div>
                                                        <div className="font-medium text-gray-900">Export CSV</div>
                                                        <div className="text-sm text-gray-500">Données pour Excel/Calc</div>
                                                    </div>
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    <button
                                        onClick={fetchAdmittedPatients}
                                        className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
                                    >
                                        <HiRefresh className="text-sm" />
                                        <span>Actualiser</span>
                                    </button>
                                </div>
                            </div>

                            {/* Statistiques rapides */}
                            <div className="mb-6 grid grid-cols-1 md:grid-cols-4 gap-4">
                                <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                                    <div className="flex items-center">
                                        <HiCheck className="text-green-600 text-2xl mr-3" />
                                        <div>
                                            <p className="text-sm text-green-600 font-medium">Total Admis</p>
                                            <p className="text-2xl font-bold text-green-800">{admittedPatients.length}</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                                    <div className="flex items-center">
                                        <HiClipboardList className="text-blue-600 text-2xl mr-3" />
                                        <div>
                                            <p className="text-sm text-blue-600 font-medium">En Consultation</p>
                                            <p className="text-2xl font-bold text-blue-800">
                                                {admittedPatients.filter(p => p.visitStatus === 'with_doctor').length}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                                <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                                    <div className="flex items-center">
                                        <HiCurrencyDollar className="text-purple-600 text-2xl mr-3" />
                                        <div>
                                            <p className="text-sm text-purple-600 font-medium">Revenus</p>
                                            <p className="text-2xl font-bold text-purple-800">
                                                {admittedPatients.reduce((sum, p) => sum + (p.paymentAmount || 0), 0).toLocaleString('fr-FR', { style: 'currency', currency: 'XAF' })}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                                <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
                                    <div className="flex items-center">
                                        <HiExclamation className="text-orange-600 text-2xl mr-3" />
                                        <div>
                                            <p className="text-sm text-orange-600 font-medium">En Attente</p>
                                            <p className="text-2xl font-bold text-orange-800">
                                                {admittedPatients.filter(p => p.visitStatus === 'vitals_recorded').length}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Table des patients admis */}
                            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                                {loading ? (
                                    <div className="flex items-center justify-center h-64">
                                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500"></div>
                                    </div>
                                ) : admittedPatients.length === 0 ? (
                                    <div className="text-center py-12">
                                        <HiCheck className="mx-auto text-6xl mb-4 text-gray-300" />
                                        <h3 className="text-lg font-medium text-gray-900 mb-2">Aucun patient admis</h3>
                                        <p className="text-gray-500">Les patients dont l'admission a été validée apparaîtront ici.</p>
                                    </div>
                                ) : (
                                    <div className="overflow-x-auto">
                                        <table className="min-w-full divide-y divide-gray-200">
                                            <thead className="bg-green-50">
                                                <tr>
                                                    <th className="px-6 py-4 text-left text-xs font-medium text-green-700 uppercase tracking-wider">
                                                        Patient
                                                    </th>
                                                    <th className="px-6 py-4 text-left text-xs font-medium text-green-700 uppercase tracking-wider">
                                                        Service
                                                    </th>
                                                    <th className="px-6 py-4 text-left text-xs font-medium text-green-700 uppercase tracking-wider">
                                                        Statut
                                                    </th>
                                                    <th className="px-6 py-4 text-left text-xs font-medium text-green-700 uppercase tracking-wider">
                                                        Paiement
                                                    </th>
                                                    <th className="px-6 py-4 text-left text-xs font-medium text-green-700 uppercase tracking-wider">
                                                        Date Admission
                                                    </th>
                                                    <th className="px-6 py-4 text-left text-xs font-medium text-green-700 uppercase tracking-wider">
                                                        Actions
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody className="bg-white divide-y divide-gray-200">
                                                {admittedPatients.map(patient => (
                                                    <tr key={patient.id} className="hover:bg-green-50 transition-colors">
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <div className="flex items-center">
                                                                <div className="flex-shrink-0 h-10 w-10">
                                                                    <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
                                                                        <HiUser className="text-green-600" />
                                                                    </div>
                                                                </div>
                                                                <div className="ml-4">
                                                                    <div className="text-sm font-medium text-gray-900">
                                                                        {patient.name}
                                                                    </div>
                                                                    <div className="text-sm text-gray-500">
                                                                        {patient.patientNumber} • {patient.age} ans
                                                                    </div>
                                                                    <div className="text-xs text-gray-400">
                                                                        {patient.phone}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <div className="text-sm text-gray-900 font-medium">
                                                                {patient.serviceName}
                                                            </div>
                                                            <div className="text-sm text-gray-500">
                                                                {patient.servicePrice?.toLocaleString('fr-FR', { style: 'currency', currency: 'XAF' })}
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            {getStatusBadge(patient.visitStatus)}
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <div className="text-sm text-gray-900 font-medium">
                                                                {patient.paymentAmount?.toLocaleString('fr-FR', { style: 'currency', currency: 'XAF' })}
                                                            </div>
                                                            <div className="text-xs text-gray-500">
                                                                {patient.payerName && `Par: ${patient.payerName}`}
                                                            </div>
                                                            <div className="text-xs text-green-600 font-medium">
                                                                ✓ {patient.paymentStatus === 'completed' ? 'Payé' : patient.paymentStatus}
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                            <div>
                                                                {patient.visitDate ? new Date(patient.visitDate).toLocaleDateString('fr-FR') : 'N/A'}
                                                            </div>
                                                            <div className="text-xs">
                                                                {patient.visitDate ? new Date(patient.visitDate).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : ''}
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                            <div className="flex space-x-2">
                                                                <button
                                                                    onClick={() => handleViewPatient(patient)}
                                                                    className="group relative bg-gradient-to-r from-green-500 to-green-600 text-white px-4 py-2 rounded-lg hover:from-green-600 hover:to-green-700 transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center space-x-2"
                                                                    title="Voir détails du patient"
                                                                >
                                                                    <HiEye className="text-sm" />
                                                                    <span className="text-xs font-medium">Voir</span>
                                                                    <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-20 rounded-lg transition-opacity duration-200"></div>
                                                                </button>
                                                                <button
                                                                    onClick={() => handlePrintPatientCard(patient)}
                                                                    className="text-gray-600 hover:text-gray-900 p-2 rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors"
                                                                    title="Imprimer carte"
                                                                >
                                                                    <HiPrinter className="text-sm" />
                                                                </button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : null}
                </div>
            </div>

            {/* Modals */}
            {/* Modal de succès après enregistrement */}
            {showSuccessModal && registeredPatient && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl p-8 max-w-md w-full mx-4 shadow-2xl">
                        <div className="text-center">
                            <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 mb-4">
                                <HiCheck className="h-8 w-8 text-green-600" />
                            </div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">
                                Patient enregistré avec succès !
                            </h3>
                            <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                                <p className="text-sm text-gray-700 mb-1">
                                    <strong>N° Patient:</strong> {registeredPatient.patientNumber}
                                </p>
                                <p className="text-sm text-gray-700">
                                    <strong>Nom:</strong> {registeredPatient.patient?.name}
                                </p>
                            </div>
                            <p className="text-sm text-gray-600 mb-6">
                                Que souhaitez-vous faire maintenant ?
                            </p>
                        </div>

                        <div className="space-y-3">
                            {registrationMode === 'patient_only' ? (
                                <button
                                    onClick={() => {
                                        handleAdmitPatient(registeredPatient.patient);
                                        setShowSuccessModal(false);
                                    }}
                                    className="w-full flex items-center justify-center space-x-2 bg-indigo-600 text-white px-4 py-3 rounded-lg hover:bg-indigo-700 transition-colors"
                                >
                                    <HiUserAdd />
                                    <span>Admettre à un service</span>
                                </button>
                            ) : (
                                <button
                                    onClick={() => {
                                        handleSendToCashier(registeredPatient.patient);
                                        setShowSuccessModal(false);
                                    }}
                                    className="w-full flex items-center justify-center space-x-2 bg-purple-600 text-white px-4 py-3 rounded-lg hover:bg-purple-700 transition-colors"
                                >
                                    <HiCash />
                                    <span>Envoyer à la caisse</span>
                                </button>
                            )}
                            <button
                                onClick={() => {
                                    handlePrintPatientCard(registeredPatient.patient);
                                    setShowSuccessModal(false);
                                }}
                                className="w-full flex items-center justify-center space-x-2 bg-gray-600 text-white px-4 py-3 rounded-lg hover:bg-gray-700 transition-colors"
                            >
                                <HiPrinter />
                                <span>Imprimer carte patient</span>
                            </button>
                            <button
                                onClick={() => {
                                    setShowSuccessModal(false);
                                    setActiveTab('register');
                                }}
                                className="w-full flex items-center justify-center space-x-2 bg-blue-600 text-white px-4 py-3 rounded-lg hover:bg-blue-700 transition-colors"
                            >
                                <HiUserAdd />
                                <span>Enregistrer un autre patient</span>
                            </button>
                            <button
                                onClick={() => {
                                    setShowSuccessModal(false);
                                    setActiveTab('list');
                                }}
                                className="w-full text-gray-600 hover:text-gray-800 px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                            >
                                Voir la liste des patients
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal de détails patient moderne */}
            {showPatientModal && selectedPatient && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-5xl w-full max-h-[95vh] overflow-hidden">
                        {/* En-tête avec design moderne */}
                        <div className="bg-gradient-to-r from-green-500 to-green-600 px-8 py-6 text-white relative">
                            <button
                                onClick={() => setShowPatientModal(false)}
                                className="absolute top-4 right-4 text-white hover:text-gray-200 p-2 rounded-full hover:bg-white hover:bg-opacity-20 transition-all duration-200"
                            >
                                <HiX className="text-xl" />
                            </button>
                            <div className="flex items-center space-x-4">
                                <div className="w-12 h-12 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                                    <span className="text-2xl font-bold">
                                        {selectedPatient.name?.charAt(0)?.toUpperCase() || 'P'}
                                    </span>
                                </div>
                                <div>
                                    <h2 className="text-2xl font-bold">{selectedPatient.name}</h2>
                                    <p className="text-green-100 font-mono text-lg">{selectedPatient.patientNumber}</p>
                                </div>
                            </div>
                        </div>

                        {/* Navigation par onglets */}
                        <div className="bg-gray-50 border-b border-gray-200">
                            <nav className="flex">
                                <button
                                    onClick={() => handleModalTabChange('informations')}
                                    className={`px-6 py-4 text-sm font-medium border-b-2 flex items-center space-x-2 transition-colors ${
                                        activeModalTab === 'informations'
                                            ? 'border-green-500 text-green-600 bg-white'
                                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                                    }`}
                                >
                                    <HiUser className="text-lg" />
                                    <span>Informations</span>
                                </button>
                                <button
                                    onClick={() => handleModalTabChange('medical')}
                                    className={`px-6 py-4 text-sm font-medium border-b-2 flex items-center space-x-2 transition-colors ${
                                        activeModalTab === 'medical'
                                            ? 'border-green-500 text-green-600 bg-white'
                                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                                    }`}
                                >
                                    <HiClipboardList className="text-lg" />
                                    <span>Médical</span>
                                    {loadingMedical && <div className="w-4 h-4 border-2 border-green-500 border-t-transparent rounded-full animate-spin"></div>}
                                </button>
                                <button
                                    onClick={() => handleModalTabChange('payment')}
                                    className={`px-6 py-4 text-sm font-medium border-b-2 flex items-center space-x-2 transition-colors ${
                                        activeModalTab === 'payment'
                                            ? 'border-green-500 text-green-600 bg-white'
                                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                                    }`}
                                >
                                    <HiCurrencyDollar className="text-lg" />
                                    <span>Paiement</span>
                                    {loadingPayment && <div className="w-4 h-4 border-2 border-green-500 border-t-transparent rounded-full animate-spin"></div>}
                                </button>
                            </nav>
                        </div>

                        {/* Contenu principal */}
                        <div className="p-8 overflow-y-auto max-h-[60vh]">
                            {/* Onglet Informations */}
                            {activeModalTab === 'informations' && (
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                    {/* Informations personnelles */}
                                    <div className="space-y-6">
                                        <div className="flex items-center space-x-3 mb-4">
                                            <HiUser className="text-green-600 text-xl" />
                                            <h3 className="text-lg font-semibold text-gray-900">Informations personnelles</h3>
                                        </div>

                                        <div className="space-y-4">
                                            <div className="flex justify-between items-center py-3 border-b border-gray-100">
                                                <span className="text-sm font-medium text-gray-600">Âge:</span>
                                                <span className="text-lg font-semibold text-gray-900">
                                                    {selectedPatient.dateOfBirth ?
                                                        Math.floor((new Date() - new Date(selectedPatient.dateOfBirth)) / (365.25 * 24 * 60 * 60 * 1000)) + ' ans'
                                                        : 'Non renseigné'
                                                    }
                                                </span>
                                            </div>

                                            <div className="flex justify-between items-center py-3 border-b border-gray-100">
                                                <span className="text-sm font-medium text-gray-600">Téléphone:</span>
                                                <span className="text-lg font-semibold text-gray-900">
                                                    {selectedPatient.phone || 'Non renseigné'}
                                                </span>
                                            </div>

                                            <div className="flex justify-between items-start py-3 border-b border-gray-100">
                                                <span className="text-sm font-medium text-gray-600">Adresse:</span>
                                                <span className="text-lg font-semibold text-gray-900 text-right max-w-xs">
                                                    {selectedPatient.address || 'Non renseignée'}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Statut actuel */}
                                    <div className="space-y-6">
                                        <div className="flex items-center space-x-3 mb-4">
                                            <HiClipboardList className="text-green-600 text-xl" />
                                            <h3 className="text-lg font-semibold text-gray-900">Statut actuel</h3>
                                        </div>

                                        <div className="space-y-4">
                                            <div className="flex justify-between items-center py-3 border-b border-gray-100">
                                                <span className="text-sm font-medium text-gray-600">Statut:</span>
                                                <div className="flex items-center space-x-2">
                                                    <span className="inline-flex px-3 py-1 text-sm font-semibold rounded-full bg-yellow-100 text-yellow-800">
                                                        En attente de consultation
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="flex justify-between items-center py-3 border-b border-gray-100">
                                                <span className="text-sm font-medium text-gray-600">Priorité:</span>
                                                <span className="inline-flex px-3 py-1 text-sm font-semibold rounded-full bg-green-100 text-green-800">
                                                    Normale
                                                </span>
                                            </div>

                                            <div className="flex justify-between items-center py-3 border-b border-gray-100">
                                                <span className="text-sm font-medium text-gray-600">Service:</span>
                                                <span className="text-lg font-semibold text-gray-900">
                                                    {selectedPatient.serviceName || 'Non assigné'}
                                                </span>
                                            </div>

                                            <div className="flex justify-between items-center py-3 border-b border-gray-100">
                                                <span className="text-sm font-medium text-gray-600">Temps d'attente:</span>
                                                <span className="text-lg font-semibold text-orange-600">
                                                    {Math.floor(Math.random() * 60) + 15} min
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Contact d'urgence */}
                                    {(selectedPatient.emergencyContactName || selectedPatient.emergencyContactPhone) && (
                                        <div className="col-span-2 mt-8 bg-red-50 p-6 rounded-xl border border-red-200">
                                            <h3 className="text-lg font-semibold text-red-900 mb-4 flex items-center">
                                                <HiExclamation className="mr-2 text-red-600" />
                                                Contact d'Urgence
                                            </h3>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                <div>
                                                    <label className="text-sm font-medium text-red-700">Nom</label>
                                                    <p className="text-red-900 font-semibold">{selectedPatient.emergencyContactName || 'Non renseigné'}</p>
                                                </div>
                                                <div>
                                                    <label className="text-sm font-medium text-red-700">Téléphone</label>
                                                    <p className="text-red-900 font-semibold">{selectedPatient.emergencyContactPhone || 'Non renseigné'}</p>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Onglet Médical */}
                            {activeModalTab === 'medical' && (
                                <div className="space-y-8">
                                    {loadingMedical ? (
                                        <div className="flex items-center justify-center py-12">
                                            <div className="w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full animate-spin"></div>
                                            <span className="ml-3 text-gray-600">Chargement des données médicales...</span>
                                        </div>
                                    ) : medicalData ? (
                                        <>
                                            {/* Signes vitaux récents */}
                                            <div className="bg-blue-50 p-6 rounded-xl border border-blue-200">
                                                <h3 className="text-lg font-semibold text-blue-900 mb-4 flex items-center">
                                                    <HiHeart className="mr-2 text-blue-600" />
                                                    Signes Vitaux Récents
                                                </h3>
                                                {medicalData.vital_signs && medicalData.vital_signs.length > 0 ? (
                                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                                        {medicalData.vital_signs.slice(0, 3).map((vital, index) => (
                                                            <div key={index} className="bg-white p-4 rounded-lg border border-blue-100">
                                                                <div className="text-sm text-blue-600 mb-2">
                                                                    {new Date(vital.created_at).toLocaleDateString('fr-FR')}
                                                                </div>
                                                                <div className="space-y-2 text-sm">
                                                                    {vital.temperature && <div>🌡️ Température: {vital.temperature}°C</div>}
                                                                    {vital.blood_pressure && <div>🩸 Tension: {vital.blood_pressure}</div>}
                                                                    {vital.heart_rate && <div>❤️ Pouls: {vital.heart_rate} bpm</div>}
                                                                    {vital.weight && <div>⚖️ Poids: {vital.weight} kg</div>}
                                                                </div>
                                                                {vital.nurse_name && (
                                                                    <div className="text-xs text-gray-500 mt-2">Par: {vital.nurse_name}</div>
                                                                )}
                                                            </div>
                                                        ))}
                                                    </div>
                                                ) : (
                                                    <p className="text-blue-700">Aucun signe vital enregistré</p>
                                                )}
                                            </div>

                                            {/* Consultations récentes */}
                                            <div className="bg-green-50 p-6 rounded-xl border border-green-200">
                                                <h3 className="text-lg font-semibold text-green-900 mb-4 flex items-center">
                                                    <HiClipboardList className="mr-2 text-green-600" />
                                                    Consultations Récentes
                                                </h3>
                                                {medicalData.consultations && medicalData.consultations.length > 0 ? (
                                                    <div className="space-y-4">
                                                        {medicalData.consultations.slice(0, 3).map((consultation, index) => (
                                                            <div key={index} className="bg-white p-4 rounded-lg border border-green-100">
                                                                <div className="flex justify-between items-start mb-2">
                                                                    <div className="text-sm font-medium text-green-800">
                                                                        Dr. {consultation.doctor_name} - {consultation.service_name}
                                                                    </div>
                                                                    <div className="text-xs text-green-600">
                                                                        {new Date(consultation.created_at).toLocaleDateString('fr-FR')}
                                                                    </div>
                                                                </div>
                                                                <div className="text-sm text-gray-700 mb-2">
                                                                    <strong>Diagnostic:</strong> {consultation.diagnosis}
                                                                </div>
                                                                {consultation.notes && (
                                                                    <div className="text-sm text-gray-600">
                                                                        <strong>Notes:</strong> {consultation.notes}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        ))}
                                                    </div>
                                                ) : (
                                                    <p className="text-green-700">Aucune consultation enregistrée</p>
                                                )}
                                            </div>
                                        </>
                                    ) : (
                                        <div className="text-center py-12">
                                            <HiClipboardList className="mx-auto h-12 w-12 text-gray-400" />
                                            <h3 className="mt-2 text-sm font-medium text-gray-900">Aucune donnée médicale</h3>
                                            <p className="mt-1 text-sm text-gray-500">
                                                Aucune information médicale disponible pour ce patient.
                                            </p>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Onglet Paiement */}
                            {activeModalTab === 'payment' && (
                                <div className="space-y-8">
                                    {loadingPayment ? (
                                        <div className="flex items-center justify-center py-12">
                                            <div className="w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full animate-spin"></div>
                                            <span className="ml-3 text-gray-600">Chargement des données de paiement...</span>
                                        </div>
                                    ) : paymentData ? (
                                        <>
                                            {/* Résumé des paiements */}
                                            <div className="bg-gradient-to-r from-green-50 to-blue-50 p-6 rounded-xl border border-green-200">
                                                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                                                    <HiCurrencyDollar className="mr-2 text-green-600" />
                                                    Résumé Financier
                                                </h3>
                                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                                    <div className="bg-white p-4 rounded-lg border border-green-100">
                                                        <div className="text-sm text-gray-600 mb-1">Total Payé</div>
                                                        <div className="text-2xl font-bold text-green-600">
                                                            {(paymentData.summary?.total_paid || 0).toLocaleString('fr-FR', {
                                                                style: 'currency',
                                                                currency: 'XAF'
                                                            })}
                                                        </div>
                                                    </div>
                                                    <div className="bg-white p-4 rounded-lg border border-orange-100">
                                                        <div className="text-sm text-gray-600 mb-1">En Attente</div>
                                                        <div className="text-2xl font-bold text-orange-600">
                                                            {(paymentData.summary?.total_pending || 0).toLocaleString('fr-FR', {
                                                                style: 'currency',
                                                                currency: 'XAF'
                                                            })}
                                                        </div>
                                                    </div>
                                                    <div className="bg-white p-4 rounded-lg border border-blue-100">
                                                        <div className="text-sm text-gray-600 mb-1">Total Général</div>
                                                        <div className="text-2xl font-bold text-blue-600">
                                                            {((paymentData.summary?.total_paid || 0) + (paymentData.summary?.total_pending || 0)).toLocaleString('fr-FR', {
                                                                style: 'currency',
                                                                currency: 'XAF'
                                                            })}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Paiements des visites */}
                                            <div className="bg-green-50 p-6 rounded-xl border border-green-200">
                                                <h3 className="text-lg font-semibold text-green-900 mb-4 flex items-center">
                                                    <HiClipboardCheck className="mr-2 text-green-600" />
                                                    Paiements des Consultations
                                                </h3>
                                                {paymentData.visit_payments && paymentData.visit_payments.length > 0 ? (
                                                    <div className="space-y-4">
                                                        {paymentData.visit_payments.map((payment, index) => (
                                                            <div key={index} className="bg-white p-4 rounded-lg border border-green-100">
                                                                <div className="flex justify-between items-start mb-2">
                                                                    <div className="text-sm font-medium text-green-800">
                                                                        {payment.service_name}
                                                                    </div>
                                                                    <div className="flex items-center space-x-2">
                                                                        <span className={`px-2 py-1 text-xs rounded-full ${
                                                                            payment.status === 'completed'
                                                                                ? 'bg-green-100 text-green-800'
                                                                                : payment.status === 'pending'
                                                                                ? 'bg-yellow-100 text-yellow-800'
                                                                                : 'bg-red-100 text-red-800'
                                                                        }`}>
                                                                            {payment.status === 'completed' ? 'Payé' :
                                                                             payment.status === 'pending' ? 'En attente' : 'Annulé'}
                                                                        </span>
                                                                        <div className="text-lg font-bold text-green-600">
                                                                            {parseFloat(payment.amount).toLocaleString('fr-FR', {
                                                                                style: 'currency',
                                                                                currency: 'XAF'
                                                                            })}
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                                <div className="text-sm text-gray-600 mb-1">
                                                                    <strong>Payeur:</strong> {payment.payer_name || 'Non spécifié'}
                                                                </div>
                                                                <div className="text-sm text-gray-600 mb-1">
                                                                    <strong>Date de visite:</strong> {new Date(payment.visit_date).toLocaleDateString('fr-FR')}
                                                                </div>
                                                                {payment.cashier_name && (
                                                                    <div className="text-xs text-gray-500">
                                                                        Caissier: {payment.cashier_name}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        ))}
                                                    </div>
                                                ) : (
                                                    <p className="text-green-700">Aucun paiement de consultation enregistré</p>
                                                )}
                                            </div>

                                            {/* Paiements des tests de laboratoire */}
                                            {paymentData.lab_payments && paymentData.lab_payments.length > 0 && (
                                                <div className="bg-orange-50 p-6 rounded-xl border border-orange-200">
                                                    <h3 className="text-lg font-semibold text-orange-900 mb-4 flex items-center">
                                                        <HiBeaker className="mr-2 text-orange-600" />
                                                        Paiements des Tests de Laboratoire
                                                    </h3>
                                                    <div className="space-y-4">
                                                        {paymentData.lab_payments.map((payment, index) => (
                                                            <div key={index} className="bg-white p-4 rounded-lg border border-orange-100">
                                                                <div className="flex justify-between items-start mb-2">
                                                                    <div className="text-sm font-medium text-orange-800">
                                                                        {payment.test_type}
                                                                    </div>
                                                                    <div className="flex items-center space-x-2">
                                                                        <span className={`px-2 py-1 text-xs rounded-full ${
                                                                            payment.payment_status === 'paid'
                                                                                ? 'bg-green-100 text-green-800'
                                                                                : payment.payment_status === 'pending'
                                                                                ? 'bg-yellow-100 text-yellow-800'
                                                                                : 'bg-red-100 text-red-800'
                                                                        }`}>
                                                                            {payment.payment_status === 'paid' ? 'Payé' :
                                                                             payment.payment_status === 'pending' ? 'En attente' : 'Annulé'}
                                                                        </span>
                                                                        <div className="text-lg font-bold text-orange-600">
                                                                            {parseFloat(payment.amount).toLocaleString('fr-FR', {
                                                                                style: 'currency',
                                                                                currency: 'XAF'
                                                                            })}
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                                <div className="text-sm text-gray-600 mb-1">
                                                                    <strong>Payeur:</strong> {payment.payer_name || 'Non spécifié'}
                                                                </div>
                                                                {payment.payment_date && (
                                                                    <div className="text-sm text-gray-600 mb-1">
                                                                        <strong>Date de paiement:</strong> {new Date(payment.payment_date).toLocaleDateString('fr-FR')}
                                                                    </div>
                                                                )}
                                                                {payment.cashier_name && (
                                                                    <div className="text-xs text-gray-500">
                                                                        Caissier: {payment.cashier_name}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </>
                                    ) : (
                                        <div className="text-center py-12">
                                            <HiCurrencyDollar className="mx-auto h-12 w-12 text-gray-400" />
                                            <h3 className="mt-2 text-sm font-medium text-gray-900">Aucune donnée de paiement</h3>
                                            <p className="mt-1 text-sm text-gray-500">
                                                Aucune information de paiement disponible pour ce patient.
                                            </p>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Actions en bas */}
                        <div className="bg-gray-50 px-8 py-6 border-t border-gray-200">
                            <div className="flex justify-between items-center">
                                <div className="flex space-x-3">
                                    <button
                                        onClick={() => {
                                            if (selectedPatient.phone) {
                                                window.open(`tel:${selectedPatient.phone}`, '_self');
                                            }
                                        }}
                                        className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                                        disabled={!selectedPatient.phone}
                                    >
                                        <HiUser className="text-sm" />
                                        <span>Appeler</span>
                                    </button>
                                    <button
                                        onClick={() => handlePrintPatientCard(selectedPatient)}
                                        className="flex items-center space-x-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                                    >
                                        <HiPrinter className="text-sm" />
                                        <span>Imprimer</span>
                                    </button>
                                </div>

                                <div className="flex space-x-3">
                                    <button
                                        onClick={() => setShowPatientModal(false)}
                                        className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                                    >
                                        Fermer
                                    </button>
                                    <button
                                        onClick={() => {
                                            setShowPatientModal(false);
                                            handleEditPatient(selectedPatient);
                                        }}
                                        className="flex items-center space-x-2 px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                                    >
                                        <HiPencil className="text-sm" />
                                        <span>Modifier</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal d'admission à un service */}
            {showAdmissionModal && patientToAdmit && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4 shadow-2xl">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-lg font-semibold text-gray-800">
                                Admettre le Patient à un Service
                            </h3>
                            <button
                                onClick={() => setShowAdmissionModal(false)}
                                className="text-gray-400 hover:text-gray-600 p-2 rounded-lg hover:bg-gray-100 transition-colors"
                            >
                                <HiX className="text-xl" />
                            </button>
                        </div>

                        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                            <p className="text-sm text-gray-700 mb-1">
                                <strong>Patient :</strong> {patientToAdmit.name}
                            </p>
                            <p className="text-sm text-gray-700">
                                <strong>N° Patient :</strong> {patientToAdmit.patientNumber}
                            </p>
                        </div>

                        <form onSubmit={(e) => {
                            e.preventDefault();
                            const serviceId = e.target.serviceId.value;
                            if (serviceId) {
                                handleAdmissionSubmit(serviceId);
                            }
                        }}>
                            <div className="mb-6">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Sélectionner un service *
                                </label>
                                <select
                                    name="serviceId"
                                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    required
                                >
                                    <option value="">Choisir un service</option>
                                    {services.map(service => (
                                        <option key={service.id} value={service.id}>
                                            {service.name} - {service.price ? service.price.toLocaleString('fr-FR', { style: 'currency', currency: 'XAF' }) : '0 XAF'}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="flex space-x-3">
                                <button
                                    type="button"
                                    onClick={() => setShowAdmissionModal(false)}
                                    className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                                >
                                    Annuler
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2"
                                >
                                    <HiUserAdd />
                                    <span>Admettre</span>
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal d'édition patient */}
            <EditPatientModal
                isOpen={showEditModal}
                onClose={() => setShowEditModal(false)}
                patient={selectedPatient}
                services={services}
                onPatientUpdated={(updatedPatient) => {
                    setPatients(patients.map(p =>
                        p.id === selectedPatient.id ? { ...p, ...updatedPatient } : p
                    ));
                    fetchPendingPatients();
                    setShowEditModal(false);
                }}
            />
        </div>
    );
};

export default PatientManagement;