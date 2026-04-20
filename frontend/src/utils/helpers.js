// Fonctions utilitaires pour l'application

/**
 * Formate une date en format français
 * @param {string|Date} date - Date à formater
 * @returns {string} Date formatée
 */
export const formatDate = (date) => {
  if (!date) return '';
  const d = new Date(date);
  return d.toLocaleDateString('fr-FR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  });
};

/**
 * Formate une date et heure en format français
 * @param {string|Date} date - Date à formater
 * @returns {string} Date et heure formatées
 */
export const formatDateTime = (date) => {
  if (!date) return '';
  const d = new Date(date);
  return d.toLocaleDateString('fr-FR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
};

/**
 * Capitalise la première lettre d'une chaîne
 * @param {string} str - Chaîne à capitaliser
 * @returns {string} Chaîne capitalisée
 */
export const capitalize = (str) => {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

/**
 * Vérifie si un utilisateur a un rôle spécifique
 * @param {Object} user - Objet utilisateur
 * @param {string} role - Rôle à vérifier
 * @returns {boolean} True si l'utilisateur a le rôle
 */
export const hasRole = (user, role) => {
  if (!user || !user.role) return false;
  return user.role.toLowerCase() === role.toLowerCase();
};

/**
 * Récupère l'utilisateur connecté depuis le sessionStorage
 * @returns {Object|null} Utilisateur connecté ou null
 */
export const getCurrentUser = () => {
  try {
    const userStr = sessionStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  } catch (error) {
    console.error('Erreur lors de la récupération de l\'utilisateur:', error);
    return null;
  }
};

/**
 * Vérifie si l'utilisateur est connecté
 * @returns {boolean} True si connecté
 */
export const isAuthenticated = () => {
  const token = sessionStorage.getItem('token');
  const user = getCurrentUser();
  return !!(token && user);
};

/**
 * Formate un montant en euros
 * @param {number} amount - Montant à formater
 * @returns {string} Montant formaté
 */
export const formatCurrency = (amount) => {
  if (amount === null || amount === undefined) return '0,00 €';
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR'
  }).format(amount);
};

/**
 * Génère une couleur de statut
 * @param {string} status - Statut
 * @returns {string} Classe CSS de couleur
 */
export const getStatusColor = (status) => {
  const colors = {
    pending: 'text-yellow-600 bg-yellow-100',
    active: 'text-blue-600 bg-blue-100',
    completed: 'text-green-600 bg-green-100',
    cancelled: 'text-red-600 bg-red-100',
    discharged: 'text-gray-600 bg-gray-100',
    paid: 'text-green-600 bg-green-100',
    validated: 'text-green-600 bg-green-100'
  };
  return colors[status] || 'text-gray-600 bg-gray-100';
};

/**
 * Traduit un statut en français
 * @param {string} status - Statut en anglais
 * @returns {string} Statut en français
 */
export const translateStatus = (status) => {
  const translations = {
    pending: 'En attente',
    active: 'Actif',
    completed: 'Terminé',
    cancelled: 'Annulé',
    discharged: 'Sorti',
    paid: 'Payé',
    validated: 'Validé',
    in_progress: 'En cours',
    free: 'Libre',
    occupied: 'Occupé',
    maintenance: 'Maintenance'
  };
  return translations[status] || status;
};
