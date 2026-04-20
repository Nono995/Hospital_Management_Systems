import axios from 'axios';

const BASE_URL = 'http://localhost:5000';

// Create axios instance with default config
const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if available
api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Fonction de logout pour éviter la référence circulaire
const logout = () => {
  sessionStorage.removeItem('token');
  sessionStorage.removeItem('user');
};

// Add error handling interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid, logout and redirect
      logout();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: async (email, password) => {
    try {
      const response = await api.post('/auth/login', { email, password });
      if (response.data && response.data.token) {
        sessionStorage.setItem('token', response.data.token);
      }
      return response.data;
    } catch (error) {
      if (error.response) {
        throw error.response.data;
      }
      throw error;
    }
  },
  logout: logout
};

// User Settings API
export const userSettingsAPI = {
  getSettings: async () => {
    try {
      const response = await api.get('/user/settings');
      return response.data;
    } catch (error) {
      console.error('Error fetching user settings:', error);
      throw error;
    }
  },

  updateSettings: async (settings) => {
    try {
      const response = await api.put('/user/settings', settings);
      return response.data;
    } catch (error) {
      console.error('Error updating user settings:', error);
      throw error;
    }
  }
};

// User registration
export async function registerUser(data) {
  const response = await api.post('/api/register', data);
  return response.data;
}

// Secretary API
export const secretaryAPI = {
  registerPatient: async (patientData) => {
    const response = await api.post('/patients', patientData);
    return response.data;
  },
  registerPatientOnly: async (patientData) => {
    const response = await api.post('/patients/register-only', patientData);
    return response.data;
  },
  admitPatientToService: async (patientId, serviceId) => {
    const response = await api.post(`/patients/${patientId}/admit`, { serviceId });
    return response.data;
  },
  updatePatient: async (patientId, patientData) => {
    const response = await api.put(`/patients/${patientId}`, patientData);
    return response.data;
  },
  getServices: async () => {
    const response = await api.get('/services');
    return response.data;
  },
  getPendingPatients: async () => {
    const response = await api.get('/patients/pending');
    return response.data;
  },
  getAdmittedPatients: async () => {
    const response = await api.get('/patients/admitted');
    return response.data;
  },
  getStats: async () => {
    const response = await api.get('/secretary/stats');
    return response.data;
  },
  getTodayPatients: async () => {
    const response = await api.get('/secretary/patients/today');
    return response.data;
  },
  getPatients: async () => {
    try {
      const response = await api.get('/patients');
      return response.data;
    } catch (error) {
      console.error('Error fetching patients:', error);
      throw error;
    }
  },
  createVisit: async (visitData) => {
    try {
      const response = await api.post('/visits', visitData);
      return response.data;
    } catch (error) {
      console.error('Error creating visit:', error);
      throw error;
    }
  },

  // Nouvelles méthodes pour les rapports
  generateReport: async (reportConfig) => {
    try {
      const response = await api.post('/secretary/reports/generate', reportConfig);
      return response.data;
    } catch (error) {
      console.error('Error generating report:', error);
      throw error;
    }
  },

  // Récupérer les patients du jour avec détails complets
  getTodayPatients: async () => {
    try {
      const response = await api.get('/secretary/patients/today');
      return response.data;
    } catch (error) {
      console.error('Error fetching today patients:', error);
      throw error;
    }
  },

  // Récupérer la liste des médecins disponibles
  getAvailableDoctors: async () => {
    try {
      const response = await api.get('/api/doctors/available');
      return response.data;
    } catch (error) {
      console.error('Error fetching doctors:', error);
      throw error;
    }
  }
};

