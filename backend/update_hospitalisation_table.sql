-- Script pour ajouter les colonnes manquantes à la table hospitalisations

-- Vérifier et ajouter la colonne medical_condition
ALTER TABLE hospitalisations 
ADD COLUMN IF NOT EXISTS medical_condition TEXT;

-- Vérifier et ajouter la colonne special_instructions
ALTER TABLE hospitalisations 
ADD COLUMN IF NOT EXISTS special_instructions TEXT;

-- Vérifier et ajouter la colonne expected_duration
ALTER TABLE hospitalisations 
ADD COLUMN IF NOT EXISTS expected_duration INT;

-- Vérifier la structure de la table
DESCRIBE hospitalisations;
