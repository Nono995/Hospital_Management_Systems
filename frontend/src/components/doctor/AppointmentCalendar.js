import React, { useState, useEffect } from 'react';
import { HiCalendar, HiClock, HiUser, HiPhone, HiExclamationCircle, HiCheckCircle, HiXCircle, HiPencil } from 'react-icons/hi';

// Fonctions utilitaires
const formatTime = (timeString) => {
  if (!timeString) return '';
  return timeString.slice(0, 5); // HH:MM
};

const getStatusColor = (status) => {
  switch (status) {
    case 'scheduled': return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'confirmed': return 'bg-green-100 text-green-800 border-green-200';
    case 'in_progress': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    case 'completed': return 'bg-gray-100 text-gray-800 border-gray-200';
    case 'cancelled': return 'bg-red-100 text-red-800 border-red-200';
    default: return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

const getStatusIcon = (status) => {
  switch (status) {
    case 'scheduled': return <HiClock className="w-4 h-4" />;
    case 'confirmed': return <HiCheckCircle className="w-4 h-4" />;
    case 'in_progress': return <HiExclamationCircle className="w-4 h-4" />;
    case 'completed': return <HiCheckCircle className="w-4 h-4" />;
    case 'cancelled': return <HiXCircle className="w-4 h-4" />;
    default: return <HiClock className="w-4 h-4" />;
  }
};

const AppointmentCalendar = () => {
  const [appointments, setAppointments] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(true);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [activeTab, setActiveTab] = useState('appointments'); // 'appointments' ou 'availability'
  const [availability, setAvailability] = useState([]);
  const [showAvailabilityModal, setShowAvailabilityModal] = useState(false);
  const [editingAvailability, setEditingAvailability] = useState(null);

  useEffect(() => {
    fetchAppointments();
    fetchAvailability();
  }, [selectedDate]);

  const fetchAppointments = async () => {
    try {
      console.log(`📅 Chargement des rendez-vous pour ${selectedDate}`);

      // Essayer d'abord sessionStorage, puis localStorage
      const token = sessionStorage.getItem('token') || localStorage.getItem('token');

      if (!token) {
        console.error('❌ Aucun token trouvé pour les rendez-vous');
        return;
      }

      const response = await fetch(`http://localhost:5000/appointments?date=${selectedDate}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      console.log(`📡 Réponse rendez-vous: ${response.status}`);

      if (response.ok) {
        const data = await response.json();
        console.log(`✅ ${data.appointments?.length || 0} rendez-vous chargés`);
        setAppointments(data.appointments || []);
      } else {
        console.error('❌ Erreur chargement rendez-vous:', response.status);
      }
    } catch (error) {
      console.error('❌ Erreur lors du chargement des rendez-vous:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAvailability = async () => {
    try {
      console.log(`⏰ Chargement des disponibilités pour ${selectedDate}`);

      // Récupérer l'utilisateur connecté
      const token = sessionStorage.getItem('token') || localStorage.getItem('token');
      const user = JSON.parse(sessionStorage.getItem('user') || localStorage.getItem('user') || '{}');

      if (!token || !user.id) {
        console.error('❌ Aucun token ou utilisateur trouvé');
        return;
      }

      const response = await fetch(`http://localhost:5000/doctor-availability/${user.id}?date=${selectedDate}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      console.log(`📡 Réponse disponibilités: ${response.status}`);

      if (response.ok) {
        const data = await response.json();
        console.log('✅ Disponibilités chargées:', data);

        if (data.availability) {
          // Transformer les données pour l'affichage
          const availability = data.availability;
          setAvailability([{
            id: availability.id,
            start_time: availability.start_time,
            end_time: availability.end_time,
            duration: availability.duration,
            break_start: availability.break_start,
            break_end: availability.break_end,
            available_slots: availability.available_slots || 0,
            booked_slots: availability.booked_slots || 0,
            total_slots: availability.total_slots || 0,
            is_available: availability.is_available,
            notes: availability.notes,
            slots: availability.slots || []
          }]);
        } else {
          console.log('ℹ️  Aucune disponibilité définie pour cette date');
          setAvailability([]);
        }
      } else {
        console.error('❌ Erreur chargement disponibilités:', response.status);
        setAvailability([]);
      }
    } catch (error) {
      console.error('❌ Erreur lors du chargement des disponibilités:', error);
      setAvailability([]);
    }
  };

  const saveAvailability = async (availabilityData) => {
    try {
      console.log('💾 Sauvegarde des disponibilités:', availabilityData);

      // Récupérer l'utilisateur connecté
      const token = sessionStorage.getItem('token') || localStorage.getItem('token');
      const user = JSON.parse(sessionStorage.getItem('user') || localStorage.getItem('user') || '{}');

      if (!token || !user.id) {
        console.error('❌ Aucun token ou utilisateur trouvé');
        return;
      }

      // Ajouter la date sélectionnée aux données
      const dataToSave = {
        ...availabilityData,
        date: selectedDate
      };

      console.log('📤 Données à sauvegarder:', dataToSave);

      const response = await fetch(`http://localhost:5000/doctor-availability/${user.id}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(dataToSave)
      });

      console.log(`📡 Réponse sauvegarde: ${response.status}`);

      if (response.ok) {
        const data = await response.json();
        console.log('✅ Sauvegarde réussie:', data);

        // Recharger les disponibilités et fermer le modal
        fetchAvailability();
        setShowAvailabilityModal(false);
      } else {
        const errorData = await response.json().catch(() => ({ message: 'Erreur inconnue' }));
        console.error('❌ Erreur sauvegarde:', errorData);
        alert(`Erreur lors de la sauvegarde: ${errorData.message}`);
      }
    } catch (error) {
      console.error('❌ Erreur lors de la sauvegarde des disponibilités:', error);
      alert('Erreur de connexion lors de la sauvegarde');
    }
  };

  const updateAppointmentStatus = async (appointmentId, newStatus) => {
    try {
      console.log(`🔄 Mise à jour rendez-vous ${appointmentId}: ${newStatus}`);

      // Essayer d'abord sessionStorage, puis localStorage
      const token = sessionStorage.getItem('token') || localStorage.getItem('token');

      if (!token) {
        console.error('❌ Aucun token trouvé');
        return;
      }

      console.log('📤 Envoi de la requête...');
      const response = await fetch(`http://localhost:5000/appointments/${appointmentId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status: newStatus })
      });

      console.log(`📡 Réponse: ${response.status}`);

      if (response.ok) {
        const data = await response.json();
        console.log('✅ Mise à jour réussie:', data);
        fetchAppointments();
        setShowModal(false);
      } else {
        const errorData = await response.json().catch(() => ({ message: 'Erreur inconnue' }));
        console.error('❌ Erreur serveur:', errorData);
      }
    } catch (error) {
      console.error('❌ Erreur lors de la mise à jour:', error);

      // Afficher plus de détails sur l'erreur
      if (error.name === 'TypeError' && error.message.includes('Failed to fetch')) {
        console.error('💥 Erreur de réseau - vérifiez que le backend fonctionne');
      }
    }
  };



  const getNextDays = () => {
    const days = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date();
      date.setDate(date.getDate() + i);
      days.push({
        date: date.toISOString().split('T')[0],
        label: i === 0 ? 'Aujourd\'hui' : i === 1 ? 'Demain' : date.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric' })
      });
    }
    return days;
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
      {/* En-tête avec sélecteur de date */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <HiCalendar className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Planning Médecin</h2>
              <p className="text-gray-600">Gérez vos disponibilités et consultations</p>
            </div>
          </div>
        </div>

        {/* Onglets */}
        <div className="flex space-x-1 mb-4">
          <button
            onClick={() => setActiveTab('appointments')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === 'appointments'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            📅 Rendez-vous assignés
          </button>
          <button
            onClick={() => setActiveTab('availability')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === 'availability'
                ? 'bg-green-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            ⏰ Mes disponibilités
          </button>
        </div>

        {/* Sélecteur de jours */}
        <div className="flex space-x-2 overflow-x-auto pb-2">
          {getNextDays().map((day) => (
            <button
              key={day.date}
              onClick={() => setSelectedDate(day.date)}
              className={`flex-shrink-0 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                selectedDate === day.date
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {day.label}
            </button>
          ))}
        </div>
      </div>

      {/* Contenu conditionnel selon l'onglet */}
      {activeTab === 'appointments' && (
        <AppointmentsView
          appointments={appointments}
          selectedDate={selectedDate}
          onAppointmentClick={(appointment) => {
            setSelectedAppointment(appointment);
            setShowModal(true);
          }}
        />
      )}

      {activeTab === 'availability' && (
        <AvailabilityView
          availability={availability}
          selectedDate={selectedDate}
          onAddAvailability={() => {
            setEditingAvailability(null);
            setShowAvailabilityModal(true);
          }}
          onEditAvailability={(availabilityData) => {
            setEditingAvailability(availabilityData);
            setShowAvailabilityModal(true);
          }}
        />
      )}

      {/* Modal d'ajout/modification de disponibilité */}
      {showAvailabilityModal && (
        <AvailabilityModal
          selectedDate={selectedDate}
          editingData={editingAvailability}
          onSave={saveAvailability}
          onClose={() => {
            setShowAvailabilityModal(false);
            setEditingAvailability(null);
          }}
        />
      )}

      {/* Modal de détails */}
      {showModal && selectedAppointment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full mx-4">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Détails du Rendez-vous</h3>
            </div>
            
            <div className="p-6 space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700">Patient</label>
                <p className="text-gray-900">{selectedAppointment.patient_name}</p>
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-700">Heure</label>
                <p className="text-gray-900">{formatTime(selectedAppointment.appointment_time)}</p>
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-700">Motif</label>
                <p className="text-gray-900">{selectedAppointment.reason || 'Non spécifié'}</p>
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-700">Statut actuel</label>
                <span className={`inline-flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(selectedAppointment.status)}`}>
                  {getStatusIcon(selectedAppointment.status)}
                  <span>{selectedAppointment.status}</span>
                </span>
              </div>
            </div>
            
            <div className="p-6 border-t border-gray-200 flex space-x-3">
              {selectedAppointment.status === 'scheduled' && (
                <button
                  onClick={() => updateAppointmentStatus(selectedAppointment.id, 'confirmed')}
                  className="flex-1 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
                >
                  Confirmer
                </button>
              )}
              
              {selectedAppointment.status === 'confirmed' && (
                <button
                  onClick={() => updateAppointmentStatus(selectedAppointment.id, 'in_progress')}
                  className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Commencer
                </button>
              )}
              
              {selectedAppointment.status === 'in_progress' && (
                <button
                  onClick={() => updateAppointmentStatus(selectedAppointment.id, 'completed')}
                  className="flex-1 bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors"
                >
                  Terminer
                </button>
              )}
              
              <button
                onClick={() => setShowModal(false)}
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

// Composant pour afficher les rendez-vous assignés
const AppointmentsView = ({ appointments, selectedDate, onAppointmentClick }) => {

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'urgent': return 'border-l-red-500';
      case 'high': return 'border-l-orange-500';
      case 'normal': return 'border-l-blue-500';
      case 'low': return 'border-l-gray-500';
      default: return 'border-l-blue-500';
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200">
      <div className="p-6 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">
          📅 Rendez-vous assignés du {new Date(selectedDate).toLocaleDateString('fr-FR', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
          })}
        </h3>
        <p className="text-gray-600">{appointments.length} rendez-vous programmés par la secrétaire</p>
      </div>

      <div className="divide-y divide-gray-200">
        {appointments.length === 0 ? (
          <div className="p-8 text-center">
            <HiCalendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">Aucun rendez-vous assigné pour cette date</p>
            <p className="text-sm text-gray-400 mt-2">La secrétaire peut assigner des rendez-vous selon vos disponibilités</p>
          </div>
        ) : (
          appointments.map((appointment) => (
            <div
              key={appointment.id}
              className={`p-6 hover:bg-gray-50 transition-colors cursor-pointer border-l-4 ${getPriorityColor(appointment.priority)}`}
              onClick={() => onAppointmentClick(appointment)}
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

                    {appointment.patient_phone && (
                      <div className="flex items-center space-x-2 mb-1">
                        <HiPhone className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-600">{appointment.patient_phone}</span>
                      </div>
                    )}

                    <div className="text-sm text-gray-600">
                      {appointment.reason || 'Consultation générale'}
                    </div>

                    <div className="text-xs text-gray-500 mt-1">
                      Type: {appointment.type || 'consultation'}
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <span className={`inline-flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(appointment.status)}`}>
                    {getStatusIcon(appointment.status)}
                    <span>{appointment.status}</span>
                  </span>

                  <HiPencil className="w-4 h-4 text-gray-400" />
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

// Composant pour gérer les disponibilités du médecin
const AvailabilityView = ({ availability, selectedDate, onAddAvailability, onEditAvailability }) => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              ⏰ Mes disponibilités du {new Date(selectedDate).toLocaleDateString('fr-FR', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </h3>
            <p className="text-gray-600">Définissez vos créneaux de consultation pour que la secrétaire puisse assigner des rendez-vous</p>
          </div>
          <button
            onClick={onAddAvailability}
            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
          >
            <span>+</span>
            <span>Ajouter un créneau</span>
          </button>
        </div>
      </div>

      <div className="p-6">
        {availability.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <HiClock className="w-8 h-8 text-green-600" />
            </div>
            <h4 className="text-lg font-medium text-gray-900 mb-2">Aucune disponibilité définie</h4>
            <p className="text-gray-600 mb-4">Ajoutez vos créneaux de consultation pour permettre à la secrétaire d'assigner des rendez-vous</p>
            <button
              onClick={onAddAvailability}
              className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors"
            >
              Définir mes disponibilités
            </button>
          </div>
        ) : (
          <div className="grid gap-4">
            {availability.map((slot, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="text-center">
                      <div className="text-lg font-semibold text-green-700">
                        {formatTime(slot.start_time)} - {formatTime(slot.end_time)}
                      </div>
                      <div className="text-sm text-gray-500">
                        {slot.duration || 30}min par consultation
                      </div>
                      {slot.break_start && slot.break_end && (
                        <div className="text-xs text-orange-600 mt-1">
                          Pause: {formatTime(slot.break_start)} - {formatTime(slot.break_end)}
                        </div>
                      )}
                    </div>
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {slot.available_slots || 0} créneaux disponibles
                      </div>
                      <div className="text-xs text-gray-500">
                        {slot.booked_slots || 0} déjà réservés / {slot.total_slots || 0} total
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      slot.is_available
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {slot.is_available ? 'Disponible' : 'Indisponible'}
                    </span>
                    <button
                      onClick={() => onEditAvailability(slot)}
                      className="text-blue-600 hover:text-blue-800 p-1 rounded hover:bg-blue-50"
                      title="Modifier les disponibilités"
                    >
                      <HiPencil className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                {slot.notes && (
                  <div className="mt-3 p-2 bg-gray-50 rounded text-sm text-gray-700">
                    <strong>Notes:</strong> {slot.notes}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// Modal pour ajouter/modifier les disponibilités
const AvailabilityModal = ({ selectedDate, editingData, onSave, onClose }) => {
  const [formData, setFormData] = useState({
    start_time: editingData?.start_time?.slice(0, 5) || '08:00',
    end_time: editingData?.end_time?.slice(0, 5) || '17:00',
    duration: editingData?.duration || 30,
    break_start: editingData?.break_start?.slice(0, 5) || '12:00',
    break_end: editingData?.break_end?.slice(0, 5) || '13:00',
    max_patients: editingData?.max_patients || 16,
    notes: editingData?.notes || '',
    is_available: editingData?.is_available !== undefined ? editingData.is_available : true
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-md w-full mx-4">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">
            {editingData ? 'Modifier mes disponibilités' : 'Définir mes disponibilités'}
          </h3>
          <p className="text-sm text-gray-600 mt-1">
            {new Date(selectedDate).toLocaleDateString('fr-FR', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Heure de début
              </label>
              <input
                type="time"
                name="start_time"
                value={formData.start_time}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Heure de fin
              </label>
              <input
                type="time"
                name="end_time"
                value={formData.end_time}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Durée par consultation (minutes)
            </label>
            <select
              name="duration"
              value={formData.duration}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              <option value={15}>15 minutes</option>
              <option value={30}>30 minutes</option>
              <option value={45}>45 minutes</option>
              <option value={60}>1 heure</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Pause début
              </label>
              <input
                type="time"
                name="break_start"
                value={formData.break_start}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Pause fin
              </label>
              <input
                type="time"
                name="break_end"
                value={formData.break_end}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nombre maximum de patients
            </label>
            <input
              type="number"
              name="max_patients"
              value={formData.max_patients}
              onChange={handleChange}
              min="1"
              max="50"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Notes (optionnel)
            </label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              rows="3"
              placeholder="Informations supplémentaires sur vos disponibilités..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>

          <div className="flex items-center">
            <input
              type="checkbox"
              name="is_available"
              checked={formData.is_available}
              onChange={handleChange}
              className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
            />
            <label className="ml-2 block text-sm text-gray-700">
              Disponible pour les rendez-vous
            </label>
          </div>
        </form>

        <div className="p-6 border-t border-gray-200 flex space-x-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 bg-gray-200 text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-300 transition-colors"
          >
            Annuler
          </button>
          <button
            onClick={handleSubmit}
            className="flex-1 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
          >
            Enregistrer
          </button>
        </div>
      </div>
    </div>
  );
};

export default AppointmentCalendar;
