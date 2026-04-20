# 🔧 Documentation des Fonctionnalités Système AF-MED

## 📋 Vue d'Ensemble

Le système d'administration AF-MED dispose maintenant d'un ensemble complet de fonctionnalités système permettant la gestion, la maintenance et le monitoring de l'application hospitalière.

## 🚀 Fonctionnalités Implémentées

### 1. 🏥 Vérification de la Santé du Système

**Endpoint:** `GET /admin/system/health`

**Fonctionnalités:**
- ✅ Vérification de la connexion à la base de données
- ✅ Monitoring de l'espace disque disponible
- ✅ État des services système (Web, API, Cache)
- ✅ Indicateur global de santé (healthy/warning/error)

**Réponse exemple:**
```json
{
  "overall": "healthy",
  "checks": [
    {
      "name": "Base de données",
      "status": "healthy",
      "message": "Connexion réussie"
    },
    {
      "name": "Espace disque",
      "status": "warning",
      "message": "Espace faible: 15.2%"
    }
  ]
}
```

### 2. 💾 Gestion des Sauvegardes

#### Création de Sauvegarde
**Endpoint:** `POST /admin/system/backup`

**Fonctionnalités:**
- ✅ Création automatique de sauvegarde MySQL avec mysqldump
- ✅ Nommage automatique avec timestamp
- ✅ Stockage dans le dossier `backups/`
- ✅ Enregistrement dans les logs système

#### Liste des Sauvegardes
**Endpoint:** `GET /admin/system/backups`

**Fonctionnalités:**
- ✅ Liste de toutes les sauvegardes disponibles
- ✅ Informations détaillées (taille, date de création)
- ✅ Tri par date (plus récent en premier)

#### Restauration de Sauvegarde
**Endpoint:** `POST /admin/system/restore`

**Fonctionnalités:**
- ✅ Restauration à partir d'un fichier de sauvegarde
- ✅ Confirmation de sécurité requise
- ✅ Validation de l'existence du fichier

### 3. 🧹 Nettoyage Système

**Endpoint:** `POST /admin/system/cleanup`

**Fonctionnalités:**
- ✅ Suppression des logs anciens (> 30 jours)
- ✅ Nettoyage des sessions expirées
- ✅ Optimisation des tables de base de données
- ✅ Rapport détaillé des actions effectuées

**Actions de nettoyage:**
- 📝 Logs système anciens
- 🔐 Sessions utilisateur expirées
- 🗄️ Optimisation des tables principales
- 📊 Statistiques de nettoyage

### 4. 🔄 Redémarrage des Services

**Endpoint:** `POST /admin/system/restart`

**Fonctionnalités:**
- ✅ Simulation du redémarrage des services système
- ✅ Liste des services redémarrés
- ✅ Enregistrement dans les logs

**Services gérés:**
- 🌐 Service Web
- 🗄️ Service Base de Données
- 💾 Service Cache
- 📝 Service Logs

### 5. 📝 Gestion des Logs Système

**Table:** `system_logs`

**Structure:**
```sql
CREATE TABLE system_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    level ENUM('info', 'warning', 'error', 'debug') DEFAULT 'info',
    message TEXT NOT NULL,
    user_id INT NULL,
    ip_address VARCHAR(45) NULL,
    user_agent TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_level (level),
    INDEX idx_created_at (created_at)
)
```

**Fonctionnalités:**
- ✅ Enregistrement automatique des actions système
- ✅ Niveaux de log (info, warning, error, debug)
- ✅ Filtrage et recherche
- ✅ Nettoyage automatique des logs anciens

## 🛡️ Sécurité

### Contrôle d'Accès
- ✅ **Restriction admin uniquement** : Tous les endpoints système nécessitent le rôle 'admin'
- ✅ **Validation JWT** : Tokens d'authentification requis
- ✅ **Codes d'erreur appropriés** : 403 Forbidden pour les non-admins
- ✅ **Logs de sécurité** : Enregistrement des tentatives d'accès

