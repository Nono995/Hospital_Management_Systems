import React, { useState, useEffect } from 'react';
import { HiCheckCircle, HiClock, HiUser, HiClipboardList, HiHeart } from 'react-icons/hi';
import { doctorAPI } from '../../../services/api';

const ConsultationWorkflow = ({ patient, step, onStepChange, onComplete, onCancel }) => {
    const [consultation, setConsultation] = useState({
        diagnosis: '',
        prescription: '',
        labTests: '',
        notes: ''
    });
    const [vitalSigns, setVitalSigns] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [startTime] = useState(new Date());

    // Étapes du workflow
    const workflowSteps = [
        { id: 'examination', label: 'Examen', icon: HiUser, description: 'Examen du patient et paramètres vitaux' },
        { id: 'diagnosis', label: 'Diagnostic', icon: HiClipboardList, description: 'Établissement du diagnostic' },
        { id: 'prescription', label: 'Prescription', icon: HiHeart, description: 'Prescription et examens' },
        { id: 'completion', label: 'Finalisation', icon: HiCheckCircle, description: 'Finalisation de la consultation' }
    ];

    useEffect(() => {
        if (step === 'examination') {
            loadVitalSigns();
        }
    }, [step, patient]);

    const loadVitalSigns = async () => {
        try {
            const response = await doctorAPI.getVitalSigns(patient.id);
            setVitalSigns(response.vitalSigns);
        } catch (error) {
            console.error('Erreur lors du chargement des paramètres vitaux:', error);
            setVitalSigns(null);
        }
    };

    const getCurrentStepIndex = () => {
        return workflowSteps.findIndex(s => s.id === step);
    };

    const goToNextStep = () => {
        const currentIndex = getCurrentStepIndex();
        if (currentIndex < workflowSteps.length - 1) {
            onStepChange(workflowSteps[currentIndex + 1].id);
        }
    };

    const goToPreviousStep = () => {
        const currentIndex = getCurrentStepIndex();
        if (currentIndex > 0) {
            onStepChange(workflowSteps[currentIndex - 1].id);
        }
    };

    const handleSubmitConsultation = async () => {
        setLoading(true);
        setError('');

        try {
            const payload = {
                visitId: patient.visitId,
                diagnosis: consultation.diagnosis,
                notes: consultation.notes,
                prescriptionText: consultation.prescription,
                testTypes: consultation.labTests
                    ? consultation.labTests.split(',').map(t => t.trim()).filter(Boolean)
                    : undefined,
                prescriptionNotes: '',
            };

            const response = await doctorAPI.createFullConsultation(payload);

            if (response.status === 'success') {
                onComplete();
            } else {
                setError(response.message || 'Erreur lors de la consultation');
            }
        } catch (error) {
            setError('Erreur lors de l\'enregistrement de la consultation');
            console.error('Erreur:', error);
        } finally {
            setLoading(false);
        }
    };

    const getElapsedTime = () => {
        const now = new Date();
        const elapsed = Math.floor((now - startTime) / 1000 / 60);
        return elapsed;
    };

    return (
        <div className="space-y-6">
            {/* En-tête de la consultation */}
            <div className="bg-white rounded-2xl shadow-xl p-6">
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-4">
                        <div className="w-16 h-16 bg-gradient-to-r from-blue-400 to-blue-600 rounded-full flex items-center justify-center">
                            <span className="text-white font-bold text-xl">
                                {patient.name?.charAt(0)?.toUpperCase() || 'P'}
                            </span>
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-gray-800">Consultation en cours</h1>
                            <p className="text-gray-600">{patient.name} - #{patient.patientNumber || patient.patientId}</p>
                        </div>
                    </div>
                    
                    <div className="text-right">
                        <div className="flex items-center gap-2 text-gray-600 mb-2">
                            <HiClock className="text-lg" />
                            <span>Temps écoulé: {getElapsedTime()} min</span>
                        </div>
                        <button
                            onClick={onCancel}
                            className="text-red-600 hover:text-red-800 font-medium"
                        >
                            Annuler la consultation
                        </button>
                    </div>
                </div>

                {/* Indicateur de progression */}
                <div className="flex items-center justify-between">
                    {workflowSteps.map((workflowStep, index) => {
                        const isActive = workflowStep.id === step;
                        const isCompleted = getCurrentStepIndex() > index;
                        
                        return (
                            <div key={workflowStep.id} className="flex items-center">
                                <div className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-200 ${
                                    isActive ? 'bg-blue-100 text-blue-800' :
                                    isCompleted ? 'bg-green-100 text-green-800' :
                                    'bg-gray-100 text-gray-600'
                                }`}>
                                    <workflowStep.icon className="text-lg" />
                                    <span className="font-medium">{workflowStep.label}</span>
                                    {isCompleted && <HiCheckCircle className="text-green-600" />}
                                </div>
                                {index < workflowSteps.length - 1 && (
                                    <div className={`w-8 h-0.5 mx-2 ${
                                        isCompleted ? 'bg-green-400' : 'bg-gray-300'
                                    }`} />
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Contenu de l'étape actuelle */}
            <div className="bg-white rounded-2xl shadow-xl p-8">
                {step === 'examination' && (
                    <div>
                        <h2 className="text-xl font-bold text-gray-800 mb-6">Examen du patient</h2>
                        
                        {vitalSigns ? (
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                                <div className="bg-blue-50 p-4 rounded-lg text-center">
                                    <div className="text-2xl mb-2">🌡️</div>
                                    <div className="text-sm text-blue-600 font-medium">Température</div>
                                    <div className="text-lg font-bold text-blue-800">{vitalSigns.temperature}°C</div>
                                </div>
                                <div className="bg-red-50 p-4 rounded-lg text-center">
                                    <div className="text-2xl mb-2">🩸</div>
                                    <div className="text-sm text-red-600 font-medium">Tension</div>
                                    <div className="text-lg font-bold text-red-800">{vitalSigns.bloodPressure}</div>
                                </div>
                                <div className="bg-green-50 p-4 rounded-lg text-center">
                                    <div className="text-2xl mb-2">💓</div>
                                    <div className="text-sm text-green-600 font-medium">Fréq. cardiaque</div>
                                    <div className="text-lg font-bold text-green-800">{vitalSigns.heartRate} bpm</div>
                                </div>
                            </div>
                        ) : (
                            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                                <p className="text-yellow-800">Aucun paramètre vital enregistré pour ce patient.</p>
                            </div>
                        )}

                        <div className="bg-gray-50 p-4 rounded-lg">
                            <h3 className="font-medium text-gray-800 mb-2">Notes d'examen</h3>
                            <textarea
                                placeholder="Observations lors de l'examen physique..."
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                rows="4"
                            />
                        </div>
                    </div>
                )}

                {step === 'diagnosis' && (
                    <div>
                        <h2 className="text-xl font-bold text-gray-800 mb-6">Diagnostic médical</h2>
                        
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Diagnostic principal
                                </label>
                                <textarea
                                    value={consultation.diagnosis}
                                    onChange={(e) => setConsultation({...consultation, diagnosis: e.target.value})}
                                    placeholder="Saisissez le diagnostic médical..."
                                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    rows="4"
                                    required
                                />
                            </div>
                            
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Notes cliniques
                                </label>
                                <textarea
                                    value={consultation.notes}
                                    onChange={(e) => setConsultation({...consultation, notes: e.target.value})}
                                    placeholder="Observations, recommandations..."
                                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    rows="3"
                                />
                            </div>
                        </div>
                    </div>
                )}

                {step === 'prescription' && (
                    <div>
                        <h2 className="text-xl font-bold text-gray-800 mb-6">Prescription et examens</h2>
                        
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Prescription médicamenteuse
                                </label>
                                <textarea
                                    value={consultation.prescription}
                                    onChange={(e) => setConsultation({...consultation, prescription: e.target.value})}
                                    placeholder="Médicaments prescrits..."
                                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    rows="6"
                                />
                            </div>
                            
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Examens complémentaires
                                </label>
                                <textarea
                                    value={consultation.labTests}
                                    onChange={(e) => setConsultation({...consultation, labTests: e.target.value})}
                                    placeholder="Examens de laboratoire, imagerie... (séparés par des virgules)"
                                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    rows="6"
                                />
                            </div>
                        </div>
                    </div>
                )}

                {step === 'completion' && (
                    <div>
                        <h2 className="text-xl font-bold text-gray-800 mb-6">Résumé de la consultation</h2>
                        
                        <div className="space-y-4">
                            <div className="bg-blue-50 p-4 rounded-lg">
                                <h3 className="font-medium text-blue-800 mb-2">Diagnostic</h3>
                                <p className="text-gray-700">{consultation.diagnosis || 'Aucun diagnostic saisi'}</p>
                            </div>
                            
                            {consultation.prescription && (
                                <div className="bg-green-50 p-4 rounded-lg">
                                    <h3 className="font-medium text-green-800 mb-2">Prescription</h3>
                                    <p className="text-gray-700">{consultation.prescription}</p>
                                </div>
                            )}
                            
                            {consultation.labTests && (
                                <div className="bg-purple-50 p-4 rounded-lg">
                                    <h3 className="font-medium text-purple-800 mb-2">Examens complémentaires</h3>
                                    <p className="text-gray-700">{consultation.labTests}</p>
                                </div>
                            )}
                            
                            {consultation.notes && (
                                <div className="bg-yellow-50 p-4 rounded-lg">
                                    <h3 className="font-medium text-yellow-800 mb-2">Notes</h3>
                                    <p className="text-gray-700">{consultation.notes}</p>
                                </div>
                            )}
                        </div>
                        
                        {error && (
                            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mt-4">
                                <p className="text-red-700">{error}</p>
                            </div>
                        )}
                    </div>
                )}

                {/* Boutons de navigation */}
                <div className="flex justify-between mt-8 pt-6 border-t border-gray-200">
                    <button
                        onClick={goToPreviousStep}
                        disabled={getCurrentStepIndex() === 0}
                        className="px-6 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-all duration-200 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        ← Précédent
                    </button>
                    
                    <div className="flex gap-3">
                        {step === 'completion' ? (
                            <button
                                onClick={handleSubmitConsultation}
                                disabled={loading || !consultation.diagnosis}
                                className="px-8 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl hover:from-green-600 hover:to-green-700 transition-all duration-200 transform hover:scale-105 shadow-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {loading ? 'Enregistrement...' : '✅ Terminer la consultation'}
                            </button>
                        ) : (
                            <button
                                onClick={goToNextStep}
                                disabled={step === 'diagnosis' && !consultation.diagnosis}
                                className="px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-200 transform hover:scale-105 shadow-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Suivant →
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ConsultationWorkflow;
