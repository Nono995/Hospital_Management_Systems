import React, { useState, useEffect } from 'react';
import { HiPlus, HiTrash, HiPencil, HiSave, HiX, HiShieldCheck, HiExclamation, HiCalendar } from 'react-icons/hi';

const PatientVaccinations = ({ patient }) => {
    const [vaccinations, setVaccinations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showAddForm, setShowAddForm] = useState(false);
    const [newVaccination, setNewVaccination] = useState({
        vaccine: '',
        date: '',
        lot: '',
        manufacturer: '',
        site: '',
        administeredBy: '',
        nextDue: '',
        notes: ''
    });

    // Vaccins recommandés avec leurs rappels
    const recommendedVaccines = [
        { name: 'BCG', description: 'Tuberculose', schedule: 'À la naissance' },
        { name: 'Hépatite B', description: 'Hépatite B', schedule: '0, 1, 6 mois' },
        { name: 'DTC-HepB-Hib', description: 'Diphtérie, Tétanos, Coqueluche, Hépatite B, Haemophilus', schedule: '6, 10, 14 semaines' },
        { name: 'VPO', description: 'Poliomyélite orale', schedule: '6, 10, 14 semaines' },
        { name: 'Pneumocoque', description: 'Pneumocoque', schedule: '6, 10, 14 semaines' },
        { name: 'Rotavirus', description: 'Rotavirus', schedule: '6, 10 semaines' },
        { name: 'ROR', description: 'Rougeole, Oreillons, Rubéole', schedule: '9, 15 mois' },
        { name: 'Fièvre Jaune', description: 'Fièvre Jaune', schedule: '9 mois' },
        { name: 'Méningite A', description: 'Méningite A', schedule: '15-29 ans' },
        { name: 'Tétanos', description: 'Rappel Tétanos', schedule: 'Tous les 10 ans' },
        { name: 'COVID-19', description: 'COVID-19', schedule: 'Selon recommandations' }
    ];

    useEffect(() => {
        if (patient) {
            fetchVaccinations();
        }
    }, [patient]);

    const fetchVaccinations = async () => {
        setLoading(true);
        try {
            const response = await fetch(`http://localhost:5000/api/patients/${patient.id}/vaccinations`, {
                headers: {
                    'Authorization': `Bearer ${sessionStorage.getItem('token')}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.ok) {
                const data = await response.json();
                setVaccinations(data.vaccinations || []);
            }
        } catch (error) {
            console.error('❌ Erreur chargement vaccinations:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddVaccination = async () => {
        try {
            const response = await fetch(`http://localhost:5000/api/patients/${patient.id}/vaccinations`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${sessionStorage.getItem('token')}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(newVaccination)
            });

            if (response.ok) {
                const data = await response.json();
                setVaccinations(prev => [...prev, data.vaccination]);
                setNewVaccination({
                    vaccine: '',
                    date: '',
                    lot: '',
                    manufacturer: '',
                    site: '',
                    administeredBy: '',
                    nextDue: '',
                    notes: ''
                });
                setShowAddForm(false);
                console.log('✅ Vaccination ajoutée');
            }
        } catch (error) {
            console.error('❌ Erreur ajout vaccination:', error);
        }
    };

    const handleDeleteVaccination = async (id) => {
        if (!window.confirm('Êtes-vous sûr de vouloir supprimer cette vaccination ?')) {
            return;
        }

        try {
            const response = await fetch(`http://localhost:5000/api/vaccinations/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${sessionStorage.getItem('token')}`
                }
            });

            if (response.ok) {
                setVaccinations(prev => prev.filter(vaccination => vaccination.id !== id));
                console.log('✅ Vaccination supprimée');
            }
        } catch (error) {
            console.error('❌ Erreur suppression vaccination:', error);
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'Non spécifié';
        return new Date(dateString).toLocaleDateString('fr-FR');
    };

    const isVaccinationUpToDate = (vaccine) => {
        const vaccination = vaccinations.find(v => v.vaccine.toLowerCase().includes(vaccine.toLowerCase()));
        if (!vaccination) return false;
        
        // Logique simple pour vérifier si le vaccin est à jour
        const vaccinationDate = new Date(vaccination.date);
        const now = new Date();
        const yearsDiff = (now - vaccinationDate) / (1000 * 60 * 60 * 24 * 365);
        
        // La plupart des vaccins sont valides pendant au moins 1 an
        return yearsDiff < 1;
    };

    const getVaccinationStatus = (vaccine) => {
        const vaccination = vaccinations.find(v => v.vaccine.toLowerCase().includes(vaccine.toLowerCase()));
        if (!vaccination) return 'missing';
        
        if (vaccination.nextDue) {
            const nextDue = new Date(vaccination.nextDue);
            const now = new Date();
            if (nextDue < now) return 'overdue';
        }
        
        return 'current';
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'current': return 'bg-green-100 text-green-800 border-green-200';
            case 'overdue': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
            case 'missing': return 'bg-red-100 text-red-800 border-red-200';
            default: return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'current': return <HiShieldCheck className="w-4 h-4" />;
            case 'overdue': return <HiExclamation className="w-4 h-4" />;
            case 'missing': return <HiX className="w-4 h-4" />;
            default: return <HiShieldCheck className="w-4 h-4" />;
        }
    };

    const getStatusLabel = (status) => {
        switch (status) {
            case 'current': return 'À jour';
            case 'overdue': return 'Rappel dû';
            case 'missing': return 'Manquant';
            default: return 'Inconnu';
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
                <span className="ml-3 text-gray-600">Chargement des vaccinations...</span>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* En-tête */}
            <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                    <span className="text-2xl">💉</span>
                    Carnet de Vaccination
                </h3>
                <button
                    onClick={() => setShowAddForm(true)}
                    className="px-4 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700 flex items-center gap-2"
                >
                    <HiPlus className="w-4 h-4" />
                    Ajouter une vaccination
                </button>
            </div>

            {/* Statistiques rapides */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-green-600">À jour</p>
                            <p className="text-2xl font-bold text-green-900">
                                {recommendedVaccines.filter(v => getVaccinationStatus(v.name) === 'current').length}
                            </p>
                        </div>
                        <HiShieldCheck className="w-8 h-8 text-green-400" />
                    </div>
                </div>

                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-yellow-600">Rappels dus</p>
                            <p className="text-2xl font-bold text-yellow-900">
                                {recommendedVaccines.filter(v => getVaccinationStatus(v.name) === 'overdue').length}
                            </p>
                        </div>
                        <HiExclamation className="w-8 h-8 text-yellow-400" />
                    </div>
                </div>

                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-red-600">Manquants</p>
                            <p className="text-2xl font-bold text-red-900">
                                {recommendedVaccines.filter(v => getVaccinationStatus(v.name) === 'missing').length}
                            </p>
                        </div>
                        <HiX className="w-8 h-8 text-red-400" />
                    </div>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-blue-600">Total reçus</p>
                            <p className="text-2xl font-bold text-blue-900">{vaccinations.length}</p>
                        </div>
                        <span className="text-2xl">💉</span>
                    </div>
                </div>
            </div>

            {/* Calendrier vaccinal recommandé */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h4 className="text-md font-medium text-gray-900 mb-4">Calendrier Vaccinal Recommandé (Cameroun)</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {recommendedVaccines.map((vaccine, index) => {
                        const status = getVaccinationStatus(vaccine.name);
                        return (
                            <div key={index} className="border border-gray-200 rounded-lg p-4">
                                <div className="flex items-start justify-between mb-2">
                                    <div>
                                        <h5 className="font-medium text-gray-900">{vaccine.name}</h5>
                                        <p className="text-sm text-gray-600">{vaccine.description}</p>
                                    </div>
                                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(status)}`}>
                                        {getStatusIcon(status)}
                                        <span className="ml-1">{getStatusLabel(status)}</span>
                                    </span>
                                </div>
                                <p className="text-xs text-gray-500">
                                    <strong>Calendrier:</strong> {vaccine.schedule}
                                </p>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Historique des vaccinations */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h4 className="text-md font-medium text-gray-900 mb-4">Historique des Vaccinations</h4>
                
                {vaccinations.length === 0 ? (
                    <div className="text-center py-8 bg-gray-50 rounded-lg">
                        <div className="text-gray-400 text-4xl mb-2">💉</div>
                        <h3 className="text-lg font-medium text-gray-900 mb-2">
                            Aucune vaccination enregistrée
                        </h3>
                        <p className="text-gray-500">
                            Cliquez sur "Ajouter une vaccination" pour commencer le carnet.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {vaccinations.map((vaccination) => (
                            <div key={vaccination.id} className="border border-gray-200 rounded-lg p-4">
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-2">
                                            <h5 className="font-medium text-gray-900">{vaccination.vaccine}</h5>
                                            <span className="text-sm text-gray-500">
                                                {formatDate(vaccination.date)}
                                            </span>
                                        </div>
                                        
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                                            {vaccination.lot && (
                                                <div>
                                                    <span className="font-medium text-gray-700">Lot:</span>
                                                    <p className="text-gray-600">{vaccination.lot}</p>
                                                </div>
                                            )}
                                            {vaccination.manufacturer && (
                                                <div>
                                                    <span className="font-medium text-gray-700">Fabricant:</span>
                                                    <p className="text-gray-600">{vaccination.manufacturer}</p>
                                                </div>
                                            )}
                                            {vaccination.site && (
                                                <div>
                                                    <span className="font-medium text-gray-700">Site d'injection:</span>
                                                    <p className="text-gray-600">{vaccination.site}</p>
                                                </div>
                                            )}
                                            {vaccination.administeredBy && (
                                                <div>
                                                    <span className="font-medium text-gray-700">Administré par:</span>
                                                    <p className="text-gray-600">{vaccination.administeredBy}</p>
                                                </div>
                                            )}
                                            {vaccination.nextDue && (
                                                <div>
                                                    <span className="font-medium text-gray-700">Prochain rappel:</span>
                                                    <p className="text-gray-600 flex items-center gap-1">
                                                        <HiCalendar className="w-4 h-4" />
                                                        {formatDate(vaccination.nextDue)}
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                        
                                        {vaccination.notes && (
                                            <div className="mt-2">
                                                <span className="font-medium text-gray-700 text-sm">Notes:</span>
                                                <p className="text-gray-600 text-sm">{vaccination.notes}</p>
                                            </div>
                                        )}
                                    </div>
                                    
                                    <div className="flex items-center gap-2 ml-4">
                                        <button
                                            onClick={() => handleDeleteVaccination(vaccination.id)}
                                            className="text-red-600 hover:text-red-800 p-1 rounded"
                                        >
                                            <HiTrash className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Modal d'ajout */}
            {showAddForm && (
                <div className="fixed inset-0 z-50 overflow-y-auto">
                    <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center">
                        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={() => setShowAddForm(false)}></div>
                        
                        <div className="relative bg-white rounded-lg max-w-2xl w-full mx-auto shadow-xl">
                            <div className="px-6 py-4 border-b border-gray-200">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-lg font-medium text-gray-900">
                                        Ajouter une vaccination
                                    </h3>
                                    <button
                                        onClick={() => setShowAddForm(false)}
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
                                            Vaccin *
                                        </label>
                                        <select
                                            value={newVaccination.vaccine}
                                            onChange={(e) => setNewVaccination({...newVaccination, vaccine: e.target.value})}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500"
                                        >
                                            <option value="">Sélectionner un vaccin</option>
                                            {recommendedVaccines.map((vaccine, index) => (
                                                <option key={index} value={vaccine.name}>{vaccine.name} - {vaccine.description}</option>
                                            ))}
                                            <option value="Autre">Autre (spécifier dans les notes)</option>
                                        </select>
                                    </div>
                                    
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Date d'administration *
                                        </label>
                                        <input
                                            type="date"
                                            value={newVaccination.date}
                                            onChange={(e) => setNewVaccination({...newVaccination, date: e.target.value})}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500"
                                        />
                                    </div>
                                </div>
                                
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Numéro de lot
                                        </label>
                                        <input
                                            type="text"
                                            value={newVaccination.lot}
                                            onChange={(e) => setNewVaccination({...newVaccination, lot: e.target.value})}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500"
                                            placeholder="Ex: ABC123"
                                        />
                                    </div>
                                    
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Fabricant
                                        </label>
                                        <input
                                            type="text"
                                            value={newVaccination.manufacturer}
                                            onChange={(e) => setNewVaccination({...newVaccination, manufacturer: e.target.value})}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500"
                                            placeholder="Ex: Pfizer, Sanofi..."
                                        />
                                    </div>
                                </div>
                                
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Site d'injection
                                        </label>
                                        <select
                                            value={newVaccination.site}
                                            onChange={(e) => setNewVaccination({...newVaccination, site: e.target.value})}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500"
                                        >
                                            <option value="">Sélectionner</option>
                                            <option value="Bras gauche">Bras gauche</option>
                                            <option value="Bras droit">Bras droit</option>
                                            <option value="Cuisse gauche">Cuisse gauche</option>
                                            <option value="Cuisse droite">Cuisse droite</option>
                                            <option value="Oral">Oral</option>
                                        </select>
                                    </div>
                                    
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Administré par
                                        </label>
                                        <input
                                            type="text"
                                            value={newVaccination.administeredBy}
                                            onChange={(e) => setNewVaccination({...newVaccination, administeredBy: e.target.value})}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500"
                                            placeholder="Nom du professionnel"
                                        />
                                    </div>
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Prochain rappel
                                    </label>
                                    <input
                                        type="date"
                                        value={newVaccination.nextDue}
                                        onChange={(e) => setNewVaccination({...newVaccination, nextDue: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500"
                                    />
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Notes
                                    </label>
                                    <textarea
                                        value={newVaccination.notes}
                                        onChange={(e) => setNewVaccination({...newVaccination, notes: e.target.value})}
                                        rows={3}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500"
                                        placeholder="Réactions, observations..."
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
                                    onClick={handleAddVaccination}
                                    disabled={!newVaccination.vaccine || !newVaccination.date}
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

export default PatientVaccinations;
