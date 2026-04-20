-- Mise à jour de la table activity_logs pour ajouter/renommer les colonnes manquantes
ALTER TABLE activity_logs
ADD COLUMN level VARCHAR(20) DEFAULT 'info' AFTER action,
ADD COLUMN category VARCHAR(50) AFTER level,
ADD COLUMN entity_type VARCHAR(50) AFTER category,
ADD COLUMN entity_id BIGINT(20) UNSIGNED AFTER entity_type;