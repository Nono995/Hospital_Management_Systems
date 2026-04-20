# 🔧 Guide de Résolution - Problème CORS Médecins

## 🚨 Problème Identifié

**Erreur :** `Access to fetch at 'http://localhost:5000/users?role=doctor' from origin 'http://localhost:3000' has been blocked by CORS policy`

**Cause :** Le composant `AppointmentScheduler.js` utilisait un ancien endpoint inexistant à cause du cache du navigateur.

---

## ✅ Solutions Appliquées

### 1. **Correction de l'Endpoint Backend**
```javascript
// ❌ ANCIEN (inexistant)
GET http://localhost:5000/users?role=doctor

// ✅ NOUVEAU (corrigé)
GET http://localhost:5000/api/doctors/available
```

### 2. **Mise à Jour des Permissions Backend**
```python
# Avant (accès nurse uniquement)
if current_user['role'] != 'nurse':
    return jsonify({'message': 'Unauthorized'}), 403

# Après (accès nurse + secretary)
if current_user['role'] not in ['nurse', 'secretary']:
    return jsonify({'message': 'Unauthorized'}), 403
```

### 3. **Amélioration du Frontend**
- ✅ Utilisation de l'API centralisée `secretaryAPI`
- ✅ Gestion d'erreur robuste avec fallback
- ✅ Cache-busting pour éviter les problèmes de cache
- ✅ Logs détaillés pour le debugging

---

## 🛠️ Étapes de Résolution

### **Étape 1: Vider le Cache du Navigateur**
```bash
# Méthode 1: Raccourci clavier
Ctrl + Shift + R (Windows/Linux)
Cmd + Shift + R (Mac)

# Méthode 2: Outils développeur
F12 > Network > Disable cache
```

### **Étape 2: Redémarrer le Backend**
```bash
# Arrêter le backend (Ctrl+C)
cd backend
python app.py
```

### **Étape 3: Vérifier l'Authentification**
```javascript
// Dans la console du navigateur
console.log('Token:', sessionStorage.getItem('token'));
console.log('User:', JSON.parse(sessionStorage.getItem('user')));
```

### **Étape 4: Tester les Endpoints**
```javascript
// Test direct dans la console
const token = sessionStorage.getItem('token');
fetch('http://localhost:5000/api/doctors/available', {
    headers: { 'Authorization': `Bearer ${token}` }
})
.then(r => r.json())
.then(data => console.log('Médecins:', data));
```

---

## 🧪 Scripts de Test Disponibles

### **1. Diagnostic Complet**
```javascript
// Copier-coller dans la console
// Contenu du fichier: tests/debug-appointment-scheduler.js
debugAppointmentScheduler();
```

### **2. Vérification des Corrections**
```javascript
// Copier-coller dans la console
// Contenu du fichier: tests/fix-verification.js
verifyFixes();
```

### **3. Test Rapide**
```javascript
// Test rapide de l'endpoint
quickTest();
```

---

## 🔍 Diagnostic des Erreurs

### **Erreur CORS**
```
Access to fetch at 'http://localhost:5000/...' has been blocked by CORS policy
```
**Solutions :**
1. Redémarrer le backend
2. Vider le cache du navigateur
3. Vérifier que le backend est sur le port 5000

### **Erreur 403 Unauthorized**
```
{"message": "Unauthorized"}
```
**Solutions :**
1. Vérifier le rôle utilisateur (doit être 'secretary' ou 'nurse')
2. Se reconnecter si le token a expiré
3. Vérifier les permissions backend

### **Erreur 404 Not Found**
```
404 Not Found - The requested URL was not found
```
**Solutions :**
1. Vérifier que l'endpoint `/api/doctors/available` existe
2. Redémarrer le backend
3. Vérifier la configuration des routes

### **Erreur Network/Fetch Failed**
```
TypeError: Failed to fetch
```
**Solutions :**
1. Vérifier que le backend est démarré
2. Contrôler l'URL (http://localhost:5000)
3. Vérifier la connectivité réseau

---

## 📋 Checklist de Vérification

### **Backend**
- [ ] Backend démarré sur le port 5000
- [ ] Endpoint `/api/doctors/available` accessible
- [ ] Permissions correctes pour les secrétaires
- [ ] Base de données contient des médecins

### **Frontend**
- [ ] Cache du navigateur vidé
- [ ] Token d'authentification valide
- [ ] Utilisateur connecté avec le bon rôle
- [ ] Composant AppointmentScheduler mis à jour

### **Tests**
- [ ] Test de l'endpoint médecins réussi
- [ ] Interface Planning accessible
- [ ] Sélecteurs de médecins fonctionnels
- [ ] Création de rendez-vous possible

---

## 🚀 Actions Recommandées

### **Immédiat**
1. **Vider le cache** : `Ctrl + Shift + R`
2. **Tester l'endpoint** : Utiliser le script de vérification
3. **Naviguer vers Planning** : Vérifier que les médecins s'affichent

### **Si le problème persiste**
1. **Redémarrer complètement** :
   ```bash
   # Arrêter backend et frontend
   # Redémarrer backend
   cd backend && python app.py
   # Redémarrer frontend
   cd frontend && npm start
   ```

2. **Vérifier les logs** :
   - Console du navigateur (F12)
   - Terminal du backend
   - Erreurs réseau dans l'onglet Network

3. **Test manuel** :
   - Se connecter en tant que secrétaire
   - Aller dans Planning
   - Essayer de créer un rendez-vous

---

## 📞 Support Technique

### **Logs à Fournir**
1. **Console navigateur** : Erreurs JavaScript
2. **Terminal backend** : Erreurs Python/Flask
3. **Onglet Network** : Requêtes HTTP échouées

### **Informations Système**
- Navigateur et version
- Système d'exploitation
- Version Node.js et Python
- Port utilisé pour backend/frontend

### **Tests de Base**
```javascript
// À exécuter dans la console
console.log('URL actuelle:', window.location.href);
console.log('Token présent:', !!sessionStorage.getItem('token'));
console.log('Utilisateur:', JSON.parse(sessionStorage.getItem('user') || '{}'));

// Test de connectivité backend
fetch('http://localhost:5000/')
  .then(r => console.log('Backend accessible:', r.ok))
  .catch(e => console.log('Backend inaccessible:', e.message));
```

---

## ✅ Validation Finale

Une fois les corrections appliquées :

1. ✅ **Endpoint médecins** fonctionne
2. ✅ **Permissions** correctes pour secrétaires
3. ✅ **Interface Planning** charge les médecins
4. ✅ **Création de rendez-vous** possible
5. ✅ **Pas d'erreurs CORS** dans la console

**Status : 🎉 RÉSOLU**
