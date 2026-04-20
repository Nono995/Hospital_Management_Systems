import React, { useState, useEffect } from 'react';
import { HiPlus, HiTrash, HiPencil, HiSave, HiX, HiClock, HiExclamation, HiCheckCircle } from 'react-icons/hi';

const PatientTreatments = ({ patient }) => {
    const [treatments, setTreatments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showAddForm, setShowAddForm] = useState(false);
    const [editingTreatment, setEditingTreatment] = useState(null);
    const [newTreatment, setNewTreatment] = useState({
        medication: '',
        dosage: '',
        frequency: '',
        duration: '',
        startDate: '',
        endDate: '',
        instructions: '',
        prescribedBy: '',
        status: 'active'
    });

    useEffect(() => {
        if (patient) {
            fetchTreatments();
        }
    }, [patient]);

    const fetchTreatments = async () => {
        setLoading(true);
        try {
            const response = await fetch(`http://localhost:5000/api/patients/${patient.id}/treatments`, {
                headers: {
                    'Authorization': `Bearer ${sessionStorage.getItem('token')}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.ok) {
                const data = await response.json();
                setTreatments(data.treatments || []);
            }
        } catch (error) {
            console.error('❌ Erreur chargement traitements:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddTreatment = async () => {
        try {
            const response = await fetch(`http://localhost:5000/api/patients/${patient.id}/treatments`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${sessionStorage.getItem('token')}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(newTreatment)
            });

            if (response.ok) {
                const data = await response.json();
                setTreatments(prev => [...prev, data.treatment]);
                setNewTreatment({
                    medication: '',
                    dosage: '',
                    frequency: '',
                    duration: '',
                    startDate: '',
                    endDate: '',
                    instructions: '',
                    prescribedBy: '',
                    status: 'active'
                });
                setShowAddForm(false);
                console.log('✅ Traitement ajouté');
            }
        } catch (error) {
            console.error('❌ Erreur ajout traitement:', error);
        }
    };

    const handleUpdateTreatment = async (id, updatedData) => {
        try {
            const response = await fetch(`http://localhost:5000/api/treatments/${id}`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${sessionStorage.getItem('token')}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(updatedData)
            });

            if (response.ok) {
                setTreatments(prev => prev.map(treatment => 
                    treatment.id === id ? { ...treatment, ...updatedData } : treatment
                ));
                setEditingTreatment(null);
                console.log('✅ Traitement mis à jour');
            }
        } catch (error) {
            console.error('❌ Erreur mise à jour traitement:', error);
        }
    };

    const handleDeleteTreatment = async (id) => {
        if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce traitement ?')) {
            return;
        }

        try {
            const response = await fetch(`http://localhost:5000/api/treatments/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${sessionStorage.getItem('token')}`
                }
            });

            if (response.ok) {
                setTreatments(prev => prev.filter(treatment => treatment.id !== id));
                console.log('✅ Traitement supprimé');
            }
        } catch (error) {
            console.error('❌ Erreur suppression traitement:', error);
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'active': return 'bg-green-100 text-green-800 border-green-200';
            case 'completed': return 'bg-blue-100 text-blue-800 border-blue-200';
            case 'stopped': return 'bg-red-100 text-red-800 border-red-200';
            case 'paused': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
            default: return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'active': return <HiCheckCircle className="w-4 h-4" />;
            case 'completed': return <HiCheckCircle className="w-4 h-4" />;
            case 'stopped': return <HiX className="w-4 h-4" />;
            case 'paused': return <HiClock className="w-4 h-4" />;
            default: return <HiClock className="w-4 h-4" />;
        }
    };

    const getStatusLabel = (status) => {
        switch (status) {
            case 'active': return 'Actif';
            case 'completed': return 'Terminé';
            case 'stopped': return 'Arrêté';
            case 'paused': return 'Suspendu';
            default: return status;
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'Non spécifié';
        return new Date(dateString).toLocaleDateString('fr-FR');
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
                <span className="ml-3 text-gray-600">Chargement des traitements...</span>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* En-tête */}
            <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                    <span className="text-2xl">💊</span>
                    Traitements Actuels
                </h3>
                <button
                    onClick={() => setShowAddForm(true)}
                    className="px-4 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700 flex items-center gap-2"
                >
                    <HiPlus className="w-4 h-4" />
                    Prescrire un traitement
                </button>
            </div>

            {/* Statistiques rapides */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-green-600">Actifs</p>
                            <p className="text-2xl font-bold text-green-900">
                                {treatments.filter(t => t.status === 'active').length}
                            </p>
                        </div>
                        <HiCheckCircle className="w-8 h-8 text-green-400" />
                    </div>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-blue-600">Terminés</p>
                            <p className="text-2xl font-bold text-blue-900">
                                {treatments.filter(t => t.status === 'completed').length}
                            </p>
                        </div>
                        <HiCheckCircle className="w-8 h-8 text-blue-400" />
                    </div>
                </div>

                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-yellow-600">Suspendus</p>
                            <p className="text-2xl font-bold text-yellow-900">
                                {treatments.filter(t => t.status === 'paused').length}
                            </p>
                        </div>
                        <HiClock className="w-8 h-8 text-yellow-400" />
                    </div>
                </div>

                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-red-600">Arrêtés</p>
                            <p className="text-2xl font-bold text-red-900">
                                {treatments.filter(t => t.status === 'stopped').length}
                            </p>
                        </div>
                        <HiX className="w-8 h-8 text-red-400" />
                    </div>
                </div>
            </div>

            {/* Liste des traitements */}
            <div className="space-y-4">
                {treatments.length === 0 ? (
                    <div className="text-center py-8 bg-gray-50 rounded-lg">
                        <div className="text-gray-400 text-4xl mb-2">💊</div>
                        <h3 className="text-lg font-medium text-gray-900 mb-2">
                            Aucun traitement en cours
                        </h3>
                        <p className="text-gray-500">
                            Cliquez sur "Prescrire un traitement" pour commencer.
                        </p>
                    </div>
                ) : (
                    treatments.map((treatment) => (
                        <div key={treatment.id} className="bg-white border border-gray-200 rounded-lg p-6">
                            <div className="flex items-start justify-between">
                                <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-3">
                                        <h4 className="text-lg font-semibold text-gray-900">{treatment.medication}</h4>
                                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(treatment.status)}`}>
                                            {getStatusIcon(treatment.status)}
                                            <span className="ml-1">{getStatusLabel(treatment.status)}</span>
                                        </span>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                                        <div>
                                            <span className="text-sm font-medium text-gray-500">Dosage:</span>
                                            <p className="text-gray-900">{treatment.dosage}</p>
                                        </div>
                                        <div>
                                            <span className="text-sm font-medium text-gray-500">Fréquence:</span>
                                            <p className="text-gray-900">{treatment.frequency}</p>
                                        </div>
                                        <div>
                                            <span className="text-sm font-medium text-gray-500">Durée:</span>
                                            <p className="text-gray-900">{treatment.duration}</p>
                                        </div>
                                        <div>
                                            <span className="text-sm font-medium text-gray-500">Prescrit par:</span>
                                            <p className="text-gray-900">{treatment.prescribedBy || 'Non spécifié'}</p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                        <div>
                                            <span className="text-sm font-medium text-gray-500">Date de début:</span>
                                            <p className="text-gray-900">{formatDate(treatment.startDate)}</p>
                                        </div>
                                        <div>
                                            <span className="text-sm font-medium text-gray-500">Date de fin:</span>
                                            <p className="text-gray-900">{formatDate(treatment.endDate)}</p>
                                        </div>
                                    </div>

                                    {treatment.instructions && (
                                        <div className="mb-4">
                                            <span className="text-sm font-medium text-gray-500">Instructions:</span>
                                            <p className="text-gray-700 mt-1">{treatment.instructions}</p>
                                        </div>
                                    )}
                                </div>

                                <div className="flex items-center gap-2 ml-4">
                                    <button
                                        onClick={() => setEditingTreatment(treatment)}
                                        className="text-blue-600 hover:text-blue-800 p-2 rounded-lg hover:bg-blue-50"
                                    >
                                        <HiPencil className="w-4 h-4" />
                                    </button>
                                    <button
                                        onClick={() => handleDeleteTreatment(treatment.id)}
                                        className="text-red-600 hover:text-red-800 p-2 rounded-lg hover:bg-red-50"
                                    >
                                        <HiTrash className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>

                            {/* Actions rapides pour changer le statut */}
                            <div className="flex items-center gap-2 mt-4 pt-4 border-t border-gray-200">
                                <span className="text-sm text-gray-500">Actions rapides:</span>
                                {treatment.status === 'active' && (
                                    <>
                                        <button
                                            onClick={() => handleUpdateTreatment(treatment.id, { status: 'paused' })}
                                            className="px-3 py-1 text-xs bg-yellow-100 text-yellow-800 rounded-full hover:bg-yellow-200"
                                        >
                                            Suspendre
                                        </button>
                                        <button
                                            onClick={() => handleUpdateTreatment(treatment.id, { status: 'completed' })}
                                            className="px-3 py-1 text-xs bg-blue-100 text-blue-800 rounded-full hover:bg-blue-200"
                                        >
                                            Terminer
                                        </button>
                                        <button
                                            onClick={() => handleUpdateTreatment(treatment.id, { status: 'stopped' })}
                                            className="px-3 py-1 text-xs bg-red-100 text-red-800 rounded-full hover:bg-red-200"
                                        >
                                            Arrêter
                                        </button>
                                    </>
                                )}
                                {treatment.status === 'paused' && (
                                    <button
                                        onClick={() => handleUpdateTreatment(treatment.id, { status: 'active' })}
                                        className="px-3 py-1 text-xs bg-green-100 text-green-800 rounded-full hover:bg-green-200"
                                    >
                                        Reprendre
                                    </button>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Modal d'ajout/modification */}
            {(showAddForm || editingTreatment) && (
                <div className="fixed inset-0 z-50 overflow-y-auto">
                    <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center">
                        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={() => {
                            setShowAddForm(false);
                            setEditingTreatment(null);
                        }}></div>
                        
                        <div className="relative bg-white rounded-lg max-w-2xl w-full mx-auto shadow-xl">
                            <div className="px-6 py-4 border-b border-gray-200">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-lg font-medium text-gray-900">
                                        {editingTreatment ? 'Modifier le traitement' : 'Prescrire un nouveau traitement'}
                                    </h3>
                                    <button
                                        onClick={() => {
                                            setShowAddForm(false);
                                            setEditingTreatment(null);
                                        }}
                                        className="text-gray-400 hover:text-gray-600"
                                    >
                                        <HiX className="w-6 h-6" />
                                    </button>
                                </div>
                            </div>
                            
                            <div className="px-6 py-4 space-y-4 max-h-96 overflow-y-auto">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Médicament *
                                        </label>
                                        <input
                                            type="text"
                                            value={editingTreatment ? editingTreatment.medication : newTreatment.medication}
                                            onChange={(e) => {
                                                if (editingTreatment) {
                                                    setEditingTreatment({...editingTreatment, medication: e.target.value});
                                                } else {
                                                    setNewTreatment({...newTreatment, medication: e.target.value});
                                                }
                                            }}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500"
                                            placeholder="Ex: Paracétamol, Amoxicilline..."
                                        />
                                    </div>
                                    
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Dosage *
                                        </label>
                                        <input
                                            type="text"
                                            value={editingTreatment ? editingTreatment.dosage : newTreatment.dosage}
                                            onChange={(e) => {
                                                if (editingTreatment) {
                                                    setEditingTreatment({...editingTreatment, dosage: e.target.value});
                                                } else {
                                                    setNewTreatment({...newTreatment, dosage: e.target.value});
                                                }
                                            }}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500"
                                            placeholder="Ex: 500mg, 1 comprimé..."
                                        />
                                    </div>
                                </div>
                                
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Fréquence *
                                        </label>
                                        <input
                                            type="text"
                                            value={editingTreatment ? editingTreatment.frequency : newTreatment.frequency}
                                            onChange={(e) => {
                                                if (editingTreatment) {
                                                    setEditingTreatment({...editingTreatment, frequency: e.target.value});
                                                } else {
                                                    setNewTreatment({...newTreatment, frequency: e.target.value});
                                                }
                                            }}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500"
                                            placeholder="Ex: 3 fois par jour, Matin et soir..."
                                        />
                                    </div>
                                    
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Durée
                                        </label>
                                        <input
                                            type="text"
                                            value={editingTreatment ? editingTreatment.duration : newTreatment.duration}
                                            onChange={(e) => {
                                                if (editingTreatment) {
                                                    setEditingTreatment({...editingTreatment, duration: e.target.value});
                                                } else {
                                                    setNewTreatment({...newTreatment, duration: e.target.value});
                                                }
                                            }}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500"
                                            placeholder="Ex: 7 jours, 2 semaines..."
                                        />
                                    </div>
                                </div>
                                
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Date de début
                                        </label>
                                        <input
                                            type="date"
                                            value={editingTreatment ? editingTreatment.startDate : newTreatment.startDate}
                                            onChange={(e) => {
                                                if (editingTreatment) {
                                                    setEditingTreatment({...editingTreatment, startDate: e.target.value});
                                                } else {
                                                    setNewTreatment({...newTreatment, startDate: e.target.value});
                                                }
                                            }}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500"
                                        />
                                    </div>
                                    
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Date de fin
                                        </label>
                                        <input
                                            type="date"
                                            value={editingTreatment ? editingTreatment.endDate : newTreatment.endDate}
                                            onChange={(e) => {
                                                if (editingTreatment) {
                                                    setEditingTreatment({...editingTreatment, endDate: e.target.value});
                                                } else {
                                                    setNewTreatment({...newTreatment, endDate: e.target.value});
                                                }
                                            }}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500"
                                        />
                                    </div>
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Instructions
                                    </label>
                                    <textarea
                                        value={editingTreatment ? editingTreatment.instructions : newTreatment.instructions}
                                        onChange={(e) => {
                                            if (editingTreatment) {
                                                setEditingTreatment({...editingTreatment, instructions: e.target.value});
                                            } else {
                                                setNewTreatment({...newTreatment, instructions: e.target.value});
                                            }
                                        }}
                                        rows={3}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500"
                                        placeholder="Instructions spéciales, précautions, etc."
                                    />
                                </div>
                            </div>
                            
                            <div className="px-6 py-4 border-t border-gray-200 flex justify-end space-x-3">
                                <button
                                    onClick={() => {
                                        setShowAddForm(false);
                                        setEditingTreatment(null);
                                    }}
                                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                                >
                                    Annuler
                                </button>
                                <button
                                    onClick={() => {
                                        if (editingTreatment) {
                                            handleUpdateTreatment(editingTreatment.id, editingTreatment);
                                        } else {
                                            handleAddTreatment();
                                        }
                                    }}
                                    disabled={
                                        editingTreatment 
                                            ? !editingTreatment.medication || !editingTreatment.dosage || !editingTreatment.frequency
                                            : !newTreatment.medication || !newTreatment.dosage || !newTreatment.frequency
                                    }
                                    className="px-4 py-2 text-sm font-medium text-white bg-teal-600 rounded-md hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {editingTreatment ? 'Modifier' : 'Prescrire'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PatientTreatments;