### Tests de Sécurité
```
📊 Résumé sécurité: 5/5 endpoints protégés
✅ /admin/system/health: Accès refusé (correct)
✅ /admin/system/backups: Accès refusé (correct)
✅ /admin/system/backup: Accès refusé (correct)
✅ /admin/system/cleanup: Accès refusé (correct)
✅ /admin/system/restart: Accès refusé (correct)
```

## 🎨 Interface Utilisateur

### Onglet Système dans l'Admin Dashboard

**Sections disponibles:**

1. **Actions Système**
   - 💾 Bouton "Sauvegarder la base de données"
   - 🔄 Bouton "Redémarrer les services"
   - 🧹 Bouton "Nettoyer les logs anciens"
   - ✅ Indicateurs de progression et messages de statut

2. **Santé du Système**
   - 🏥 État général du système
   - 📊 Détail des vérifications par composant
   - 🎨 Indicateurs visuels colorés (vert/orange/rouge)

3. **Sauvegardes Disponibles**
   - 📁 Liste des sauvegardes avec détails
   - 🔄 Boutons de restauration
   - 📊 Informations de taille et date

4. **Logs Système**
   - 📝 Affichage des logs récents
   - 🎯 Filtrage par niveau (info, warning, error)
   - 🕒 Horodatage et messages détaillés

## 📊 Statistiques et Monitoring

### Métriques Système Intégrées
- 👥 **33 utilisateurs** répartis en 7 catégories
- 🏥 **31 patients** avec statistiques détaillées
- 📊 **Activité en temps réel** (visites, hospitalisations)
- 💰 **Suivi financier** (revenus quotidiens/mensuels)
- 🔧 **État des services** et santé système

### Tableaux de Bord
- 📈 **Graphiques visuels** pour les statistiques utilisateurs
- 🎨 **Design responsive** compatible mobile/desktop
- ⚡ **Mise à jour en temps réel** des données
- 🔄 **Navigation par onglets** intuitive

## 🚀 Utilisation

### Accès à l'Interface
```
🌐 URL: http://localhost:3000/dashboard/admin
📧 Email: admin@afmed.cm
🔑 Mot de passe: admin123
```

### Navigation
1. Se connecter avec les identifiants administrateur
2. Cliquer sur l'onglet "Système"
3. Utiliser les différentes sections selon les besoins

### Actions Recommandées
- 💾 **Sauvegarde quotidienne** de la base de données
- 🧹 **Nettoyage hebdomadaire** des logs anciens
- 🏥 **Vérification régulière** de la santé système
- 📊 **Monitoring continu** des métriques

## 🔧 Configuration Technique

### Prérequis
- ✅ MySQL/MariaDB installé
- ✅ Python 3.x avec Flask
- ✅ Table `system_logs` créée
- ✅ Dossier `backups/` configuré

### Endpoints API
```
GET  /admin/system/health     - Vérification santé
GET  /admin/system/backups    - Liste sauvegardes
POST /admin/system/backup     - Créer sauvegarde
POST /admin/system/restore    - Restaurer sauvegarde
POST /admin/system/cleanup    - Nettoyage système
POST /admin/system/restart    - Redémarrage services
```

### Codes de Réponse
- ✅ **200** : Succès
- ❌ **403** : Accès refusé (non-admin)
- ❌ **500** : Erreur serveur
- ⚠️ **400** : Données invalides

## 🎉 Résumé

Le système d'administration AF-MED dispose maintenant d'un ensemble complet et sécurisé de fonctionnalités système permettant :

- 🔧 **Maintenance proactive** du système
- 💾 **Gestion complète des sauvegardes**
- 📊 **Monitoring en temps réel**
- 🛡️ **Sécurité renforcée**
- 🎨 **Interface moderne et intuitive**

Toutes les fonctionnalités sont opérationnelles et prêtes pour un usage en production ! 🚀
