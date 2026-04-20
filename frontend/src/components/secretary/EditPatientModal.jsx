import React, { useState, useEffect } from 'react';
import { HiX, HiCheck, HiExclamation } from 'react-icons/hi';
import { secretaryAPI } from '../../services/api';

const EditPatientModal = ({ isOpen, onClose, patient, onPatientUpdated, services }) => {
    const [editedPatient, setEditedPatient] = useState({
        name: '',
        dateOfBirth: '',
        gender: '',
        email: '',
        phone: '',
        address: '',
        bloodGroup: '',
        emergencyContactName: '',
        emergencyContactPhone: '',
        serviceId: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        if (patient) {
            setEditedPatient({
                name: patient.name || '',
                dateOfBirth: patient.dateOfBirth || '',
                gender: patient.gender || '',
                email: patient.email || '',
                phone: patient.phone || '',
                address: patient.address || '',
                bloodGroup: patient.bloodGroup || '',
                emergencyContactName: patient.emergencyContactName || '',
                emergencyContactPhone: patient.emergencyContactPhone || '',
                serviceId: patient.serviceId || ''
            });
        }
    }, [patient]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess('');

        try {
            await secretaryAPI.updatePatient(patient.id, editedPatient);

            setSuccess('Patient mis à jour avec succès !');
            setTimeout(() => {
                onPatientUpdated(editedPatient);
                onClose();
            }, 1500);
        } catch (error) {
            setError('Erreur lors de la mise à jour du patient');
            console.error('Erreur:', error);
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-semibold text-gray-800">
                        Modifier le Patient - {patient?.patientNumber}
                    </h3>
                    <button 
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600"
                    >
                        <HiX className="text-xl" />
                    </button>
                </div>

                {error && (
                    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4 flex items-center gap-2">
                        <HiExclamation />
                        {error}
                    </div>
                )}

                {success && (
                    <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4 flex items-center gap-2">
                        <HiCheck />
                        {success}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Nom Complet*
                            </label>
                            <input
                                type="text"
                                value={editedPatient.name}
                                onChange={(e) => setEditedPatient({...editedPatient, name: e.target.value})}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Date de Naissance*
                            </label>
                            <input
                                type="date"
                                value={editedPatient.dateOfBirth}
                                onChange={(e) => setEditedPatient({...editedPatient, dateOfBirth: e.target.value})}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Genre*
                            </label>
                            <select
                                value={editedPatient.gender}
                                onChange={(e) => setEditedPatient({...editedPatient, gender: e.target.value})}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                required
                            >
                                <option value="">Sélectionner</option>
                                <option value="male">Masculin</option>
                                <option value="female">Féminin</option>
                                <option value="other">Autre</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Téléphone*
                            </label>
                            <input
                                type="tel"
                                value={editedPatient.phone}
                                onChange={(e) => setEditedPatient({...editedPatient, phone: e.target.value})}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Email
                            </label>
                            <input
                                type="email"
                                value={editedPatient.email}
                                onChange={(e) => setEditedPatient({...editedPatient, email: e.target.value})}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Groupe Sanguin
                            </label>
                            <select
                                value={editedPatient.bloodGroup}
                                onChange={(e) => setEditedPatient({...editedPatient, bloodGroup: e.target.value})}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            >
                                <option value="">Sélectionner</option>
                                <option value="A+">A+</option>
                                <option value="A-">A-</option>
                                <option value="B+">B+</option>
                                <option value="B-">B-</option>
                                <option value="AB+">AB+</option>
                                <option value="AB-">AB-</option>
                                <option value="O+">O+</option>
                                <option value="O-">O-</option>
                            </select>
                        </div>

                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Adresse
                            </label>
                            <textarea
                                value={editedPatient.address}
                                onChange={(e) => setEditedPatient({...editedPatient, address: e.target.value})}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                rows="3"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Contact d'Urgence - Nom
                            </label>
                            <input
                                type="text"
                                value={editedPatient.emergencyContactName}
                                onChange={(e) => setEditedPatient({...editedPatient, emergencyContactName: e.target.value})}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Contact d'Urgence - Téléphone
                            </label>
                            <input
                                type="tel"
                                value={editedPatient.emergencyContactPhone}
                                onChange={(e) => setEditedPatient({...editedPatient, emergencyContactPhone: e.target.value})}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Service*
                            </label>
                            <select
                                value={editedPatient.serviceId}
                                onChange={(e) => setEditedPatient({...editedPatient, serviceId: e.target.value})}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                required
                            >
                                <option value="">Sélectionner un service</option>
                                {services.map(service => (
                                    <option key={service.id} value={service.id}>
                                        {service.name} - {service.price ? service.price.toLocaleString('fr-FR', { style: 'currency', currency: 'XAF' }) : '0 XAF'}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="flex justify-end gap-4 pt-6 border-t">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500"
                        >
                            Annuler
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                        >
                            {loading ? (
                                <>
                                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                    Mise à jour...
                                </>
                            ) : (
                                <>
                                    <HiCheck />
                                    Mettre à jour
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EditPatientModal;
