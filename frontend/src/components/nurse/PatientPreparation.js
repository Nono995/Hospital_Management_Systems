import React, { useState, useEffect } from 'react';
import { HiClock, HiUser, HiExclamationCircle, HiCheckCircle, HiDocumentText, HiHeart } from 'react-icons/hi';

const PatientPreparation = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [showPreparationModal, setShowPreparationModal] = useState(false);
  const [preparationData, setPreparationData] = useState({
    temperature: '',
    blood_pressure: '',
    weight: '',
    height: '',
    notes: '',
    allergies_checked: false,
    medications_reviewed: false,
    vital_signs_taken: false
  });

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      const token = sessionStorage.getItem('token');
      const today = new Date().toISOString().split('T')[0];
      
      const response = await fetch(`http://localhost:5000/appointments?date=${today}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        // Filtrer pour les rendez-vous qui nécessitent une préparation
        const appointmentsToday = data.appointments?.filter(apt => 
          apt.status === 'confirmed' || apt.status === 'scheduled'
        ) || [];
        setAppointments(appointmentsToday);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des rendez-vous:', error);
    } finally {
      setLoading(false);
    }
  };

  const updatePreparationStatus = async (appointmentId, status, data = null) => {
    try {
      const token = sessionStorage.getItem('token');
      const updateData = {
        preparation_status: status
      };
      
      if (data) {
        updateData.preparation_notes = JSON.stringify(data);
      }

      const response = await fetch(`http://localhost:5000/appointments/${appointmentId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(updateData)
      });

      if (response.ok) {
        fetchAppointments();
        setShowPreparationModal(false);
        setSelectedPatient(null);
        setPreparationData({
          temperature: '',
          blood_pressure: '',
          weight: '',
          height: '',
          notes: '',
          allergies_checked: false,
          medications_reviewed: false,
          vital_signs_taken: false
        });
      }
    } catch (error) {
      console.error('Erreur lors de la mise à jour:', error);
    }
  };

  const startPreparation = (appointment) => {
    setSelectedPatient(appointment);
    setShowPreparationModal(true);
    updatePreparationStatus(appointment.id, 'in_progress');
  };

  const completePreparation = () => {
    if (selectedPatient) {
      updatePreparationStatus(selectedPatient.id, 'completed', preparationData);
    }
  };

  const getPreparationStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'in_progress': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'completed': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getPreparationStatusIcon = (status) => {
    switch (status) {
      case 'pending': return <HiClock className="w-4 h-4" />;
      case 'in_progress': return <HiExclamationCircle className="w-4 h-4" />;
      case 'completed': return <HiCheckCircle className="w-4 h-4" />;
      default: return <HiClock className="w-4 h-4" />;
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'urgent': return 'border-l-red-500';
      case 'high': return 'border-l-orange-500';
      case 'normal': return 'border-l-blue-500';
      case 'low': return 'border-l-gray-500';
      default: return 'border-l-blue-500';
    }
  };

  const formatTime = (timeString) => {
    return timeString.slice(0, 5); // HH:MM
  };

  const isPreparationComplete = () => {
    return preparationData.allergies_checked && 
           preparationData.medications_reviewed && 
           preparationData.vital_signs_taken &&
           preparationData.temperature &&
           preparationData.blood_pressure;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-green-100 rounded-lg">
            <HiHeart className="w-6 h-6 text-green-600" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Préparation des Patients</h2>
            <p className="text-gray-600">Préparez les patients pour leurs consultations</p>
          </div>
        </div>
      </div>

      {/* Statistiques rapides */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">En attente</p>
              <p className="text-2xl font-bold text-yellow-600">
                {appointments.filter(apt => apt.preparation_status === 'pending').length}
              </p>
            </div>
            <HiClock className="w-8 h-8 text-yellow-600" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">En cours</p>
              <p className="text-2xl font-bold text-blue-600">
                {appointments.filter(apt => apt.preparation_status === 'in_progress').length}
              </p>
            </div>
            <HiExclamationCircle className="w-8 h-8 text-blue-600" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Terminées</p>
              <p className="text-2xl font-bold text-green-600">
                {appointments.filter(apt => apt.preparation_status === 'completed').length}
              </p>
            </div>
            <HiCheckCircle className="w-8 h-8 text-green-600" />
          </div>
        </div>
      </div>

      {/* Liste des patients à préparer */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Patients d'aujourd'hui</h3>
          <p className="text-gray-600">{appointments.length} patients programmés</p>
        </div>

        <div className="divide-y divide-gray-200">
          {appointments.length === 0 ? (
            <div className="p-8 text-center">
              <HiHeart className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">Aucun patient à préparer aujourd'hui</p>
            </div>
          ) : (
            appointments.map((appointment) => (
              <div
                key={appointment.id}
                className={`p-6 hover:bg-gray-50 transition-colors border-l-4 ${getPriorityColor(appointment.priority)}`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="text-center">
                      <div className="text-lg font-semibold text-gray-900">
                        {formatTime(appointment.appointment_time)}
                      </div>
                      <div className="text-xs text-gray-500">
                        {appointment.duration || 30}min
                      </div>
                    </div>

                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <HiUser className="w-4 h-4 text-gray-400" />
                        <span className="font-medium text-gray-900">{appointment.patient_name}</span>
                      </div>
                      
                      <div className="text-sm text-gray-600 mb-1">
                        Dr. {appointment.doctor_name}
                      </div>
                      
                      <div className="text-sm text-gray-600">
                        {appointment.reason || 'Consultation générale'}
                      </div>
                      
                      {appointment.priority === 'urgent' && (
                        <div className="flex items-center space-x-1 mt-1">
                          <HiExclamationCircle className="w-4 h-4 text-red-500" />
                          <span className="text-xs text-red-600 font-medium">URGENT</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <span className={`inline-flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium border ${getPreparationStatusColor(appointment.preparation_status || 'pending')}`}>
                      {getPreparationStatusIcon(appointment.preparation_status || 'pending')}
                      <span>{appointment.preparation_status || 'pending'}</span>
                    </span>
                    
                    {(appointment.preparation_status === 'pending' || !appointment.preparation_status) && (
                      <button
                        onClick={() => startPreparation(appointment)}
                        className="bg-blue-600 text-white px-3 py-1 rounded-lg text-sm hover:bg-blue-700 transition-colors"
                      >
                        Préparer
                      </button>
                    )}
                    
                    {appointment.preparation_status === 'in_progress' && (
                      <button
                        onClick={() => startPreparation(appointment)}
                        className="bg-green-600 text-white px-3 py-1 rounded-lg text-sm hover:bg-green-700 transition-colors"
                      >
                        Continuer
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Modal de préparation */}
      {showPreparationModal && selectedPatient && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">
                Préparation - {selectedPatient.patient_name}
              </h3>
              <p className="text-gray-600">
                RDV à {formatTime(selectedPatient.appointment_time)} avec Dr. {selectedPatient.doctor_name}
              </p>
            </div>
            
            <div className="p-6 space-y-6">
              {/* Vérifications obligatoires */}
              <div>
                <h4 className="text-md font-semibold text-gray-900 mb-3">Vérifications obligatoires</h4>
                <div className="space-y-3">
                  <label className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      checked={preparationData.allergies_checked}
                      onChange={(e) => setPreparationData({...preparationData, allergies_checked: e.target.checked})}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">Allergies vérifiées</span>
                  </label>
                  
                  <label className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      checked={preparationData.medications_reviewed}
                      onChange={(e) => setPreparationData({...preparationData, medications_reviewed: e.target.checked})}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">Médicaments actuels revus</span>
                  </label>
                  
                  <label className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      checked={preparationData.vital_signs_taken}
                      onChange={(e) => setPreparationData({...preparationData, vital_signs_taken: e.target.checked})}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">Signes vitaux pris</span>
                  </label>
                </div>
              </div>

              {/* Signes vitaux */}
              <div>
                <h4 className="text-md font-semibold text-gray-900 mb-3">Signes vitaux</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      🌡️ Température (°C)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={preparationData.temperature}
                      onChange={(e) => setPreparationData({...preparationData, temperature: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="36.5"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      ❤️ Tension (mmHg)
                    </label>
                    <input
                      type="text"
                      value={preparationData.blood_pressure}
                      onChange={(e) => setPreparationData({...preparationData, blood_pressure: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="120/80"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Poids (kg)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={preparationData.weight}
                      onChange={(e) => setPreparationData({...preparationData, weight: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="70"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Taille (cm)</label>
                    <input
                      type="number"
                      value={preparationData.height}
                      onChange={(e) => setPreparationData({...preparationData, height: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="170"
                    />
                  </div>
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  📝 Notes de préparation
                </label>
                <textarea
                  value={preparationData.notes}
                  onChange={(e) => setPreparationData({...preparationData, notes: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  rows="3"
                  placeholder="Observations particulières, état du patient, etc."
                />
              </div>
            </div>
            
            <div className="p-6 border-t border-gray-200 flex space-x-3">
              <button
                onClick={completePreparation}
                disabled={!isPreparationComplete()}
                className="flex-1 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                Terminer la préparation
              </button>
              
              <button
                onClick={() => setShowPreparationModal(false)}
                className="flex-1 bg-gray-200 text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PatientPreparation;
