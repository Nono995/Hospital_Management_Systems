-- =====================================================
-- Script de Correction Rapide de la Base de Données
-- =====================================================

USE hospital_db;

-- 1. Corriger les lits orphelins
UPDATE beds SET status = 'free'
WHERE status = 'occupied'
AND NOT EXISTS (
    SELECT 1 FROM hospitalisations h
    WHERE h.bed_id = beds.id AND h.status = 'active'
);

-- 2. Synchroniser les statuts de visite
UPDATE visits v
SET status = 'hospitalised'
WHERE EXISTS (
    SELECT 1 FROM hospitalisations h
    WHERE h.visit_id = v.id AND h.status = 'active'
)
AND status != 'hospitalised';

-- 3. Créer les factures manquantes avec numéro unique
INSERT INTO hospitalisation_bills (hospitalisation_id, bill_number, total_amount, status)
SELECT 
    h.id,
    CONCAT('HOSP-', YEAR(NOW()), '-', LPAD(h.id, 6, '0')),
    0.00,
    'pending'
FROM hospitalisations h
WHERE NOT EXISTS (
    SELECT 1 FROM hospitalisation_bills hb
    WHERE hb.hospitalisation_id = h.id
);

-- 4. Recalculer les totaux des factures
UPDATE hospitalisation_bills hb
SET total_amount = (
    SELECT COALESCE(SUM(total_price), 0)
    FROM hospitalisation_bill_items hbi
    WHERE hbi.bill_id = hb.id
);

-- 5. Marquer les tests labo comme payés si la visite est payée
UPDATE lab_tests lt
SET is_paid = TRUE
WHERE EXISTS (
    SELECT 1 FROM visits v
    JOIN payments p ON v.id = p.visit_id
    WHERE v.id = lt.visit_id AND p.status = 'completed'
)
AND (is_paid = FALSE OR is_paid IS NULL);

-- 6. Réinitialiser les mots de passe des anciens utilisateurs
-- Mot de passe par défaut: "12345" pour tous
UPDATE users 
SET password_hash = 'pbkdf2:sha256:260000$QYqtCMQR0iMzR7NK$c4af5c93dc1c4d55e01870c2bca8a30c4b40c394273a72279e474538c3c1c057'
WHERE id IN (1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13);

-- 7. Nettoyer les sessions expirées
DELETE FROM user_sessions WHERE expires_at < NOW();

-- 8. Rapport final
SELECT 'Base de données corrigée avec succès!' as Status;
SELECT 'Mot de passe réinitialisé: 12345 pour tous les utilisateurs' as Info;

SELECT 
    'Patients' as Entite,
    COUNT(*) as Total
FROM patients
UNION ALL
SELECT 'Visites', COUNT(*) FROM visits
UNION ALL
SELECT 'Hospitalisations actives', COUNT(*) FROM hospitalisations WHERE status = 'active'
UNION ALL
SELECT 'Lits libres', COUNT(*) FROM beds WHERE status = 'free'
UNION ALL
SELECT 'Lits occupés', COUNT(*) FROM beds WHERE status = 'occupied'
UNION ALL
SELECT 'Paiements', COUNT(*) FROM payments WHERE status = 'completed'
UNION ALL
SELECT 'Consultations', COUNT(*) FROM consultations
UNION ALL
SELECT 'Tests labo', COUNT(*) FROM lab_tests
UNION ALL
SELECT 'Prescriptions', COUNT(*) FROM prescriptions;
