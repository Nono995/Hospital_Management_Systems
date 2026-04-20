import React, { useState, useEffect } from 'react';
import { HiCalendar, HiClock, HiUser, HiPlus, HiSearch, HiFilter, HiPhone, HiExclamationCircle } from 'react-icons/hi';

const AppointmentScheduler = () => {
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedDoctor, setSelectedDoctor] = useState('');
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [newAppointment, setNewAppointment] = useState({
    patient_id: '',
    doctor_id: '',
    appointment_date: new Date().toISOString().split('T')[0],
    appointment_time: '',
    duration: 30,
    type: 'consultation',
    priority: 'normal',
    reason: ''
  });

  useEffect(() => {
    fetchInitialData();
  }, []);

  useEffect(() => {
    fetchAppointments();
  }, [selectedDate, selectedDoctor]);

  // SOLUTION SIMPLE CORS: Fonction corrigée
  const fetchInitialData = async () => {
    try {
      const token = sessionStorage.getItem('token');
      console.log('🔄 Chargement des médecins (version corrigée)...');
      
      // CORRECTION DÉFINITIVE CORS - Endpoint correct
      console.log('🚀 UTILISATION ENDPOINT CORRECT: /api/doctors/available');
      const doctorsResponse = await fetch('http://localhost:5000/api/doctors/available', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (doctorsResponse.ok) {
        const doctorsData = await doctorsResponse.json();
        console.log('✅ Médecins chargés:', doctorsData.doctors?.length || 0);
        setDoctors(doctorsData.doctors || []);
      } else {
        console.error('❌ Erreur médecins:', doctorsResponse.status);
        setDoctors([]);
      }

      // Récupérer les patients
      const patientsResponse = await fetch('http://localhost:5000/patients', {
        method: 'GET',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (patientsResponse.ok) {
        const patientsData = await patientsResponse.json();
        console.log('✅ Patients chargés:', patientsData.patients?.length || 0);
        setPatients(patientsData.patients || []);
      } else {
        console.error('❌ Erreur patients:', patientsResponse.status);
        setPatients([]);
      }
      
    } catch (error) {
      console.error('❌ Erreur lors du chargement des données:', error);
      setDoctors([]);
      setPatients([]);
    }
  };

  const fetchAppointments = async () => {
    try {
      const token = sessionStorage.getItem('token');
      let url = `http://localhost:5000/appointments?date=${selectedDate}`;
      if (selectedDoctor) {
        url += `&doctor_id=${selectedDoctor}`;
      }

      const response = await fetch(url, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        setAppointments(data.appointments || []);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des rendez-vous:', error);
    } finally {
      setLoading(false);
    }
  };

  const createAppointment = async () => {
    try {
      // Validation des champs requis
      if (!newAppointment.patient_id || !newAppointment.doctor_id ||
          !newAppointment.appointment_date || !newAppointment.appointment_time) {
        alert('Veuillez remplir tous les champs obligatoires (Patient, Médecin, Date, Heure)');
        return;
      }

      // Validation de l'heure
      if (newAppointment.appointment_time === '' || newAppointment.appointment_time === null) {
        alert('Veuillez sélectionner une heure pour le rendez-vous');
        return;
      }

      // Validation du type
      const validTypes = ['consultation', 'follow_up', 'emergency', 'examination', 'surgery'];
      if (!validTypes.includes(newAppointment.type)) {
        console.warn('Type invalide, utilisation de "consultation" par défaut');
        newAppointment.type = 'consultation';
      }

      console.log('📅 Création du rendez-vous:', newAppointment);

      const token = sessionStorage.getItem('token');
      const response = await fetch('http://localhost:5000/appointments', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(newAppointment)
      });

      console.log('📡 Réponse serveur:', response.status, response.statusText);

      if (response.ok) {
        const result = await response.json();
        console.log('✅ Rendez-vous créé:', result);

        // Réinitialiser le formulaire
        setShowCreateModal(false);
        setSearchTerm('');
        setNewAppointment({
          patient_id: '',
          doctor_id: '',
          appointment_date: new Date().toISOString().split('T')[0],
          appointment_time: '',
          duration: 30,
          type: 'consultation',
          priority: 'normal',
          reason: ''
        });

        // Recharger les rendez-vous
        fetchAppointments();

        // Émettre un événement personnalisé pour notifier les autres composants
        const appointmentCreatedEvent = new CustomEvent('appointmentCreated', {
          detail: {
            appointment: result,
            doctor_id: newAppointment.doctor_id,
            patient_id: newAppointment.patient_id,
            appointment_date: newAppointment.appointment_date,
            appointment_time: newAppointment.appointment_time,
            timestamp: new Date().toISOString()
          }
        });
        window.dispatchEvent(appointmentCreatedEvent);

        console.log('📢 Événement appointmentCreated émis:', appointmentCreatedEvent.detail);

        // Message de succès
        alert('Rendez-vous créé avec succès !');

      } else {
        const errorData = await response.json();
        console.error('❌ Erreur serveur:', errorData);
        alert(errorData.message || `Erreur ${response.status}: ${response.statusText}`);
      }
    } catch (error) {
      console.error('❌ Erreur lors de la création du rendez-vous:', error);
      alert('Erreur de connexion au serveur. Vérifiez que le backend est démarré.');
    }
  };

  const generateTimeSlots = () => {
    const slots = [];
    for (let hour = 8; hour < 18; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        const time = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
        slots.push(time);
      }
    }
    return slots;
  };

  const isTimeSlotAvailable = (time, doctorId) => {
    return !appointments.some(apt => 
      apt.appointment_time === time && 
      apt.doctor_id === parseInt(doctorId) &&
      apt.status !== 'cancelled'
    );
  };

  const filteredPatients = patients.filter(patient =>
    patient.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'urgent': return 'border-red-500';
      case 'high': return 'border-orange-500';
      case 'normal': return 'border-blue-500';
      case 'low': return 'border-gray-500';
      default: return 'border-blue-500';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      case 'completed': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
              <HiCalendar className="text-blue-600" />
              Planning des Rendez-vous
            </h2>
            <p className="text-gray-600 mt-1">
              Gérez les rendez-vous et planifiez les consultations
            </p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            <HiPlus className="w-4 h-4" />
            <span>Nouveau Rendez-vous</span>
          </button>
        </div>
      </div>

      {/* Filtres */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Filtres</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Médecin</label>
            <select
              value={selectedDoctor}
              onChange={(e) => setSelectedDoctor(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Tous les médecins</option>
              {doctors.map(doctor => (
                <option key={doctor.id} value={doctor.id}>Dr. {doctor.name}</option>
              ))}
            </select>
          </div>
          
          <div className="flex items-end">
            <button
              onClick={fetchAppointments}
              className="flex items-center space-x-2 bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors"
            >
              <HiFilter className="w-4 h-4" />
              <span>Filtrer</span>
            </button>
          </div>
        </div>
      </div>

      {/* Liste des rendez-vous */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">
            Rendez-vous du {new Date(selectedDate).toLocaleDateString('fr-FR')}
          </h3>
          <p className="text-gray-600">{appointments.length} rendez-vous programmés</p>
        </div>

        <div className="divide-y divide-gray-200">
          {appointments.length === 0 ? (
            <div className="p-8 text-center">
              <HiCalendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">Aucun rendez-vous pour cette date</p>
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
                        {appointment.appointment_time.slice(0, 5)}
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
                      
                      <div className="flex items-center space-x-2 mb-1">
                        <span className="text-sm text-gray-600">Dr. {appointment.doctor_name}</span>
                      </div>
                      
                      <div className="text-sm text-gray-600">
                        {appointment.reason || 'Consultation générale'}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(appointment.status)}`}>
                      {appointment.status}
                    </span>
                    
                    {appointment.priority === 'urgent' && (
                      <HiExclamationCircle className="w-4 h-4 text-red-500" />
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Modal de création - Formulaire complet */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Nouveau Rendez-vous</h3>
              <p className="text-gray-600 mt-1">Planifier un nouveau rendez-vous médical</p>
            </div>

            <div className="p-6 space-y-6">
              {/* Recherche patient */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Patient *</label>
                <div className="relative">
                  <HiSearch className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Rechercher un patient..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                {searchTerm && (
                  <div className="mt-2 max-h-32 overflow-y-auto border border-gray-200 rounded-lg">
                    {filteredPatients.map(patient => (
                      <button
                        key={patient.id}
                        onClick={() => {
                          setNewAppointment({...newAppointment, patient_id: patient.id});
                          setSearchTerm(patient.name);
                        }}
                        className="w-full text-left px-3 py-2 hover:bg-gray-50 border-b border-gray-100 last:border-b-0"
                      >
                        <div className="font-medium">{patient.name}</div>
                        {patient.phone && <div className="text-sm text-gray-500">{patient.phone}</div>}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Médecin */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Médecin *</label>
                <select
                  value={newAppointment.doctor_id}
                  onChange={(e) => setNewAppointment({...newAppointment, doctor_id: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                >
                  <option value="">Sélectionner un médecin</option>
                  {doctors.map(doctor => (
                    <option key={doctor.id} value={doctor.id}>Dr. {doctor.name}</option>
                  ))}
                </select>
              </div>

              {/* Date et heure */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date *</label>
                  <input
                    type="date"
                    value={newAppointment.appointment_date}
                    onChange={(e) => setNewAppointment({...newAppointment, appointment_date: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Heure *</label>
                  <select
                    value={newAppointment.appointment_time}
                    onChange={(e) => setNewAppointment({...newAppointment, appointment_time: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  >
                    <option value="">Sélectionner une heure</option>
                    {generateTimeSlots().map(time => (
                      <option
                        key={time}
                        value={time}
                        disabled={newAppointment.doctor_id && !isTimeSlotAvailable(time, newAppointment.doctor_id)}
                      >
                        {time} {newAppointment.doctor_id && !isTimeSlotAvailable(time, newAppointment.doctor_id) ? '(Occupé)' : ''}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Type et priorité */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                  <select
                    value={newAppointment.type}
                    onChange={(e) => setNewAppointment({...newAppointment, type: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="consultation">Consultation</option>
                    <option value="follow_up">Suivi</option>
                    <option value="emergency">Urgence</option>
                    <option value="examination">Examen</option>
                    <option value="surgery">Chirurgie</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Priorité</label>
                  <select
                    value={newAppointment.priority}
                    onChange={(e) => setNewAppointment({...newAppointment, priority: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="low">Faible</option>
                    <option value="normal">Normal</option>
                    <option value="high">Élevée</option>
                    <option value="urgent">Urgente</option>
                  </select>
                </div>
              </div>

              {/* Durée */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Durée (minutes)</label>
                <select
                  value={newAppointment.duration}
                  onChange={(e) => setNewAppointment({...newAppointment, duration: parseInt(e.target.value)})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value={15}>15 minutes</option>
                  <option value={30}>30 minutes</option>
                  <option value={45}>45 minutes</option>
                  <option value={60}>1 heure</option>
                  <option value={90}>1h30</option>
                  <option value={120}>2 heures</option>
                </select>
              </div>

              {/* Motif */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Motif de consultation</label>
                <textarea
                  value={newAppointment.reason}
                  onChange={(e) => setNewAppointment({...newAppointment, reason: e.target.value})}
                  placeholder="Décrivez brièvement le motif de la consultation..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  rows={3}
                />
              </div>
            </div>

            <div className="p-6 border-t border-gray-200 flex justify-end space-x-3">
              <button
                onClick={() => {
                  setShowCreateModal(false);
                  setSearchTerm('');
                  setNewAppointment({
                    patient_id: '',
                    doctor_id: '',
                    appointment_date: new Date().toISOString().split('T')[0],
                    appointment_time: '',
                    duration: 30,
                    type: 'consultation',
                    priority: 'normal',
                    reason: ''
                  });
                }}
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={createAppointment}
                disabled={!newAppointment.patient_id || !newAppointment.doctor_id || !newAppointment.appointment_date || !newAppointment.appointment_time}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                Créer le Rendez-vous
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AppointmentScheduler;
