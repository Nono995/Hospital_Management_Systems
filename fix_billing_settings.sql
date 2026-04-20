USE hospital_db;

-- Ajouter les paramètres de facturation de l'hôpital
INSERT INTO billing_settings (setting_key, setting_value, description) VALUES
('hospital_name', 'Af-MeD Hospital', 'Nom de l\'hôpital'),
('hospital_address', 'Adresse de l\'hôpital', 'Adresse complète'),
('hospital_phone', '+237 XXX XXX XXX', 'Numéro de téléphone'),
('hospital_email', 'contact@afmed-hospital.com', 'Email de contact'),
('tax_rate', '0', 'Taux de taxe en %'),
('currency', 'XAF', 'Devise utilisée')
ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value);

SELECT 'Paramètres de facturation ajoutés avec succès!' as Status;
