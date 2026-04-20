-- Modifier les options de la colonne scheduled_by
ALTER TABLE medical_appointments
MODIFY COLUMN scheduled_by BIGINT(20) UNSIGNED NULL;