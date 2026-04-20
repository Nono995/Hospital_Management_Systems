# Architecture de la Base de Données - Système Hospitalier

## 📊 Vue d'ensemble

Le système utilise **45 tables** organisées en **7 modules principaux** pour gérer l'ensemble des opérations hospitalières.

---

## 🔑 Tables Principales et Relations

### 1️⃣ **MODULE UTILISATEURS & AUTHENTIFICATION**

#### `users` (Table centrale)
- **Rôle**: Gère tous les utilisateurs du système
- **Colonnes clés**: `id`, `name`, `email`, `password_hash`, `role`
- **Rôles**: admin, secretary, cashier, nurse, doctor, labtech, pharmacist
- **Relations**: Référencée par presque toutes les tables (doctor_id, nurse_id, cashier_id, etc.)

#### `user_settings`
- **Rôle**: Paramètres personnalisés par utilisateur
- **Lien**: `user_id` → `users.id`
- **Données**: theme, language, notifications, working_hours

#### `user_sessions`
- **Rôle**: Gestion des sessions actives
- **Lien**: `user_id` → `users.id`

---

### 2️⃣ **MODULE PATIENTS & VISITES**

#### `patients`
- **Rôle**: Informations démographiques des patients
- **Colonnes clés**: `id`, `patient_number`, `name`, `date_of_birth`, `blood_group`
- **Relations**: Référencée par `visits`

#### `visits`
- **Rôle**: Chaque visite d'un patient à l'hôpital
- **Colonnes clés**: `id`, `patient_id`, `service_id`, `status`
- **Statuts possibles**:
  - `registered` → Patient enregistré, en attente de paiement
  - `paid` → Paiement effectué
  - `vitals_recorded` → Signes vitaux enregistrés
  - `with_doctor` → Chez le médecin
  - `consulted` → Consultation terminée
  - `lab_test` → En attente d'examens labo
  - `pharmacy` → En attente de pharmacie
  - `completed` → Visite terminée
  - `hospitalised` → Patient hospitalisé

**FLUX TYPIQUE D'UNE VISITE**:
```
registered → paid → vitals_recorded → with_doctor → consulted → [lab_test/pharmacy] → completed
```

#### `services`
- **Rôle**: Catalogue des services médicaux
- **Colonnes**: `id`, `name`, `description`, `price`
- **Exemples**: Consultation générale, Urgences, Radiographie

---

### 3️⃣ **MODULE HOSPITALISATION**

#### `hospitalisations`
- **Rôle**: Gestion des patients hospitalisés
- **Colonnes clés**: `id`, `visit_id`, `room_id`, `bed_id`, `doctor_id`, `status`
- **Liens**:
  - `visit_id` → `visits.id`
  - `room_id` → `rooms.id`
  - `bed_id` → `beds.id`
  - `doctor_id` → `users.id`

#### `rooms`
- **Rôle**: Chambres d'hospitalisation
- **Colonnes**: `id`, `name`, `service`, `capacity`, `price_per_day`, `category`
- **Catégories**: standard, vip, suite

#### `beds`
- **Rôle**: Lits dans les chambres
- **Colonnes**: `id`, `room_id`, `bed_number`, `status`
- **Statuts**: free, occupied, maintenance

#### `hospitalisation_bills`
- **Rôle**: Factures d'hospitalisation
- **Lien**: `hospitalisation_id` → `hospitalisations.id`
- **Calcul automatique**: Somme des `hospitalisation_bill_items`

#### `hospitalisation_bill_items`
- **Rôle**: Détails de facturation (chambres, services, actes)
- **Types**: room_day, medical_act, medication, lab_test

#### `care_notes`
- **Rôle**: Notes de soins pendant l'hospitalisation
- **Lien**: `hospitalisation_id` → `hospitalisations.id`

---

### 4️⃣ **MODULE SOINS INFIRMIERS**

#### `vital_signs`
- **Rôle**: Paramètres vitaux enregistrés par les infirmières
- **Colonnes**: `temperature`, `blood_pressure`, `heart_rate`, `weight`, `height`
- **Lien**: `visit_id` → `visits.id`

#### `preliminary_diagnoses`
- **Rôle**: Diagnostic préliminaire de l'infirmière avant le médecin
- **Colonnes**: `symptoms`, `preliminary_diagnosis`, `notes`
- **Liens**:
  - `visit_id` → `visits.id`
  - `nurse_id` → `users.id`
  - `doctor_id` → `users.id` (médecin assigné)

#### `nurse_assignments`
- **Rôle**: Affectation des infirmières aux patients hospitalisés
- **Colonnes**: `nurse_id`, `hospitalisation_id`, `shift` (morning/evening/night)

#### `nursing_followups`
- **Rôle**: Suivi infirmier détaillé
- **Colonnes**: `consciousness_level`, `pain_level`, `mobility_status`, `nutrition_status`

#### `nursing_tasks`
- **Rôle**: Tâches assignées aux infirmières
- **Types**: medication, vital_signs, care, observation

---

### 5️⃣ **MODULE CONSULTATIONS MÉDICALES**

#### `consultations`
- **Rôle**: Consultations médicales
- **Colonnes**: `visit_id`, `doctor_id`, `diagnosis`, `notes`
- **Lien**: `visit_id` → `visits.id`

#### `prescriptions`
- **Rôle**: Ordonnances médicales
- **Colonnes**: `visit_id`, `doctor_id`, `prescription_text`, `status`
- **Statuts**: pending, dispensed, unavailable

