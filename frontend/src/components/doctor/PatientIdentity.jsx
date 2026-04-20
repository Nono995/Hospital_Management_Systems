import React, { useState, useEffect } from 'react';
import { HiUser, HiPhone, HiMail, HiLocationMarker, HiIdentification, HiCalendar, HiHeart, HiPencil, HiSave, HiX } from 'react-icons/hi';

const PatientIdentity = ({ patient, onUpdate }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        dateOfBirth: '',
        gender: '',
        phone: '',
        email: '',
        address: '',
        emergencyContact: '',
        emergencyPhone: '',
        bloodType: '',
        insuranceNumber: '',
        insuranceProvider: '',
        profession: '',
        maritalStatus: '',
        nationality: ''
    });

    useEffect(() => {
        if (patient) {
            setFormData({
                name: patient.name || '',
                dateOfBirth: patient.dateOfBirth || '',
                gender: patient.gender || '',
                phone: patient.phone || '',
                email: patient.email || '',
                address: patient.address || '',
                emergencyContact: patient.emergencyContact || '',
                emergencyPhone: patient.emergencyPhone || '',
                bloodType: patient.bloodType || '',
                insuranceNumber: patient.insuranceNumber || '',
                insuranceProvider: patient.insuranceProvider || '',
                profession: patient.profession || '',
                maritalStatus: patient.maritalStatus || '',
                nationality: patient.nationality || ''
            });
        }
    }, [patient]);

    const handleSave = async () => {
        try {
            const response = await fetch(`http://localhost:5000/api/patients/${patient.id}`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${sessionStorage.getItem('token')}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });

            if (response.ok) {
                const updatedPatient = await response.json();
                onUpdate({ ...patient, ...formData });
                setIsEditing(false);
                console.log('✅ Informations patient mises à jour');
            } else {
                console.error('❌ Erreur lors de la mise à jour');
            }
        } catch (error) {
            console.error('❌ Erreur:', error);
        }
    };

    const calculateAge = (dateOfBirth) => {
        if (!dateOfBirth) return 'Non spécifié';
        const today = new Date();
        const birthDate = new Date(dateOfBirth);
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        return `${age} ans`;
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'Non spécifié';
        return new Date(dateString).toLocaleDateString('fr-FR');
    };

    return (
        <div className="space-y-6">
            {/* En-tête */}
            <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                    <HiUser className="text-teal-600" />
                    Informations Personnelles
                </h3>
                <div className="flex items-center gap-2">
                    {isEditing ? (
                        <>
                            <button
                                onClick={handleSave}
                                className="px-3 py-1 bg-green-600 text-white rounded-md hover:bg-green-700 flex items-center gap-1"
                            >
                                <HiSave className="w-4 h-4" />
                                Sauvegarder
                            </button>
                            <button
                                onClick={() => setIsEditing(false)}
                                className="px-3 py-1 bg-gray-600 text-white rounded-md hover:bg-gray-700 flex items-center gap-1"
                            >
                                <HiX className="w-4 h-4" />
                                Annuler
                            </button>
                        </>
                    ) : (
                        <button
                            onClick={() => setIsEditing(true)}
                            className="px-3 py-1 bg-blue-600 text-white rounded-md hover:bg-blue-700 flex items-center gap-1"
                        >
                            <HiPencil className="w-4 h-4" />
                            Modifier
                        </button>
                    )}
                </div>
            </div>

            {/* Informations de base */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h4 className="text-md font-medium text-gray-900 mb-4">Informations de Base</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Nom complet</label>
                        {isEditing ? (
                            <input
                                type="text"
                                value={formData.name}
                                onChange={(e) => setFormData({...formData, name: e.target.value})}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500"
                            />
                        ) : (
                            <p className="text-gray-900 font-medium">{formData.name || 'Non spécifié'}</p>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Date de naissance</label>
                        {isEditing ? (
                            <input
                                type="date"
                                value={formData.dateOfBirth}
                                onChange={(e) => setFormData({...formData, dateOfBirth: e.target.value})}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500"
                            />
                        ) : (
                            <p className="text-gray-900">{formatDate(formData.dateOfBirth)} ({calculateAge(formData.dateOfBirth)})</p>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Genre</label>
                        {isEditing ? (
                            <select
                                value={formData.gender}
                                onChange={(e) => setFormData({...formData, gender: e.target.value})}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500"
                            >
                                <option value="">Sélectionner</option>
                                <option value="M">Masculin</option>
                                <option value="F">Féminin</option>
                                <option value="Autre">Autre</option>
                            </select>
                        ) : (
                            <p className="text-gray-900">{formData.gender === 'M' ? 'Masculin' : formData.gender === 'F' ? 'Féminin' : formData.gender || 'Non spécifié'}</p>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Groupe sanguin</label>
                        {isEditing ? (
                            <select
                                value={formData.bloodType}
                                onChange={(e) => setFormData({...formData, bloodType: e.target.value})}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500"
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
                        ) : (
                            <p className="text-gray-900 flex items-center gap-1">
                                <HiHeart className="text-red-500 w-4 h-4" />
                                {formData.bloodType || 'Non spécifié'}
                            </p>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Statut matrimonial</label>
                        {isEditing ? (
                            <select
                                value={formData.maritalStatus}
                                onChange={(e) => setFormData({...formData, maritalStatus: e.target.value})}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500"
                            >
                                <option value="">Sélectionner</option>
                                <option value="Célibataire">Célibataire</option>
                                <option value="Marié(e)">Marié(e)</option>
                                <option value="Divorcé(e)">Divorcé(e)</option>
                                <option value="Veuf(ve)">Veuf(ve)</option>
                            </select>
                        ) : (
                            <p className="text-gray-900">{formData.maritalStatus || 'Non spécifié'}</p>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Nationalité</label>
                        {isEditing ? (
                            <input
                                type="text"
                                value={formData.nationality}
                                onChange={(e) => setFormData({...formData, nationality: e.target.value})}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500"
                                placeholder="Ex: Camerounaise"
                            />
                        ) : (
                            <p className="text-gray-900">{formData.nationality || 'Non spécifié'}</p>
                        )}
                    </div>
                </div>
            </div>

            {/* Coordonnées */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h4 className="text-md font-medium text-gray-900 mb-4">Coordonnées</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Téléphone</label>
                        {isEditing ? (
                            <input
                                type="tel"
                                value={formData.phone}
                                onChange={(e) => setFormData({...formData, phone: e.target.value})}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500"
                                placeholder="+237 6XX XXX XXX"
                            />
                        ) : (
                            <p className="text-gray-900 flex items-center gap-1">
                                <HiPhone className="text-green-500 w-4 h-4" />
                                {formData.phone || 'Non spécifié'}
                            </p>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                        {isEditing ? (
                            <input
                                type="email"
                                value={formData.email}
                                onChange={(e) => setFormData({...formData, email: e.target.value})}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500"
                                placeholder="patient@email.com"
                            />
                        ) : (
                            <p className="text-gray-900 flex items-center gap-1">
                                <HiMail className="text-blue-500 w-4 h-4" />
                                {formData.email || 'Non spécifié'}
                            </p>
                        )}
                    </div>

                    <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Adresse</label>
                        {isEditing ? (
                            <textarea
                                value={formData.address}
                                onChange={(e) => setFormData({...formData, address: e.target.value})}
                                rows={2}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500"
                                placeholder="Adresse complète"
                            />
                        ) : (
                            <p className="text-gray-900 flex items-start gap-1">
                                <HiLocationMarker className="text-red-500 w-4 h-4 mt-1" />
                                {formData.address || 'Non spécifié'}
                            </p>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Profession</label>
                        {isEditing ? (
                            <input
                                type="text"
                                value={formData.profession}
                                onChange={(e) => setFormData({...formData, profession: e.target.value})}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500"
                                placeholder="Ex: Enseignant"
                            />
                        ) : (
                            <p className="text-gray-900">{formData.profession || 'Non spécifié'}</p>
                        )}
                    </div>
                </div>
            </div>

            {/* Contact d'urgence */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h4 className="text-md font-medium text-gray-900 mb-4">Contact d'Urgence</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Nom du contact</label>
                        {isEditing ? (
                            <input
                                type="text"
                                value={formData.emergencyContact}
                                onChange={(e) => setFormData({...formData, emergencyContact: e.target.value})}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500"
                                placeholder="Nom de la personne à contacter"
                            />
                        ) : (
                            <p className="text-gray-900">{formData.emergencyContact || 'Non spécifié'}</p>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Téléphone d'urgence</label>
                        {isEditing ? (
                            <input
                                type="tel"
                                value={formData.emergencyPhone}
                                onChange={(e) => setFormData({...formData, emergencyPhone: e.target.value})}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500"
                                placeholder="+237 6XX XXX XXX"
                            />
                        ) : (
                            <p className="text-gray-900 flex items-center gap-1">
                                <HiPhone className="text-red-500 w-4 h-4" />
                                {formData.emergencyPhone || 'Non spécifié'}
                            </p>
                        )}
                    </div>
                </div>
            </div>

            {/* Assurance */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h4 className="text-md font-medium text-gray-900 mb-4">Assurance Maladie</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Compagnie d'assurance</label>
                        {isEditing ? (
                            <input
                                type="text"
                                value={formData.insuranceProvider}
                                onChange={(e) => setFormData({...formData, insuranceProvider: e.target.value})}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500"
                                placeholder="Ex: CNPS, CAMTEL, etc."
                            />
                        ) : (
                            <p className="text-gray-900">{formData.insuranceProvider || 'Non spécifié'}</p>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Numéro d'assurance</label>
                        {isEditing ? (
                            <input
                                type="text"
                                value={formData.insuranceNumber}
                                onChange={(e) => setFormData({...formData, insuranceNumber: e.target.value})}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500"
                                placeholder="Numéro de police"
                            />
                        ) : (
                            <p className="text-gray-900 flex items-center gap-1">
                                <HiIdentification className="text-blue-500 w-4 h-4" />
                                {formData.insuranceNumber || 'Non spécifié'}
                            </p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PatientIdentity;
