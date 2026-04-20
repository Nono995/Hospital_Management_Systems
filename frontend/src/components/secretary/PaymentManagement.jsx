import React, { useState, useEffect } from 'react';
import {
    HiCurrencyDollar,
    HiCheckCircle,
    HiClock,
    HiExclamation,
    HiEye,
    HiPrinter,
    HiDownload,
    HiRefresh,
    HiFilter,
    HiSearch,
    HiX,
    HiCheck,
    HiDocumentText
} from 'react-icons/hi';
import { secretaryAPI } from '../../services/api';

const PaymentManagement = ({ onPaymentProcessed }) => {
    const [pendingPayments, setPendingPayments] = useState([]);
    const [selectedPayment, setSelectedPayment] = useState(null);
    const [loading, setLoading] = useState(false);
    const [filter, setFilter] = useState('all'); // all, pending, partial, completed
    const [searchTerm, setSearchTerm] = useState('');
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [paymentForm, setPaymentForm] = useState({
        amount: '',
        method: 'cash', // cash, card, transfer
        notes: ''
    });

    useEffect(() => {
        loadPendingPayments();
    }, [filter]);

    const loadPendingPayments = async () => {
        try {
            setLoading(true);
            const response = await secretaryAPI.getPendingPayments();
            if (response.status === 'success') {
                let payments = response.payments || [];
                
                // Appliquer les filtres
                if (filter !== 'all') {
                    payments = payments.filter(payment => {
                        switch (filter) {
                            case 'pending':
                                return payment.status === 'registered';
                            case 'partial':
                                return payment.status === 'partial_paid';
                            case 'completed':
                                return payment.status === 'paid';
                            default:
                                return true;
                        }
                    });
                }

                // Appliquer la recherche
                if (searchTerm) {
                    payments = payments.filter(payment =>
                        payment.patientName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        payment.patientNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        payment.serviceName?.toLowerCase().includes(searchTerm.toLowerCase())
                    );
                }

                setPendingPayments(payments);
            }
        } catch (error) {
            console.error('Erreur lors du chargement des paiements:', error);
        } finally {
            setLoading(false);
        }
    };

    const handlePaymentAction = (payment, action) => {
        setSelectedPayment(payment);
        
        switch (action) {
            case 'process':
                setPaymentForm({
                    amount: payment.amount || '',
                    method: 'cash',
                    notes: ''
                });
                setShowPaymentModal(true);
                break;
            case 'view':
                // Afficher les détails du paiement
                alert(`Détails du paiement:\n\nPatient: ${payment.patientName}\nService: ${payment.serviceName}\nMontant: ${payment.amount?.toLocaleString('fr-FR', { style: 'currency', currency: 'XAF' })}\nStatut: ${getStatusText(payment.status)}`);
                break;
            case 'print':
                // Imprimer la facture
                handlePrintInvoice(payment);
                break;
            default:
                break;
        }
    };

    const processPayment = async () => {
        if (!selectedPayment) return;

        try {
            setLoading(true);
            const response = await secretaryAPI.processPayment(selectedPayment.visitId, {
                amount: parseFloat(paymentForm.amount),
                method: paymentForm.method,
                notes: paymentForm.notes
            });

            if (response.status === 'success') {
                setShowPaymentModal(false);
                setSelectedPayment(null);
                setPaymentForm({ amount: '', method: 'cash', notes: '' });
                loadPendingPayments();
                
                if (onPaymentProcessed) {
                    onPaymentProcessed(selectedPayment);
                }

                // Générer automatiquement la facture
                handlePrintInvoice(selectedPayment);
            }
        } catch (error) {
            console.error('Erreur lors du traitement du paiement:', error);
        } finally {
            setLoading(false);
        }
    };

    const handlePrintInvoice = (payment) => {
        // Générer et imprimer la facture
        const invoiceContent = `
            FACTURE HOSPITALIÈRE
            
            Patient: ${payment.patientName}
            N° Patient: ${payment.patientNumber}
            Service: ${payment.serviceName}
            Date: ${new Date().toLocaleDateString('fr-FR')}
            
            Montant: ${payment.amount?.toLocaleString('fr-FR', { style: 'currency', currency: 'XAF' })}
            Statut: ${getStatusText(payment.status)}
            
            Merci de votre confiance.
        `;
        
        const printWindow = window.open('', '_blank');
        printWindow.document.write(`
            <html>
                <head><title>Facture - ${payment.patientName}</title></head>
                <body style="font-family: Arial, sans-serif; padding: 20px;">
                    <pre>${invoiceContent}</pre>
                </body>
            </html>
        `);
        printWindow.document.close();
        printWindow.print();
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'paid': return 'bg-green-100 text-green-800';
            case 'partial_paid': return 'bg-orange-100 text-orange-800';
            case 'registered': return 'bg-yellow-100 text-yellow-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const getStatusText = (status) => {
        switch (status) {
            case 'paid': return 'Payé';
            case 'partial_paid': return 'Partiellement payé';
            case 'registered': return 'En attente';
            default: return status;
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'paid': return <HiCheckCircle className="h-5 w-5 text-green-500" />;
            case 'partial_paid': return <HiClock className="h-5 w-5 text-orange-500" />;
            case 'registered': return <HiExclamation className="h-5 w-5 text-yellow-500" />;
            default: return <HiClock className="h-5 w-5 text-gray-500" />;
        }
    };

    return (
        <div className="space-y-6">
            {/* En-tête et filtres */}
            <div className="bg-white rounded-2xl shadow-xl p-6">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-bold text-gray-900 flex items-center">
                        <div className="p-2 bg-green-100 rounded-lg mr-3">
                            <HiCurrencyDollar className="text-green-600 text-xl" />
                        </div>
                        Gestion des Paiements
                        <span className="ml-3 bg-green-100 text-green-800 text-sm font-medium px-2.5 py-0.5 rounded-full">
                            {pendingPayments.length}
                        </span>
                    </h3>
                    <button
                        onClick={loadPendingPayments}
                        className="p-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors duration-200"
                        disabled={loading}
                    >
                        <HiRefresh className={`h-5 w-5 text-gray-600 ${loading ? 'animate-spin' : ''}`} />
                    </button>
                </div>

                {/* Filtres et recherche */}
                <div className="flex flex-col md:flex-row gap-4 mb-6">
                    <div className="flex-1">
                        <div className="relative">
                            <HiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                            <input
                                type="text"
                                placeholder="Rechercher par nom, numéro patient ou service..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                            />
                        </div>
                    </div>
                    <div className="flex space-x-2">
                        {['all', 'pending', 'partial', 'completed'].map((filterType) => (
                            <button
                                key={filterType}
                                onClick={() => setFilter(filterType)}
                                className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                                    filter === filterType
                                        ? 'bg-green-500 text-white'
                                        : 'bg-gray-100 text-gray-600 hover:bg-green-100'
                                }`}
                            >
                                {filterType === 'all' ? 'Tous' :
                                 filterType === 'pending' ? 'En attente' :
                                 filterType === 'partial' ? 'Partiels' : 'Complétés'}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Liste des paiements */}
                {loading ? (
                    <div className="flex items-center justify-center py-12">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-500"></div>
                    </div>
                ) : pendingPayments.length === 0 ? (
                    <div className="text-center py-12">
                        <HiCurrencyDollar className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">Aucun paiement trouvé</h3>
                        <p className="text-gray-500">
                            {filter === 'all' ? 'Aucun paiement en cours.' : `Aucun paiement ${filter === 'pending' ? 'en attente' : filter === 'partial' ? 'partiel' : 'complété'}.`}
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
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
                                        Statut
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Date
                                    </th>
                                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {pendingPayments.map((payment, index) => (
                                    <tr key={payment.id || index} className="hover:bg-gray-50 transition-colors duration-150">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <div className="flex-shrink-0 h-10 w-10">
                                                    <div className="h-10 w-10 rounded-full bg-green-500 flex items-center justify-center">
                                                        <span className="text-sm font-medium text-white">
                                                            {payment.patientName?.charAt(0)?.toUpperCase() || 'P'}
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="ml-4">
                                                    <div className="text-sm font-medium text-gray-900">
                                                        {payment.patientName}
                                                    </div>
                                                    <div className="text-sm text-gray-500">
                                                        {payment.patientNumber}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            {payment.serviceName}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                            {payment.amount?.toLocaleString('fr-FR', { style: 'currency', currency: 'XAF' })}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                {getStatusIcon(payment.status)}
                                                <span className={`ml-2 inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(payment.status)}`}>
                                                    {getStatusText(payment.status)}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {new Date(payment.createdAt).toLocaleDateString('fr-FR')}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                                            <div className="flex justify-center space-x-2">
                                                <button
                                                    onClick={() => handlePaymentAction(payment, 'view')}
                                                    className="text-blue-600 hover:text-blue-900 p-1 rounded"
                                                    title="Voir les détails"
                                                >
                                                    <HiEye className="h-4 w-4" />
                                                </button>
                                                {payment.status !== 'paid' && (
                                                    <button
                                                        onClick={() => handlePaymentAction(payment, 'process')}
                                                        className="text-green-600 hover:text-green-900 p-1 rounded"
                                                        title="Traiter le paiement"
                                                    >
                                                        <HiCheck className="h-4 w-4" />
                                                    </button>
                                                )}
                                                <button
                                                    onClick={() => handlePaymentAction(payment, 'print')}
                                                    className="text-gray-600 hover:text-gray-900 p-1 rounded"
                                                    title="Imprimer la facture"
                                                >
                                                    <HiPrinter className="h-4 w-4" />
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

            {/* Modal de traitement de paiement */}
            {showPaymentModal && selectedPayment && (
                <div className="fixed inset-0 z-50 overflow-y-auto">
                    <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={() => setShowPaymentModal(false)}></div>
                        
                        <div className="inline-block align-bottom bg-white rounded-2xl text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
                            <div className="bg-gradient-to-r from-green-500 to-emerald-500 px-6 py-4">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-lg font-bold text-white">Traiter le Paiement</h3>
                                    <button
                                        onClick={() => setShowPaymentModal(false)}
                                        className="p-2 bg-white/20 backdrop-blur-sm rounded-xl hover:bg-white/30 transition-all duration-200"
                                    >
                                        <HiX className="h-5 w-5 text-white" />
                                    </button>
                                </div>
                            </div>

                            <div className="px-6 py-6">
                                <div className="mb-4">
                                    <p className="text-sm text-gray-600">Patient: <span className="font-medium">{selectedPayment.patientName}</span></p>
                                    <p className="text-sm text-gray-600">Service: <span className="font-medium">{selectedPayment.serviceName}</span></p>
                                </div>

                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Montant</label>
                                        <input
                                            type="number"
                                            value={paymentForm.amount}
                                            onChange={(e) => setPaymentForm({...paymentForm, amount: e.target.value})}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                            placeholder="Montant en XAF"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Méthode de paiement</label>
                                        <select
                                            value={paymentForm.method}
                                            onChange={(e) => setPaymentForm({...paymentForm, method: e.target.value})}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                        >
                                            <option value="cash">Espèces</option>
                                            <option value="card">Carte bancaire</option>
                                            <option value="transfer">Virement</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Notes (optionnel)</label>
                                        <textarea
                                            value={paymentForm.notes}
                                            onChange={(e) => setPaymentForm({...paymentForm, notes: e.target.value})}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                            rows="3"
                                            placeholder="Notes additionnelles..."
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="bg-gray-50 px-6 py-4 flex justify-end space-x-3">
                                <button
                                    onClick={() => setShowPaymentModal(false)}
                                    className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors duration-200"
                                >
                                    Annuler
                                </button>
                                <button
                                    onClick={processPayment}
                                    disabled={loading || !paymentForm.amount}
                                    className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {loading ? 'Traitement...' : 'Valider le Paiement'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PaymentManagement;
