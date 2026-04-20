# Hosp_Ges_MVP - Système de Gestion Hospitalière

## Description
Af-MeD Hospital App est un système de gestion hospitalière MVP (Minimum Viable Product) développé avec une architecture full-stack moderne.

## Technologies
- **Frontend**: React.js, Tailwind CSS, Material Tailwind
- **Backend**: Flask (Python), JWT Authentication
- **Base de données**: MySQL
- **Autres**: Axios, React Router, React Icons

## Fonctionnalités
- Gestion multi-rôles (admin, secrétaire, caissier, infirmière, médecin, laborantin, pharmacien)
- Gestion des patients et visites
- Hospitalisations et gestion des lits
- Consultations médicales
- Facturation et paiements
- Laboratoire et pharmacie
- Paramètres vitaux

### Fonctionnalités d'impression
- 🧾 **Reçus de paiement** (impression automatique après validation)
- 📋 **Factures d'hospitalisation** (détaillées avec services et calculs automatiques)
- 📋 **Ordonnances médicales** (format professionnel)
- 🧪 **Résultats de laboratoire** (déjà implémenté)
- 📄 **Documents optimisés** pour impression A4

#### Données synchronisées avec le système :
- ✅ **Calculs automatiques** : Durée d'hospitalisation, totaux, frais de chambre
- ✅ **Données en temps réel** : Récupération directe depuis la base de données
- ✅ **Types de services** : Distinction entre frais de chambre et services médicaux
- ✅ **Statuts de paiement** : Affichage du statut de facturation
- ✅ **Informations complètes** : Patient, médecin, dates, montants

### Gestion des patients sortis
- 📋 **Affichage automatique** après validation de sortie d'hospitalisation
- 🎉 **Mise en évidence** du patient récemment sorti
- 📊 **Rapport détaillé** avec statistiques par service
- 🖨️ **Impression** de la liste et des rapports
- ⏰ **Données complètes** : dates, durées, résumés de sortie

### Design moderne et interface utilisateur
- 🎨 **Design moderne** : Interface repensée avec gradients et animations
- 📱 **Responsive** : Adaptation parfaite mobile, tablet et desktop
- ✨ **Animations fluides** : Transitions et effets hover professionnels
- 🎯 **UX optimisée** : Navigation intuitive et ergonomique
- 🌈 **Palette cohérente** : Couleurs thématiques par fonctionnalité
- ♿ **Accessibilité** : Conforme aux standards WCAG 2.1

## Installation

### Prérequis
- Node.js (v16+)
- Python (v3.8+)
- MySQL Server

### Configuration
1. Cloner le projet
2. Copier `backend/.env.example` vers `backend/.env`
3. Configurer les variables d'environnement dans `.env`
4. Créer la base de données MySQL avec `backend/schema.sql`

### Installation des dépendances
```bash
# Installation globale
npm run install-all

# Ou séparément
cd frontend && npm install
cd backend && pip install -r requirements.txt
```

### Correction des erreurs React (si nécessaire)
Si vous rencontrez des erreurs de hooks React ou de modules, exécutez :
```bash
# Erreur de modules (recommandé)
fix-module-error.bat

# Erreur de hooks React
fix-react-error.bat

# Linux/Mac
chmod +x fix-react-error.sh
./fix-react-error.sh
```

### Démarrage
```bash
# Démarrage simultané (recommandé)
npm run dev

# Ou séparément
npm run start-backend  # Port 5000
npm run start-frontend # Port 3000
```

## Sécurité
- Variables d'environnement pour les données sensibles
- JWT pour l'authentification
- Validation des entrées utilisateur
- Gestion des erreurs sécurisée

## Structure
```
├── frontend/          # Application React
├── backend/           # API Flask
├── backend/schema.sql # Structure de la base de données
└── README.md         # Documentation
```

## Dépannage

### Erreur "Invalid hook call"
Cette erreur indique un conflit de versions React. Solutions :
1. Exécuter le script de correction : `fix-react-error.bat` (Windows) ou `./fix-react-error.sh` (Linux/Mac)
2. Vérifier qu'il n'y a qu'une seule version de React installée
3. Supprimer `node_modules` et réinstaller les dépendances

### Erreur de connexion à la base de données
1. Vérifier que MySQL est démarré
2. Configurer les variables dans `backend/.env`
3. Exécuter le script `backend/schema.sql`

### Port déjà utilisé
- Frontend (3000) : `npx kill-port 3000`
- Backend (5000) : `npx kill-port 5000`
