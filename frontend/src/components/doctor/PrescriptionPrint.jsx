import React from 'react';

const PrescriptionPrint = ({ prescription, patient, doctor, onClose }) => {
    if (!prescription) return null;

    return (
        <div className="prescription-print bg-white p-10 rounded-2xl shadow-2xl max-w-3xl mx-auto border border-blue-300 print:shadow-none print:border-0 print:p-0 font-sans relative">
            {/* En-tête médecin */}
            <div className="text-center border-b-2 border-blue-200 pb-4 mb-8">
                <h1 className="text-2xl font-extrabold text-blue-800 tracking-wide mb-1">ORDONNANCE MÉDICALE</h1>
                <div className="text-lg font-semibold text-blue-600">Dr. {doctor?.name || 'N/A'}</div>
                <div className="text-sm text-gray-600">{doctor?.speciality || 'Médecin généraliste'}</div>
                <div className="text-sm text-gray-500">Af-MeD Hospital</div>
                <button
                    onClick={onClose}
                    className="absolute top-2 right-2 text-gray-400 hover:text-blue-600 text-2xl font-bold print:hidden"
                    title="Fermer"
                >×</button>
            </div>

            {/* Informations patient */}
            <div className="mb-8">
                <h2 className="text-lg font-bold text-blue-700 mb-3">Patient</h2>
                <div className="bg-blue-50 p-4 rounded-lg grid grid-cols-2 gap-4">
                    <div>
                        <p><span className="font-semibold">Nom :</span> {patient?.name || patient?.patientName || 'N/A'}</p>
                        <p><span className="font-semibold">Âge :</span> {patient?.age || patient?.patientAge || 'N/A'} ans</p>
                        <p><span className="font-semibold">Sexe :</span> {patient?.gender === 'male' ? 'Masculin' : patient?.gender === 'female' ? 'Féminin' : 'N/A'}</p>
                    </div>
                    <div>
                        <p><span className="font-semibold">Numéro :</span> {patient?.patientNumber || patient?.patient_number || 'N/A'}</p>
                        <p><span className="font-semibold">Date :</span> {new Date().toLocaleDateString('fr-FR')}</p>
                        <p><span className="font-semibold">Groupe sanguin :</span> {patient?.bloodGroup || patient?.blood_group || 'N/A'}</p>
                    </div>
                </div>
            </div>

            {/* Prescription */}
            <div className="mb-8">
                <h2 className="text-lg font-bold text-blue-700 mb-3">Prescription</h2>
                <div className="bg-white border-2 border-blue-200 p-6 rounded-lg min-h-[300px]">
                    <div className="whitespace-pre-wrap text-base leading-relaxed">
                        {prescription.prescriptionText || prescription.prescription_text || prescription.content || 'Aucune prescription'}
                    </div>
                </div>
            </div>

            {/* Notes du médecin */}
            {prescription.notes && (
                <div className="mb-8">
                    <h2 className="text-lg font-bold text-blue-700 mb-3">Notes du médecin</h2>
                    <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded">
                        <div className="whitespace-pre-wrap text-sm">
                            {prescription.notes}
                        </div>
                    </div>
                </div>
            )}

            {/* Instructions */}
            <div className="mb-8">
                <div className="bg-gray-50 p-4 rounded-lg">
                    <h3 className="font-semibold text-gray-700 mb-2">Instructions importantes :</h3>
                    <ul className="text-sm text-gray-600 space-y-1">
                        <li>• Respecter scrupuleusement les doses prescrites</li>
                        <li>• Ne pas arrêter le traitement sans avis médical</li>
                        <li>• En cas d'effets indésirables, consulter immédiatement</li>
                        <li>• Conserver les médicaments dans un endroit sec et frais</li>
                    </ul>
                </div>
            </div>

            {/* Signature */}
            <div className="flex justify-between items-end pt-8 border-t border-blue-200">
                <div>
                    <p className="text-sm text-gray-600">Date de prescription :</p>
                    <p className="font-semibold">{new Date(prescription.createdAt || Date.now()).toLocaleDateString()}</p>
                </div>
                <div className="text-center">
                    <div className="border-b border-gray-400 w-48 mb-2"></div>
                    <p className="text-sm font-semibold">Signature du médecin</p>
                    <p className="text-sm text-gray-600">Dr. {doctor?.name || 'N/A'}</p>
                </div>
            </div>

            {/* Pied de page */}
            <div className="text-center mt-8 pt-4 border-t border-gray-200">
                <p className="text-xs text-gray-400">
                    Ordonnance valable 3 mois - Af-MeD Hospital - Tél: +XXX XX XX XX XX
                </p>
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

export default PrescriptionPrint;
