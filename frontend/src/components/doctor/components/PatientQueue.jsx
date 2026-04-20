import React, { useState } from 'react';
import { HiExclamationCircle, HiUserGroup, HiCheckCircle, HiSearch, HiFilter } from 'react-icons/hi';

const PatientQueue = ({ queue, onSelectPatient, onRefresh }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedPriority, setSelectedPriority] = useState('all');
    const [sortBy, setSortBy] = useState('priority'); // priority, time, name

    // Filtrer et trier les patients
    const getAllPatients = () => {
        let allPatients = [];
        
        if (selectedPriority === 'all' || selectedPriority === 'urgent') {
            allPatients = [...allPatients, ...queue.urgent.map(p => ({ ...p, priority: 'urgent' }))];
        }
        if (selectedPriority === 'all' || selectedPriority === 'normal') {
            allPatients = [...allPatients, ...queue.normal.map(p => ({ ...p, priority: 'normal' }))];
        }
        if (selectedPriority === 'all' || selectedPriority === 'followUp') {
            allPatients = [...allPatients, ...queue.followUp.map(p => ({ ...p, priority: 'followUp' }))];
        }

        // Filtrer par terme de recherche
        if (searchTerm) {
            allPatients = allPatients.filter(patient =>
                patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (patient.patientNumber && patient.patientNumber.toString().includes(searchTerm))
            );
        }

        // Trier
        allPatients.sort((a, b) => {
            if (sortBy === 'priority') {
                const priorityOrder = { urgent: 0, normal: 1, followUp: 2 };
                return priorityOrder[a.priority] - priorityOrder[b.priority];
            } else if (sortBy === 'name') {
                return a.name.localeCompare(b.name);
            } else if (sortBy === 'time') {
                // Simuler un temps d'attente basé sur l'ID
                return a.id - b.id;
            }
            return 0;
        });

        return allPatients;
    };

    const filteredPatients = getAllPatients();

    const getPriorityConfig = (priority) => {
        switch (priority) {
            case 'urgent':
                return {
                    color: 'red',
                    icon: HiExclamationCircle,
                    label: 'Urgent',
                    bgClass: 'bg-red-50 border-red-200',
                    textClass: 'text-red-800',
                    badgeClass: 'bg-red-100 text-red-800'
                };
            case 'normal':
                return {
                    color: 'blue',
                    icon: HiUserGroup,
                    label: 'Normal',
                    bgClass: 'bg-blue-50 border-blue-200',
                    textClass: 'text-blue-800',
                    badgeClass: 'bg-blue-100 text-blue-800'
                };
            case 'followUp':
                return {
                    color: 'green',
                    icon: HiCheckCircle,
                    label: 'Suivi',
                    bgClass: 'bg-green-50 border-green-200',
                    textClass: 'text-green-800',
                    badgeClass: 'bg-green-100 text-green-800'
                };
            default:
                return {
                    color: 'gray',
                    icon: HiUserGroup,
                    label: 'Standard',
                    bgClass: 'bg-gray-50 border-gray-200',
                    textClass: 'text-gray-800',
                    badgeClass: 'bg-gray-100 text-gray-800'
                };
        }
    };

    const calculateWaitTime = (patient) => {
        // Simulation du temps d'attente basé sur la position dans la queue
        const position = filteredPatients.findIndex(p => p.id === patient.id) + 1;
        return position * 15; // 15 minutes par patient
    };

    return (
        <div className="space-y-6">
            {/* En-tête avec statistiques */}
            <div className="bg-white rounded-2xl shadow-xl p-6">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-gray-800">File d'attente des patients</h2>
                    <button
                        onClick={onRefresh}
                        className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors duration-200"
                    >
                        🔄 Actualiser
                    </button>
                </div>

                {/* Statistiques rapides */}
                <div className="grid grid-cols-3 gap-4 mb-6">
                    <div className="text-center p-4 bg-red-50 rounded-lg">
                        <div className="text-2xl font-bold text-red-600">{queue.urgent.length}</div>
                        <div className="text-sm text-red-600">Urgents</div>
                    </div>
                    <div className="text-center p-4 bg-blue-50 rounded-lg">
                        <div className="text-2xl font-bold text-blue-600">{queue.normal.length}</div>
                        <div className="text-sm text-blue-600">Normaux</div>
                    </div>
                    <div className="text-center p-4 bg-green-50 rounded-lg">
                        <div className="text-2xl font-bold text-green-600">{queue.followUp.length}</div>
                        <div className="text-sm text-green-600">Suivi</div>
                    </div>
                </div>

                {/* Filtres et recherche */}
                <div className="flex flex-col md:flex-row gap-4">
                    {/* Barre de recherche */}
                    <div className="flex-1 relative">
                        <HiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Rechercher un patient..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>

                    {/* Filtre par priorité */}
                    <select
                        value={selectedPriority}
                        onChange={(e) => setSelectedPriority(e.target.value)}
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                        <option value="all">Toutes les priorités</option>
                        <option value="urgent">Urgents uniquement</option>
                        <option value="normal">Normaux uniquement</option>
                        <option value="followUp">Suivi uniquement</option>
                    </select>

                    {/* Tri */}
                    <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                        <option value="priority">Trier par priorité</option>
                        <option value="time">Trier par temps d'attente</option>
                        <option value="name">Trier par nom</option>
                    </select>
                </div>
            </div>

            {/* Liste des patients */}
            <div className="space-y-4">
                {filteredPatients.length === 0 ? (
                    <div className="bg-white rounded-2xl shadow-xl p-12 text-center">
                        <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <HiUserGroup className="text-gray-400 text-4xl" />
                        </div>
                        <h3 className="text-lg font-medium text-gray-900 mb-2">Aucun patient trouvé</h3>
                        <p className="text-gray-500">
                            {searchTerm ? 'Aucun patient ne correspond à votre recherche.' : 'La file d\'attente est vide.'}
                        </p>
                    </div>
                ) : (
                    filteredPatients.map((patient, index) => {
                        const config = getPriorityConfig(patient.priority);
                        const waitTime = calculateWaitTime(patient);
                        
                        return (
                            <div
                                key={patient.id}
                                className={`bg-white rounded-2xl shadow-lg border-2 ${config.bgClass} hover:shadow-xl transition-all duration-200 transform hover:scale-[1.02]`}
                            >
                                <div className="p-6">
                                    <div className="flex items-center justify-between">
                                        {/* Informations patient */}
                                        <div className="flex items-center gap-4">
                                            {/* Position dans la queue */}
                                            <div className="w-12 h-12 bg-gradient-to-r from-gray-400 to-gray-600 rounded-full flex items-center justify-center">
                                                <span className="text-white font-bold">{index + 1}</span>
                                            </div>

                                            {/* Avatar patient */}
                                            <div className={`w-16 h-16 bg-gradient-to-r from-${config.color}-400 to-${config.color}-600 rounded-full flex items-center justify-center`}>
                                                <span className="text-white font-bold text-xl">
                                                    {patient.name?.charAt(0)?.toUpperCase() || 'P'}
                                                </span>
                                            </div>

                                            {/* Détails patient */}
                                            <div>
                                                <h3 className="text-xl font-bold text-gray-800">{patient.name}</h3>
                                                <p className="text-gray-600">#{patient.patientNumber || patient.patientId}</p>
                                                <div className="flex items-center gap-2 mt-2">
                                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${config.badgeClass}`}>
                                                        <config.icon className="inline mr-1" />
                                                        {config.label}
                                                    </span>
                                                    <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded-full text-xs font-medium">
                                                        {patient.serviceName || 'Service général'}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Informations d'attente et actions */}
                                        <div className="text-right">
                                            <div className="mb-4">
                                                <div className="text-sm text-gray-500">Temps d'attente estimé</div>
                                                <div className="text-lg font-bold text-gray-800">~{waitTime} min</div>
                                            </div>
                                            
                                            <button
                                                onClick={() => onSelectPatient(patient)}
                                                className={`bg-gradient-to-r from-${config.color}-500 to-${config.color}-600 text-white px-6 py-3 rounded-xl hover:from-${config.color}-600 hover:to-${config.color}-700 transition-all duration-200 transform hover:scale-105 shadow-lg font-medium`}
                                            >
                                                🩺 Consulter maintenant
                                            </button>
                                        </div>
                                    </div>

                                    {/* Informations supplémentaires */}
                                    <div className="mt-4 pt-4 border-t border-gray-200 grid grid-cols-3 gap-4 text-sm">
                                        <div>
                                            <span className="text-gray-500">Âge:</span>
                                            <span className="ml-2 font-medium">
                                                {patient.dateOfBirth ? 
                                                    new Date().getFullYear() - new Date(patient.dateOfBirth).getFullYear() 
                                                    : 'Non spécifié'} ans
                                            </span>
                                        </div>
                                        <div>
                                            <span className="text-gray-500">Contact:</span>
                                            <span className="ml-2 font-medium">{patient.phone || 'Non renseigné'}</span>
                                        </div>
                                        <div>
                                            <span className="text-gray-500">Arrivée:</span>
                                            <span className="ml-2 font-medium">
                                                {new Date().toLocaleTimeString('fr-FR', {hour: '2-digit', minute: '2-digit'})}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
};

export default PatientQueue;
