-- Ajout des colonnes manquantes dans medical_appointments
ALTER TABLE medical_appointments 
ADD COLUMN IF NOT EXISTS appointment_date DATE NOT NULL,
ADD COLUMN IF NOT EXISTS appointment_time TIME NOT NULL,
ADD COLUMN IF NOT EXISTS duration INT DEFAULT 30,
ADD COLUMN IF NOT EXISTS type VARCHAR(50) DEFAULT 'consultation',
ADD COLUMN IF NOT EXISTS priority VARCHAR(20) DEFAULT 'normal',
ADD COLUMN IF NOT EXISTS reason TEXT,
ADD COLUMN IF NOT EXISTS notes TEXT;

-- Ajout des colonnes manquantes dans activity_log
ALTER TABLE activity_log
ADD COLUMN IF NOT EXISTS level VARCHAR(20) DEFAULT 'info',
ADD COLUMN IF NOT EXISTS category VARCHAR(50),
ADD COLUMN IF NOT EXISTS details JSON;