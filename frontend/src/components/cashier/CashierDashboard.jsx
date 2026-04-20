import React, { useState, useEffect } from 'react';
import { cashierAPI, hospitalisationAPI, labAPI } from '../../services/api';
import {
  HiCurrencyDollar,
  HiClipboardList,
  HiBeaker,
  HiChartBar,
  HiClock,
  HiCheckCircle,
  HiExclamationCircle,
  HiRefresh,
  HiPrinter,
  HiEye,
  HiDocumentText,
  HiSearch,
  HiCalendar,
  HiUser,
  HiX
} from 'react-icons/hi';
import { FiFilter } from 'react-icons/fi';
import PaymentReceiptPrint from './PaymentReceiptPrint';
import InvoiceManager from './InvoiceManager';

const CashierDashboard = () => {
  const [pendingPayments, setPendingPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [payerName, setPayerName] = useState('');
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard', 'pending', 'history', 'hospitalisation', 'lab', 'invoices'
  const [paymentsHistory, setPaymentsHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [paymentFilter, setPaymentFilter] = useState('all'); // 'all', 'consultation', 'laboratory', 'hospitalisation'
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState('');

  // États pour les filtres des paiements en attente
  const [pendingSearchTerm, setPendingSearchTerm] = useState('');
  const [pendingServiceFilter, setPendingServiceFilter] = useState('all');

  // Fonction pour déterminer le type de service
  const getServiceType = (serviceName) => {
    if (!serviceName) return 'medical';

    const service = serviceName.toLowerCase();

    if (service.includes('consultation')) return 'consultation';
    if (service.includes('chirurgie') || service.includes('opération')) return 'surgery';
    if (service.includes('urgence')) return 'emergency';
    if (service.includes('vaccination') || service.includes('vaccin')) return 'vaccination';
    if (service.includes('hospitalisation') || service.includes('hospitalisé')) return 'hospitalization';
    if (service.includes('examen') || service.includes('test') || service.includes('radio')) return 'examination';

    return 'medical'; // Type par défaut pour les services médicaux
  };

  // Fonction pour obtenir l'icône du service
  const getServiceIcon = (type) => {
    switch (type) {
      case 'consultation':
        return <HiUser className="text-blue-500 mr-2" />;
      case 'surgery':
        return <HiClipboardList className="text-red-500 mr-2" />;
      case 'emergency':
        return <HiExclamationCircle className="text-red-600 mr-2" />;
      case 'vaccination':
        return <HiCheckCircle className="text-green-500 mr-2" />;
      case 'examination':
        return <HiEye className="text-purple-500 mr-2" />;
      case 'laboratory':
        return <HiBeaker className="text-yellow-500 mr-2" />;
      case 'hospitalization':
        return <HiCurrencyDollar className="text-indigo-500 mr-2" />;
      default:
        return <HiDocumentText className="text-gray-500 mr-2" />;
    }
  };

  // Fonction pour obtenir le label du service
  const getServiceLabel = (type) => {
    switch (type) {
      case 'consultation':
        return 'Consultation';
      case 'surgery':
        return 'Chirurgie';
      case 'emergency':
        return 'Urgence';
      case 'vaccination':
        return 'Vaccination';
      case 'examination':
        return 'Examen';
      case 'laboratory':
        return 'Laboratoire';
      case 'hospitalization':
        return 'Hospitalisation';
      case 'medical':
        return 'Service médical';
      default:
        return 'Service';
    }
  };

  // Fonctions pour les statuts de paiement
  const getPaymentStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'paid':
        return 'bg-blue-100 text-blue-800';
      case 'partial_paid':
        return 'bg-orange-100 text-orange-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getPaymentStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <HiCheckCircle className="w-3 h-3" />;
      case 'paid':
        return <HiCurrencyDollar className="w-3 h-3" />;
      case 'partial_paid':
        return <HiClock className="w-3 h-3" />;
      case 'pending':
        return <HiExclamationCircle className="w-3 h-3" />;
      case 'cancelled':
        return <HiRefresh className="w-3 h-3" />;
      default:
        return <HiDocumentText className="w-3 h-3" />;
    }
  };

  const getPaymentStatusText = (status) => {
    switch (status) {
      case 'completed':
        return 'Paiement validé';
      case 'paid':
        return 'Hospitalisation payée';
      case 'partial_paid':
        return 'Hospitalisation partiellement payée';
      case 'pending':
        return 'En attente de paiement';
      case 'cancelled':
        return 'Paiement annulé';
      default:
        return status;
    }
  };

  // États pour le dashboard
  const [dashboardStats, setDashboardStats] = useState({
    pendingPayments: 0,
    pendingAmount: 0,
    todayPayments: 0,
    todayAmount: 0,
    labTestsPending: 0,
    labAmount: 0,
    hospitalisationsPending: 0,
    totalRevenue: 0
  });
  const [lastUpdate, setLastUpdate] = useState(new Date());

  // États pour l'impression
  const [showReceiptPrint, setShowReceiptPrint] = useState(false);
  const [receiptData, setReceiptData] = useState(null);

  // Nouveaux états pour hospitalisation
  const [pendingHospitalisations, setPendingHospitalisations] = useState([]);
  const [selectedHosp, setSelectedHosp] = useState(null);
  const [hospServices, setHospServices] = useState([]);
  const [hospLoading, setHospLoading] = useState(false);
  const [hospPayAmount, setHospPayAmount] = useState('');
  const [hospPayMethod, setHospPayMethod] = useState('cash');
  const [hospPayRef, setHospPayRef] = useState('');
  const [hospPayNote, setHospPayNote] = useState('');
  const [hospPayError, setHospPayError] = useState('');
  const [hospPaySuccess, setHospPaySuccess] = useState('');

  // Nouveaux états pour paiement partiel par ligne
  const [selectedServiceIds, setSelectedServiceIds] = useState([]);
  const [partialPayMode, setPartialPayMode] = useState(false);

  // Afficher les examens labo à payer pour chaque paiement en attente
  const [pendingLabTests, setPendingLabTests] = useState({});
  const [labLoading, setLabLoading] = useState(false);
  const [selectedTest, setSelectedTest] = useState(null);
  const [pendingLabBills, setPendingLabBills] = useState([]);
  const [labPayerNames, setLabPayerNames] = useState({}); // { [lab_test_id]: payerName }
  const [labPaymentInProgress, setLabPaymentInProgress] = useState(null); // lab_test_id en cours

  // Historique paiements labo
  const [labPaymentsHistory, setLabPaymentsHistory] = useState([]);
  const [labPaymentsLoading, setLabPaymentsLoading] = useState(false);
  const [hospPaymentsHistory, setHospPaymentsHistory] = useState([]);

  const fetchPendingPayments = async () => {
    try {
      setLoading(true);
      const { patients } = await cashierAPI.getPendingPayments();
      setPendingPayments(patients);
    } catch (err) {
      setError('Erreur lors du chargement des paiements en attente');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchDashboardStats = async () => {
    try {
      // Utiliser la nouvelle API pour les statistiques
      const statsResponse = await cashierAPI.getCashierStats();

      if (statsResponse.status === 'success') {
        const stats = statsResponse.stats;
        setDashboardStats({
          pendingPayments: stats.pending_payments,
          pendingAmount: stats.pending_amount,
          todayPayments: stats.today_payments,
          todayAmount: stats.today_amount,
          labTestsPending: stats.lab_tests_pending,
          labAmount: stats.lab_amount,
          hospitalisationsPending: stats.hospitalisation_pending,
          totalRevenue: stats.total_revenue
        });
      }

      setLastUpdate(new Date());
    } catch (err) {
      console.error('Erreur lors du chargement des statistiques:', err);
      // Fallback vers l'ancienne méthode si l'API échoue
      try {
        const [pendingResponse, historyResponse, labBillsResponse] = await Promise.all([
          cashierAPI.getPendingPayments(),
          cashierAPI.getPaymentsHistory(),
          cashierAPI.getPendingLabBills().catch(() => ({ pending_lab_bills: [] }))
        ]);

        const pending = pendingResponse.patients || [];
        const history = historyResponse.payments || [];
        const labBills = labBillsResponse.pending_lab_bills || [];

        const pendingAmount = pending.reduce((sum, p) => sum + (p.price || 0), 0);

        const today = new Date().toDateString();
        const todayPayments = history.filter(p =>
          p.completed_at && new Date(p.completed_at).toDateString() === today
        );
        const todayAmount = todayPayments.reduce((sum, p) => sum + (p.amount || 0), 0);

        const labAmount = labBills.reduce((sum, bill) =>
          sum + bill.tests.reduce((testSum, test) => testSum + (test.price || 0), 0), 0
        );

        const totalRevenue = history
          .filter(p => p.status === 'completed')
          .reduce((sum, p) => sum + (p.amount || 0), 0);

        setDashboardStats({
          pendingPayments: pending.length,
          pendingAmount,
          todayPayments: todayPayments.length,
          todayAmount,
          labTestsPending: labBills.reduce((sum, bill) => sum + bill.tests.length, 0),
          labAmount,
          hospitalisationsPending: 0,
          totalRevenue
        });

        setLastUpdate(new Date());
      } catch (fallbackErr) {
        console.error('Erreur lors du fallback:', fallbackErr);
      }
    }
  };

  const fetchPaymentsHistory = async () => {
    setLoadingHistory(true);
    try {
      const { payments } = await cashierAPI.getPaymentsHistory();
      setPaymentsHistory(payments || []);
    } catch (err) {
      setError('Erreur lors du chargement de l\'historique des paiements');
    } finally {
      setLoadingHistory(false);
    }
  };

  // Charger les hospitalisations à payer
  const fetchPendingHospitalisations = async () => {
    setHospLoading(true);
    try {
      const { hospitalisations } = await hospitalisationAPI.getAll();
      const filtered = [];
      for (const hosp of hospitalisations) {
        try {
          const billData = await hospitalisationAPI.getBill(hosp.id);
          if (billData.bill && (billData.bill.status === 'pending' || billData.bill.status === 'partially_paid')) {
            filtered.push({
              ...hosp,
              billAmount: billData.bill.total_amount,
              billStatus: billData.bill.status,
              paidAmount: billData.bill.paid_amount || 0
            });
          }
        } catch (err) {
          console.error(`Erreur lors du chargement de la facture pour l'hospitalisation ${hosp.id}:`, err);
        }
      }
      setPendingHospitalisations(filtered);
    } catch (e) {
      setHospPayError('Erreur lors du chargement des hospitalisations');
      console.error('Erreur:', e);
    } finally {
      setHospLoading(false);
    }
  };

  // Récupérer les factures labo à valider (nouvelle route backend)
  const fetchPendingLabBills = async () => {
    setLabLoading(true);
    try {
      const res = await cashierAPI.getPendingLabBills();
      setPendingLabBills(res.pending_lab_bills || []);
    } catch (e) {
      setPendingLabBills([]);
    } finally {
      setLabLoading(false);
    }
  };

  // Charger les examens labo à payer pour chaque visite en attente
  useEffect(() => {
    const fetchLabTestsForPending = async () => {
      const result = {};
      for (const payment of pendingPayments) {
        try {
          const res = await cashierAPI.getLabTestsForVisit(payment.visitId);
          result[payment.visitId] = res.tests || [];
        } catch (e) {
          result[payment.visitId] = [];
        }
      }
      setPendingLabTests(result);
    };
    if (pendingPayments.length > 0) fetchLabTestsForPending();
  }, [pendingPayments]);

  useEffect(() => {
    fetchPendingPayments();
    fetchDashboardStats();
    // Refresh every 30 seconds
    const interval = setInterval(() => {
      fetchPendingPayments();
      fetchDashboardStats();
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (activeTab === 'history') {
      fetchPaymentsHistory();
      fetchLabPaymentsHistory();
      fetchPendingLabBills();
    } else if (activeTab === 'hospitalisation') {
      fetchPendingHospitalisations();
    } else if (activeTab === 'lab') {
      fetchPendingLabBills();
      fetchLabPaymentsHistory();
    }
  }, [activeTab, pendingPayments]);

  const handlePaymentValidation = async (visitId) => {
    // Validation côté client
    if (!payerName.trim()) {
      setError('Le nom du payeur est requis');
      return;
    }

    const patient = pendingPayments.find(p => p.visitId === visitId);
    if (!patient) {
      setError('Patient non trouvé');
      return;
    }

    // Confirmation avant validation
    const confirmMessage = `Confirmer le paiement de ${patient.price?.toLocaleString('fr-FR')} XAF pour ${patient.name} ?\n\nService: ${patient.serviceName}\nPayeur: ${payerName}`;
    if (!window.confirm(confirmMessage)) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
        const response = await cashierAPI.validatePayment(visitId, {
            payer_name: payerName.trim(),
            cashier_id: JSON.parse(sessionStorage.getItem('user')).id
        });

        if (response.status === 'success') {
            // Succès immédiat
            setSuccess(`Paiement de ${patient.price?.toLocaleString('fr-FR')} XAF validé avec succès pour ${patient.name}`);
            setSelectedPayment(null);
            setPayerName('');

            // Mettre à jour la liste des paiements en attente
            setPendingPayments(prev => prev.filter(p => p.visitId !== visitId));

            // Mettre à jour les statistiques
            fetchDashboardStats();

            // Préparer et afficher le reçu de paiement
            const receiptData = {
                id: response.paymentId || visitId,
                patient_name: patient.name,
                patient_number: patient.patientNumber,
                service_name: patient.serviceName,
                amount: patient.price,
                payer_name: payerName.trim(),
                date: new Date().toISOString(),
                invoice_number: `PAY-${Date.now()}`,
                cashier_name: JSON.parse(sessionStorage.getItem('user')).name,
                type: 'payment_validation',
                status: 'completed'
            };

            // Afficher le reçu automatiquement
            setReceiptData(receiptData);
            setShowReceiptPrint(true);

            // Actualiser les factures si on est dans l'onglet factures
            if (activeTab === 'invoices') {
              // Déclencher un refresh des factures
              window.dispatchEvent(new CustomEvent('refreshInvoices'));
            }

            // Auto-fermer le message de succès après 5 secondes
            setTimeout(() => setSuccess(null), 5000);
        }
    } catch (err) {
        const errorMessage = err.response?.data?.message || 'Erreur lors de la validation du paiement';
        setError(errorMessage);

        // Si le paiement a déjà été traité, retirer de la liste
        if (errorMessage.includes('déjà été traité') || errorMessage.includes('already processed')) {
          setPendingPayments(prev => prev.filter(p => p.visitId !== visitId));
          setSelectedPayment(null);
          setPayerName('');
        }
    } finally {
        setLoading(false);
    }
};

const handlePaymentCancellation = async (visitId) => {
    try {
        const response = await cashierAPI.cancelPayment(visitId);

        if (response.status === 'success') {
            // La mise à jour du statut est maintenant gérée côté serveur
            // dans la fonction cancelPayment
            setPendingPayments(pendingPayments.filter(p => p.visitId !== visitId));
            setError('');
            setSuccess('Paiement annulé avec succès');
        }
    } catch (error) {
        setError('Erreur lors de l\'annulation du paiement');
        console.error('Erreur:', error);
    }
};

  // Afficher les services d'une hospitalisation
  const handleShowHospDetails = async (hosp) => {
    setSelectedHosp(hosp);
    setHospLoading(true);
    setHospPayError('');
    setHospPaySuccess('');
    setSelectedServiceIds([]); // reset sélection
    setPartialPayMode(false);
    try {
      const res = await hospitalisationAPI.getHospitalisationServices(hosp.id);
      setHospServices(res.items || []);
    } catch (e) {
      setHospPayError('Erreur lors du chargement des services');
    } finally {
      setHospLoading(false);
    }
  };

  // Paiement hospitalisation (total ou partiel)
  const handleHospPayment = async (e) => {
    e.preventDefault();
    setHospPayError('');
    setHospPaySuccess('');
    try {
      // Toujours recharger la facture juste avant le paiement
      const billData = await hospitalisationAPI.getBill(selectedHosp.id);
      let total = billData.bill?.total_amount || 0;
      let paid = billData.bill?.paid_amount || 0;
      let remainingAmount = total - paid;
      remainingAmount = Number(remainingAmount);
      if (!hospPayRef.trim()) {
        setHospPayError('Veuillez renseigner le nom du payeur.');
        return;
      }
      // Paiement partiel par lignes sélectionnées
      if (partialPayMode && selectedServiceIds.length > 0) {
        // Filtrer les lignes déjà payées
        const selectedLines = hospServices.filter(s => selectedServiceIds.includes(s.id) && !(s.paid === 1 || s.is_paid === true));
        const filteredServiceIds = selectedLines.map(s => s.id);
        if (filteredServiceIds.length === 0) {
          setHospPayError('Toutes les lignes sélectionnées sont déjà payées.');
          return;
        }
        const amount = selectedLines.reduce((sum, s) => sum + (s.total_price || 0), 0);
        if (amount <= 0) {
          setHospPayError('Aucun montant à payer pour la sélection.');
          return;
        }
        const response = await hospitalisationAPI.payHospitalisationBill(selectedHosp.id, {
          amount,
          payment_method: 'cash',
          reference_number: hospPayRef,
          notes: '',
          service_item_ids: filteredServiceIds
        });
        if (response.status === 'success') {
          setHospPaySuccess('Paiement partiel enregistré avec succès');
          setHospPayRef('');
          setSelectedServiceIds([]);
          fetchPendingHospitalisations();
          // Rafraîchir la liste des services pour mettre à jour les badges
          const servicesRes = await hospitalisationAPI.getHospitalisationServices(selectedHosp.id);
          setHospServices(servicesRes.items || []);
        } else {
          setHospPayError(response.message || 'Erreur lors du paiement');
        }
        return;
      }
      // Paiement total restant (logique actuelle)
      if (isNaN(remainingAmount) || remainingAmount <= 0) {
        setHospPayError('Aucun montant restant à payer. Facture déjà réglée ou montant invalide.');
        return;
      }
      const response = await hospitalisationAPI.payHospitalisationBill(selectedHosp.id, {
        amount: remainingAmount,
        payment_method: 'cash',
        reference_number: hospPayRef,
        notes: ''
      });
      if (response.status === 'success') {
        setHospPaySuccess('Paiement enregistré avec succès');
        setHospPayRef('');
        fetchPendingHospitalisations();
        // Rafraîchir la liste des services pour mettre à jour les badges
        const servicesRes = await hospitalisationAPI.getHospitalisationServices(selectedHosp.id);
        setHospServices(servicesRes.items || []);
      } else {
        setHospPayError(response.message || 'Erreur lors du paiement');
      }
    } catch (e) {
      // Gestion d'erreur explicite pour lignes déjà payées
      if (e.response && e.response.data && typeof e.response.data.message === 'string' && e.response.data.message.toLowerCase().includes('déjà payé')) {
        setHospPayError('Certaines lignes sélectionnées sont déjà payées. Veuillez rafraîchir la page ou désélectionner ces lignes.');
      } else {
        setHospPayError(e.response?.data?.message || 'Erreur lors du paiement. Veuillez réessayer.');
      }
      // Rafraîchir la liste des services pour éviter la sélection de lignes déjà payées
      const servicesRes = await hospitalisationAPI.getHospitalisationServices(selectedHosp.id);
      setHospServices(servicesRes.items || []);
    }
  };

  const handleLabTestPayment = async (testId, payerName) => {
    setLabPaymentInProgress(testId);
    try {
      await labAPI.payTest(testId, { payer_name: payerName });
      // Rafraîchir la liste des factures labo
      fetchPendingLabBills();
      setSuccess('Paiement du test enregistré avec succès');
      setLabPayerNames(prev => ({ ...prev, [testId]: '' }));
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors du paiement du test');
    } finally {
      setLabPaymentInProgress(null);
    }
  };

  const fetchLabPaymentsHistory = async () => {
    setLabPaymentsLoading(true);
    try {
      const res = await cashierAPI.getLabPaymentsHistory();
      setLabPaymentsHistory(res.payments || []);
    } catch (e) {
      setLabPaymentsHistory([]);
    } finally {
      setLabPaymentsLoading(false);
    }
  };

  // Fonction pour filtrer tous les paiements
  const getFilteredPayments = () => {
    // Combiner tous les paiements
    const allPayments = [
      ...paymentsHistory.map(p => ({
        ...p,
        type: getServiceType(p.service_name),
        date: p.created_at,
        patient_name: p.patient_name,
        amount: p.amount,
        status: p.status,
        cashier_name: p.cashier_name,
        service_name: p.service_name || 'Service médical',
        invoice_number: p.invoice_number
      })),
      ...labPaymentsHistory.map(p => ({
        ...p,
        type: 'laboratory',
        date: p.payment_date,
        patient_name: p.patient_name,
        amount: p.amount,
        status: 'completed',
        cashier_name: p.cashier_name,
        service_name: p.test_name || 'Examen laboratoire',
        invoice_number: p.invoice_number
      })),
      // Ajouter les paiements d'hospitalisation
      ...(hospPaymentsHistory || []).map(p => ({
        ...p,
        type: 'hospitalization',
        date: p.payment_date || p.created_at,
        patient_name: p.patient_name,
        amount: p.amount,
        status: p.status === 'completed' ? 'paid' : p.status === 'partial' ? 'partial_paid' : p.status,
        cashier_name: p.cashier_name,
        service_name: 'Hospitalisation',
        invoice_number: p.reference_number || `HOSP-${p.id}`
      }))
    ];

    return allPayments.filter(payment => {
      // Filtre par type
      if (paymentFilter !== 'all' && payment.type !== paymentFilter) {
        return false;
      }

      // Filtre par recherche
      if (searchTerm && !payment.patient_name?.toLowerCase().includes(searchTerm.toLowerCase()) &&
          !payment.patient_number?.toLowerCase().includes(searchTerm.toLowerCase()) &&
          !payment.service_name?.toLowerCase().includes(searchTerm.toLowerCase()) &&
          !payment.invoice_number?.toLowerCase().includes(searchTerm.toLowerCase())) {
        return false;
      }

      // Filtre par date
      if (dateFilter && payment.date) {
        const paymentDate = new Date(payment.date).toISOString().split('T')[0];
        if (paymentDate !== dateFilter) {
          return false;
        }
      }

      return true;
    }).sort((a, b) => new Date(b.date) - new Date(a.date));
  };

  const filteredPaymentsHistory = getFilteredPayments();

  // Fonction de filtrage pour les paiements en attente
  const getFilteredPendingPayments = () => {
    return pendingPayments.filter(payment => {
      // Filtre par recherche (nom du patient ou numéro)
      const matchesSearch = !pendingSearchTerm ||
        payment.name.toLowerCase().includes(pendingSearchTerm.toLowerCase()) ||
        payment.patientNumber.toLowerCase().includes(pendingSearchTerm.toLowerCase());

      // Filtre par service
      const matchesService = pendingServiceFilter === 'all' ||
        payment.serviceName === pendingServiceFilter;

      return matchesSearch && matchesService;
    });
  };

  // Fonctions pour les actions des boutons
  const handleViewInvoice = (payment) => {
    // Créer les données de la facture pour affichage
    const invoiceData = {
      invoice_number: payment.invoice_number,
      patient_name: payment.patient_name,
      patient_number: payment.patient_number,
      service_name: payment.service_name,
      amount: payment.amount,
      date: payment.date,
      status: payment.status,
      cashier_name: payment.cashier_name,
      payer_name: payment.payer_name,
      type: payment.type
    };

    // Afficher la facture dans le modal de reçu
    setReceiptData(invoiceData);
    setShowReceiptPrint(true);
  };

  const handlePrintInvoice = (payment) => {
    // Préparer les données pour l'impression
    const printData = {
      invoice_number: payment.invoice_number,
      patient_name: payment.patient_name,
      patient_number: payment.patient_number,
      service_name: payment.service_name,
      amount: payment.amount,
      date: payment.date,
      status: payment.status,
      cashier_name: payment.cashier_name,
      payer_name: payment.payer_name,
      type: payment.type
    };

    // Ouvrir le modal d'impression
    setReceiptData(printData);
    setShowReceiptPrint(true);

    // Déclencher l'impression après un court délai
    setTimeout(() => {
      window.print();
    }, 500);
  };

  const handleProcessPayment = (payment) => {
    // Traiter un paiement en attente
    const confirmProcess = window.confirm(
      `Voulez-vous traiter le paiement de ${payment.amount?.toLocaleString('fr-FR')} XAF pour ${payment.patient_name} ?`
    );

    if (confirmProcess) {
      // Ici vous pouvez ajouter la logique pour traiter le paiement
      console.log('Traitement du paiement:', payment);
      alert('Fonctionnalité de traitement de paiement à implémenter');
    }
  };

  const handleCompletePayment = (payment) => {
    // Compléter un paiement partiel
    const remainingAmount = prompt(
      `Montant restant à payer pour ${payment.patient_name}.\nEntrez le montant à ajouter:`
    );

    if (remainingAmount && !isNaN(remainingAmount)) {
      const amount = parseFloat(remainingAmount);
      if (amount > 0) {
        const confirmComplete = window.confirm(
          `Confirmer le paiement complémentaire de ${amount.toLocaleString('fr-FR')} XAF ?`
        );

        if (confirmComplete) {
          // Ici vous pouvez ajouter la logique pour compléter le paiement
          console.log('Complément de paiement:', { payment, additionalAmount: amount });
          alert('Fonctionnalité de complément de paiement à implémenter');
        }
      } else {
        alert('Veuillez entrer un montant valide');
      }
    }
  };

  useEffect(() => {
    if (activeTab === 'lab') {
      fetchLabPaymentsHistory();
    }
  }, [activeTab]);

  // Composant StatCard pour le dashboard
  const StatCard = ({ icon: Icon, title, value, subtitle, color, trend, onClick }) => (
    <div
      className={`bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all duration-300 ${onClick ? 'cursor-pointer' : ''}`}
      onClick={onClick}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className={`p-3 rounded-full ${color}`}>
            <Icon className="text-2xl text-white" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-600">{title}</p>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
            {subtitle && <p className="text-xs text-gray-500">{subtitle}</p>}
          </div>
        </div>
        {trend && (
          <div className={`flex items-center ${trend > 0 ? 'text-green-500' : 'text-red-500'}`}>
            <span className="text-sm font-medium">{trend > 0 ? '+' : ''}{trend}%</span>
          </div>
        )}
      </div>
    </div>
  );

  if (loading && pendingPayments.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8" style={{background: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 50%, #f0f9ff 100%)', minHeight: '100vh', padding: '2rem'}}>
      {/* En-tête caissier or professionnel */}
      <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-white/20 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 rounded-full opacity-10" 
             style={{background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', transform: 'translate(25%, -25%)'}}></div>
        <div className="absolute bottom-0 left-0 w-24 h-24 rounded-full opacity-10" 
             style={{background: 'linear-gradient(135deg, #67e8f9 0%, #06b6d4 100%)', transform: 'translate(-25%, 25%)'}}></div>
        
        <div className="relative z-10 flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center" 
                 style={{background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)'}}>
              <HiCurrencyDollar className="text-2xl text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold mb-2" style={{color: '#92400e'}}>
                Caisse Af-MeD
              </h1>
              <p className="text-xl text-gray-600 font-medium">
                Gestion financière & paiements
              </p>
              <div className="flex items-center space-x-6 mt-2">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 rounded-full" style={{backgroundColor: '#f59e0b'}}></div>
                  <span className="text-sm" style={{color: '#fbbf24'}}>Paiements Temps Réel</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 rounded-full" style={{backgroundColor: '#67e8f9'}}></div>
                  <span className="text-sm" style={{color: '#fbbf24'}}>Facturation IA</span>
                </div>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="px-6 py-3 rounded-2xl font-medium text-center shadow-lg" 
                 style={{background: 'rgba(255, 255, 255, 0.2)', backdropFilter: 'blur(10px)', color: '#92400e'}}>
              <div className="text-sm">Dernière sync</div>
              <div className="text-lg font-bold">{lastUpdate.toLocaleTimeString('fr-FR')}</div>
            </div>
            <button
              onClick={() => {
                fetchPendingPayments();
                fetchDashboardStats();
              }}
              className="flex items-center space-x-3 px-8 py-4 rounded-2xl font-bold text-white transition-all duration-300 transform hover:scale-105 shadow-lg"
              style={{background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)'}}
            >
              <HiRefresh className="text-xl" />
              <span>Actualiser</span>
            </button>
          </div>
        </div>
      </div>

      {/* Messages caissier */}
      {error && (
        <div className="p-6 rounded-3xl border-l-4 shadow-lg animate-pulse" 
             style={{backgroundColor: '#fef2f2', borderColor: '#f59e0b', color: '#dc2626'}}>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <HiExclamationCircle className="text-2xl" style={{color: '#f59e0b'}} />
              <span className="font-semibold text-lg">{error}</span>
            </div>
            <button 
              onClick={() => setError(null)} 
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
              <HiCheckCircle className="text-2xl" style={{color: '#34d399'}} />
              <span className="font-semibold text-lg">{success}</span>
            </div>
            <button 
              onClick={() => setSuccess(null)} 
              className="p-2 rounded-xl hover:bg-green-100 transition-colors"
            >
              <HiX className="text-xl" />
            </button>
          </div>
        </div>
      )}

      {/* Navigation caissier moderne */}
      <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-xl p-4 border border-white/20">
        <div className="flex space-x-3 overflow-x-auto">
          <button
            className={`px-8 py-4 rounded-2xl font-bold transition-all duration-300 flex items-center gap-3 whitespace-nowrap transform hover:scale-105 shadow-lg ${
              activeTab === 'dashboard'
                ? 'text-white'
                : 'text-gray-600 hover:text-white'
            }`}
            style={{
              background: activeTab === 'dashboard' 
                ? 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)' 
                : 'rgba(245, 158, 11, 0.1)'
            }}
            onClick={() => setActiveTab('dashboard')}
          >
            <HiChartBar className="text-xl" />
            <span>Dashboard</span>
          </button>
          <button
            className={`px-8 py-4 rounded-2xl font-bold transition-all duration-300 flex items-center gap-3 whitespace-nowrap transform hover:scale-105 shadow-lg ${
              activeTab === 'pending'
                ? 'text-white'
                : 'text-gray-600 hover:text-white'
            }`}
            style={{
              background: activeTab === 'pending' 
                ? 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)' 
                : 'rgba(239, 68, 68, 0.1)'
            }}
            onClick={() => setActiveTab('pending')}
          >
            <HiClock className="text-xl" />
            <span>En Attente</span>
            <span className={`px-3 py-1 rounded-full text-sm font-bold ${
              activeTab === 'pending' ? 'bg-white/20 text-white' : 'bg-red-100 text-red-700'
            }`}>
              {dashboardStats.pendingPayments}
            </span>
          </button>
          <button
            className={`px-8 py-4 rounded-2xl font-bold transition-all duration-300 flex items-center gap-3 whitespace-nowrap transform hover:scale-105 shadow-lg ${
              activeTab === 'history'
                ? 'text-white'
                : 'text-gray-600 hover:text-white'
            }`}
            style={{
              background: activeTab === 'history' 
                ? 'linear-gradient(135deg, #34d399 0%, #10b981 100%)' 
                : 'rgba(52, 211, 153, 0.1)'
            }}
            onClick={() => setActiveTab('history')}
          >
            <HiCheckCircle className="text-xl" />
            <span>Historique</span>
          </button>
          <button
            className={`px-8 py-4 rounded-2xl font-bold transition-all duration-300 flex items-center gap-3 whitespace-nowrap transform hover:scale-105 shadow-lg ${
              activeTab === 'hospitalisation'
                ? 'text-white'
                : 'text-gray-600 hover:text-white'
            }`}
            style={{
              background: activeTab === 'hospitalisation' 
                ? 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)' 
                : 'rgba(139, 92, 246, 0.1)'
            }}
            onClick={() => setActiveTab('hospitalisation')}
          >
            <HiClipboardList className="text-xl" />
            <span>Hospitalisation</span>
          </button>
          <button
            className={`px-8 py-4 rounded-2xl font-bold transition-all duration-300 flex items-center gap-3 whitespace-nowrap transform hover:scale-105 shadow-lg ${
              activeTab === 'lab'
                ? 'text-white'
                : 'text-gray-600 hover:text-white'
            }`}
            style={{
              background: activeTab === 'lab' 
                ? 'linear-gradient(135deg, #67e8f9 0%, #06b6d4 100%)' 
                : 'rgba(103, 232, 249, 0.1)'
            }}
            onClick={() => setActiveTab('lab')}
          >
            <HiBeaker className="text-xl" />
            <span>Examens Labo</span>
            <span className={`px-3 py-1 rounded-full text-sm font-bold ${
              activeTab === 'lab' ? 'bg-white/20 text-white' : 'bg-cyan-100 text-cyan-700'
            }`}>
              {dashboardStats.labTestsPending}
            </span>
          </button>
          <button
            className={`px-8 py-4 rounded-2xl font-bold transition-all duration-300 flex items-center gap-3 whitespace-nowrap transform hover:scale-105 shadow-lg ${
              activeTab === 'invoices'
                ? 'text-white'
                : 'text-gray-600 hover:text-white'
            }`}
            style={{
              background: activeTab === 'invoices' 
                ? 'linear-gradient(135deg, #6b7280 0%, #4b5563 100%)' 
                : 'rgba(107, 114, 128, 0.1)'
            }}
            onClick={() => setActiveTab('invoices')}
          >
            <HiDocumentText className="text-xl" />
            <span>Factures</span>
          </button>
        </div>
      </div>

      {/* Dashboard caissier principal */}
      {activeTab === 'dashboard' && (
        <div className="space-y-8">
          {/* Statistiques caissier or */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Paiements en attente */}
            <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-xl p-8 border border-white/20 relative overflow-hidden transform hover:scale-105 transition-all duration-300 cursor-pointer"
                 onClick={() => setActiveTab('pending')}>
              <div className="absolute top-0 right-0 w-20 h-20 rounded-full opacity-10" 
                   style={{background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)', transform: 'translate(25%, -25%)'}}></div>
              <div className="relative z-10 flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-semibold mb-2">Paiements en Attente</p>
                  <p className="text-4xl font-bold" style={{color: '#92400e'}}>{dashboardStats.pendingPayments}</p>
                  <p className="text-lg font-bold mt-2" style={{color: '#ef4444'}}>
                    {dashboardStats.pendingAmount.toLocaleString('fr-FR')} XAF
                  </p>
                  <div className="w-12 h-1 rounded-full mt-3" 
                       style={{background: 'linear-gradient(90deg, #ef4444 0%, #dc2626 100%)'}}></div>
                </div>
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center" 
                     style={{background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)'}}>
                  <HiClock className="text-2xl text-white" />
                </div>
              </div>
            </div>

            {/* Paiements du jour */}
            <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-xl p-8 border border-white/20 relative overflow-hidden transform hover:scale-105 transition-all duration-300 cursor-pointer"
                 onClick={() => setActiveTab('history')}>
              <div className="absolute top-0 right-0 w-20 h-20 rounded-full opacity-10" 
                   style={{background: 'linear-gradient(135deg, #34d399 0%, #10b981 100%)', transform: 'translate(25%, -25%)'}}></div>
              <div className="relative z-10 flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-semibold mb-2">Paiements du Jour</p>
                  <p className="text-4xl font-bold" style={{color: '#92400e'}}>{dashboardStats.todayPayments}</p>
                  <p className="text-lg font-bold mt-2" style={{color: '#34d399'}}>
                    {dashboardStats.todayAmount.toLocaleString('fr-FR')} XAF
                  </p>
                  <div className="w-12 h-1 rounded-full mt-3" 
                       style={{background: 'linear-gradient(90deg, #34d399 0%, #10b981 100%)'}}></div>
                </div>
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center" 
                     style={{background: 'linear-gradient(135deg, #34d399 0%, #10b981 100%)'}}>
                  <HiCheckCircle className="text-2xl text-white" />
                </div>
              </div>
            </div>

            {/* Tests labo */}
            <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-xl p-8 border border-white/20 relative overflow-hidden transform hover:scale-105 transition-all duration-300 cursor-pointer"
                 onClick={() => setActiveTab('lab')}>
              <div className="absolute top-0 right-0 w-20 h-20 rounded-full opacity-10" 
                   style={{background: 'linear-gradient(135deg, #67e8f9 0%, #06b6d4 100%)', transform: 'translate(25%, -25%)'}}></div>
              <div className="relative z-10 flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-semibold mb-2">Tests Labo</p>
                  <p className="text-4xl font-bold" style={{color: '#92400e'}}>{dashboardStats.labTestsPending}</p>
                  <p className="text-lg font-bold mt-2" style={{color: '#67e8f9'}}>
                    {dashboardStats.labAmount.toLocaleString('fr-FR')} XAF
                  </p>
                  <div className="w-12 h-1 rounded-full mt-3" 
                       style={{background: 'linear-gradient(90deg, #67e8f9 0%, #06b6d4 100%)'}}></div>
                </div>
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center" 
                     style={{background: 'linear-gradient(135deg, #67e8f9 0%, #06b6d4 100%)'}}>
                  <HiBeaker className="text-2xl text-white" />
                </div>
              </div>
            </div>

            {/* Revenus totaux */}
            <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-xl p-8 border border-white/20 relative overflow-hidden transform hover:scale-105 transition-all duration-300">
              <div className="absolute top-0 right-0 w-20 h-20 rounded-full opacity-10" 
                   style={{background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', transform: 'translate(25%, -25%)'}}></div>
              <div className="relative z-10 flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-semibold mb-2">Revenus Totaux</p>
                  <p className="text-3xl font-bold" style={{color: '#92400e'}}>
                    {dashboardStats.totalRevenue.toLocaleString('fr-FR')} XAF
                  </p>
                  <p className="text-sm text-gray-500 mt-2">Tous les paiements</p>
                  <div className="w-12 h-1 rounded-full mt-3" 
                       style={{background: 'linear-gradient(90deg, #f59e0b 0%, #d97706 100%)'}}></div>
                </div>
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center" 
                     style={{background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)'}}>
                  <HiCurrencyDollar className="text-2xl text-white" />
                </div>
              </div>
            </div>
          </div>

          {/* Résumé rapide */}
            <div className="bg-gradient-to-r from-blue-50 to-green-50 rounded-xl shadow-lg p-6 border border-blue-200">
              <h3 className="text-lg font-semibold text-blue-900 mb-4 flex items-center">
                <HiChartBar className="text-blue-600 mr-2" />
                Résumé de la journée
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white p-4 rounded-lg shadow-sm">
                  <h4 className="font-semibold text-gray-900 text-sm">À encaisser aujourd'hui</h4>
                  <p className="text-2xl font-bold text-orange-600">
                    {(dashboardStats.pendingAmount + dashboardStats.labAmount).toLocaleString('fr-FR', { style: 'currency', currency: 'XAF' })}
                  </p>
                  <p className="text-xs text-gray-500">
                    {dashboardStats.pendingPayments + dashboardStats.labTestsPending} transactions
                  </p>
                </div>
                <div className="bg-white p-4 rounded-lg shadow-sm">
                  <h4 className="font-semibold text-gray-900 text-sm">Déjà encaissé</h4>
                  <p className="text-2xl font-bold text-green-600">
                    {dashboardStats.todayAmount.toLocaleString('fr-FR', { style: 'currency', currency: 'XAF' })}
                  </p>
                  <p className="text-xs text-gray-500">{dashboardStats.todayPayments} paiements</p>
                </div>
                <div className="bg-white p-4 rounded-lg shadow-sm">
                  <h4 className="font-semibold text-gray-900 text-sm">Objectif journalier</h4>
                  <p className="text-2xl font-bold text-blue-600">
                    {Math.round((dashboardStats.todayAmount / (dashboardStats.todayAmount + dashboardStats.pendingAmount + dashboardStats.labAmount)) * 100) || 0}%
                  </p>
                  <p className="text-xs text-gray-500">Progression</p>
                </div>
              </div>
            </div>

            {/* Actions rapides */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <HiExclamationCircle className="text-orange-500 mr-2" />
                Actions prioritaires
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {dashboardStats.pendingPayments > 0 && (
                  <button
                    onClick={() => setActiveTab('pending')}
                    className="p-4 bg-orange-50 border border-orange-200 rounded-lg hover:bg-orange-100 transition-colors text-left"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-semibold text-orange-900">Paiements en attente</h4>
                        <p className="text-sm text-orange-700">{dashboardStats.pendingPayments} patients</p>
                      </div>
                      <HiClock className="text-orange-500 text-xl" />
                    </div>
                  </button>
                )}

                {dashboardStats.labTestsPending > 0 && (
                  <button
                    onClick={() => setActiveTab('lab')}
                    className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg hover:bg-yellow-100 transition-colors text-left"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-semibold text-yellow-900">Tests labo à payer</h4>
                        <p className="text-sm text-yellow-700">{dashboardStats.labTestsPending} examens</p>
                      </div>
                      <HiBeaker className="text-yellow-500 text-xl" />
                    </div>
                  </button>
                )}

                <button
                  onClick={() => setActiveTab('history')}
                  className="p-4 bg-green-50 border border-green-200 rounded-lg hover:bg-green-100 transition-colors text-left"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold text-green-900">Voir l'historique</h4>
                      <p className="text-sm text-green-700">Paiements du jour</p>
                    </div>
                    <HiEye className="text-green-500 text-xl" />
                  </div>
                </button>
              </div>
            </div>
          </div>
      )}

      {/* Paiements en attente - Design Caissier Or */}
      {activeTab === 'pending' && (
        <div className="space-y-8">
          {/* En-tête caissier or */}
          <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-white/20 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 rounded-full opacity-10" 
                 style={{background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)', transform: 'translate(25%, -25%)'}}></div>
            
            <div className="relative z-10 flex justify-between items-center">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center" 
                     style={{background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)'}}>
                  <HiClock className="text-2xl text-white" />
                </div>
                <div>
                  <h2 className="text-4xl font-bold mb-2" style={{color: '#92400e'}}>
                    Paiements en Attente
                  </h2>
                  <p className="text-xl text-gray-600 font-medium">
                    Encaissements à traiter - Priorité financière
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  fetchPendingPayments();
                  fetchDashboardStats();
                }}
                className="flex items-center space-x-3 px-8 py-4 rounded-2xl font-bold text-white transition-all duration-300 transform hover:scale-105 shadow-lg"
                style={{background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)'}}
              >
                <HiRefresh className="text-xl" />
                <span>Actualiser</span>
              </button>
            </div>
          </div>

          {/* Statistiques financières caissier */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-xl p-8 border border-white/20 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-16 h-16 rounded-full opacity-10" 
                   style={{background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)', transform: 'translate(25%, -25%)'}}></div>
              <div className="relative z-10 text-center">
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-4" 
                     style={{background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)'}}>
                  <HiUser className="text-xl text-white" />
                </div>
                <h4 className="font-bold text-lg mb-2" style={{color: '#92400e'}}>Patients en Attente</h4>
                <p className="text-4xl font-bold mb-2" style={{color: '#ef4444'}}>{pendingPayments.length}</p>
                <p className="text-sm text-gray-500">Consultations à encaisser</p>
              </div>
            </div>

            <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-xl p-8 border border-white/20 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-16 h-16 rounded-full opacity-10" 
                   style={{background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', transform: 'translate(25%, -25%)'}}></div>
              <div className="relative z-10 text-center">
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-4" 
                     style={{background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)'}}>
                  <HiCurrencyDollar className="text-xl text-white" />
                </div>
                <h4 className="font-bold text-lg mb-2" style={{color: '#92400e'}}>Montant Total</h4>
                <p className="text-3xl font-bold mb-2" style={{color: '#f59e0b'}}>
                  {pendingPayments.reduce((sum, p) => sum + (p.price || 0), 0).toLocaleString('fr-FR')} XAF
                </p>
                <p className="text-sm text-gray-500">Revenus à encaisser</p>
              </div>
            </div>

            <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-xl p-8 border border-white/20 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-16 h-16 rounded-full opacity-10" 
                   style={{background: 'linear-gradient(135deg, #67e8f9 0%, #06b6d4 100%)', transform: 'translate(25%, -25%)'}}></div>
              <div className="relative z-10 text-center">
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-4" 
                     style={{background: 'linear-gradient(135deg, #67e8f9 0%, #06b6d4 100%)'}}>
                  <HiBeaker className="text-xl text-white" />
                </div>
                <h4 className="font-bold text-lg mb-2" style={{color: '#92400e'}}>Tests Laboratoire</h4>
                <p className="text-4xl font-bold mb-2" style={{color: '#67e8f9'}}>
                  {Object.values(pendingLabTests).reduce((sum, tests) => sum + tests.length, 0)}
                </p>
                <p className="text-sm text-gray-500">Examens associés</p>
              </div>
            </div>

            <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-xl p-8 border border-white/20 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-16 h-16 rounded-full opacity-10" 
                   style={{background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)', transform: 'translate(25%, -25%)'}}></div>
              <div className="relative z-10 text-center">
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-4" 
                     style={{background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)'}}>
                  <HiClock className="text-xl text-white" />
                </div>
                <h4 className="font-bold text-lg mb-2" style={{color: '#92400e'}}>Temps Moyen</h4>
                <p className="text-4xl font-bold mb-2" style={{color: '#8b5cf6'}}>
                    {(() => {
                      if (pendingPayments.length === 0) return '0';
                      try {
                        const now = new Date();
                        let validPayments = 0;
                        const totalWait = pendingPayments.reduce((sum, p) => {
                          const created = new Date(p.createdAt || p.visitDate || p.date);

                          // Vérifier si la date est valide
                          if (isNaN(created.getTime())) {
                            return sum;
                          }

                          const waitTime = (now - created) / (1000 * 60); // en minutes

                          // Vérifier si le calcul est valide
                          if (isNaN(waitTime) || waitTime < 0) {
                            return sum;
                          }

                          validPayments++;
                          return sum + waitTime;
                        }, 0);

                        if (validPayments === 0) return '0';
                        const avgWait = totalWait / validPayments;
                        return Math.round(avgWait);
                      } catch (error) {
                        console.error('Erreur calcul temps d\'attente moyen:', error);
                        return '0';
                      }
                    })()}min
                  </p>
                  <p className="text-xs text-gray-500">Depuis l'enregistrement</p>
                </div>
              </div>
            </div>

            {/* Filtres et recherche */}
            <div className="bg-white rounded-lg shadow-md p-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="relative">
                  <HiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Rechercher un patient..."
                    value={pendingSearchTerm || ''}
                    onChange={(e) => setPendingSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  />
                </div>
                <div className="relative">
                  <FiFilter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <select
                    value={pendingServiceFilter || 'all'}
                    onChange={(e) => setPendingServiceFilter(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  >
                    <option value="all">Tous les services</option>
                    {[...new Set(pendingPayments.map(p => p.serviceName))].map(service => (
                      <option key={service} value={service}>{service}</option>
                    ))}
                  </select>
                </div>
                <div className="bg-orange-50 p-3 rounded-lg">
                  <p className="text-sm text-orange-700">
                    <strong>{getFilteredPendingPayments().length}</strong> patient(s) affiché(s)
                  </p>
                  <p className="text-xs text-orange-600">
                    Total: {getFilteredPendingPayments().reduce((sum, p) => sum + (p.price || 0), 0).toLocaleString('fr-FR')} XAF
                  </p>
                </div>
              </div>
            </div>

            {/* Liste des paiements en attente */}
            {loading ? (
              <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600"></div>
              </div>
            ) : getFilteredPendingPayments().length === 0 ? (
              <div className="text-center py-12 bg-white rounded-lg shadow-md">
                <HiCheckCircle className="mx-auto h-16 w-16 text-green-400" />
                <h3 className="mt-4 text-lg font-medium text-gray-900">Aucun paiement en attente</h3>
                <p className="mt-2 text-sm text-gray-500">
                  {pendingPayments.length === 0
                    ? "Tous les paiements sont à jour !"
                    : "Aucun patient ne correspond à vos critères de recherche."}
                </p>
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {getFilteredPendingPayments().map((patient) => (
                  <div
                    key={patient.visitId}
                    className={`bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all duration-300 border-l-4 ${
                      selectedPayment === patient.visitId
                        ? 'border-orange-500 ring-2 ring-orange-200'
                        : 'border-gray-200 hover:border-orange-300'
                    }`}
                  >
                    {/* En-tête patient */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h3 className="text-lg font-bold text-gray-900 mb-1">{patient.name}</h3>
                        <p className="text-sm text-gray-600 flex items-center">
                          <HiUser className="mr-1" />
                          N° {patient.patientNumber}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                          <HiClock className="mr-1" />
                          En attente
                        </span>
                      </div>
                    </div>

                    {/* Informations service */}
                    <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                      <p className="text-sm text-gray-500 mb-1">Service demandé</p>
                      <p className="font-semibold text-gray-900">{patient.serviceName}</p>
                      <div className="flex justify-between items-center mt-2">
                        <span className="text-sm text-gray-500">Montant à payer</span>
                        <span className="text-xl font-bold text-green-600">
                          {patient.price ? patient.price.toLocaleString('fr-FR') : '0'} XAF
                        </span>
                      </div>
                    </div>

                    {/* Tests de laboratoire associés */}
                    {pendingLabTests[patient.visitId] && pendingLabTests[patient.visitId].length > 0 && (
                      <div className="mb-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                        <p className="text-sm font-medium text-blue-700 mb-2 flex items-center">
                          <HiBeaker className="mr-1" />
                          Examens de laboratoire ({pendingLabTests[patient.visitId].length})
                        </p>
                        <div className="space-y-1">
                          {pendingLabTests[patient.visitId].slice(0, 2).map(test => (
                            <div key={test.id} className="flex justify-between text-sm">
                              <span className="text-blue-600">{test.testType}</span>
                              <span className="font-medium text-blue-800">{test.price?.toLocaleString()} XAF</span>
                            </div>
                          ))}
                          {pendingLabTests[patient.visitId].length > 2 && (
                            <p className="text-xs text-blue-600">
                              +{pendingLabTests[patient.visitId].length - 2} autre(s) examen(s)
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Actions de paiement */}
                    {selectedPayment === patient.visitId ? (
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            <HiUser className="inline mr-1" />
                            Nom du payeur *
                          </label>
                          <input
                            type="text"
                            value={payerName}
                            onChange={(e) => setPayerName(e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                            placeholder="Nom de la personne qui paie"
                            required
                            autoFocus
                          />
                        </div>

                        <div className="flex gap-3">
                          <button
                            onClick={() => handlePaymentValidation(patient.visitId)}
                            disabled={!payerName.trim() || loading}
                            className={`flex-1 py-3 px-4 rounded-lg text-white font-medium transition-all ${
                              !payerName.trim() || loading
                                ? 'bg-gray-400 cursor-not-allowed'
                                : 'bg-green-600 hover:bg-green-700 hover:shadow-lg'
                            }`}
                          >
                            {loading ? (
                              <div className="flex items-center justify-center">
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                Validation...
                              </div>
                            ) : (
                              <div className="flex items-center justify-center">
                                <HiCheckCircle className="mr-2" />
                                Valider Paiement
                              </div>
                            )}
                          </button>

                          <button
                            onClick={() => {
                              setSelectedPayment(null);
                              setPayerName('');
                            }}
                            className="px-4 py-3 rounded-lg text-gray-700 bg-gray-100 hover:bg-gray-200 transition-colors"
                            disabled={loading}
                          >
                            <HiX />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex gap-3">
                        <button
                          onClick={() => {
                            setSelectedPayment(patient.visitId);
                            setPayerName(patient.name); // Pré-remplir avec le nom du patient
                          }}
                          className="flex-1 py-3 px-4 rounded-lg text-white bg-orange-600 hover:bg-orange-700 transition-all hover:shadow-lg font-medium"
                        >
                          <div className="flex items-center justify-center">
                            <HiCurrencyDollar className="mr-2" />
                            Encaisser
                          </div>
                        </button>

                        <button
                          onClick={() => handlePaymentCancellation(patient.visitId)}
                          className="px-4 py-3 rounded-lg text-white bg-red-600 hover:bg-red-700 transition-all hover:shadow-lg"
                          title="Annuler la consultation"
                        >
                          <HiX />
                        </button>
                      </div>
                    )}

                    {/* Temps d'attente */}
                    <div className="mt-4 pt-3 border-t border-gray-200">
                      <p className="text-xs text-gray-500 flex items-center">
                        <HiClock className="mr-1" />
                        En attente depuis {(() => {
                          try {
                            const now = new Date();
                            const created = new Date(patient.createdAt || patient.visitDate || patient.date);

                            // Vérifier si la date est valide
                            if (isNaN(created.getTime())) {
                              return 'Temps indéterminé';
                            }

                            const diffMinutes = Math.floor((now - created) / (1000 * 60));

                            // Vérifier si le calcul est valide
                            if (isNaN(diffMinutes) || diffMinutes < 0) {
                              return 'Temps indéterminé';
                            }

                            if (diffMinutes < 60) return `${diffMinutes} min`;
                            const diffHours = Math.floor(diffMinutes / 60);
                            const remainingMinutes = diffMinutes % 60;
                            return `${diffHours}h ${remainingMinutes}min`;
                          } catch (error) {
                            console.error('Erreur calcul temps d\'attente:', error);
                            return 'Temps indéterminé';
                          }
                        })()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        {/* Historique des paiements */}
        {activeTab === 'history' && (
          <div className="space-y-6">
            {/* En-tête avec statistiques */}
            <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-xl shadow-lg p-6 border border-green-200">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                    <HiCheckCircle className="text-green-500" />
                    Historique des Paiements
                  </h2>
                  <p className="text-gray-600 mt-1">Tous les paiements validés et traités</p>
                </div>
                <div className="flex items-center space-x-4">
                  <button
                    onClick={() => {
                      fetchPaymentsHistory();
                      fetchLabPaymentsHistory();
                    }}
                    className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
                  >
                    <HiRefresh className="text-sm" />
                    <span>Actualiser</span>
                  </button>
                </div>
              </div>

              {/* Statistiques rapides */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white p-4 rounded-lg shadow-sm">
                  <h4 className="font-semibold text-gray-900 text-sm">Services Médicaux</h4>
                  <p className="text-2xl font-bold text-blue-600">
                    {paymentsHistory.length}
                  </p>
                  <p className="text-xs text-gray-500">
                    {paymentsHistory.reduce((sum, p) => sum + (p.amount || 0), 0).toLocaleString('fr-FR')} XAF
                  </p>
                </div>
                <div className="bg-white p-4 rounded-lg shadow-sm">
                  <h4 className="font-semibold text-gray-900 text-sm">Examens Laboratoire</h4>
                  <p className="text-2xl font-bold text-yellow-600">
                    {labPaymentsHistory.length}
                  </p>
                  <p className="text-xs text-gray-500">
                    {labPaymentsHistory.reduce((sum, p) => sum + (p.amount || 0), 0).toLocaleString('fr-FR')} XAF
                  </p>
                </div>
                <div className="bg-white p-4 rounded-lg shadow-sm">
                  <h4 className="font-semibold text-gray-900 text-sm">Hospitalisations</h4>
                  <p className="text-2xl font-bold text-purple-600">
                    {hospPaymentsHistory.length}
                  </p>
                  <p className="text-xs text-gray-500">
                    {hospPaymentsHistory.reduce((sum, p) => sum + (p.amount || 0), 0).toLocaleString('fr-FR')} XAF
                  </p>
                </div>
                <div className="bg-white p-4 rounded-lg shadow-sm">
                  <h4 className="font-semibold text-gray-900 text-sm">Revenus du Jour</h4>
                  <p className="text-2xl font-bold text-green-600">
                    {(paymentsHistory.reduce((sum, p) => sum + (p.amount || 0), 0) +
                      labPaymentsHistory.reduce((sum, p) => sum + (p.amount || 0), 0) +
                      hospPaymentsHistory.reduce((sum, p) => sum + (p.amount || 0), 0)).toLocaleString('fr-FR')} XAF
                  </p>
                  <p className="text-xs text-gray-500">
                    {paymentsHistory.length + labPaymentsHistory.length + hospPaymentsHistory.length} transactions
                  </p>
                </div>
                <div className="bg-white p-4 rounded-lg shadow-sm">
                  <h4 className="font-semibold text-gray-900 text-sm">Dernière Transaction</h4>
                  <p className="text-lg font-bold text-purple-600">
                    {(() => {
                      const allPayments = [
                        ...paymentsHistory.map(p => ({ ...p, date: p.created_at, type: getServiceLabel(getServiceType(p.service_name)) })),
                        ...labPaymentsHistory.map(p => ({ ...p, date: p.payment_date, type: 'Laboratoire' })),
                        ...hospPaymentsHistory.map(p => ({ ...p, date: p.payment_date || p.created_at, type: 'Hospitalisation' }))
                      ].sort((a, b) => new Date(b.date) - new Date(a.date));

                      if (allPayments.length > 0) {
                        const latest = allPayments[0];
                        return new Date(latest.date).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
                      }
                      return 'Aucune';
                    })()}
                  </p>
                  <p className="text-xs text-gray-500">Aujourd'hui</p>
                </div>
              </div>
            </div>

            {/* Filtres et recherche */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="relative">
                  <HiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Rechercher par patient..."
                    value={searchTerm || ''}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>

                <div className="relative">
                  <FiFilter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <select
                    value={paymentFilter}
                    onChange={(e) => setPaymentFilter(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  >
                    <option value="all">Tous les types</option>
                    <option value="consultation">Consultations</option>
                    <option value="medical">Services médicaux</option>
                    <option value="surgery">Chirurgie</option>
                    <option value="emergency">Urgences</option>
                    <option value="vaccination">Vaccinations</option>
                    <option value="examination">Examens</option>
                    <option value="laboratory">Laboratoire</option>
                    <option value="hospitalization">Hospitalisation</option>
                  </select>
                </div>

                <div className="relative">
                  <HiCalendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="date"
                    value={dateFilter || ''}
                    onChange={(e) => setDateFilter(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>

                <div className="bg-green-50 p-3 rounded-lg">
                  <p className="text-sm text-green-700">
                    <strong>{(() => {
                      const filtered = getFilteredPayments();
                      return filtered.length;
                    })()}</strong> paiement(s) trouvé(s)
                  </p>
                  <p className="text-xs text-green-600">
                    Total: {(() => {
                      const filtered = getFilteredPayments();
                      return filtered.reduce((sum, p) => sum + (p.amount || 0), 0).toLocaleString('fr-FR');
                    })()} XAF
                  </p>
                </div>
              </div>
            </div>
            {/* Examens labo à payer ou déjà payés */}
            {(pendingLabBills.length > 0 || labPaymentsHistory.length > 0) && (
              <div className="mb-8">
                <h3 className="text-lg font-semibold text-yellow-700 mb-2">Examens de laboratoire (payés et non payés)</h3>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-yellow-50">
                      <tr>
                        <th className="px-4 py-2 text-left text-sm font-medium text-yellow-700">Patient</th>
                        <th className="px-4 py-2 text-left text-sm font-medium text-yellow-700">N° Patient</th>
                        <th className="px-4 py-2 text-left text-sm font-medium text-yellow-700">Examen</th>
                        <th className="px-4 py-2 text-left text-sm font-medium text-yellow-700">Montant</th>
                        <th className="px-4 py-2 text-left text-sm font-medium text-yellow-700">Statut</th>
                      </tr>
                    </thead>
                    <tbody>
                      {/* Fusionne les deux sources, sans doublons */}
                      {[
                        ...pendingLabBills.flatMap(bill => bill.tests.map(test => ({
                          id: test.lab_test_id,
                          patient_name: bill.patient_name,
                          patient_number: bill.patient_number,
                          test_type: test.test_type,
                          price: test.price,
                          is_paid: test.is_paid
                        }))),
                        ...labPaymentsHistory.map(p => ({
                          id: p.lab_test_id || p.id,
                          patient_name: p.patient_name,
                          patient_number: p.patient_number,
                          test_type: p.test_name,
                          price: p.amount,
                          is_paid: true
                        }))
                      ]
                        // Supprime les doublons par id (si déjà payé, ne pas afficher en non payé)
                        .filter((item, idx, arr) =>
                          arr.findIndex(x => x.id === item.id) === idx
                        )
                        .map(item => (
                          <tr key={item.id} className="border-t">
                            <td className="px-4 py-2 whitespace-nowrap">{item.patient_name}</td>
                            <td className="px-4 py-2 whitespace-nowrap">{item.patient_number}</td>
                            <td className="px-4 py-2 whitespace-nowrap">{item.test_type}</td>
                            <td className="px-4 py-2 whitespace-nowrap">{item.price?.toLocaleString()} FCFA</td>
                            <td className="px-4 py-2 whitespace-nowrap">
                              {item.is_paid ? (
                                <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-700 font-medium">Payé</span>
                              ) : (
                                <span className="px-2 py-1 text-xs rounded-full bg-red-100 text-red-700 font-medium">À payer</span>
                              )}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
            {/* Tableau unifié des paiements */}
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              {loadingHistory ? (
                <div className="flex justify-center items-center h-64">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
                </div>
              ) : filteredPaymentsHistory.length === 0 ? (
                <div className="text-center py-12">
                  <HiCheckCircle className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">Aucun paiement trouvé</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Aucun paiement ne correspond à vos critères de recherche.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Type & Facture
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Patient
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Service
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Montant
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Statut Paiement
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Date & Heure
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Caissier
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {filteredPaymentsHistory.map((payment, idx) => (
                        <tr key={`${payment.type}-${payment.id}-${idx}`} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              {getServiceIcon(payment.type)}
                              <div>
                                <div className="text-sm font-medium text-gray-900">
                                  {getServiceLabel(payment.type)}
                                </div>
                                <div className="text-sm text-gray-500">
                                  {payment.invoice_number || 'N/A'}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">
                              {payment.patient_name}
                            </div>
                            <div className="text-sm text-gray-500">
                              {payment.patient_number}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">
                              {payment.service_name}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">
                              {payment.amount?.toLocaleString('fr-FR')} XAF
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPaymentStatusColor(payment.status)}`}>
                              {getPaymentStatusIcon(payment.status)}
                              <span className="ml-1">{getPaymentStatusText(payment.status)}</span>
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">
                              {payment.date ? new Date(payment.date).toLocaleDateString('fr-FR') : 'N/A'}
                            </div>
                            <div className="text-sm text-gray-500">
                              {payment.date ? new Date(payment.date).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : ''}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">
                              {payment.cashier_name || 'Système'}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <div className="flex space-x-2">
                              <button
                                onClick={() => handleViewInvoice(payment)}
                                className="text-blue-600 hover:text-blue-900 p-2 rounded-lg hover:bg-blue-50 transition-colors"
                                title="Voir la facture détaillée"
                              >
                                <HiEye className="text-lg" />
                              </button>
                              <button
                                onClick={() => handlePrintInvoice(payment)}
                                className="text-green-600 hover:text-green-900 p-2 rounded-lg hover:bg-green-50 transition-colors"
                                title="Imprimer la facture"
                              >
                                <HiPrinter className="text-lg" />
                              </button>
                              {payment.status === 'pending' && (
                                <button
                                  onClick={() => handleProcessPayment(payment)}
                                  className="text-orange-600 hover:text-orange-900 p-2 rounded-lg hover:bg-orange-50 transition-colors"
                                  title="Traiter le paiement"
                                >
                                  <HiCurrencyDollar className="text-lg" />
                                </button>
                              )}
                              {payment.status === 'partial_paid' && (
                                <button
                                  onClick={() => handleCompletePayment(payment)}
                                  className="text-purple-600 hover:text-purple-900 p-2 rounded-lg hover:bg-purple-50 transition-colors"
                                  title="Compléter le paiement"
                                >
                                  <HiCheckCircle className="text-lg" />
                                </button>
                              )}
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
        )}
        {/* Factures hospitalisation */}
        {activeTab === 'hospitalisation' && (
          <div>
            <h2 className="text-xl font-semibold mb-4">Factures hospitalisation à payer</h2>
            {hospLoading ? <div>Chargement...</div> : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {pendingHospitalisations.map(hosp => (
                  <div key={hosp.id} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
                    <div className="mb-2">
                      <h3 className="text-lg font-semibold">{hosp.patientName}</h3>
                      <p className="text-gray-600">N° Patient: {hosp.patientNumber}</p>
                      <p className="text-gray-600">Service: {hosp.service}</p>
                    </div>
                    <div className="mb-2">
                      <p className="text-sm text-gray-500">Date admission: {hosp.admissionDate ? new Date(hosp.admissionDate).toLocaleDateString() : '-'}</p>
                    </div>
                    <button className="bg-blue-500 text-white px-3 py-1 rounded mb-2" onClick={() => handleShowHospDetails(hosp)}>
                      Voir détails & payer
                    </button>
                  </div>
                ))}
              </div>
            )}
            {/* Modal détail facture hospitalisation */}
            {selectedHosp && (
              <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
                <div className="bg-white rounded-lg shadow-lg p-6 max-w-2xl w-full relative">
                  <button className="absolute top-2 right-2 text-gray-500 hover:text-gray-700" onClick={() => setSelectedHosp(null)}>×</button>
                  <h3 className="text-lg font-bold mb-2">Facture hospitalisation</h3>
                  <div className="mb-2">
                    <span className="font-medium">Patient:</span> {selectedHosp.patientName} (N° {selectedHosp.patientNumber})
                  </div>
                  <div className="mb-2">
                    <span className="font-medium">Service:</span> {selectedHosp.service}
                  </div>
                  <div className="mb-4">
                    <span className="font-medium">Date admission:</span> {selectedHosp.admissionDate ? new Date(selectedHosp.admissionDate).toLocaleDateString() : '-'}
                  </div>
                  <div className="mb-4">
                    <div className="flex items-center gap-2 mb-2">
                      <h4 className="font-semibold mb-1">Services consommés</h4>
                      <button
                        type="button"
                        className="ml-2 px-2 py-1 text-xs rounded bg-gray-200 hover:bg-gray-300 text-gray-700 border border-gray-300"
                        onClick={() => handleShowHospDetails(selectedHosp)}
                        title="Rafraîchir la liste des services"
                      >
                        Rafraîchir
                      </button>
                    </div>
                    <div className="flex items-center gap-2 mb-2">
                      <input type="checkbox" checked={partialPayMode} onChange={e => { setPartialPayMode(e.target.checked); setSelectedServiceIds([]); }} id="partialPayMode" />
                      <label htmlFor="partialPayMode" className="text-sm">Payer seulement certains services</label>
                    </div>
                    <table className="w-full text-sm border mb-2">
                      <thead>
                        <tr className="bg-gray-100">
                          {partialPayMode && <th className="p-2">Payer</th>}
                          <th className="p-2">Service</th>
                          <th className="p-2">Qté</th>
                          <th className="p-2">Prix unitaire</th>
                          <th className="p-2">Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {hospServices.map(s => {
                          // Détection si le service est nouveau (ajouté aujourd'hui)
                          let isNew = false;
                          if (s.created_at) {
                            const created = new Date(s.created_at);
                            const now = new Date();
                            isNew = created.getFullYear() === now.getFullYear() &&
                              created.getMonth() === now.getMonth() &&
                              created.getDate() === now.getDate();
                          }
                          // Badge payé
                          const isPaid = s.paid === 1 || s.is_paid === true;
                          return (
                            <tr key={s.id}>
                              {partialPayMode && (
                                <td className="p-2 text-center">
                                  <input
                                    type="checkbox"
                                    checked={selectedServiceIds.includes(s.id)}
                                    onChange={e => {
                                      if (e.target.checked) setSelectedServiceIds([...selectedServiceIds, s.id]);
                                      else setSelectedServiceIds(selectedServiceIds.filter(id => id !== s.id));
                                    }}
                                    disabled={isPaid}
                                  />
                                </td>
                              )}
                              <td className="p-2 flex items-center gap-2">
                                {s.service_name || s.description || '-'}
                                {isNew && !isPaid && (
                                  <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-green-100 text-green-700 border border-green-300 animate-pulse">Nouveau</span>
                                )}
                                {isPaid && (
                                  <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-blue-100 text-blue-700 border border-blue-300">Payé</span>
                                )}
                              </td>
                              <td className="p-2">{s.quantity}</td>
                              <td className="p-2">{s.unit_price} FCFA</td>
                              <td className="p-2">{s.total_price} FCFA</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                    {partialPayMode ? (
                      <div className="text-right font-bold text-blue-900">
                        Total sélectionné : {hospServices.filter(s => selectedServiceIds.includes(s.id)).reduce((sum, s) => sum + (s.total_price || 0), 0).toLocaleString()} FCFA
                      </div>
                    ) : (
                      <div className="text-right font-bold text-blue-900">
                        Total : {hospServices.reduce((sum, s) => sum + (s.total_price || 0), 0).toLocaleString()} FCFA
                      </div>
                    )}
                  </div>
                  <form onSubmit={handleHospPayment} className="space-y-2">
                    <div>
                      <label className="block text-sm font-medium mb-1">Nom du payeur*</label>
                      <input type="text" value={hospPayRef} onChange={e => setHospPayRef(e.target.value)} className="w-full p-2 border rounded" required />
                    </div>
                    {hospPayError && <div className="text-red-600">{hospPayError}</div>}
                    {hospPaySuccess && <div className="text-green-600">{hospPaySuccess}</div>}
                    <div className="flex gap-2 mt-2">
                      <button type="submit" className="flex-1 py-2 px-4 rounded-lg text-white bg-green-600 hover:bg-green-700">
                        {partialPayMode ? 'Valider paiement partiel' : 'Valider le paiement'}
                      </button>
                      <button type="button" className="flex-1 py-2 px-4 rounded-lg text-gray-700 bg-gray-100 hover:bg-gray-200" onClick={() => setSelectedHosp(null)}>Annuler</button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}
        {/* Onglet Facture examens labo */}
        {activeTab === 'lab' && (
          <div>
            <div className="bg-white rounded-xl shadow p-6 mb-8">
              <h2 className="text-xl font-semibold mb-4 text-yellow-700 flex items-center gap-2">
                <HiBeaker className="text-yellow-500" /> Factures examens de laboratoire à valider
              </h2>
              {labLoading ? (
                <div>Chargement...</div>
              ) : pendingLabBills.length === 0 ? (
                <div className="text-center text-gray-500">
                  Aucun examen de laboratoire en attente de paiement
                </div>
              ) : (
                <div className="space-y-6">
                  {pendingLabBills.map(bill => (
                    <div key={bill.visit_id} className="bg-white rounded-lg shadow-md p-6 border border-yellow-100">
                      <div className="mb-4">
                        <h3 className="text-lg font-semibold">{bill.patient_name}</h3>
                        <p className="text-gray-600">N° Patient: {bill.patient_number}</p>
                      </div>
                      <table className="w-full mb-4">
                        <thead className="bg-yellow-50">
                          <tr>
                            <th className="px-4 py-2 text-left text-sm font-medium text-yellow-700">Test</th>
                            <th className="px-4 py-2 text-left text-sm font-medium text-yellow-700">Prix</th>
                            <th className="px-4 py-2 text-left text-sm font-medium text-yellow-700">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {bill.tests.map(test => (
                            <tr key={test.lab_test_id} className="border-t">
                              <td className="px-4 py-3">{test.test_type}</td>
                              <td className="px-4 py-3">{test.price?.toLocaleString()} FCFA</td>
                              <td className="px-4 py-3">
                                <form
                                  onSubmit={e => {
                                    e.preventDefault();
                                    handleLabTestPayment(test.lab_test_id, labPayerNames[test.lab_test_id] || '');
                                  }}
                                  className="flex gap-2 items-center"
                                >
                                  <input
                                    type="text"
                                    className="border rounded px-2 py-1 text-sm"
                                    placeholder="Nom du payeur"
                                    value={labPayerNames[test.lab_test_id] || ''}
                                    onChange={e => setLabPayerNames(prev => ({ ...prev, [test.lab_test_id]: e.target.value }))}
                                    required
                                    disabled={labPaymentInProgress === test.lab_test_id}
                                  />
                                  <button
                                    type="submit"
                                    className="bg-yellow-500 text-white px-3 py-1 rounded hover:bg-yellow-600 text-sm"
                                    disabled={!labPayerNames[test.lab_test_id] || labPaymentInProgress === test.lab_test_id}
                                  >
                                    {labPaymentInProgress === test.lab_test_id ? 'Validation...' : 'Valider paiement'}
                                  </button>
                                </form>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                        <tfoot className="border-t bg-yellow-50">
                          <tr>
                            <td className="px-4 py-3 font-semibold">Total</td>
                            <td colSpan="2" className="px-4 py-3 font-semibold">
                              {bill.tests.reduce((sum, test) => sum + (test.price || 0), 0).toLocaleString()} FCFA
                            </td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                  ))}
                </div>
              )}
            </div>
            {/* Historique des paiements labo */}
            <div className="bg-white rounded-xl shadow p-6">
              <h2 className="text-lg font-semibold mb-4 text-yellow-700 flex items-center gap-2">
                <HiBeaker className="text-yellow-500" /> Historique paiements examens labo
              </h2>
              {labPaymentsLoading ? (
                <div>Chargement...</div>
              ) : labPaymentsHistory.length === 0 ? (
                <div className="text-center text-gray-500">Aucun paiement enregistré pour les examens labo.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-yellow-50">
                      <tr>
                        <th className="px-4 py-2 text-left text-sm font-medium text-yellow-700">Date</th>
                        <th className="px-4 py-2 text-left text-sm font-medium text-yellow-700">Patient</th>
                        <th className="px-4 py-2 text-left text-sm font-medium text-yellow-700">N° Patient</th>
                        <th className="px-4 py-2 text-left text-sm font-medium text-yellow-700">Examen</th>
                        <th className="px-4 py-2 text-left text-sm font-medium text-yellow-700">Montant</th>
                        <th className="px-4 py-2 text-left text-sm font-medium text-yellow-700">Payeur</th>
                        <th className="px-4 py-2 text-left text-sm font-medium text-yellow-700">Caissier</th>
                      </tr>
                    </thead>
                    <tbody>
                      {labPaymentsHistory.map((p) => (
                        <tr key={p.id} className="border-t">
                          <td className="px-4 py-2 whitespace-nowrap">{p.payment_date ? new Date(p.payment_date).toLocaleDateString() : '-'}</td>
                          <td className="px-4 py-2 whitespace-nowrap">{p.patient_name}</td>
                          <td className="px-4 py-2 whitespace-nowrap">{p.patient_number}</td>
                          <td className="px-4 py-2 whitespace-nowrap">{p.test_name}</td>
                          <td className="px-4 py-2 whitespace-nowrap">{p.amount?.toLocaleString()} FCFA</td>
                          <td className="px-4 py-2 whitespace-nowrap">{p.payer_name}</td>
                          <td className="px-4 py-2 whitespace-nowrap">{p.cashier_name}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Onglet Factures */}
        {activeTab === 'invoices' && (
          <div>
            <InvoiceManager />
          </div>
        )}

      {/* Modal d'impression de reçu */}
      {showReceiptPrint && receiptData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-30 print:bg-transparent">
          <div className="w-full max-w-2xl mx-auto animate-fade-in">
            <PaymentReceiptPrint
              payment={receiptData}
              onClose={() => {
                setShowReceiptPrint(false);
                setReceiptData(null);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default CashierDashboard;