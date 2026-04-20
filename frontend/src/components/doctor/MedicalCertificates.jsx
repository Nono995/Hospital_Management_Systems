import React, { useState } from 'react';
import { HiDocumentText, HiPrinter, HiDownload, HiPlus, HiCalendar, HiUser } from 'react-icons/hi';

const MedicalCertificates = ({ patient }) => {
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [certificateType, setCertificateType] = useState('medical');
    const [formData, setFormData] = useState({
        type: 'medical',
        reason: '',
        duration: '',
        startDate: new Date().toISOString().split('T')[0],
        endDate: '',
        restrictions: '',
        notes: '',
        returnToWork: false
    });

    const certificateTypes = {
        medical: {
            label: 'Certificat Médical',
            icon: '🩺',
            color: 'bg-blue-50 text-blue-600',
            description: 'Certificat médical général'
        },
        workStop: {
            label: 'Arrêt de Travail',
            icon: '🏠',
            color: 'bg-orange-50 text-orange-600',
            description: 'Arrêt de travail pour maladie'
        },
        fitness: {
            label: 'Aptitude Physique',
            icon: '💪',
            color: 'bg-green-50 text-green-600',
            description: 'Certificat d\'aptitude physique'
        },
        contraindication: {
            label: 'Contre-indication',
            icon: '⚠️',
            color: 'bg-red-50 text-red-600',
            description: 'Certificat de contre-indication'
        },
        pregnancy: {
            label: 'Grossesse',
            icon: '🤱',
            color: 'bg-pink-50 text-pink-600',
            description: 'Certificat de grossesse'
        }
    };

    const handleCreateCertificate = () => {
        // Générer le certificat PDF
        generateCertificatePDF();
        
        // Réinitialiser le formulaire
        setFormData({
            type: 'medical',
            reason: '',
            duration: '',
            startDate: new Date().toISOString().split('T')[0],
            endDate: '',
            restrictions: '',
            notes: '',
            returnToWork: false
        });
        setShowCreateForm(false);
    };

    const generateCertificatePDF = () => {
        // Simuler la génération PDF
        const certificateData = {
            patient: patient,
            doctor: 'Dr. Martin', // À récupérer du contexte
            hospital: 'Hôpital Central',
            date: new Date().toLocaleDateString('fr-FR'),
            ...formData
        };

        // Créer le contenu HTML pour le PDF
        const htmlContent = generateCertificateHTML(certificateData);
        
        // Ouvrir dans une nouvelle fenêtre pour impression
        const printWindow = window.open('', '_blank');
        printWindow.document.write(htmlContent);
        printWindow.document.close();
        printWindow.print();
    };

    const generateCertificateHTML = (data) => {
        const typeInfo = certificateTypes[data.type];
        
        return `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <title>Certificat Médical</title>
                <style>
                    body { font-family: Arial, sans-serif; margin: 40px; line-height: 1.6; }
                    .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 20px; margin-bottom: 30px; }
                    .hospital-name { font-size: 24px; font-weight: bold; color: #2563eb; }
                    .doctor-info { margin-top: 10px; color: #666; }
                    .certificate-title { text-align: center; font-size: 20px; font-weight: bold; margin: 30px 0; text-decoration: underline; }
                    .content { margin: 30px 0; }
                    .patient-info { background: #f8f9fa; padding: 15px; border-radius: 5px; margin: 20px 0; }
                    .signature-section { margin-top: 60px; text-align: right; }
                    .date-location { margin-bottom: 40px; }
                    @media print { body { margin: 20px; } }
                </style>
            </head>
            <body>
                <div class="header">
                    <div class="hospital-name">${data.hospital}</div>
                    <div class="doctor-info">
                        <strong>${data.doctor}</strong><br>
                        Médecin généraliste<br>
                        Tél: 01 23 45 67 89
                    </div>
                </div>

                <div class="certificate-title">
                    ${typeInfo.label}
                </div>

                <div class="patient-info">
                    <strong>Patient(e) :</strong> ${data.patient.name || `${data.patient.firstName} ${data.patient.lastName}`}<br>
                    <strong>Né(e) le :</strong> ${data.patient.dateOfBirth ? new Date(data.patient.dateOfBirth).toLocaleDateString('fr-FR') : 'Non spécifié'}<br>
                    <strong>Adresse :</strong> ${data.patient.address || 'Non spécifiée'}
                </div>

                <div class="content">
                    <p>Je soussigné <strong>${data.doctor}</strong>, Docteur en Médecine, certifie avoir examiné ce jour ${data.patient.name || `${data.patient.firstName} ${data.patient.lastName}`}.</p>
                    
                    ${data.reason ? `<p><strong>Motif :</strong> ${data.reason}</p>` : ''}
                    
                    ${data.type === 'workStop' ? `
                        <p>L'état de santé de cette personne nécessite un arrêt de travail de <strong>${data.duration}</strong>.</p>
                        <p><strong>Du :</strong> ${new Date(data.startDate).toLocaleDateString('fr-FR')} 
                        ${data.endDate ? `<strong>au :</strong> ${new Date(data.endDate).toLocaleDateString('fr-FR')}` : ''}</p>
                        ${data.returnToWork ? '<p>Sauf complications, reprise du travail possible à l\'issue de cette période.</p>' : ''}
                    ` : ''}
                    
                    ${data.type === 'fitness' ? `
                        <p>Cette personne est <strong>apte</strong> à la pratique des activités physiques.</p>
                    ` : ''}
                    
                    ${data.type === 'contraindication' ? `
                        <p>Cette personne présente une <strong>contre-indication</strong> aux activités suivantes :</p>
                        <p>${data.restrictions}</p>
                    ` : ''}
                    
                    ${data.restrictions ? `<p><strong>Restrictions :</strong> ${data.restrictions}</p>` : ''}
                    ${data.notes ? `<p><strong>Observations :</strong> ${data.notes}</p>` : ''}
                    
                    <p>Certificat établi à la demande de l'intéressé(e) et remis en main propre pour faire valoir ce que de droit.</p>
                </div>

                <div class="signature-section">
                    <div class="date-location">
                        Fait à Paris, le ${data.date}
                    </div>
                    <div>
                        <strong>${data.doctor}</strong><br>
                        Signature et cachet
                        <div style="height: 80px; border: 1px dashed #ccc; margin-top: 10px; width: 200px; margin-left: auto;"></div>
                    </div>
                </div>
            </body>
            </html>
        `;
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                    <HiDocumentText className="text-blue-600" />
                    Certificats Médicaux
                </h3>
                <button
                    onClick={() => setShowCreateForm(true)}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
                >
                    <HiPlus className="text-sm" />
                    Nouveau Certificat
                </button>
            </div>

            {/* Types de certificats disponibles */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {Object.entries(certificateTypes).map(([key, type]) => (
                    <div
                        key={key}
                        onClick={() => {
                            setCertificateType(key);
                            setFormData({...formData, type: key});
                            setShowCreateForm(true);
                        }}
                        className={`p-4 rounded-xl border-2 border-dashed border-gray-300 hover:border-blue-400 cursor-pointer transition-all ${type.color}`}
                    >
                        <div className="text-center">
                            <div className="text-3xl mb-2">{type.icon}</div>
                            <h4 className="font-semibold">{type.label}</h4>
                            <p className="text-sm opacity-75 mt-1">{type.description}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Formulaire de création */}
            {showCreateForm && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden">
                        <div className="p-6 border-b border-gray-200">
                            <div className="flex items-center justify-between">
                                <h3 className="text-xl font-bold text-gray-800">
                                    Créer un {certificateTypes[formData.type].label}
                                </h3>
                                <button
                                    onClick={() => setShowCreateForm(false)}
                                    className="text-gray-400 hover:text-gray-600"
                                >
                                    ✕
                                </button>
                            </div>
                        </div>

                        <div className="p-6 overflow-y-auto max-h-[70vh]">
                            {/* Informations patient */}
                            <div className="bg-blue-50 p-4 rounded-lg mb-6">
                                <h4 className="font-semibold text-blue-800 mb-2 flex items-center gap-2">
                                    <HiUser />
                                    Patient
                                </h4>
                                <p className="text-blue-700">
                                    <strong>{patient.name || `${patient.firstName} ${patient.lastName}`}</strong><br/>
                                    {patient.dateOfBirth && `Né(e) le ${new Date(patient.dateOfBirth).toLocaleDateString('fr-FR')}`}<br/>
                                    {patient.address}
                                </p>
                            </div>

                            <div className="space-y-4">
                                {/* Type de certificat */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Type de certificat
                                    </label>
                                    <select
                                        value={formData.type}
                                        onChange={(e) => setFormData({...formData, type: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    >
                                        {Object.entries(certificateTypes).map(([key, type]) => (
                                            <option key={key} value={key}>{type.label}</option>
                                        ))}
                                    </select>
                                </div>

                                {/* Motif */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Motif / Diagnostic
                                    </label>
                                    <textarea
                                        value={formData.reason}
                                        onChange={(e) => setFormData({...formData, reason: e.target.value})}
                                        placeholder="Motif du certificat ou diagnostic..."
                                        rows="3"
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    />
                                </div>

                                {/* Dates pour arrêt de travail */}
                                {formData.type === 'workStop' && (
                                    <>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Date de début
                                                </label>
                                                <input
                                                    type="date"
                                                    value={formData.startDate}
                                                    onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Date de fin
                                                </label>
                                                <input
                                                    type="date"
                                                    value={formData.endDate}
                                                    onChange={(e) => setFormData({...formData, endDate: e.target.value})}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                                />
                                            </div>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Durée
                                            </label>
                                            <input
                                                type="text"
                                                value={formData.duration}
                                                onChange={(e) => setFormData({...formData, duration: e.target.value})}
                                                placeholder="Ex: 7 jours, 2 semaines..."
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                            />
                                        </div>

                                        <div className="flex items-center">
                                            <input
                                                type="checkbox"
                                                id="returnToWork"
                                                checked={formData.returnToWork}
                                                onChange={(e) => setFormData({...formData, returnToWork: e.target.checked})}
                                                className="mr-2"
                                            />
                                            <label htmlFor="returnToWork" className="text-sm text-gray-700">
                                                Reprise du travail possible à l'issue de cette période
                                            </label>
                                        </div>
                                    </>
                                )}

                                {/* Restrictions */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Restrictions / Contre-indications
                                    </label>
                                    <textarea
                                        value={formData.restrictions}
                                        onChange={(e) => setFormData({...formData, restrictions: e.target.value})}
                                        placeholder="Restrictions d'activité, contre-indications..."
                                        rows="2"
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    />
                                </div>

                                {/* Notes */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Observations
                                    </label>
                                    <textarea
                                        value={formData.notes}
                                        onChange={(e) => setFormData({...formData, notes: e.target.value})}
                                        placeholder="Observations complémentaires..."
                                        rows="2"
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="p-6 border-t border-gray-200">
                            <div className="flex gap-3">
                                <button
                                    onClick={() => setShowCreateForm(false)}
                                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                                >
                                    Annuler
                                </button>
                                <button
                                    onClick={handleCreateCertificate}
                                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                                >
                                    <HiPrinter />
                                    Générer et Imprimer
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MedicalCertificates;
