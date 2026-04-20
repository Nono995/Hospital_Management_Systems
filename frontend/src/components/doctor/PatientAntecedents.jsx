import React, { useState, useEffect } from 'react';
import { HiPlus, HiTrash, HiPencil, HiSave, HiX, HiExclamation, HiHeart, HiUserGroup } from 'react-icons/hi';

const PatientAntecedents = ({ patient }) => {
    const [antecedents, setAntecedents] = useState({
        personal: [],
        family: [],
        surgical: [],
        allergies: []
    });
    const [loading, setLoading] = useState(true);
    const [showAddForm, setShowAddForm] = useState(false);
    const [activeCategory, setActiveCategory] = useState('personal');
    const [newAntecedent, setNewAntecedent] = useState({
        type: '',
        description: '',
        date: '',
        severity: 'low',
        notes: ''
    });

    useEffect(() => {
        if (patient) {
            fetchAntecedents();
        }
    }, [patient]);

    const fetchAntecedents = async () => {
        setLoading(true);
        try {
            const response = await fetch(`http://localhost:5000/api/patients/${patient.id}/antecedents`, {
                headers: {
                    'Authorization': `Bearer ${sessionStorage.getItem('token')}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.ok) {
                const data = await response.json();
                setAntecedents(data.antecedents || {
                    personal: [],
                    family: [],
                    surgical: [],
                    allergies: []
                });
            }
        } catch (error) {
            console.error('❌ Erreur chargement antécédents:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddAntecedent = async () => {
        try {
            const response = await fetch(`http://localhost:5000/api/patients/${patient.id}/antecedents`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${sessionStorage.getItem('token')}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    category: activeCategory,
                    ...newAntecedent
                })
            });

            if (response.ok) {
                const data = await response.json();
                setAntecedents(prev => ({
                    ...prev,
                    [activeCategory]: [...prev[activeCategory], data.antecedent]
                }));
                setNewAntecedent({
                    type: '',
                    description: '',
                    date: '',
                    severity: 'low',
                    notes: ''
                });
                setShowAddForm(false);
                console.log('✅ Antécédent ajouté');
            }
        } catch (error) {
            console.error('❌ Erreur ajout antécédent:', error);
        }
    };

    const handleDeleteAntecedent = async (id, category) => {
        if (!window.confirm('Êtes-vous sûr de vouloir supprimer cet antécédent ?')) {
            return;
        }

        try {
            const response = await fetch(`http://localhost:5000/api/antecedents/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${sessionStorage.getItem('token')}`
                }
            });

            if (response.ok) {
                setAntecedents(prev => ({
                    ...prev,
                    [category]: prev[category].filter(item => item.id !== id)
                }));
                console.log('✅ Antécédent supprimé');
            }
        } catch (error) {
            console.error('❌ Erreur suppression antécédent:', error);
        }
    };

    const getSeverityColor = (severity) => {
        switch (severity) {
            case 'high': return 'bg-red-100 text-red-800 border-red-200';
            case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
            case 'low': return 'bg-green-100 text-green-800 border-green-200';
            default: return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    };

    const getSeverityIcon = (severity) => {
        switch (severity) {
            case 'high': return <HiExclamation className="w-4 h-4" />;
            case 'medium': return <HiExclamation className="w-4 h-4" />;
            case 'low': return <HiHeart className="w-4 h-4" />;
            default: return <HiHeart className="w-4 h-4" />;
        }
    };

    const categories = [
        { id: 'personal', label: 'Personnels', icon: '👤', description: 'Maladies et conditions personnelles' },
        { id: 'family', label: 'Familiaux', icon: '👨‍👩‍👧‍👦', description: 'Antécédents familiaux héréditaires' },
        { id: 'surgical', label: 'Chirurgicaux', icon: '🔪', description: 'Interventions chirurgicales' },
        { id: 'allergies', label: 'Allergies', icon: '🚨', description: 'Allergies et intolérances' }
    ];

    if (loading) {
        return (
            <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
                <span className="ml-3 text-gray-600">Chargement des antécédents...</span>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* En-tête */}
            <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                    <HiUserGroup className="text-teal-600" />
                    Antécédents Médicaux
                </h3>
                <button
                    onClick={() => setShowAddForm(true)}
                    className="px-4 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700 flex items-center gap-2"
                >
                    <HiPlus className="w-4 h-4" />
                    Ajouter un antécédent
                </button>
            </div>

            {/* Onglets des catégories */}
            <div className="border-b border-gray-200">
                <nav className="-mb-px flex space-x-8">
                    {categories.map(category => (
                        <button
                            key={category.id}
                            onClick={() => setActiveCategory(category.id)}
                            className={`py-2 px-4 border-b-2 font-medium text-sm flex items-center gap-2 ${
                                activeCategory === category.id
                                    ? 'border-teal-500 text-teal-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                        >
                            <span>{category.icon}</span>
                            {category.label}
                            <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded-full text-xs">
                                {antecedents[category.id]?.length || 0}
                            </span>
                        </button>
                    ))}
                </nav>
            </div>

            {/* Description de la catégorie active */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-blue-800 text-sm">
                    {categories.find(cat => cat.id === activeCategory)?.description}
                </p>
            </div>

            {/* Liste des antécédents */}
            <div className="space-y-4">
                {antecedents[activeCategory]?.length === 0 ? (
                    <div className="text-center py-8 bg-gray-50 rounded-lg">
                        <div className="text-gray-400 text-4xl mb-2">
                            {categories.find(cat => cat.id === activeCategory)?.icon}
                        </div>
                        <h3 className="text-lg font-medium text-gray-900 mb-2">
                            Aucun antécédent {categories.find(cat => cat.id === activeCategory)?.label.toLowerCase()}
                        </h3>
                        <p className="text-gray-500">
                            Cliquez sur "Ajouter un antécédent" pour commencer.
                        </p>
                    </div>
                ) : (
                    antecedents[activeCategory]?.map((antecedent, index) => (
                        <div key={index} className="bg-white border border-gray-200 rounded-lg p-4">
                            <div className="flex items-start justify-between">
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-2">
                                        <h4 className="font-medium text-gray-900">{antecedent.type}</h4>
                                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getSeverityColor(antecedent.severity)}`}>
                                            {getSeverityIcon(antecedent.severity)}
                                            <span className="ml-1 capitalize">{antecedent.severity}</span>
                                        </span>
                                    </div>
                                    <p className="text-gray-700 mb-2">{antecedent.description}</p>
                                    {antecedent.date && (
                                        <p className="text-sm text-gray-500">
                                            Date: {new Date(antecedent.date).toLocaleDateString('fr-FR')}
                                        </p>
                                    )}
                                    {antecedent.notes && (
                                        <p className="text-sm text-gray-600 mt-2 italic">
                                            Notes: {antecedent.notes}
                                        </p>
                                    )}
                                </div>
                                <div className="flex items-center gap-2 ml-4">
                                    <button
                                        onClick={() => handleDeleteAntecedent(antecedent.id, activeCategory)}
                                        className="text-red-600 hover:text-red-800 p-1 rounded"
                                    >
                                        <HiTrash className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Modal d'ajout */}
            {showAddForm && (
                <div className="fixed inset-0 z-50 overflow-y-auto">
                    <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center">
                        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={() => setShowAddForm(false)}></div>
                        
                        <div className="relative bg-white rounded-lg max-w-lg w-full mx-auto shadow-xl">
                            <div className="px-6 py-4 border-b border-gray-200">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-lg font-medium text-gray-900">
                                        Ajouter un antécédent {categories.find(cat => cat.id === activeCategory)?.label.toLowerCase()}
                                    </h3>
                                    <button
                                        onClick={() => setShowAddForm(false)}
                                        className="text-gray-400 hover:text-gray-600"
                                    >
                                        <HiX className="w-6 h-6" />
                                    </button>
                                </div>
                            </div>
                            
                            <div className="px-6 py-4 space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Type/Nom
                                    </label>
                                    <input
                                        type="text"
                                        value={newAntecedent.type}
                                        onChange={(e) => setNewAntecedent({...newAntecedent, type: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500"
                                        placeholder="Ex: Diabète, Hypertension, Appendicectomie..."
                                    />
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Description
                                    </label>
                                    <textarea
                                        value={newAntecedent.description}
                                        onChange={(e) => setNewAntecedent({...newAntecedent, description: e.target.value})}
                                        rows={3}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500"
                                        placeholder="Description détaillée..."
                                    />
                                </div>
                                
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Date
                                        </label>
                                        <input
                                            type="date"
                                            value={newAntecedent.date}
                                            onChange={(e) => setNewAntecedent({...newAntecedent, date: e.target.value})}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500"
                                        />
                                    </div>
                                    
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Gravité
                                        </label>
                                        <select
                                            value={newAntecedent.severity}
                                            onChange={(e) => setNewAntecedent({...newAntecedent, severity: e.target.value})}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500"
                                        >
                                            <option value="low">Faible</option>
                                            <option value="medium">Modérée</option>
                                            <option value="high">Élevée</option>
                                        </select>
                                    </div>
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Notes additionnelles
                                    </label>
                                    <textarea
                                        value={newAntecedent.notes}
                                        onChange={(e) => setNewAntecedent({...newAntecedent, notes: e.target.value})}
                                        rows={2}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500"
                                        placeholder="Notes complémentaires..."
                                    />
                                </div>
                            </div>
                            
                            <div className="px-6 py-4 border-t border-gray-200 flex justify-end space-x-3">
                                <button
                                    onClick={() => setShowAddForm(false)}
                                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                                >
                                    Annuler
                                </button>
                                <button
                                    onClick={handleAddAntecedent}
                                    disabled={!newAntecedent.type || !newAntecedent.description}
                                    className="px-4 py-2 text-sm font-medium text-white bg-teal-600 rounded-md hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Ajouter
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PatientAntecedents;
