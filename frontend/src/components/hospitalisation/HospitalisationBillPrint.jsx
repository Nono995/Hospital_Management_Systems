import React, { useState, useEffect } from 'react';
import { hospitalisationAPI } from '../../services/api';

const HospitalisationBillPrint = ({ hospitalisation, onClose }) => {
    const [billData, setBillData] = useState(null);
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchBillData = async () => {
            try {
                setLoading(true);
                const [billResponse, servicesResponse] = await Promise.all([
                    hospitalisationAPI.getBill(hospitalisation.id),
                    hospitalisationAPI.getServices(hospitalisation.id)
                ]);
                setBillData(billResponse.bill);
                setServices(servicesResponse.items || []);
            } catch (error) {
                console.error('Erreur lors du chargement de la facture:', error);
                setBillData(null);
                setServices([]);
            } finally {
                setLoading(false);
            }
        };

        if (hospitalisation?.id) {
            fetchBillData();
        }
    }, [hospitalisation]);

    if (loading) {
        return (
            <div className="flex items-center justify-center p-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    if (!billData) return null;

    const calculateTotal = () => {
        if (billData && billData.total_amount) {
            return billData.total_amount;
        }
        // Fallback: calculer à partir des services
        return services.reduce((sum, service) => sum + (service.total_price || 0), 0);
    };

    const calculateDaysCount = () => {
        if (!hospitalisation.admissionDate) return 0;
        const admission = new Date(hospitalisation.admissionDate);
        const discharge = hospitalisation.dischargeDate ? new Date(hospitalisation.dischargeDate) : new Date();
        const diffTime = Math.abs(discharge - admission);
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    };

    const getRoomCharges = () => {
        return services.filter(service => service.service_type === 'room_day')
                      .reduce((sum, service) => sum + (service.total_price || 0), 0);
    };

    const getOtherServices = () => {
        return services.filter(service => service.service_type !== 'room_day');
    };

    return (
        <div className="hospitalisation-bill-print bg-white p-10 rounded-2xl shadow-2xl max-w-4xl mx-auto border border-blue-300 print:shadow-none print:border-0 print:p-0 font-sans relative">
            {/* En-tête */}
            <div className="flex items-center justify-between border-b-2 border-blue-200 pb-4 mb-8">
                <div>
                    <h1 className="text-3xl font-extrabold text-blue-800 tracking-wide mb-1">Facture d'Hospitalisation</h1>
                    <div className="text-sm text-gray-500 font-medium">Date d'impression : {new Date().toLocaleDateString()}</div>
                </div>
                <button
                    onClick={onClose}
                    className="text-gray-400 hover:text-blue-600 text-3xl font-bold print:hidden"
                    title="Fermer"
                >×</button>
            </div>

            {/* Informations patient et hospitalisation */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                <div>
                    <h2 className="text-lg font-bold text-blue-700 mb-3">Informations Patient</h2>
                    <div className="space-y-2">
                        <p><span className="font-semibold">Nom :</span> {hospitalisation.patientName || 'N/A'}</p>
                        <p><span className="font-semibold">Numéro Patient :</span> {hospitalisation.patientNumber || 'N/A'}</p>
                        <p><span className="font-semibold">Service :</span> {hospitalisation.service || 'N/A'}</p>
                        <p><span className="font-semibold">Âge :</span> {hospitalisation.patientAge ? `${hospitalisation.patientAge} ans` : 'N/A'}</p>
                    </div>
                </div>
                <div>
                    <h2 className="text-lg font-bold text-blue-700 mb-3">Détails Hospitalisation</h2>
                    <div className="space-y-2">
                        <p><span className="font-semibold">Date d'admission :</span> {hospitalisation.admissionDate ? new Date(hospitalisation.admissionDate).toLocaleDateString('fr-FR') : 'N/A'}</p>
                        {hospitalisation.dischargeDate && (
                            <p><span className="font-semibold">Date de sortie :</span> {new Date(hospitalisation.dischargeDate).toLocaleDateString('fr-FR')}</p>
                        )}
                        <p><span className="font-semibold">Durée :</span> {calculateDaysCount()} jour(s)</p>
                        <p><span className="font-semibold">Médecin :</span> Dr. {hospitalisation.doctorName || 'N/A'}</p>
                        <p><span className="font-semibold">Chambre :</span> {hospitalisation.roomName || hospitalisation.room_name || 'N/A'}</p>
                        <p><span className="font-semibold">Lit :</span> {hospitalisation.bedNumber || hospitalisation.bed_number || 'N/A'}</p>
                    </div>
                </div>
            </div>

            {/* Détail de la facturation */}
            <div className="space-y-6 mb-8">
                {/* Frais de chambre */}
                <div>
                    <h2 className="text-lg font-bold text-blue-700 mb-3">Frais d'hébergement</h2>
                    <div className="bg-blue-50 p-4 rounded-lg">
                        <div className="flex justify-between items-center">
                            <span>Frais de chambre ({calculateDaysCount()} jour(s))</span>
                            <span className="font-bold">{getRoomCharges().toLocaleString()} FCFA</span>
                        </div>
                    </div>
                </div>

                {/* Services médicaux consommés */}
                {getOtherServices().length > 0 && (
                    <div>
                        <h2 className="text-lg font-bold text-blue-700 mb-3">Services médicaux</h2>
                        <div className="bg-blue-50 p-4 rounded-lg">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-blue-200">
                                        <th className="text-left py-2">Service</th>
                                        <th className="text-center py-2">Type</th>
                                        <th className="text-center py-2">Quantité</th>
                                        <th className="text-right py-2">Prix unitaire</th>
                                        <th className="text-right py-2">Total</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {getOtherServices().map((service, index) => (
                                        <tr key={index} className="border-b border-blue-100">
                                            <td className="py-2">{service.service_name || service.description}</td>
                                            <td className="text-center py-2 text-xs">
                                                <span className="px-2 py-1 bg-gray-200 rounded">
                                                    {service.service_type === 'medical_act' ? 'Acte médical' :
                                                     service.service_type === 'consultation' ? 'Consultation' :
                                                     service.service_type === 'nursing_care' ? 'Soins infirmiers' :
                                                     service.service_type === 'lab_test' ? 'Examen labo' :
                                                     service.service_type === 'medication' ? 'Médicament' :
                                                     service.service_type || 'Autre'}
                                                </span>
                                            </td>
                                            <td className="text-center py-2">{service.quantity}</td>
                                            <td className="text-right py-2">{(service.unit_price || 0).toLocaleString()} FCFA</td>
                                            <td className="text-right py-2 font-semibold">{(service.total_price || 0).toLocaleString()} FCFA</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* Résumé des totaux */}
                <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="space-y-2">
                        <div className="flex justify-between">
                            <span>Frais d'hébergement :</span>
                            <span>{getRoomCharges().toLocaleString()} FCFA</span>
                        </div>
                        <div className="flex justify-between">
                            <span>Services médicaux :</span>
                            <span>{getOtherServices().reduce((sum, s) => sum + (s.total_price || 0), 0).toLocaleString()} FCFA</span>
                        </div>
                        <div className="border-t pt-2 flex justify-between text-xl font-bold text-blue-800">
                            <span>TOTAL À PAYER :</span>
                            <span>{calculateTotal().toLocaleString()} FCFA</span>
                        </div>
                    </div>
                </div>

                {/* Statut de paiement */}
                {billData && (
                    <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4">
                        <div className="flex justify-between items-center">
                            <span className="font-semibold">Statut de la facture :</span>
                            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                                billData.status === 'paid' ? 'bg-green-100 text-green-800' :
                                billData.status === 'partially_paid' ? 'bg-yellow-100 text-yellow-800' :
                                'bg-red-100 text-red-800'
                            }`}>
                                {billData.status === 'paid' ? 'Payée' :
                                 billData.status === 'partially_paid' ? 'Partiellement payée' :
                                 'En attente'}
                            </span>
                        </div>
                    </div>
                )}
            </div>

            {/* Pied de page */}
            <div className="mt-12 pt-8 border-t border-blue-200">
                <div className="flex justify-between items-start">
                    <div>
                        <p className="font-semibold mb-1">Service de facturation</p>
                        <p className="text-sm text-gray-600">Af-MeD Hospital</p>
                    </div>
                    <div className="text-right">
                        <p className="font-semibold mb-1">Date d'émission</p>
                        <p>{new Date().toLocaleDateString()}</p>
                    </div>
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

export default HospitalisationBillPrint;
