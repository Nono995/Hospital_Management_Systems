-- Ajout de la colonne scheduled_by dans medical_appointments
ALTER TABLE medical_appointments
ADD COLUMN scheduled_by BIGINT(20) UNSIGNED AFTER doctor_id,
ADD CONSTRAINT fk_scheduled_by 
    FOREIGN KEY (scheduled_by) 
    REFERENCES users(id)
    ON DELETE SET NULL;