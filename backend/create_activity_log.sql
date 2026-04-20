-- Création de la table activity_log si elle n'existe pas
CREATE TABLE IF NOT EXISTS activity_log (
    id INT PRIMARY KEY AUTO_INCREMENT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    user_id INT NULL, -- Optionnel maintenant
    action VARCHAR(255) NOT NULL,
    level VARCHAR(20) DEFAULT 'info',
    category VARCHAR(50),
    details JSON,
    INDEX idx_user (user_id),
    CONSTRAINT fk_user_id 
        FOREIGN KEY (user_id) 
        REFERENCES users(id)
        ON DELETE SET NULL
);