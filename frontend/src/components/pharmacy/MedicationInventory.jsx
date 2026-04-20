import React, { useState, useEffect } from 'react';
import {
    HiSearch,
    HiFilter,
    HiCube,
    HiExclamationCircle,
    HiClock,
    HiCheckCircle,
    HiX,
    HiEye,
    HiPencil,
    HiPlus,
    HiRefresh
} from 'react-icons/hi';

const MedicationInventory = () => {
    const [medications, setMedications] = useState([]);
    const [inventory, setInventory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('');
    const [alertFilter, setAlertFilter] = useState('all');
    const [selectedMedication, setSelectedMedication] = useState(null);
    const [showDetails, setShowDetails] = useState(false);

    useEffect(() => {
        fetchMedications();
        fetchInventory();
    }, []);

    const fetchMedications = async () => {
        try {
            const response = await fetch('http://localhost:5000/pharmacy/medications', {
                headers: {
                    'Authorization': `Bearer ${sessionStorage.getItem('token')}`
                }
            });
            const data = await response.json();
            if (data.status === 'success') {
                setMedications(data.medications);
            }
        } catch (error) {
            console.error('Erreur chargement médicaments:', error);
        }
    };

    const fetchInventory = async () => {
        try {
            setLoading(true);
            const response = await fetch('http://localhost:5000/pharmacy/inventory', {
                headers: {
                    'Authorization': `Bearer ${sessionStorage.getItem('token')}`
                }
            });
            const data = await response.json();
            if (data.status === 'success') {
                setInventory(data.inventory);
            }
        } catch (error) {
            console.error('Erreur chargement inventaire:', error);
        } finally {
            setLoading(false);
        }
    };

    const getAlertColor = (alertStatus) => {
        switch (alertStatus) {
            case 'expired': return 'bg-red-100 text-red-800 border-red-200';
            case 'expiring_soon': return 'bg-orange-100 text-orange-800 border-orange-200';
            case 'low_stock': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
            default: return 'bg-green-100 text-green-800 border-green-200';
        }
    };

    const getAlertIcon = (alertStatus) => {
        switch (alertStatus) {
            case 'expired': return <HiX className="text-red-500" />;
            case 'expiring_soon': return <HiClock className="text-orange-500" />;
            case 'low_stock': return <HiExclamationCircle className="text-yellow-500" />;
            default: return <HiCheckCircle className="text-green-500" />;
        }
    };

    const getAlertText = (alertStatus) => {
        switch (alertStatus) {
            case 'expired': return 'Expiré';
            case 'expiring_soon': return 'Expire bientôt';
            case 'low_stock': return 'Stock faible';
            default: return 'Normal';
        }
    };

    const filteredInventory = inventory.filter(item => {
        const matchesSearch = !searchTerm || 
            item.medication_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.category.toLowerCase().includes(searchTerm.toLowerCase());
        
        const matchesCategory = !categoryFilter || item.category === categoryFilter;
        
        const matchesAlert = alertFilter === 'all' || item.alert_status === alertFilter;
        
        return matchesSearch && matchesCategory && matchesAlert;
    });

    const categories = [...new Set(inventory.map(item => item.category))];

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* En-tête avec filtres */}
            <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                    <h2 className="text-xl font-bold text-gray-900 flex items-center">
                        <HiCube className="text-green-500 mr-2" />
                        Inventaire des Médicaments
                    </h2>
                    
                    <div className="flex flex-col sm:flex-row gap-3">
                        {/* Recherche */}
                        <div className="relative">
                            <HiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Rechercher un médicament..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                            />
                        </div>

                        {/* Filtre par catégorie */}
                        <select
                            value={categoryFilter}
                            onChange={(e) => setCategoryFilter(e.target.value)}
                            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        >
                            <option value="">Toutes catégories</option>
                            {categories.map(category => (
                                <option key={category} value={category}>{category}</option>
                            ))}
                        </select>

                        {/* Filtre par alerte */}
                        <select
                            value={alertFilter}
                            onChange={(e) => setAlertFilter(e.target.value)}
                            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        >
                            <option value="all">Tous les statuts</option>
                            <option value="expired">Expirés</option>
                            <option value="expiring_soon">Expire bientôt</option>
                            <option value="low_stock">Stock faible</option>
                            <option value="normal">Normal</option>
                        </select>

                        <button
                            onClick={fetchInventory}
                            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center"
                        >
                            <HiRefresh className="mr-2" />
                            Actualiser
                        </button>
                    </div>
                </div>
            </div>

            {/* Grille des médicaments */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredInventory.map((item) => (
                    <div key={item.id} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-200">
                        {/* En-tête de la carte */}
                        <div className="bg-gradient-to-r from-green-500 to-teal-500 p-4 text-white">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center">
                                    <HiCube className="text-2xl mr-2" />
                                    <div>
                                        <h3 className="font-bold text-lg">{item.medication_name}</h3>
                                        <p className="text-green-100 text-sm">{item.category}</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="text-2xl font-bold">{item.quantity_in_stock}</div>
                                    <div className="text-green-100 text-xs">unités</div>
                                </div>
                            </div>
                        </div>

                        {/* Corps de la carte */}
                        <div className="p-4 space-y-3">
                            {/* Statut d'alerte */}
                            <div className="flex items-center justify-between">
                                <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${getAlertColor(item.alert_status)}`}>
                                    {getAlertIcon(item.alert_status)}
                                    <span className="ml-1">{getAlertText(item.alert_status)}</span>
                                </span>
                                <span className="text-sm text-gray-500">{item.form}</span>
                            </div>

                            {/* Informations détaillées */}
                            <div className="space-y-2 text-sm">
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Stock minimum:</span>
                                    <span className="font-medium">{item.minimum_stock}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Lot:</span>
                                    <span className="font-medium">{item.batch_number}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Expiration:</span>
                                    <span className="font-medium">
                                        {new Date(item.expiry_date).toLocaleDateString('fr-FR')}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Emplacement:</span>
                                    <span className="font-medium">{item.location}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Prix:</span>
                                    <span className="font-medium text-green-600">
                                        {item.sale_price} FCFA
                                    </span>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex space-x-2 pt-3 border-t">
                                <button
                                    onClick={() => {
                                        setSelectedMedication(item);
                                        setShowDetails(true);
                                    }}
                                    className="flex-1 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center text-sm"
                                >
                                    <HiEye className="mr-1" />
                                    Détails
                                </button>
                                <button className="flex-1 px-3 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors flex items-center justify-center text-sm">
                                    <HiPencil className="mr-1" />
                                    Modifier
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {filteredInventory.length === 0 && (
                <div className="text-center py-12">
                    <HiCube className="mx-auto h-12 w-12 text-gray-400" />
                    <h3 className="mt-2 text-sm font-medium text-gray-900">Aucun médicament trouvé</h3>
                    <p className="mt-1 text-sm text-gray-500">
                        Aucun médicament ne correspond aux critères de recherche.
                    </p>
                </div>
            )}

            {/* Modal détails (placeholder) */}
            {showDetails && selectedMedication && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-bold">Détails du médicament</h3>
                            <button
                                onClick={() => setShowDetails(false)}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                <HiX className="text-xl" />
                            </button>
                        </div>
                        <div className="space-y-2">
                            <p><strong>Nom:</strong> {selectedMedication.medication_name}</p>
                            <p><strong>Catégorie:</strong> {selectedMedication.category}</p>
                            <p><strong>Stock:</strong> {selectedMedication.quantity_in_stock} unités</p>
                            <p><strong>Statut:</strong> {getAlertText(selectedMedication.alert_status)}</p>
                        </div>
                        <button
                            onClick={() => setShowDetails(false)}
                            className="mt-4 w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                        >
                            Fermer
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MedicationInventory;
