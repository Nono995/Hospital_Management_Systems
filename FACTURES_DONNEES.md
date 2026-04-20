# Documentation des données de facturation

## 📋 **Structure des données mises à jour**

### **1. Facture d'hospitalisation**

#### **Données patient :**
```javascript
{
  patientName: string,           // Nom du patient
  patientNumber: string,         // Numéro unique du patient
  patientAge: number,           // Âge calculé
  service: string,              // Service d'hospitalisation
  admissionDate: datetime,      // Date d'admission
  dischargeDate: datetime,      // Date de sortie (si applicable)
  doctorName: string,           // Nom du médecin responsable
  roomName: string,             // Nom de la chambre
  bedNumber: string             // Numéro du lit
}
```

#### **Données de facturation :**
```javascript
{
  bill: {
    id: number,                 // ID de la facture
    total_amount: decimal,      // Montant total
    status: enum,               // 'pending', 'partially_paid', 'paid'
    created_at: datetime,       // Date de création
    updated_at: datetime        // Dernière mise à jour
  },
  services: [
    {
      id: number,               // ID du service
      service_type: enum,       // 'room_day', 'medical_act', 'consultation', etc.
      service_name: string,     // Nom du service
      description: string,      // Description détaillée
      quantity: number,         // Quantité
      unit_price: decimal,      // Prix unitaire
      total_price: decimal,     // Prix total (quantity × unit_price)
      created_at: datetime      // Date d'ajout du service
    }
  ]
}
```

#### **Types de services :**
- `room_day` : Frais de chambre par jour
- `medical_act` : Acte médical
- `consultation` : Consultation spécialisée
- `nursing_care` : Soins infirmiers
- `lab_test` : Examen de laboratoire
- `medication` : Médicament
- `other` : Autre service

### **2. Reçu de paiement**

#### **Données patient :**
```javascript
{
  name: string,                 // Nom du patient
  patientNumber: string,        // Numéro du patient
  serviceName: string,          // Nom du service consulté
  price: decimal,               // Prix du service
  visitDate: datetime,          // Date de la visite
  createdAt: datetime          // Date de création de la visite
}
```

#### **Données de paiement :**
```javascript
{
  id: number,                   // ID du paiement
  amount: decimal,              // Montant payé
  payerName: string,            // Nom du payeur
  paymentMethod: string,        // Mode de paiement ('Espèces', 'Carte', etc.)
  cashierName: string,          // Nom du caissier
  paymentDate: datetime         // Date et heure du paiement
}
```

### **3. Ordonnance médicale**

#### **Données patient :**
```javascript
{
  name: string,                 // Nom du patient
  patientNumber: string,        // Numéro du patient
  age: number,                  // Âge
  gender: enum,                 // 'male', 'female', 'other'
  bloodGroup: string,           // Groupe sanguin
  patientAge: number           // Âge calculé
}
```

#### **Données prescription :**
```javascript
{
  id: number,                   // ID de la prescription
  prescriptionText: text,       // Texte de la prescription
  notes: text,                  // Notes du médecin
  status: enum,                 // 'pending', 'dispensed', 'unavailable'
  createdAt: datetime,          // Date de création
  doctorName: string,           // Nom du médecin prescripteur
  speciality: string            // Spécialité du médecin
}
```

## 🔄 **Calculs automatiques**

### **Durée d'hospitalisation :**
```javascript
const calculateDaysCount = () => {
  const admission = new Date(hospitalisation.admissionDate);
  const discharge = hospitalisation.dischargeDate ? 
    new Date(hospitalisation.dischargeDate) : new Date();
  const diffTime = Math.abs(discharge - admission);
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};
```

### **Frais de chambre :**
```javascript
const getRoomCharges = () => {
  return services.filter(service => service.service_type === 'room_day')
                .reduce((sum, service) => sum + (service.total_price || 0), 0);
};
```

### **Total facture :**
```javascript
const calculateTotal = () => {
  if (billData && billData.total_amount) {
    return billData.total_amount; // Utilise le total calculé côté serveur
  }
  // Fallback: calculer à partir des services
  return services.reduce((sum, service) => sum + (service.total_price || 0), 0);
};
```

## 📊 **Sources des données**

### **APIs utilisées :**

1. **Hospitalisation :**
   - `GET /api/hospitalisations/{id}/bill` → Données de facturation
   - `GET /api/hospitalisations/{id}/services` → Liste des services

2. **Paiements :**
   - `POST /api/cashier/validate-payment` → Validation de paiement
   - `GET /api/cashier/payments-history` → Historique

3. **Prescriptions :**
   - `GET /api/prescriptions/{id}` → Détails prescription
   - `GET /api/patients/{id}` → Informations patient

### **Tables de base de données :**

1. **hospitalisation_bills** : Factures d'hospitalisation
2. **hospitalisation_bill_items** : Détails des services facturés
3. **hospitalisation_payments** : Paiements effectués
4. **patients** : Informations patients
5. **prescriptions** : Ordonnances médicales
6. **users** : Médecins et personnel
7. **services** : Catalogue des services
8. **hospitalisation_services** : Services spécifiques à l'hospitalisation

## 🎨 **Formatage des données**

### **Devises :**
```javascript
const formatCurrency = (amount) => {
  return (amount || 0).toLocaleString() + ' FCFA';
};
```

### **Dates :**
```javascript
// Format français
new Date(date).toLocaleDateString('fr-FR')

// Format avec heure
new Date(date).toLocaleDateString('fr-FR', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit'
})
```

### **Statuts :**
```javascript
const translateStatus = (status) => {
  const translations = {
    'pending': 'En attente',
    'partially_paid': 'Partiellement payée',
    'paid': 'Payée',
    'completed': 'Terminé',
    'cancelled': 'Annulé'
  };
  return translations[status] || status;
};
```

## ✅ **Validation des données**

Toutes les données sont maintenant synchronisées avec :
- ✅ Structure de la base de données MySQL
- ✅ APIs backend existantes
- ✅ Format des réponses JSON
- ✅ Calculs automatiques côté serveur
- ✅ Gestion des erreurs et valeurs nulles

Les factures reflètent maintenant fidèlement les données réelles du système hospitalier.
