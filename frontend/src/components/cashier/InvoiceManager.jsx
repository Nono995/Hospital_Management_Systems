import React, { useState, useEffect } from 'react';
import { billingAPI } from '../../services/api';
import { 
  HiPrinter, 
  HiEye, 
  HiDownload, 
  HiSearch,
  HiFilter,
  HiDocumentText,
  HiCurrencyDollar,
  HiCalendar,
  HiUser
} from 'react-icons/hi';

const InvoiceManager = () => {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);

  useEffect(() => {
    fetchInvoices();

    // Écouter l'événement de refresh des factures
    const handleRefreshInvoices = () => {
      fetchInvoices();
    };

    window.addEventListener('refreshInvoices', handleRefreshInvoices);

    return () => {
      window.removeEventListener('refreshInvoices', handleRefreshInvoices);
    };
  }, []);

  const fetchInvoices = async () => {
    try {
      setLoading(true);
      const response = await billingAPI.getAllInvoices();
      if (response.status === 'success') {
        setInvoices(response.invoices || []);
      } else {
        setError('Erreur lors du chargement des factures');
      }
    } catch (err) {
      setError('Erreur lors du chargement des factures');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateInvoice = async (type, itemId) => {
    try {
      const response = await billingAPI.generateInvoice(type, itemId);
      if (response.status === 'success') {
        setSelectedInvoice(response.invoice);
        setShowInvoiceModal(true);
      }
    } catch (err) {
      setError('Erreur lors de la génération de la facture');
      console.error(err);
    }
  };

  const handlePrintInvoice = (invoice) => {
    // Logique d'impression
    window.print();
  };

  const filteredInvoices = invoices.filter(invoice => {
    const matchesSearch = invoice.patient_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         invoice.invoice_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         invoice.patient_number.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = filterType === 'all' || invoice.type === filterType;
    
    return matchesSearch && matchesFilter;
  });

  const getTypeIcon = (type) => {
    switch (type) {
      case 'consultation':
        return <HiUser className="text-blue-500" />;
      case 'laboratory':
        return <HiDocumentText className="text-green-500" />;
      case 'hospitalisation':
        return <HiCurrencyDollar className="text-purple-500" />;
      default:
        return <HiDocumentText className="text-gray-500" />;
    }
  };

  const getTypeLabel = (type) => {
    switch (type) {
      case 'consultation':
        return 'Consultation';
      case 'laboratory':
        return 'Laboratoire';
      case 'hospitalisation':
        return 'Hospitalisation';
      default:
        return 'Autre';
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* En-tête factures caissier */}
      <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-white/20 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-24 h-24 rounded-full opacity-10" 
             style={{background: 'linear-gradient(135deg, #6b7280 0%, #4b5563 100%)', transform: 'translate(25%, -25%)'}}></div>
        
        <div className="relative z-10 flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center" 
                 style={{background: 'linear-gradient(135deg, #6b7280 0%, #4b5563 100%)'}}>
              <HiDocumentText className="text-2xl text-white" />
            </div>
            <div>
              <h2 className="text-4xl font-bold mb-2" style={{color: '#92400e'}}>
                Gestion des Factures
              </h2>
              <p className="text-xl text-gray-600 font-medium">
                Recherche, visualisation et impression - Documents financiers
              </p>
            </div>
          </div>
          <button
            onClick={fetchInvoices}
            className="flex items-center space-x-3 px-8 py-4 rounded-2xl font-bold text-white transition-all duration-300 transform hover:scale-105 shadow-lg"
            style={{background: 'linear-gradient(135deg, #6b7280 0%, #4b5563 100%)'}}
          >
            <HiSearch className="text-xl" />
            <span>Actualiser</span>
          </button>
        </div>
      </div>

      {/* Messages caissier */}
      {error && (
        <div className="p-6 rounded-3xl border-l-4 shadow-lg animate-pulse" 
             style={{backgroundColor: '#fef2f2', borderColor: '#f59e0b', color: '#dc2626'}}>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <HiDocumentText className="text-2xl" style={{color: '#f59e0b'}} />
              <span className="font-semibold text-lg">{error}</span>
            </div>
            <button 
              onClick={() => setError(null)} 
              className="p-2 rounded-xl hover:bg-red-100 transition-colors"
            >
              <span className="text-xl">×</span>
            </button>
          </div>
        </div>
      )}

      {/* Filtres et recherche caissier */}
      <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-xl p-8 border border-white/20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Recherche caissier */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <HiSearch className="w-6 h-6" style={{color: '#f59e0b'}} />
            </div>
            <input
              type="text"
              placeholder="Rechercher factures, patients, numéros..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-12 pr-4 py-4 rounded-2xl border-2 border-gray-200 focus:border-transparent focus:outline-none focus:ring-2 text-lg bg-gray-50/50 w-full transition-all duration-300"
              style={{focusRingColor: '#f59e0b'}}
            />
          </div>

          {/* Filtre par type caissier */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <HiFilter className="w-6 h-6" style={{color: '#f59e0b'}} />
            </div>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="pl-12 pr-4 py-4 rounded-2xl border-2 border-gray-200 focus:border-transparent focus:outline-none focus:ring-2 text-lg bg-gray-50/50 w-full transition-all duration-300"
              style={{focusRingColor: '#f59e0b'}}
            >
              <option value="all">📄 Tous les types</option>
              <option value="consultation">👨‍⚕️ Consultations</option>
              <option value="laboratory">🔬 Laboratoire</option>
              <option value="hospitalisation">🏥 Hospitalisation</option>
            </select>
          </div>

          {/* Statistiques */}
          <div className="bg-blue-50 p-3 rounded-lg">
            <p className="text-sm text-blue-700">
              <strong>{filteredInvoices.length}</strong> facture(s) trouvée(s)
            </p>
            <p className="text-xs text-blue-600">
              Total: {filteredInvoices.reduce((sum, inv) => sum + inv.amount, 0).toLocaleString('fr-FR')} XAF
            </p>
          </div>
        </div>
      </div>

      {/* Liste des factures */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Facture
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
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredInvoices.map((invoice, index) => (
                <tr key={`${invoice.type}-${invoice.id}-${index}`} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      {getTypeIcon(invoice.type)}
                      <div className="ml-3">
                        <div className="text-sm font-medium text-gray-900">
                          {invoice.invoice_number}
                        </div>
                        <div className="text-sm text-gray-500">
                          {getTypeLabel(invoice.type)}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {invoice.patient_name}
                    </div>
                    <div className="text-sm text-gray-500">
                      {invoice.patient_number}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {invoice.service_name}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {invoice.amount.toLocaleString('fr-FR')} XAF
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center text-sm text-gray-900">
                      <HiCalendar className="mr-1 text-gray-400" />
                      {new Date(invoice.date).toLocaleDateString('fr-FR')}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleGenerateInvoice(invoice.type, invoice.id)}
                        className="text-blue-600 hover:text-blue-900 p-1 rounded"
                        title="Voir la facture"
                      >
                        <HiEye className="text-lg" />
                      </button>
                      <button
                        onClick={() => handlePrintInvoice(invoice)}
                        className="text-green-600 hover:text-green-900 p-1 rounded"
                        title="Imprimer"
                      >
                        <HiPrinter className="text-lg" />
                      </button>
                      <button
                        className="text-purple-600 hover:text-purple-900 p-1 rounded"
                        title="Télécharger PDF"
                      >
                        <HiDownload className="text-lg" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredInvoices.length === 0 && (
          <div className="text-center py-12">
            <HiDocumentText className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">Aucune facture trouvée</h3>
            <p className="mt-1 text-sm text-gray-500">
              Aucune facture ne correspond à vos critères de recherche.
            </p>
          </div>
        )}
      </div>

      {/* Modal de visualisation de facture */}
      {showInvoiceModal && selectedInvoice && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium text-gray-900">
                  Facture {selectedInvoice.invoice_number}
                </h3>
                <button
                  onClick={() => setShowInvoiceModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              </div>
              
              {/* Contenu de la facture */}
              <div className="bg-white p-6 border rounded-lg">
                <div className="text-center mb-6">
                  <h2 className="text-xl font-bold">{selectedInvoice.hospital?.name}</h2>
                  <p className="text-sm text-gray-600">{selectedInvoice.hospital?.address}</p>
                  <p className="text-sm text-gray-600">
                    Tél: {selectedInvoice.hospital?.phone} | Email: {selectedInvoice.hospital?.email}
                  </p>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div>
                    <h4 className="font-semibold">Facture N°</h4>
                    <p>{selectedInvoice.invoice_number}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold">Date</h4>
                    <p>{selectedInvoice.date}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold">Patient</h4>
                    <p>{selectedInvoice.patient?.name}</p>
                    <p className="text-sm text-gray-600">{selectedInvoice.patient?.number}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold">Contact</h4>
                    <p>{selectedInvoice.patient?.phone}</p>
                  </div>
                </div>
                
                <table className="w-full mb-6">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2">Description</th>
                      <th className="text-right py-2">Quantité</th>
                      <th className="text-right py-2">Prix unitaire</th>
                      <th className="text-right py-2">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedInvoice.items?.map((item, idx) => (
                      <tr key={`item-${idx}`} className="border-b">
                        <td className="py-2">{item.description}</td>
                        <td className="text-right py-2">{item.quantity}</td>
                        <td className="text-right py-2">{item.unit_price.toLocaleString('fr-FR')} {selectedInvoice.hospital?.currency}</td>
                        <td className="text-right py-2">{item.total.toLocaleString('fr-FR')} {selectedInvoice.hospital?.currency}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                
                <div className="text-right">
                  <p className="mb-2">Sous-total: {selectedInvoice.subtotal?.toLocaleString('fr-FR')} {selectedInvoice.hospital?.currency}</p>
                  {selectedInvoice.tax_amount > 0 && (
                    <p className="mb-2">TVA ({selectedInvoice.tax_rate}%): {selectedInvoice.tax_amount?.toLocaleString('fr-FR')} {selectedInvoice.hospital?.currency}</p>
                  )}
                  <p className="text-lg font-bold">Total: {selectedInvoice.total?.toLocaleString('fr-FR')} {selectedInvoice.hospital?.currency}</p>
                </div>
              </div>
              
              <div className="flex justify-end space-x-3 mt-4">
                <button
                  onClick={() => setShowInvoiceModal(false)}
                  className="bg-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-400 transition-colors"
                >
                  Fermer
                </button>
                <button
                  onClick={() => window.print()}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
                >
                  <HiPrinter />
                  <span>Imprimer</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InvoiceManager;
