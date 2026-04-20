import React from 'react';
import {
  HiHeart,
  HiBeaker,
  HiSave,
  HiX,
  HiExclamationCircle,
  HiCheckCircle,
  HiUser,
  HiCalendar,
  HiPhone
} from 'react-icons/hi';

const VitalSignsForm = ({ 
  selectedPatient, 
  formData, 
  doctors, 
  loading, 
  onInputChange, 
  onSubmit, 
  onCancel 
}) => {
  if (!selectedPatient) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center">
            <HiHeart className="mr-2 text-red-600" />
            Signes vitaux et diagnostic
          </h2>
        </div>
        <div className="p-6">
          <div className="text-center py-8">
            <HiUser className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">Aucun patient sélectionné</h3>
            <p className="mt-1 text-sm text-gray-500">
              Sélectionnez un patient pour enregistrer ses signes vitaux
            </p>
          </div>
        </div>
      </div>
    );
  }

  const calculateBMI = (weight, height) => {
    if (!weight || !height) return null;
    const heightInMeters = height / 100;
    const bmi = weight / (heightInMeters * heightInMeters);
    return Math.round(bmi * 10) / 10;
  };

  const getBMICategory = (bmi) => {
    if (!bmi) return '';
    if (bmi < 18.5) return 'Insuffisance pondérale';
    if (bmi < 25) return 'Poids normal';
    if (bmi < 30) return 'Surpoids';
    return 'Obésité';
  };

  const getBMIColor = (bmi) => {
    if (!bmi) return 'text-gray-500';
    if (bmi < 18.5) return 'text-blue-600';
    if (bmi < 25) return 'text-green-600';
    if (bmi < 30) return 'text-orange-600';
    return 'text-red-600';
  };

  const getVitalSignAlert = (field, value) => {
    const alerts = {
      temperature: value && (value < 35 || value > 42) ? 'Température anormale' : null,
      heartRate: value && (value < 40 || value > 200) ? 'Fréquence cardiaque anormale' : null,
      weight: value && (value < 1 || value > 300) ? 'Poids anormal' : null
    };
    return alerts[field];
  };

  const bmi = calculateBMI(formData.weight, formData.height);
  const bmiCategory = getBMICategory(bmi);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200">
      <div className="p-6 border-b border-gray-200">
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center">
            <HiHeart className="mr-2 text-red-600" />
            Signes vitaux et diagnostic
          </h2>
          <button
            onClick={onCancel}
            className="text-gray-400 hover:text-gray-600"
          >
            <HiX className="h-5 w-5" />
          </button>
        </div>
        
        {/* Informations patient */}
        <div className="mt-4 p-4 bg-gray-50 rounded-lg">
          <h3 className="font-semibold text-gray-900">{selectedPatient.name}</h3>
          <div className="mt-2 grid grid-cols-2 gap-4 text-sm text-gray-600">
            <div className="flex items-center">
              <HiUser className="mr-1" />
              {selectedPatient.patientNumber}
            </div>
            <div className="flex items-center">
              <HiCalendar className="mr-1" />
              {selectedPatient.age} ans
            </div>
            {selectedPatient.phone && (
              <div className="flex items-center">
                <HiPhone className="mr-1" />
                {selectedPatient.phone}
              </div>
            )}
            <div>
              <strong>Service:</strong> {selectedPatient.serviceName}
            </div>
          </div>
        </div>
      </div>
      
      <div className="p-6">
        <form onSubmit={onSubmit} className="space-y-6">
          {/* Signes vitaux */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
              <HiHeart className="mr-2 text-red-500" />
              Signes vitaux
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Température (°C) *
                </label>
                <input
                  type="number"
                  step="0.1"
                  name="temperature"
                  value={formData.temperature}
                  onChange={onInputChange}
                  className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    getVitalSignAlert('temperature', formData.temperature) ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="36.5"
                  required
                />
                {getVitalSignAlert('temperature', formData.temperature) && (
                  <p className="mt-1 text-sm text-red-600 flex items-center">
                    <HiExclamationCircle className="mr-1" />
                    {getVitalSignAlert('temperature', formData.temperature)}
                  </p>
                )}
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tension artérielle *
                </label>
                <input
                  type="text"
                  name="bloodPressure"
                  value={formData.bloodPressure}
                  onChange={onInputChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="120/80"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Fréquence cardiaque (bpm) *
                </label>
                <input
                  type="number"
                  name="heartRate"
                  value={formData.heartRate}
                  onChange={onInputChange}
                  className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    getVitalSignAlert('heartRate', formData.heartRate) ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="72"
                  required
                />
                {getVitalSignAlert('heartRate', formData.heartRate) && (
                  <p className="mt-1 text-sm text-red-600 flex items-center">
                    <HiExclamationCircle className="mr-1" />
                    {getVitalSignAlert('heartRate', formData.heartRate)}
                  </p>
                )}
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Fréquence respiratoire *
                </label>
                <input
                  type="number"
                  name="respiratoryRate"
                  value={formData.respiratoryRate}
                  onChange={onInputChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="16"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Poids (kg) *
                </label>
                <input
                  type="number"
                  step="0.1"
                  name="weight"
                  value={formData.weight}
                  onChange={onInputChange}
                  className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    getVitalSignAlert('weight', formData.weight) ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="70"
                  required
                />
                {getVitalSignAlert('weight', formData.weight) && (
                  <p className="mt-1 text-sm text-red-600 flex items-center">
                    <HiExclamationCircle className="mr-1" />
                    {getVitalSignAlert('weight', formData.weight)}
                  </p>
                )}
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Taille (cm) *
                </label>
                <input
                  type="number"
                  name="height"
                  value={formData.height}
                  onChange={onInputChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="170"
                  required
                />
              </div>
            </div>
            
            {/* Calcul IMC */}
            {bmi && (
              <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-700">Indice de Masse Corporelle (IMC)</p>
                    <p className={`text-lg font-bold ${getBMIColor(bmi)}`}>
                      {bmi} kg/m² - {bmiCategory}
                    </p>
                  </div>
                  <HiCheckCircle className={`h-6 w-6 ${getBMIColor(bmi)}`} />
                </div>
              </div>
            )}
          </div>
          
          {/* Diagnostic préliminaire */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
              <HiBeaker className="mr-2 text-green-500" />
              Diagnostic préliminaire
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Symptômes observés *
                </label>
                <textarea
                  name="symptoms"
                  value={formData.symptoms}
                  onChange={onInputChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows="3"
                  placeholder="Décrivez les symptômes observés..."
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Diagnostic préliminaire *
                </label>
                <textarea
                  name="preliminaryDiagnosis"
                  value={formData.preliminaryDiagnosis}
                  onChange={onInputChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows="3"
                  placeholder="Votre diagnostic préliminaire..."
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Remarques supplémentaires
                </label>
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={onInputChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows="2"
                  placeholder="Remarques ou observations supplémentaires..."
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Assigner au médecin *
                </label>
                <select
                  name="doctorId"
                  value={formData.doctorId}
                  onChange={onInputChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  <option value="">Sélectionnez un médecin...</option>
                  {doctors.map(doctor => (
                    <option key={doctor.id} value={doctor.id}>
                      Dr. {doctor.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
          
          {/* Boutons d'action */}
          <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={onCancel}
              className="px-6 py-3 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              disabled={loading}
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Enregistrement...</span>
                </>
              ) : (
                <>
                  <HiSave className="h-4 w-4" />
                  <span>Enregistrer et transférer</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default VitalSignsForm;
