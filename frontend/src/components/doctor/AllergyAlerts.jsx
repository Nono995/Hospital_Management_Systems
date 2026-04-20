import React, { useState, useEffect } from 'react';
import { HiExclamationCircle, HiX, HiPlus, HiTrash, HiShieldExclamation } from 'react-icons/hi';
import { patientMedicalAPI } from '../../services/api';

const AllergyAlerts = ({ patient, onUpdate }) => {
    const [allergies, setAllergies] = useState([]);
    const [showAddForm, setShowAddForm] = useState(false);
    const [newAllergy, setNewAllergy] = useState({
        allergen: '',
        severity: 'moderate',
        reaction: '',
        notes: ''
    });
    const [loading, setLoading] = useState(false);
    const [fetchLoading, setFetchLoading] = useState(true);
    const [error, setError] = useState('');

    // Charger les allergies au montage du composant
    useEffect(() => {
        if (patient?.id) {
            fetchAllergies();
        }
    }, [patient?.id]);

    const fetchAllergies = async () => {
        setFetchLoading(true);
        setError('');
        try {
            const response = await patientMedicalAPI.getAllergies(patient.id);
            if (response.status === 'success') {
                setAllergies(response.allergies || []);
            } else {
                setError('Erreur lors du chargement des allergies');
            }
        } catch (err) {
            console.error('Erreur chargement allergies:', err);
            setError('Erreur lors du chargement des allergies');
            // En cas d'erreur, utiliser les données du patient si disponibles
            setAllergies(patient?.allergies || []);
        } finally {
            setFetchLoading(false);
        }
    };

    // Niveaux de sévérité avec couleurs
    const severityLevels = {
        mild: { label: 'Légère', color: 'yellow', bgColor: 'bg-yellow-50', textColor: 'text-yellow-800', borderColor: 'border-yellow-200' },
        moderate: { label: 'Modérée', color: 'orange', bgColor: 'bg-orange-50', textColor: 'text-orange-800', borderColor: 'border-orange-200' },
        severe: { label: 'Sévère', color: 'red', bgColor: 'bg-red-50', textColor: 'text-red-800', borderColor: 'border-red-200' },
        critical: { label: 'Critique', color: 'red', bgColor: 'bg-red-100', textColor: 'text-red-900', borderColor: 'border-red-300' }
    };

    const handleAddAllergy = async () => {
        if (!newAllergy.allergen.trim()) return;

        setLoading(true);
        setError('');
        try {
            const response = await patientMedicalAPI.addAllergy(patient.id, newAllergy);

            if (response.status === 'success') {
                // Ajouter la nouvelle allergie à la liste
                const updatedAllergies = [...allergies, response.allergy];
                setAllergies(updatedAllergies);

                // Notifier le parent
                if (onUpdate) {
                    onUpdate({ ...patient, allergies: updatedAllergies });
                }

                // Réinitialiser le formulaire
                setNewAllergy({
                    allergen: '',
                    severity: 'moderate',
                    reaction: '',
                    notes: ''
                });
                setShowAddForm(false);
            } else {
                setError(response.message || 'Erreur lors de l\'ajout de l\'allergie');
            }

        } catch (error) {
            console.error('Erreur ajout allergie:', error);
            setError('Erreur lors de l\'ajout de l\'allergie');
        } finally {
            setLoading(false);
        }
    };

    const handleRemoveAllergy = async (allergyId) => {
        if (!window.confirm('Êtes-vous sûr de vouloir supprimer cette allergie ?')) return;

        try {
            const response = await patientMedicalAPI.deleteAllergy(allergyId);

            if (response.status === 'success') {
                const updatedAllergies = allergies.filter(a => a.id !== allergyId);
                setAllergies(updatedAllergies);

                if (onUpdate) {
                    onUpdate({ ...patient, allergies: updatedAllergies });
                }
            } else {
                setError(response.message || 'Erreur lors de la suppression');
            }
        } catch (error) {
            console.error('Erreur suppression allergie:', error);
            setError('Erreur lors de la suppression de l\'allergie');
        }
    };

    // Vérifier s'il y a des allergies critiques
    const hasCriticalAllergies = allergies.some(a => a.severity === 'critical' || a.severity === 'severe');

    // Afficher un loader pendant le chargement initial
    if (fetchLoading) {
        return (
            <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <span className="ml-2 text-gray-600">Chargement des allergies...</span>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {/* Affichage des erreurs */}
            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                    {error}
                </div>
            )}

            {/* Alerte principale si allergies critiques */}
            {hasCriticalAllergies && (
                <div className="bg-red-100 border-l-4 border-red-500 p-4 rounded-lg">
                    <div className="flex items-center">
                        <HiShieldExclamation className="text-red-500 text-2xl mr-3" />
                        <div>
                            <h3 className="text-red-800 font-bold text-lg">⚠️ ALLERGIES CRITIQUES DÉTECTÉES</h3>
                            <p className="text-red-700">Ce patient présente des allergies sévères. Vérifiez avant toute prescription !</p>
                        </div>
                    </div>
                </div>
            )}

            {/* Header avec bouton d'ajout */}
            <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                    <HiExclamationCircle className="text-orange-500" />
                    Allergies Connues ({allergies.length})
                </h3>
                <button
                    onClick={() => setShowAddForm(true)}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
                >
                    <HiPlus className="text-sm" />
                    Ajouter
                </button>
            </div>

            {/* Liste des allergies */}
            {allergies.length === 0 ? (
                <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center">
                    <div className="text-green-600 text-4xl mb-2">✅</div>
                    <h4 className="text-green-800 font-medium">Aucune allergie connue</h4>
                    <p className="text-green-600 text-sm">Patient sans allergies répertoriées</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {allergies.map(allergy => {
                        const severity = severityLevels[allergy.severity];
                        return (
                            <div
                                key={allergy.id}
                                className={`${severity.bgColor} ${severity.borderColor} border-l-4 p-4 rounded-lg`}
                            >
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3 mb-2">
                                            <h4 className={`font-bold text-lg ${severity.textColor}`}>
                                                🚨 {allergy.allergen}
                                            </h4>
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${severity.bgColor} ${severity.textColor} border ${severity.borderColor}`}>
                                                {severity.label}
                                            </span>
                                        </div>
                                        
                                        {allergy.reaction && (
                                            <div className="mb-2">
                                                <span className={`font-medium ${severity.textColor}`}>Réaction : </span>
                                                <span className="text-gray-700">{allergy.reaction}</span>
                                            </div>
                                        )}
                                        
                                        {allergy.notes && (
                                            <div className="mb-2">
                                                <span className={`font-medium ${severity.textColor}`}>Notes : </span>
                                                <span className="text-gray-700">{allergy.notes}</span>
                                            </div>
                                        )}
                                        
                                        <div className="text-xs text-gray-500 mt-2">
                                            Ajouté le {new Date(allergy.dateAdded).toLocaleDateString('fr-FR')}
                                            {allergy.addedBy && ` par ${allergy.addedBy}`}
                                        </div>
                                    </div>
                                    
                                    <button
                                        onClick={() => handleRemoveAllergy(allergy.id)}
                                        className="text-red-500 hover:text-red-700 p-1"
                                        title="Supprimer cette allergie"
                                    >
                                        <HiTrash />
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Formulaire d'ajout d'allergie */}
            {showAddForm && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
                        <div className="p-6">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-semibold text-gray-800">Ajouter une Allergie</h3>
                                <button
                                    onClick={() => setShowAddForm(false)}
                                    className="text-gray-400 hover:text-gray-600"
                                >
                                    <HiX className="text-xl" />
                                </button>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Allergène *
                                    </label>
                                    <input
                                        type="text"
                                        value={newAllergy.allergen}
                                        onChange={(e) => setNewAllergy({...newAllergy, allergen: e.target.value})}
                                        placeholder="Ex: Pénicilline, Arachides, Latex..."
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Sévérité
                                    </label>
                                    <select
                                        value={newAllergy.severity}
                                        onChange={(e) => setNewAllergy({...newAllergy, severity: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    >
                                        <option value="mild">Légère</option>
                                        <option value="moderate">Modérée</option>
                                        <option value="severe">Sévère</option>
                                        <option value="critical">Critique</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Type de réaction
                                    </label>
                                    <input
                                        type="text"
                                        value={newAllergy.reaction}
                                        onChange={(e) => setNewAllergy({...newAllergy, reaction: e.target.value})}
                                        placeholder="Ex: Éruption cutanée, Choc anaphylactique..."
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Notes additionnelles
                                    </label>
                                    <textarea
                                        value={newAllergy.notes}
                                        onChange={(e) => setNewAllergy({...newAllergy, notes: e.target.value})}
                                        placeholder="Informations complémentaires..."
                                        rows="3"
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    />
                                </div>
                            </div>

                            <div className="flex gap-3 mt-6">
                                <button
                                    onClick={() => setShowAddForm(false)}
                                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                                >
                                    Annuler
                                </button>
                                <button
                                    onClick={handleAddAllergy}
                                    disabled={loading || !newAllergy.allergen.trim()}
                                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                >
                                    {loading ? 'Ajout...' : 'Ajouter'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AllergyAlerts;
