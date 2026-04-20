// Test des nouveaux endpoints pour les détails patient
// À exécuter dans la console du navigateur

console.log('🧪 TEST DES NOUVEAUX ENDPOINTS PATIENT');
console.log('=====================================');

async function testPatientEndpoints() {
    const token = sessionStorage.getItem('token');
    if (!token) {
        console.log('❌ Token manquant - Connectez-vous d\'abord');
        return;
    }
    
    // Test avec un ID patient fictif (remplacez par un vrai ID)
    const patientId = 1; // Changez ceci par un ID patient réel
    
    console.log(`\n🔍 Test des endpoints pour le patient ID: ${patientId}`);
    
    // Test 1: Données médicales
    console.log('\n📋 Test 1: Récupération des données médicales...');
    try {
        const response = await fetch(`http://localhost:5000/api/secretary/patient/${patientId}/medical-details`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        
        if (response.ok) {
            const data = await response.json();
            console.log('✅ Données médicales récupérées:', data);
            
            if (data.medical_data) {
                console.log(`   📊 Signes vitaux: ${data.medical_data.vital_signs?.length || 0} entrées`);
                console.log(`   🩺 Consultations: ${data.medical_data.consultations?.length || 0} entrées`);
                console.log(`   💊 Prescriptions: ${data.medical_data.prescriptions?.length || 0} entrées`);
                console.log(`   🧪 Tests labo: ${data.medical_data.lab_tests?.length || 0} entrées`);
            }
        } else {
            console.log('❌ Erreur données médicales:', response.status, await response.text());
        }
    } catch (error) {
        console.log('❌ Erreur réseau données médicales:', error.message);
    }
    
    // Test 2: Données de paiement
    console.log('\n💰 Test 2: Récupération des données de paiement...');
    try {
        const response = await fetch(`http://localhost:5000/api/secretary/patient/${patientId}/payment-details`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        
        if (response.ok) {
            const data = await response.json();
            console.log('✅ Données de paiement récupérées:', data);
            
            if (data.payment_data) {
                console.log(`   💳 Paiements visites: ${data.payment_data.visit_payments?.length || 0} entrées`);
                console.log(`   🧪 Paiements labo: ${data.payment_data.lab_payments?.length || 0} entrées`);
                
                if (data.payment_data.summary) {
                    const summary = data.payment_data.summary;
                    console.log(`   📊 Total payé: ${summary.total_paid?.toLocaleString('fr-FR', { style: 'currency', currency: 'XAF' }) || '0 XAF'}`);
                    console.log(`   ⏳ En attente: ${summary.total_pending?.toLocaleString('fr-FR', { style: 'currency', currency: 'XAF' }) || '0 XAF'}`);
                }
            }
        } else {
            console.log('❌ Erreur données paiement:', response.status, await response.text());
        }
    } catch (error) {
        console.log('❌ Erreur réseau données paiement:', error.message);
    }
    
    console.log('\n🎉 Tests terminés !');
}

// Test de l'interface utilisateur
function testPatientModalUI() {
    console.log('\n🖥️ TEST DE L\'INTERFACE UTILISATEUR');
    console.log('==================================');
    
    // Vérifier si nous sommes sur la bonne page
    if (!window.location.href.includes('dashboard/secretary')) {
        console.log('❌ Veuillez naviguer vers la page de gestion des patients');
        return;
    }
    
    // Vérifier les éléments de l'interface
    const elements = {
        'Boutons Voir': document.querySelectorAll('button:contains("Voir")'),
        'Onglet Patients Admis': document.querySelector('button[onclick*="admitted"]'),
        'Table patients': document.querySelector('table'),
        'Boutons d\'action': document.querySelectorAll('button[title*="Voir détails"]')
    };
    
    console.log('\n🔍 Éléments interface trouvés:');
    Object.entries(elements).forEach(([name, element]) => {
        if (element && element.length !== undefined) {
            console.log(`   ${element.length > 0 ? '✅' : '❌'} ${name}: ${element.length} éléments`);
        } else {
            console.log(`   ${element ? '✅' : '❌'} ${name}`);
        }
    });
    
    // Chercher les boutons "Voir" avec le nouveau design
    const viewButtons = Array.from(document.querySelectorAll('button')).filter(btn => 
        btn.textContent.includes('Voir') && btn.classList.contains('bg-gradient-to-r')
    );
    
    console.log(`\n🎨 Boutons "Voir" avec nouveau design: ${viewButtons.length}`);
    
    if (viewButtons.length > 0) {
        console.log('✅ Nouveau design des boutons détecté !');
        console.log('💡 Cliquez sur un bouton "Voir" pour tester le modal avec onglets');
    } else {
        console.log('❌ Nouveau design des boutons non détecté');
    }
}

// Fonction pour simuler un clic sur un bouton "Voir"
function simulateViewClick() {
    console.log('\n🖱️ SIMULATION CLIC BOUTON VOIR');
    console.log('==============================');
    
    const viewButtons = Array.from(document.querySelectorAll('button')).filter(btn => 
        btn.textContent.includes('Voir')
    );
    
    if (viewButtons.length > 0) {
        console.log(`✅ ${viewButtons.length} bouton(s) "Voir" trouvé(s)`);
        console.log('🖱️ Simulation du clic sur le premier bouton...');
        
        viewButtons[0].click();
        
        // Attendre un peu puis vérifier le modal
        setTimeout(() => {
            const modal = document.querySelector('[class*="fixed inset-0"]');
            const tabs = document.querySelectorAll('button:contains("Informations"), button:contains("Médical"), button:contains("Paiement")');
            
            console.log(`   ${modal ? '✅' : '❌'} Modal ouvert`);
            console.log(`   ${tabs.length >= 3 ? '✅' : '❌'} Onglets détectés: ${tabs.length}`);
            
            if (modal && tabs.length >= 3) {
                console.log('🎉 Modal avec onglets fonctionnel !');
            }
        }, 1000);
    } else {
        console.log('❌ Aucun bouton "Voir" trouvé');
    }
}

// Export des fonctions
window.testPatientEndpoints = testPatientEndpoints;
window.testPatientModalUI = testPatientModalUI;
window.simulateViewClick = simulateViewClick;

console.log('\n📝 Commandes disponibles:');
console.log('• testPatientEndpoints() - Test des endpoints API');
console.log('• testPatientModalUI() - Test de l\'interface utilisateur');
console.log('• simulateViewClick() - Simuler un clic sur "Voir"');

// Auto-test si on est sur la bonne page
if (window.location.href.includes('dashboard/secretary')) {
    console.log('\n🚀 Auto-test de l\'interface dans 2 secondes...');
    setTimeout(() => {
        testPatientModalUI();
    }, 2000);
}
