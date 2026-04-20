import React from 'react';

const PaymentReceiptPrint = ({ payment, onClose }) => {
    if (!payment) return null;

    const formatCurrency = (amount) => {
        return (amount || 0).toLocaleString() + ' FCFA';
    };

    return (
        <div className="payment-receipt-print bg-white p-8 rounded-3xl shadow-2xl max-w-2xl mx-auto border border-white/20 print:shadow-none print:border-0 print:p-0 font-sans relative overflow-hidden">
            {/* Éléments décoratifs caissier */}
            <div className="absolute top-0 right-0 w-32 h-32 rounded-full opacity-5" 
                 style={{background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', transform: 'translate(25%, -25%)'}}></div>
            
            {/* En-tête caissier or */}
            <div className="text-center pb-6 mb-8 relative z-10" 
                 style={{borderBottom: '3px solid #f59e0b'}}>
                <div className="flex items-center justify-center mb-4">
                    <div className="w-16 h-16 rounded-2xl flex items-center justify-center mr-4" 
                         style={{background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)'}}>
                        <span className="text-2xl font-bold text-white">💰</span>
                    </div>
                    <div>
                        <h1 className="text-3xl font-extrabold tracking-wide mb-1" style={{color: '#92400e'}}>
                            REÇU DE PAIEMENT
                        </h1>
                        <div className="text-lg font-bold" style={{color: '#f59e0b'}}>Af-MeD Hospital</div>
                    </div>
                </div>
                <button
                    onClick={onClose}
                    className="absolute top-2 right-2 text-gray-400 hover:text-red-600 text-3xl font-bold print:hidden transition-colors"
                    title="Fermer"
                >×</button>
            </div>

            {/* Numéro de reçu et date */}
            <div className="flex justify-between items-center mb-6">
                <div>
                    <p className="text-sm text-gray-600">Reçu N°</p>
                    <p className="font-bold text-lg">{payment.id || 'N/A'}</p>
                </div>
                <div className="text-right">
                    <p className="text-sm text-gray-600">Date</p>
                    <p className="font-bold">{new Date().toLocaleDateString()}</p>
                </div>
            </div>

            {/* Informations patient caissier */}
            <div className="mb-8">
                <h2 className="text-xl font-bold mb-4 flex items-center" style={{color: '#92400e'}}>
                    <span className="w-8 h-8 rounded-xl flex items-center justify-center mr-3" 
                          style={{background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)'}}>
                        👤
                    </span>
                    Informations Patient
                </h2>
                <div className="p-6 rounded-2xl space-y-3 relative overflow-hidden" 
                     style={{background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.1) 0%, rgba(217, 119, 6, 0.1) 100%)'}}>
                    <div className="absolute top-0 right-0 w-16 h-16 rounded-full opacity-10" 
                         style={{background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', transform: 'translate(25%, -25%)'}}></div>
                    <p className="relative z-10"><span className="font-bold" style={{color: '#92400e'}}>Nom :</span> <span className="font-semibold">{payment.patientName || payment.name || 'N/A'}</span></p>
                    <p className="relative z-10"><span className="font-bold" style={{color: '#92400e'}}>Numéro Patient :</span> <span className="font-semibold">{payment.patientNumber || 'N/A'}</span></p>
                    <p className="relative z-10"><span className="font-bold" style={{color: '#92400e'}}>Service :</span> <span className="font-semibold">{payment.service || payment.serviceName || 'Consultation générale'}</span></p>
                    <p className="relative z-10"><span className="font-bold" style={{color: '#92400e'}}>Date de visite :</span> <span className="font-semibold">{payment.visitDate ? new Date(payment.visitDate).toLocaleDateString('fr-FR') : new Date().toLocaleDateString('fr-FR')}</span></p>
                </div>
            </div>

            {/* Détails du paiement caissier */}
            <div className="mb-8">
                <h2 className="text-xl font-bold mb-4 flex items-center" style={{color: '#92400e'}}>
                    <span className="w-8 h-8 rounded-xl flex items-center justify-center mr-3" 
                          style={{background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)'}}>
                        💳
                    </span>
                    Détails du Paiement
                </h2>
                <div className="p-6 rounded-2xl relative overflow-hidden" 
                     style={{background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.1) 0%, rgba(217, 119, 6, 0.1) 100%)'}}>
                    <div className="absolute top-0 right-0 w-16 h-16 rounded-full opacity-10" 
                         style={{background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', transform: 'translate(25%, -25%)'}}></div>
                    <table className="w-full relative z-10">
                        <tbody>
                            <tr style={{borderBottom: '2px solid rgba(245, 158, 11, 0.2)'}}>
                                <td className="py-3 font-bold" style={{color: '#92400e'}}>Type de service :</td>
                                <td className="py-3 text-right font-semibold">{payment.serviceName || payment.consultationType || 'Consultation générale'}</td>
                            </tr>
                            <tr style={{borderBottom: '2px solid rgba(245, 158, 11, 0.2)'}}>
                                <td className="py-3 font-bold" style={{color: '#92400e'}}>Frais de service :</td>
                                <td className="py-3 text-right font-bold" style={{color: '#f59e0b'}}>{formatCurrency(payment.price || payment.consultationFee || payment.amount)}</td>
                            </tr>
                            {payment.labTests && payment.labTests.length > 0 && (
                                <tr className="border-b border-blue-200">
                                    <td className="py-2 font-semibold">Examens de laboratoire :</td>
                                    <td className="py-2 text-right">{formatCurrency(payment.labFee)}</td>
                                </tr>
                            )}
                            {payment.additionalFees && (
                                <tr className="border-b border-blue-200">
                                    <td className="py-2 font-semibold">Frais supplémentaires :</td>
                                    <td className="py-2 text-right">{formatCurrency(payment.additionalFees)}</td>
                                </tr>
                            )}
                            <tr className="border-b border-blue-200">
                                <td className="py-2 font-semibold">Date de paiement :</td>
                                <td className="py-2 text-right">{new Date().toLocaleDateString('fr-FR')} à {new Date().toLocaleTimeString('fr-FR', {hour: '2-digit', minute: '2-digit'})}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Total caissier */}
            <div className="pt-6 mb-8 relative" style={{borderTop: '3px solid #f59e0b'}}>
                <div className="p-6 rounded-2xl relative overflow-hidden" 
                     style={{background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)'}}>
                    <div className="absolute top-0 right-0 w-20 h-20 rounded-full opacity-20" 
                         style={{background: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)', transform: 'translate(25%, -25%)'}}></div>
                    <div className="flex justify-between items-center text-2xl font-bold text-white relative z-10">
                        <span>💰 MONTANT PAYÉ :</span>
                        <span className="text-3xl">{formatCurrency(payment.totalAmount || payment.price || payment.amount)}</span>
                    </div>
                </div>
            </div>

            {/* Informations de paiement */}
            <div className="mb-6">
                <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                    <p><span className="font-semibold">Payé par :</span> {payment.payerName || 'Patient'}</p>
                    <p><span className="font-semibold">Mode de paiement :</span> {payment.paymentMethod || 'Espèces'}</p>
                    <p><span className="font-semibold">Caissier :</span> {payment.cashierName || 'N/A'}</p>
                </div>
            </div>

            {/* Pied de page */}
            <div className="text-center pt-6 border-t border-blue-200">
                <p className="text-sm text-gray-600 mb-2">Merci pour votre confiance</p>
                <p className="text-xs text-gray-500">Ce reçu fait foi de paiement</p>
                <div className="mt-4">
                    <p className="text-xs text-gray-400">Af-MeD Hospital - Système de gestion hospitalière</p>
                </div>
            </div>

            {/* Bouton d'impression */}
            <button
                onClick={() => window.print()}
                className="fixed bottom-8 right-8 bg-blue-600 text-white px-6 py-3 rounded-lg shadow-lg hover:bg-blue-700 print:hidden"
            >
                Imprimer
            </button>
        </div>
    );
};

export default PaymentReceiptPrint;