// Cashier API
export const cashierAPI = {
  getPendingPayments: async () => {
    const response = await api.get('/patients/pending');
    return response.data;
  },
  validatePayment: async (visitId, data) => {
    const response = await api.post(`/payments/${visitId}/validate`, data);
    return response.data;
  },
  cancelPayment: async (visitId) => {
    const response = await api.post(`/payments/${visitId}/cancel`);
    return response.data;
  },
  getPaymentsHistory: async () => {
    const response = await api.get('/payments/history');
    return response.data;
  },
  getLabTestsForVisit: async (visitId) => {
    const response = await api.get(`/lab/pending?visit_id=${visitId}`);
    return response.data;
  },
  // Récupérer les examens labo à facturer (factures labo à valider)
  getPendingLabBills: async () => {
    const response = await api.get('/api/cashier/lab-bills/pending');
    return response.data;
  },

  // Récupérer les statistiques du caissier
  getCashierStats: async () => {
    try {
      const response = await api.get('/cashier/stats');
      return response.data;
    } catch (error) {
      console.error('Error fetching cashier stats:', error);
      throw error;
    }
  },
};

// APIs de facturation
export const billingAPI = {
  // Récupérer toutes les factures
  getAllInvoices: async () => {
    try {
      const response = await api.get('/billing/invoices');
      return response.data;
    } catch (error) {
      console.error('Error fetching invoices:', error);
      throw error;
    }
  },

  // Récupérer le rapport financier quotidien
  getDailyReport: async () => {
    try {
      const response = await api.get('/billing/reports/daily');
      return response.data;
    } catch (error) {
      console.error('Error fetching daily report:', error);
      throw error;
    }
  },

  // Générer une facture
  generateInvoice: async (type, itemId) => {
    try {
      const response = await api.post(`/billing/invoice/generate/${type}/${itemId}`);
      return response.data;
    } catch (error) {
      console.error('Error generating invoice:', error);
      throw error;
    }
  },

  // Récupérer les paramètres de facturation
  getBillingSettings: async () => {
    try {
      const response = await api.get('/billing/settings');
      return response.data;
    } catch (error) {
      console.error('Error fetching billing settings:', error);
      throw error;
    }
  },

  // Rechercher des factures
  searchInvoices: async (searchParams) => {
    try {
      const response = await api.get('/billing/invoices/search', { params: searchParams });
      return response.data;
    } catch (error) {
      console.error('Error searching invoices:', error);
      throw error;
    }
  },
};