#### `prescription_items`
- **Rôle**: Détails des médicaments prescrits
- **Lien**: `prescription_id` → `prescriptions.id`

#### `medications`
- **Rôle**: Catalogue des médicaments
- **Colonnes**: `name`, `dosage`, `form`, `price`, `requires_prescription`

---

### 6️⃣ **MODULE LABORATOIRE**

#### `lab_tests`
- **Rôle**: Examens de laboratoire
- **Colonnes**: `visit_id`, `test_type_id`, `status`, `findings`, `conclusion`
- **Statuts**: pending, in_progress, paid, completed
- **Lien**: `test_type_id` → `lab_test_types.id`

#### `lab_test_types`
- **Rôle**: Types d'examens disponibles
- **Exemples**: NFS, Glycémie, Créatinine

#### `lab_test_payments`
- **Rôle**: Paiements des examens labo
- **Lien**: `lab_test_id` → `lab_tests.id`

---

### 7️⃣ **MODULE PAIEMENTS & FACTURATION**

#### `payments`
- **Rôle**: Paiements des consultations
- **Colonnes**: `visit_id`, `amount`, `cashier_id`, `invoice_number`, `status`
- **Lien**: `visit_id` → `visits.id`

#### `hospitalisation_payments`
- **Rôle**: Paiements des hospitalisations
- **Lien**: `bill_id` → `hospitalisation_bills.id`

#### `billing_settings`
- **Rôle**: Configuration de la facturation

#### `financial_reports`
- **Rôle**: Rapports financiers générés

---

## 🔄 Relations Critiques

### Flux Patient Complet

```
1. ENREGISTREMENT
   patients → visits (status: registered)
   
2. PAIEMENT
   visits → payments (status: completed)
   visits.status → paid
   
3. SOINS INFIRMIERS
   visits → vital_signs
   visits → preliminary_diagnoses
   visits.status → with_doctor
   
4. CONSULTATION
   visits → consultations
   visits → prescriptions
   visits → lab_tests
   visits.status → consulted
   
5. HOSPITALISATION (si nécessaire)
   visits → hospitalisations
   hospitalisations → hospitalisation_bills
   hospitalisation_bills → hospitalisation_bill_items
   visits.status → hospitalised
   
6. SORTIE
   hospitalisations.status → discharged
   beds.status → free
   visits.status → completed
```

---

## ⚠️ Points d'Attention

### Contraintes d'Intégrité

1. **Foreign Keys**: Toutes les relations utilisent des clés étrangères avec `ON DELETE CASCADE` ou `ON DELETE SET NULL`

2. **Statuts Cohérents**: 
   - Un lit `occupied` doit avoir une hospitalisation `active`
   - Une visite `paid` doit avoir un paiement `completed`

3. **Calculs Automatiques**:
   - `hospitalisation_bills.total_amount` = SUM(`hospitalisation_bill_items.total_price`)
   - Durée d'hospitalisation = `discharge_date` - `admission_date`

### Erreurs Communes à Éviter

1. **Erreur 1054**: Colonne manquante
   - Solution: Vérifier que toutes les colonnes existent dans la table

2. **Erreur 1452**: Violation de clé étrangère
   - Solution: S'assurer que l'ID référencé existe dans la table parente

3. **Erreur 1062**: Duplicate entry
   - Solution: Vérifier les contraintes UNIQUE (ex: `patient_number`, `invoice_number`)

---

## 🛠️ Maintenance

### Vérification de l'Intégrité

```sql
-- Vérifier les hospitalisations sans lit
SELECT * FROM hospitalisations h
LEFT JOIN beds b ON h.bed_id = b.id
WHERE b.id IS NULL;

-- Vérifier les lits occupés sans hospitalisation active
SELECT * FROM beds b
WHERE b.status = 'occupied'
AND NOT EXISTS (
    SELECT 1 FROM hospitalisations h
    WHERE h.bed_id = b.id AND h.status = 'active'
);

-- Vérifier les factures avec montant incorrect
SELECT hb.id, hb.total_amount,
       SUM(hbi.total_price) as calculated_total
FROM hospitalisation_bills hb
JOIN hospitalisation_bill_items hbi ON hb.id = hbi.bill_id
GROUP BY hb.id
HAVING hb.total_amount != calculated_total;
```

---

## 📈 Optimisations

### Index Recommandés

```sql
-- Index sur les colonnes fréquemment recherchées
CREATE INDEX idx_visits_status ON visits(status);
CREATE INDEX idx_visits_patient ON visits(patient_id);
CREATE INDEX idx_visits_created ON visits(created_at);
CREATE INDEX idx_hospitalisations_status ON hospitalisations(status);
CREATE INDEX idx_payments_status ON payments(status);
```

---

## 🔐 Sécurité

1. **Mots de passe**: Hashés avec `pbkdf2:sha256`
2. **JWT**: Tokens d'authentification avec expiration
3. **Rôles**: Contrôle d'accès basé sur les rôles (RBAC)
4. **Logs**: Table `activity_logs` pour l'audit

---

## 📝 Notes Importantes

- **Encodage**: UTF-8 (utf8mb4_unicode_ci)
- **Moteur**: InnoDB (support des transactions)
- **Timestamps**: Automatiques avec `DEFAULT current_timestamp()`
- **Soft Delete**: Pas implémenté, utiliser des statuts (ex: `status = 'cancelled'`)
