-- =====================================================
-- Script de Vérification et Correction de la Base de Données
-- =====================================================

USE hospital_db;

-- 1. VÉRIFIER LES TABLES MANQUANTES
-- =====================================================
SELECT 'Vérification des tables...' as Status;

SELECT 
    CASE 
        WHEN COUNT(*) >= 45 THEN 'OK: Toutes les tables sont présentes'
        ELSE CONCAT('ATTENTION: Seulement ', COUNT(*), ' tables sur 45')
    END as TableCheck
FROM information_schema.tables 
WHERE table_schema = 'hospital_db';

-- 2. CORRIGER LES LITS ORPHELINS
-- =====================================================
SELECT 'Correction des lits orphelins...' as Status;

UPDATE beds b
SET status = 'free'
WHERE status = 'occupied'
AND NOT EXISTS (
    SELECT 1 FROM hospitalisations h
    WHERE h.bed_id = b.id AND h.status = 'active'
);

-- 3. CORRIGER LES HOSPITALISATIONS SANS LIT
-- =====================================================
SELECT 'Vérification des hospitalisations...' as Status;

SELECT 
    h.id,
    h.visit_id,
    'Hospitalisation sans lit valide' as Issue
FROM hospitalisations h
LEFT JOIN beds b ON h.bed_id = b.id
WHERE b.id IS NULL;

-- 4. SYNCHRONISER LES STATUTS DE VISITE
-- =====================================================
SELECT 'Synchronisation des statuts...' as Status;

-- Mettre à jour les visites avec hospitalisation active
UPDATE visits v
SET status = 'hospitalised'
WHERE EXISTS (
    SELECT 1 FROM hospitalisations h
    WHERE h.visit_id = v.id AND h.status = 'active'
)
AND status != 'hospitalised';

-- 5. VÉRIFIER LES FACTURES D'HOSPITALISATION
-- =====================================================
SELECT 'Vérification des factures...' as Status;

-- Créer les factures manquantes
INSERT INTO hospitalisation_bills (hospitalisation_id, total_amount, status)
SELECT 
    h.id,
    0.00,
    'pending'
FROM hospitalisations h
WHERE NOT EXISTS (
    SELECT 1 FROM hospitalisation_bills hb
    WHERE hb.hospitalisation_id = h.id
);

-- 6. RECALCULER LES TOTAUX DES FACTURES
-- =====================================================
SELECT 'Recalcul des totaux...' as Status;

UPDATE hospitalisation_bills hb
SET total_amount = (
    SELECT COALESCE(SUM(total_price), 0)
    FROM hospitalisation_bill_items hbi
    WHERE hbi.bill_id = hb.id
);

-- 7. VÉRIFIER LES PAIEMENTS
-- =====================================================
SELECT 'Vérification des paiements...' as Status;

SELECT 
    v.id as visit_id,
    v.status,
    p.id as payment_id,
    p.status as payment_status,
    CASE 
        WHEN v.status = 'paid' AND p.id IS NULL THEN 'Visite payée sans paiement'
        WHEN v.status = 'registered' AND p.status = 'completed' THEN 'Paiement sans mise à jour visite'
        ELSE 'OK'
    END as Issue
FROM visits v
LEFT JOIN payments p ON v.id = p.visit_id
WHERE (v.status = 'paid' AND p.id IS NULL)
   OR (v.status = 'registered' AND p.status = 'completed');

-- 8. VÉRIFIER LES TESTS LABO
-- =====================================================
SELECT 'Vérification des tests labo...' as Status;

-- Marquer comme payés les tests des visites payées
UPDATE lab_tests lt
SET is_paid = TRUE
WHERE EXISTS (
    SELECT 1 FROM visits v
    JOIN payments p ON v.id = p.visit_id
    WHERE v.id = lt.visit_id 
    AND p.status = 'completed'
)
AND (is_paid = FALSE OR is_paid IS NULL);

-- 9. NETTOYER LES DONNÉES INVALIDES
-- =====================================================
SELECT 'Nettoyage des données...' as Status;

-- Supprimer les signes vitaux sans visite
DELETE FROM vital_signs
WHERE visit_id NOT IN (SELECT id FROM visits);

-- Supprimer les consultations sans visite
DELETE FROM consultations
WHERE visit_id NOT IN (SELECT id FROM visits);

-- 10. RAPPORT FINAL
-- =====================================================
SELECT '=== RAPPORT FINAL ===' as Status;

SELECT 
    'Patients' as Table_Name,
    COUNT(*) as Total_Records
FROM patients
UNION ALL
SELECT 'Visites', COUNT(*) FROM visits
UNION ALL
SELECT 'Hospitalisations', COUNT(*) FROM hospitalisations
UNION ALL
SELECT 'Chambres', COUNT(*) FROM rooms
UNION ALL
SELECT 'Lits', COUNT(*) FROM beds
UNION ALL
SELECT 'Lits libres', COUNT(*) FROM beds WHERE status = 'free'
UNION ALL
SELECT 'Lits occupés', COUNT(*) FROM beds WHERE status = 'occupied'
UNION ALL
SELECT 'Paiements', COUNT(*) FROM payments
UNION ALL
SELECT 'Consultations', COUNT(*) FROM consultations
UNION ALL
SELECT 'Tests labo', COUNT(*) FROM lab_tests
UNION ALL
SELECT 'Prescriptions', COUNT(*) FROM prescriptions;

-- Vérifier l'intégrité référentielle
SELECT 'Vérification intégrité référentielle...' as Status;

SELECT 
    TABLE_NAME,
    CONSTRAINT_NAME,
    REFERENCED_TABLE_NAME
FROM information_schema.KEY_COLUMN_USAGE
WHERE TABLE_SCHEMA = 'hospital_db'
AND REFERENCED_TABLE_NAME IS NOT NULL
ORDER BY TABLE_NAME;

SELECT 'Script terminé avec succès!' as Status;
