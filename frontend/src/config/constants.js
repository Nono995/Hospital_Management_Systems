// Configuration et constantes de l'application

// URLs de l'API
export const API_CONFIG = {
  BASE_URL: process.env.REACT_APP_API_URL || 'http://localhost:5000',
  TIMEOUT: 10000,
  RETRY_ATTEMPTS: 3
};

// Configuration de l'authentification
export const AUTH_CONFIG = {
  TOKEN_KEY: 'token',
  USER_KEY: 'user',
  TOKEN_EXPIRY_BUFFER: 5 * 60 * 1000, // 5 minutes en millisecondes
};

// Routes de l'application
export const ROUTES = {
  LOGIN: '/login',
  REGISTER: '/register',
  DASHBOARD: '/dashboard',
  DASHBOARD_ADMIN: '/dashboard/admin',
  DASHBOARD_DOCTOR: '/dashboard/doctor',
  DASHBOARD_NURSE: '/dashboard/nurse',
  DASHBOARD_SECRETARY: '/dashboard/secretary',
  DASHBOARD_CASHIER: '/dashboard/cashier',
  DASHBOARD_LAB: '/dashboard/laboratory',
  DASHBOARD_PHARMACY: '/dashboard/pharmacy',
  DASHBOARD_PATIENT: '/dashboard/patient'
};

// Messages d'erreur
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Erreur de connexion au serveur',
  UNAUTHORIZED: 'Session expirée, veuillez vous reconnecter',
  FORBIDDEN: 'Accès non autorisé',
  NOT_FOUND: 'Ressource non trouvée',
  SERVER_ERROR: 'Erreur interne du serveur',
  VALIDATION_ERROR: 'Données invalides'
};

// Messages de succès
export const SUCCESS_MESSAGES = {
  LOGIN_SUCCESS: 'Connexion réussie',
  LOGOUT_SUCCESS: 'Déconnexion réussie',
  SAVE_SUCCESS: 'Données sauvegardées avec succès',
  UPDATE_SUCCESS: 'Mise à jour réussie',
  DELETE_SUCCESS: 'Suppression réussie'
};

// Configuration de pagination
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 10,
  PAGE_SIZE_OPTIONS: [5, 10, 20, 50]
};

// Configuration des notifications
export const NOTIFICATION_CONFIG = {
  DURATION: 5000,
  POSITION: 'top-right'
};
