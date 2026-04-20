import React, { useState, useEffect } from 'react';
import { labAPI } from '../../services/api';

const FicheLaboPrint = ({ test, onClose, testsHistory = [] }) => {
    const [testTypes, setTestTypes] = useState([]);

    useEffect(() => {
        const fetchTestTypes = async () => {
            try {
                const response = await labAPI.getTestTypes();
                setTestTypes(response.data || []);
            } catch (error) {
                console.error('Error fetching test types:', error);
            }
        };
        fetchTestTypes();
    }, []);

    if (!test) return null;

    const testType = testTypes.find(t => t.name === test.testType);
    
    return (
        <div className="fiche-labo-print bg-white p-10 rounded-2xl shadow-2xl max-w-3xl mx-auto border border-blue-300 print:shadow-none print:border-0 print:p-0 font-sans relative">
            {/* Bandeau en-tête */}
            <div className="flex items-center justify-between border-b-2 border-blue-200 pb-4 mb-8">
                <div>
                    <h1 className="text-3xl font-extrabold text-blue-800 tracking-wide mb-1">Laboratoire - Fiche de Résultats</h1>
                    <div className="text-sm text-gray-500 font-medium">Date d'impression : {new Date().toLocaleDateString()}</div>
                </div>
                <button
                    onClick={onClose}
                    className="text-gray-400 hover:text-blue-600 text-3xl font-bold print:hidden"
                    title="Fermer"
                >×</button>
            </div>

            {/* Informations patient et examen */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                <div>
                    <h2 className="text-lg font-bold text-blue-700 mb-3">Informations Patient</h2>
                    <div className="space-y-2">
                        <p><span className="font-semibold">Nom :</span> {test.patientName}</p>
                        <p><span className="font-semibold">Numéro Patient :</span> {test.patientNumber || '-'}</p>
                        {/* <p><span className="font-semibold">ID Patient :</span> {test.patientId}</p> */}
                    </div>
                </div>
                <div>
                    <h2 className="text-lg font-bold text-blue-700 mb-3">Détails de l'Examen</h2>
                    <div className="space-y-2">
                        <p><span className="font-semibold">Type :</span> {test.testType}</p>
                        <p><span className="font-semibold">Date :</span> {new Date(test.completedAt || test.createdAt).toLocaleDateString()}</p>
                        <p><span className="font-semibold">Médecin :</span> Dr. {test.doctorName}</p>
                        <p><span className="font-semibold">Prix :</span> {(test.price || (testType && testType.price)) ? `${(test.price || testType.price).toLocaleString()} FCFA` : 'Non défini'}</p>
                    </div>
                </div>
            </div>

            {/* Résultats */}
            <div className="space-y-6 mb-8">
                <div>
                    <h2 className="text-lg font-bold text-blue-700 mb-3">Résultats</h2>
                    <div className="bg-blue-50 p-4 rounded-lg">{test.findings || 'Aucun résultat enregistré'}</div>
                </div>
                {test.observations && (
                    <div>
                        <h2 className="text-lg font-bold text-blue-700 mb-3">Observations</h2>
                        <div className="bg-blue-50 p-4 rounded-lg">{test.observations}</div>
                    </div>
                )}
                <div>
                    <h2 className="text-lg font-bold text-blue-700 mb-3">Conclusion</h2>
                    <div className="bg-blue-50 p-4 rounded-lg">{test.conclusion || 'Aucune conclusion enregistrée'}</div>
                </div>
            </div>

            {/* Signature */}
            <div className="mt-12 pt-8 border-t border-blue-200">
                <div className="flex justify-between items-start">
                    <div>
                        <p className="font-semibold mb-1">Technicien de laboratoire</p>
                        <p>{test.technicianName}</p>
                    </div>
                    <div className="text-right">
                        <p className="font-semibold mb-1">Date de validation</p>
                        <p>{test.validatedAt ? new Date(test.validatedAt).toLocaleDateString() : '-'}</p>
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

export default FicheLaboPrint;