// Nurse API
export const nurseAPI = {
  getPendingVitals: async () => {
    const response = await api.get('/api/nurse/pending');
    return response.data;
  },
  recordVitalSigns: async (visitId, vitalSigns) => {
    const response = await api.post(`/api/vitals/${visitId}`, vitalSigns);
    return response.data;
  },

  // Récupérer la liste des médecins disponibles
  getAvailableDoctors: async () => {
    try {
      const response = await api.get('/api/doctors/available');
      return response.data;
    } catch (error) {
      console.error('Error fetching doctors:', error);
      throw error;
    }
  },

  // Enregistrer le diagnostic préliminaire
  submitPreliminaryDiagnosis: async (visitId, data) => {
    try {
      const response = await api.post(`/api/nurse/diagnosis/${visitId}`, data);
      return response.data;
    } catch (error) {
      console.error('Error submitting diagnosis:', error);
      throw error;
    }
  },

  // Récupérer les paramètres vitaux d'une visite
  getVitalSigns: async (visitId) => {
    try {
      const response = await api.get(`/api/vitals/${visitId}`);
      return response.data;
    } catch (error) {
      if (error.response && error.response.status === 404) {
        // Aucun paramètre vital trouvé
        throw { notFound: true, message: "Aucun paramètre vital trouvé pour cette visite." };
      }
      throw error;
    }
  },

  // Nouvelles APIs pour l'historique et les statistiques
  getProcessedPatients: async (filter = 'today') => {
    try {
      const response = await api.get(`/api/nurse/processed-patients?filter=${filter}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching processed patients:', error);
      throw error;
    }
  },

  getDetailedStats: async (filter = 'today') => {
    try {
      const response = await api.get(`/api/nurse/detailed-stats?filter=${filter}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching detailed stats:', error);
      throw error;
    }
  },

  getDoctorStats: async (filter = 'today') => {
    try {
      const response = await api.get(`/api/nurse/doctor-stats?filter=${filter}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching doctor stats:', error);
      throw error;
    }
  },

  getServiceStats: async (filter = 'today') => {
    try {
      const response = await api.get(`/api/nurse/service-stats?filter=${filter}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching service stats:', error);
      throw error;
    }
  },

  getVitalTrends: async (filter = 'today') => {
    try {
      const response = await api.get(`/api/nurse/vital-trends?filter=${filter}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching vital trends:', error);
      throw error;
    }
  },

  // Gestion des chambres et lits
  getRooms: async () => {
    try {
      const response = await api.get('/nurse/rooms');
      return response.data;
    } catch (error) {
      console.error('Error fetching rooms:', error);
      throw error;
    }
  },

  getBeds: async () => {
    try {
      const response = await api.get('/nurse/beds');
      return response.data;
    } catch (error) {
      console.error('Error fetching beds:', error);
      throw error;
    }
  },

  getHospitalisations: async () => {
    try {
      const response = await api.get('/nurse/hospitalisations');
      return response.data;
    } catch (error) {
      console.error('Error fetching hospitalisations:', error);
      throw error;
    }
  },

  getRoomStatistics: async () => {
    try {
      const response = await api.get('/nurse/rooms/statistics');
      return response.data;
    } catch (error) {
      console.error('Error fetching room statistics:', error);
      throw error;
    }
  },

  getRoomDetails: async (roomId) => {
    try {
      const response = await api.get(`/nurse/room/${roomId}/details`);
      return response.data;
    } catch (error) {
      console.error('Error fetching room details:', error);
      throw error;
    }
  },

  updateBedStatus: async (bedId, status, notes = '') => {
    try {
      const response = await api.put(`/nurse/bed/${bedId}/status`, { status, notes });
      return response.data;
    } catch (error) {
      console.error('Error updating bed status:', error);
      throw error;
    }
  }
};

// Doctor API
export const doctorAPI = {
  getPatients: async (doctorId) => {
    const response = await api.get(`/api/doctors/${doctorId}/patients`);
    return response.data;
  },
  createConsultation: async (consultationData) => {
    const response = await api.post('/consultations', consultationData);
    return response.data;
  },
  createFullConsultation: async (consultationData) => {
    const response = await api.post('/consultations/full', consultationData);
    return response.data;
  },
  getVitalSigns: async (patientId) => {
    const response = await api.get(`/api/vitals/${patientId}`);
    return response.data;
  },
  getConsultedPatients: async () => {
    try {
      const response = await api.get('/patients/consulted');
      return response.data;
    } catch (error) {
      console.error('Error fetching consulted patients:', error);
      throw error;
    }
  },
  getCompletedPatients: async () => {
    try {
      const response = await api.get('/patients/completed');
      return response.data;
    } catch (error) {
      console.error('Error fetching completed patients:', error);
      throw error;
    }
  },

  getPrescriptions: async (visitId) => {
    try {
      const response = await api.get(`/prescriptions?visit_id=${visitId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching prescriptions:', error);
      throw error;
    }
  },

  createPrescription: async (prescriptionData) => {
    try {
      const response = await api.post('/prescriptions', prescriptionData);
      return response.data;
    } catch (error) {
      console.error('Error creating prescription:', error);
      throw error;
    }
  },


  archiveConsultation: async (consultationId) => {
    const response = await api.post(`/consultations/${consultationId}/archive`);
    return response.data;
  },
  getConsultationStats: async (doctorId) => {
    try {
      const response = await api.get(`/api/doctor/${doctorId}/consultation-stats`);
      return response.data;
    } catch (error) {
      console.error('Error fetching consultation stats:', error);
      throw error;
    }
  },

  getHospitalisedPatients: async (doctorId) => {
    try {
      const response = await api.get(`/api/doctor/${doctorId}/hospitalised-patients`);
      return response.data;
    } catch (error) {
      console.error('Error fetching hospitalised patients:', error);
      throw error;
    }
  },
  // Hospitalisation - utilise l'API unifiée
  hospitalisePatient: async (hospitalisationData) => {
    return hospitalisationAPI.create(hospitalisationData);
  },
  getRooms: async () => {
    const response = await api.get('/api/rooms');
    return response.data;
  },
  getFreeBeds: async () => {
    const response = await api.get('/api/beds/free');
    return response.data;
  },
  getHospitalisations: async () => {
    return hospitalisationAPI.getAll();
  },
  getCareNotes: async (hospitalisationId) => {
    return hospitalisationAPI.getCareHistory(hospitalisationId);
  },
  addCareNote: async (hospitalisationId, noteData) => {
    return hospitalisationAPI.addCareNote(hospitalisationId, noteData);
  },
  dischargePatient: async (hospitalisationId, data) => {
    return hospitalisationAPI.discharge(hospitalisationId, data);
  },
  // Récupérer l'historique des consultations d'un patient
  getConsultationHistory: async (patientId) => {
    const response = await api.get(`/api/consultations/history/${patientId}`);
    return response.data;
  },
  // Services d'hospitalisation - utilise l'API unifiée
  addHospitalisationService: async (hospitalisationId, data) => {
    return hospitalisationAPI.addService(hospitalisationId, data);
  },
  getHospitalisationServices: async (hospitalisationId) => {
    if (hospitalisationId) {
      return hospitalisationAPI.getServices(hospitalisationId);
    } else {
      // Récupère le catalogue général des services hospitalisation
      const response = await api.get('/api/hospitalisation-services');
      return response.data;
    }
  },
  // Récupère le catalogue général des services hospitalisation (utilisé pour le select)
  getHospitalisationServicesCatalogue: async () => {
    const response = await api.get('/api/hospitalisation-services');
    return response.data;
  },
  // Récupère les services consommés pour une hospitalisation donnée (alias explicite)
  getHospitalisationServicesForPatient: async (hospitalisationId) => {
    if (!hospitalisationId) throw new Error('hospitalisationId requis');
    const response = await api.get(`/api/hospitalisations/${hospitalisationId}/services`);
    return response.data;
  }
};

// Lab API
export const labAPI = {
  getPendingTests: async () => {
    const response = await api.get('/lab/pending');
    return response.data;
  },
  getTestTypes: async () => {
    const response = await api.get('/lab/test-types');
    return response.data;
  },

  submitResults: async (testId, data) => {
    const response = await api.post(`/lab/tests/${testId}/results`, data);
    return response.data;
  },
  getValidatedTests: async () => {
    const response = await api.get('/lab/validated');
    return response.data;
  },
  // Démarrer un test de laboratoire (mettre à jour le statut à 'in_progress')
  startTest: async (testId) => {
    const response = await api.patch(`/lab/tests/${testId}/in-progress`);
    return response.data;
  },
  // Nouveau point d'API pour payer un test individuel
  payTest: async (testId, data) => {
    try {
      const response = await api.post(`/lab/tests/${testId}/pay`, data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  // Nouveau point d'API pour l'historique des paiements labo
  getLabPaymentsHistory: async () => {
    try {
      const response = await api.get('/lab/payments/history');
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

// Pharmacy API
export const pharmacyAPI = {
  getPendingPrescriptions: async () => {
    const response = await api.get('/pharmacy/pending');
    return response.data;
  },
  validatePrescription: async (prescriptionId, data) => {
    const response = await api.post(`/pharmacy/prescriptions/${prescriptionId}/validate`, data);
    return response.data;
  },
};

// Appointments
export async function getPatientAppointments(patientId) {
  const response = await api.get(`/appointments?patient_id=${patientId}`);
  return response.data;
}

export async function createAppointment(data) {
  const response = await api.post('/appointments', data);
  return response.data;
}

// Visit API
export const visitAPI = {
  updateStatus: async (visitId, newStatus) => {
    const response = await api.put(`/api/visits/${visitId}/status`, { status: newStatus });
    return response.data;
  }
};

// Hospitalisation API - API unifiée pour toutes les opérations d'hospitalisation
export const hospitalisationAPI = {
  // Récupérer toutes les hospitalisations
  getAll: async (status = 'active') => {
    const response = await api.get(`/api/hospitalisations?status=${status}`);
    return response.data;
  },

  // Récupérer une hospitalisation par ID
  getById: async (id) => {
    const response = await api.get(`/api/hospitalisations/${id}`);
    return response.data;
  },

  // Créer une nouvelle hospitalisation
  create: async (data) => {
    const response = await api.post('/api/hospitalisations', data);
    return response.data;
  },

  // Sortir un patient (discharge)
  discharge: async (hospitalisationId, data) => {
    const response = await api.post(`/api/hospitalisations/${hospitalisationId}/discharge`, data);
    return response.data;
  },

  // Ajouter une note de soin
  addCareNote: async (hospitalisationId, noteData) => {
    const response = await api.post(`/api/hospitalisations/${hospitalisationId}/notes`, noteData);
    return response.data;
  },

  // Récupérer l'historique des soins
  getCareHistory: async (hospitalisationId) => {
    const response = await api.get(`/api/hospitalisations/${hospitalisationId}/care-history`);
    return response.data;
  },

  // Ajouter un service à l'hospitalisation
  addService: async (hospitalisationId, serviceData) => {
    const response = await api.post(`/api/hospitalisations/${hospitalisationId}/services`, serviceData);
    return response.data;
  },

  // Récupérer les services d'une hospitalisation
  getServices: async (hospitalisationId) => {
    const response = await api.get(`/api/hospitalisations/${hospitalisationId}/services`);
    return response.data;
  },

  // Récupérer la facture d'hospitalisation
  getBill: async (hospitalisationId) => {
    const response = await api.get(`/api/hospitalisations/${hospitalisationId}/bill`);
    return response.data;
  },



  // Récupérer les factures d'une hospitalisation
  getHospitalisationBills: async (hospitalisationId) => {
    try {
      const response = await api.get(`/api/hospitalisations/${hospitalisationId}/bills`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Obtenir les détails d'une facture spécifique
  getBillDetails: async (billId) => {
    try {
      const response = await api.get(`/api/bills/${billId}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

// API pour les données médicales des patients
export const patientMedicalAPI = {
  // Récupérer les allergies d'un patient
  getAllergies: async (patientId) => {
    try {
      const response = await api.get(`/api/patients/${patientId}/allergies`);
      return response.data;
    } catch (error) {
      console.error('Error fetching allergies:', error);
      throw error;
    }
  },

  // Ajouter une allergie
  addAllergy: async (patientId, allergyData) => {
    try {
      const response = await api.post(`/api/patients/${patientId}/allergies`, allergyData);
      return response.data;
    } catch (error) {
      console.error('Error adding allergy:', error);
      throw error;
    }
  },

  // Supprimer une allergie
  deleteAllergy: async (allergyId) => {
    try {
      const response = await api.delete(`/api/allergies/${allergyId}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting allergy:', error);
      throw error;
    }
  },

  // Récupérer l'historique médical d'un patient
  getMedicalHistory: async (patientId) => {
    try {
      const response = await api.get(`/api/patients/${patientId}/medical-history`);
      return response.data;
    } catch (error) {
      console.error('Error fetching medical history:', error);
      throw error;
    }
  },

  // Récupérer les résultats d'examens d'un patient
  getLabResults: async (patientId) => {
    try {
      const response = await api.get(`/api/patients/${patientId}/lab-results`);
      return response.data;
    } catch (error) {
      console.error('Error fetching lab results:', error);
      throw error;
    }
  },

  // Récupérer les informations complètes d'un patient
  getCompletePatientInfo: async (patientId) => {
    try {
      const response = await api.get(`/api/patients/${patientId}/complete-info`);
      return response.data;
    } catch (error) {
      console.error('Error fetching patient info:', error);
      throw error;
    }
  },

  // Nouvelles méthodes pour les rapports avec vraies données
  getRealtimeStats: async () => {
    try {
      const response = await api.get('/reports/stats/realtime');
      return response.data;
    } catch (error) {
      console.error('Erreur statistiques temps réel:', error);
      throw error;
    }
  },

  generateReport: async (reportConfig) => {
    try {
      const response = await api.post('/reports/generate', reportConfig);
      return response.data;
    } catch (error) {
      console.error('Erreur génération rapport:', error);
      return { status: 'error', message: 'Erreur lors de la génération du rapport' };
    }
  },

  exportReportData: async (reportConfig, format = 'csv') => {
    try {
      const response = await api.post('/reports/export', {
        ...reportConfig,
        format
      });
      return response.data;
    } catch (error) {
      console.error('Erreur export rapport:', error);
      throw error;
    }
  }
};

// API Admin
export const adminAPI = {
  // Statistiques générales
  getStats: async () => {
    const response = await api.get('/admin/stats');
    return response.data;
  },

  // Gestion des utilisateurs
  getUsers: async () => {
    const response = await api.get('/admin/users');
    return response.data;
  },

  createUser: async (userData) => {
    const response = await api.post('/admin/users', userData);
    return response.data;
  },

  updateUser: async (userId, userData) => {
    const response = await api.put(`/admin/users/${userId}`, userData);
    return response.data;
  },

  deleteUser: async (userId) => {
    const response = await api.delete(`/admin/users/${userId}`);
    return response.data;
  },

  // Logs système
  getSystemLogs: async () => {
    const response = await api.get('/admin/logs');
    return response.data;
  },

  // Informations système
  getSystemInfo: async () => {
    const response = await api.get('/admin/system-info');
    return response.data;
  },

  // Nouvelles fonctionnalités système
  createBackup: async () => {
    const response = await api.post('/admin/system/backup');
    return response.data;
  },

  restoreBackup: async (backupFile) => {
    const response = await api.post('/admin/system/restore', { backup_file: backupFile });
    return response.data;
  },

  listBackups: async () => {
    const response = await api.get('/admin/system/backups');
    return response.data;
  },

  cleanupSystem: async () => {
    const response = await api.post('/admin/system/cleanup');
    return response.data;
  },

  restartServices: async () => {
    const response = await api.post('/admin/system/restart');
    return response.data;
  },

  checkSystemHealth: async () => {
    const response = await api.get('/admin/system/health');
    return response.data;
  },

  // Sauvegarde et restauration
  backupDatabase: async () => {
    const response = await api.post('/admin/backup');
    return response.data;
  },

  restoreDatabase: async (backupFile) => {
    const formData = new FormData();
    formData.append('backup', backupFile);
    const response = await api.post('/admin/restore', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Rapports
  generateReport: async (reportType, params = {}) => {
    const response = await api.post('/admin/reports', { type: reportType, ...params });
    return response.data;
  },

  // Paramètres système
  getSettings: async () => {
    const response = await api.get('/admin/settings');
    return response.data;
  },

  updateSettings: async (settings) => {
    const response = await api.put('/admin/settings', settings);
    return response.data;
  }
};

export default {
  auth: authAPI,
  secretary: secretaryAPI,
  cashier: cashierAPI,
  nurse: nurseAPI,
  doctor: doctorAPI,
  lab: labAPI,
  pharmacy: pharmacyAPI,
  visit: visitAPI,
  hospitalisation: hospitalisationAPI,
  patientMedical: patientMedicalAPI,
  admin: adminAPI
};