// Centralisation des exports pour les services API
export {
  authAPI,
  secretaryAPI,
  cashierAPI,
  nurseAPI,
  doctorAPI,
  labAPI,
  pharmacyAPI,
  visitAPI,
  hospitalisationAPI,
  registerUser,
  getPatientAppointments,
  createAppointment
} from './api';

// Export par défaut
export { default } from './api';
