-- Migration pour ajouter les tables de paramètres utilisateur
-- Date: 2024-01-18

-- Table pour les paramètres utilisateur
CREATE TABLE IF NOT EXISTS user_settings (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    theme VARCHAR(20) DEFAULT 'light',
    language VARCHAR(10) DEFAULT 'fr',
    timezone VARCHAR(50) DEFAULT 'Africa/Kinshasa',
    email_notifications BOOLEAN DEFAULT TRUE,
    push_notifications BOOLEAN DEFAULT TRUE,
    sound_notifications BOOLEAN DEFAULT FALSE,
    notification_preferences JSON,
    phone_number VARCHAR(20),
    department VARCHAR(100),
    specialization VARCHAR(100),
    license_number VARCHAR(50),
    working_hours JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_settings (user_id)
);

-- Table pour les préférences de notification par catégorie
CREATE TABLE IF NOT EXISTS notification_preferences (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    category VARCHAR(50) NOT NULL,
    email_enabled BOOLEAN DEFAULT TRUE,
    push_enabled BOOLEAN DEFAULT TRUE,
    sound_enabled BOOLEAN DEFAULT FALSE,
    priority_threshold INT DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_category (user_id, category)
);

-- Insérer des préférences de notification par défaut pour les utilisateurs existants
INSERT IGNORE INTO notification_preferences (user_id, category, email_enabled, push_enabled, sound_enabled, priority_threshold)
SELECT 
    u.id,
    'new_patient',
    TRUE,
    TRUE,
    FALSE,
    1
FROM users u
WHERE u.role = 'secretary';

INSERT IGNORE INTO notification_preferences (user_id, category, email_enabled, push_enabled, sound_enabled, priority_threshold)
SELECT 
    u.id,
    'payment_alert',
    TRUE,
    TRUE,
    FALSE,
    2
FROM users u
WHERE u.role = 'secretary';

INSERT IGNORE INTO notification_preferences (user_id, category, email_enabled, push_enabled, sound_enabled, priority_threshold)
SELECT 
    u.id,
    'urgency_alert',
    TRUE,
    TRUE,
    TRUE,
    3
FROM users u;

-- Insérer des paramètres par défaut pour les utilisateurs existants
INSERT IGNORE INTO user_settings (
    user_id, 
    theme, 
    language, 
    timezone, 
    email_notifications, 
    push_notifications, 
    sound_notifications,
    notification_preferences,
    working_hours
)
SELECT 
    id,
    'light',
    'fr',
    'Africa/Kinshasa',
    TRUE,
    TRUE,
    FALSE,
    '{"email": true, "push": true, "sound": false}',
    '{"start": "08:00", "end": "18:00", "days": [1,2,3,4,5]}'
FROM users
WHERE id NOT IN (SELECT user_id FROM user_settings);

-- Index pour améliorer les performances
CREATE INDEX idx_user_settings_user_id ON user_settings(user_id);
CREATE INDEX idx_notification_preferences_user_id ON notification_preferences(user_id);
CREATE INDEX idx_notification_preferences_category ON notification_preferences(category);
