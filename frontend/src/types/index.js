// Types et constantes pour l'application

// Rôles utilisateur
export const USER_ROLES = {
  ADMIN: 'admin',
  DOCTOR: 'doctor',
  NURSE: 'nurse',
  SECRETARY: 'secretary',
  CASHIER: 'cashier',
  LAB_TECH: 'labtech',
  LAB_TECHNICIAN: 'lab_technician',
  PHARMACIST: 'pharmacist',
  PATIENT: 'patient'
};

// Statuts des visites
export const VISIT_STATUS = {
  PENDING: 'pending',
  VITALS_TAKEN: 'vitals_taken',
  CONSULTED: 'consulted',
  HOSPITALISED: 'hospitalised',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled'
};

// Statuts des hospitalisations
export const HOSPITALISATION_STATUS = {
  ACTIVE: 'active',
  DISCHARGED: 'discharged'
};

// Statuts des lits
export const BED_STATUS = {
  FREE: 'free',
  OCCUPIED: 'occupied',
  MAINTENANCE: 'maintenance'
};

// Statuts des tests de laboratoire
export const LAB_TEST_STATUS = {
  PENDING: 'pending',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  VALIDATED: 'validated'
};

// Statuts des paiements
export const PAYMENT_STATUS = {
  PENDING: 'pending',
  PAID: 'paid',
  CANCELLED: 'cancelled'
};

// Types de notes de soins
export const CARE_NOTE_TYPES = {
  OBSERVATION: 'observation',
  MEDICATION: 'medication',
  PROCEDURE: 'procedure',
  VITAL_SIGNS: 'vital_signs',
  GENERAL: 'general'
};
