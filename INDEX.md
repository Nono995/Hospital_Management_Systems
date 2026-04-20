## INDEX du projet Hosp_Ges_MVP

### De quoi s’agit‑il ?
Application MVP de gestion hospitalière (multi‑rôles) couvrant patients, hospitalisations, consultations, laboratoire, pharmacie, facturation et tableaux de bord. Stack: Frontend React + Tailwind, Backend Flask (Python) avec JWT, base MySQL.

### Périmètre fonctionnel (extraits)
- Gestion des rôles: admin, secrétaire, caissier, infirmière, médecin, laborantin, pharmacien
- Patients, visites, hospitalisations, lits, consultations, ordonnances
- Laboratoire (prescriptions, résultats), pharmacie (dispensation, inventaire)
- Facturation, paiements, reçus et impressions A4
- Notifications, profils et paramètres utilisateur

### Démarrage rapide
- Lecture: [`README.md`](README.md)
- Backend: Flask (par défaut port 5000)
  - Démarrage Windows: [`backend/start_server.bat`](backend/start_server.bat)
  - Script principal: [`backend/app.py`](backend/app.py)
  - Dépendances: [`backend/requirements.txt`](backend/requirements.txt)
- Frontend: React (par défaut port 3000)
  - Scripts: voir [`frontend/package.json`](frontend/package.json)
  - Entrée: [`frontend/src/index.jsx`](frontend/src/index.jsx), [`frontend/src/App.jsx`](frontend/src/App.jsx)
- Démarrage combiné (voir README): `npm run dev` ou lancement séparé frontend/backend

### Architecture
- Frontend: [`frontend/`](frontend/)
  - Pages/sections par rôle dans [`frontend/src/components/`](frontend/src/components/)
    - Admin: `components/admin/`
    - Auth: `components/auth/`
    - Secrétaire: `components/secretary/`
    - Médecin: `components/doctor/`
    - Infirmière: `components/nurse/`
    - Laboratoire: `components/laboratory/`
    - Pharmacie: `components/pharmacy/`
    - Commun: `components/common/`
  - Services API: [`frontend/src/services/api.js`](frontend/src/services/api.js)
  - Config: [`frontend/src/config/constants.js`](frontend/src/config/constants.js)

- Backend: [`backend/`](backend/)
  - Application Flask: [`backend/app.py`](backend/app.py)
  - Config/env: [`backend/config.py`](backend/config.py)
  - Schéma BD: [`backend/schema.sql`](backend/schema.sql), SQL additionnels: [`backend/sql/`](backend/sql/)
  - Routes/Blueprints: [`backend/routes/`](backend/routes/)
    - Profils: `profile_routes.py`
    - Notifications: `notifications_routes.py`
    - Données médicales patient: `patient_medical_data.py`
  - Modules métier/API: p. ex. `appointment_apis.py`, `pharmacy_apis.py`, `admin_endpoints.py`
  - Outils & maintenance: nombreux scripts `fix_*`, `check_*`, `test_*`, `final_*`, `update_*`

### Tests et vérifications
- Backend inclut de nombreux scripts de test/validation (exemples):
  - `test_api_endpoints.py`, `test_complete_system.py`, `test_hospitalised_patients_endpoint.py`
  - Domaines: facturation, pharmacie, laboratoire, secrétaire, infirmière, médecin

### Impression et documents
- Reçus de paiement, factures d’hospitalisation, ordonnances, résultats de labo
- Frontend: composants d’impression (exemples):
  - `components/cashier/PaymentReceiptPrint.jsx`
  - `components/hospitalisation/HospitalisationBillPrint.jsx`
  - `components/doctor/PrescriptionPrint.jsx`
  - `components/laboratory/FicheLaboPrint.jsx`

### Sécurité et authentification
- JWT côté backend (Flask‑JWT‑Extended)
- Variables d’environnement (voir `README.md` et `backend/config.py`)

### Scripts utiles à la racine
- Démarrage/tests: `launch-project.bat`, `start_and_test.bat`
- Dépannage React: `fix-react-error.bat`, `fix-react-error.ps1`, `fix-react-error.sh`, `fix-module-error.*`
- Restauration BD: `restore-database.bat`, `restore_database.py`, `create-database.sql`

### Guides et documentation interne (sélection)
- Intégration/données réelles: `REAL_DATA_INTEGRATION*.md`
- CORS et auth: `SOLUTION_DEFINITIVE_CORS.md`, `SOLUTION_AUTH_FINALE.md`, `SOLUTION_SIMPLE_CORS.md`
- Espace médecin/secrétaire/labo/pharmacie: `DOCTOR_*`, `SECRETARY_*`, `LABORATORY_*`, `PHARMACY_*`
- Débogage/rapports correctifs: `CONSULTATIONS_ROUTE_FIX.md`, `CONSULTATION_400_ERROR_FIX.md`, `RESOLUTION_ERREURS_SERVEUR.md`

### Points d’entrée clés (liens rapides)
- Backend app: [`backend/app.py`](backend/app.py)
- Routes: [`backend/routes/`](backend/routes/)
- Schéma BD: [`backend/schema.sql`](backend/schema.sql)
- Frontend index: [`frontend/src/index.jsx`](frontend/src/index.jsx)
- Services API: [`frontend/src/services/api.js`](frontend/src/services/api.js)

### Résumé
Projet de gestion hospitalière complet (MVP) avec rôles multiples, couvrant le parcours patient, hospitalisations, consultations, laboratoire, pharmacie et facturation, basé sur Flask + MySQL côté serveur et React côté client, avec de nombreux scripts de validation et des guides pour faciliter l’intégration et le dépannage.


