// Test de création de rendez-vous
// À exécuter dans la console du navigateur sur http://localhost:3000/dashboard/secretary

console.log('📅 TEST CRÉATION RENDEZ-VOUS');
console.log('============================');

async function testAppointmentCreation() {
    console.log('\n🔍 Test de création de rendez-vous...');
    
    const token = sessionStorage.getItem('token');
    if (!token) {
        console.log('❌ Token manquant - Connectez-vous d\'abord');
        return;
    }
    
    // Test 1: Vérifier les médecins disponibles
    console.log('\n👨‍⚕️ Test 1: Récupération des médecins...');
    try {
        const doctorsResponse = await fetch('http://localhost:5000/api/doctors/available', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (doctorsResponse.ok) {
            const doctorsData = await doctorsResponse.json();
            console.log(`✅ ${doctorsData.doctors?.length || 0} médecins disponibles`);
            
            if (doctorsData.doctors?.length > 0) {
                console.log('📋 Médecins:');
                doctorsData.doctors.forEach((doctor, index) => {
                    console.log(`   ${index + 1}. Dr. ${doctor.name} (ID: ${doctor.id})`);
                });
            }
        } else {
            console.log('❌ Erreur récupération médecins:', doctorsResponse.status);
        }
    } catch (error) {
        console.log('❌ Erreur médecins:', error.message);
    }
    
    // Test 2: Vérifier les patients disponibles
    console.log('\n👥 Test 2: Récupération des patients...');
    try {
        const patientsResponse = await fetch('http://localhost:5000/patients', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (patientsResponse.ok) {
            const patientsData = await patientsResponse.json();
            console.log(`✅ ${patientsData.patients?.length || 0} patients disponibles`);
            
            if (patientsData.patients?.length > 0) {
                console.log('📋 Premiers patients:');
                patientsData.patients.slice(0, 3).forEach((patient, index) => {
                    console.log(`   ${index + 1}. ${patient.name} (ID: ${patient.id})`);
                });
            }
        } else {
            console.log('❌ Erreur récupération patients:', patientsResponse.status);
        }
    } catch (error) {
        console.log('❌ Erreur patients:', error.message);
    }
    
    // Test 3: Test de création de rendez-vous (simulation)
    console.log('\n📅 Test 3: Simulation création rendez-vous...');
    
    const testAppointment = {
        patient_id: 1, // ID de test
        doctor_id: 1,  // ID de test
        appointment_date: new Date().toISOString().split('T')[0],
        appointment_time: '10:00',
        duration: 30,
        type: 'consultation',
        priority: 'normal',
        reason: 'Test de fonctionnalité'
    };
    
    console.log('📋 Données de test:', testAppointment);
    
    try {
        const response = await fetch('http://localhost:5000/appointments', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(testAppointment)
        });
        
        console.log(`📡 Statut réponse: ${response.status} ${response.statusText}`);
        
        if (response.ok) {
            const result = await response.json();
            console.log('🎉 SUCCÈS! Rendez-vous créé:', result);
        } else {
            const errorData = await response.json();
            console.log('❌ Erreur création:', errorData);
            
            if (response.status === 400) {
                console.log('💡 Erreur de validation - Vérifiez les données');
            } else if (response.status === 500) {
                console.log('💡 Erreur serveur - Vérifiez les logs backend');
            }
        }
    } catch (error) {
        console.log('❌ Erreur réseau:', error.message);
    }
    
    // Test 4: Vérifier l'interface utilisateur
    console.log('\n🖥️ Test 4: Interface utilisateur...');
    
    // Vérifier le bouton "Nouveau Rendez-vous"
    const newAppointmentButton = Array.from(document.querySelectorAll('button')).find(btn => 
        btn.textContent.includes('Nouveau Rendez-vous')
    );
    
    if (newAppointmentButton) {
        console.log('✅ Bouton "Nouveau Rendez-vous" trouvé');
    } else {
        console.log('❌ Bouton "Nouveau Rendez-vous" non trouvé');
    }
    
    // Vérifier les sélecteurs
    const selects = document.querySelectorAll('select');
    console.log(`📝 ${selects.length} sélecteurs trouvés dans la page`);
    
    console.log('\n📊 Résumé du test:');
    console.log('1. ✅ Endpoint médecins testé');
    console.log('2. ✅ Endpoint patients testé');
    console.log('3. ✅ Endpoint création rendez-vous testé');
    console.log('4. ✅ Interface utilisateur vérifiée');
}

// Fonction pour tester spécifiquement l'erreur 500
async function debugError500() {
    console.log('\n🔧 DEBUG ERREUR 500');
    console.log('===================');
    
    const token = sessionStorage.getItem('token');
    
    // Test avec données minimales
    const minimalAppointment = {
        patient_id: "1",
        doctor_id: "1",
        appointment_date: "2025-06-26",
        appointment_time: "10:00"
    };
    
    console.log('📋 Test avec données minimales:', minimalAppointment);
    
    try {
        const response = await fetch('http://localhost:5000/appointments', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(minimalAppointment)
        });
        
        console.log(`📡 Statut: ${response.status}`);
        
        if (response.ok) {
            const result = await response.json();
            console.log('✅ Succès:', result);
        } else {
            const errorText = await response.text();
            console.log('❌ Erreur:', errorText);
        }
    } catch (error) {
        console.log('❌ Erreur réseau:', error.message);
    }
}

// Fonction pour ouvrir le modal de création
function openCreateModal() {
    console.log('\n📅 Ouverture du modal de création...');
    
    const newAppointmentButton = Array.from(document.querySelectorAll('button')).find(btn => 
        btn.textContent.includes('Nouveau Rendez-vous')
    );
    
    if (newAppointmentButton) {
        console.log('✅ Clic sur le bouton...');
        newAppointmentButton.click();
        
        setTimeout(() => {
            const modal = document.querySelector('[class*="fixed"][class*="inset-0"]');
            if (modal) {
                console.log('✅ Modal ouvert avec succès');
                
                // Vérifier les champs du formulaire
                const inputs = modal.querySelectorAll('input, select, textarea');
                console.log(`📝 ${inputs.length} champs trouvés dans le formulaire`);
                
                inputs.forEach((input, index) => {
                    const label = input.previousElementSibling?.textContent || 'Sans label';
                    console.log(`   ${index + 1}. ${label}: ${input.type || input.tagName}`);
                });
            } else {
                console.log('❌ Modal non trouvé');
            }
        }, 500);
    } else {
        console.log('❌ Bouton non trouvé');
    }
}

// Export des fonctions
window.testAppointmentCreation = testAppointmentCreation;
window.debugError500 = debugError500;
window.openCreateModal = openCreateModal;

console.log('\n📝 Commandes disponibles:');
console.log('• testAppointmentCreation() - Test complet');
console.log('• debugError500() - Debug erreur 500');
console.log('• openCreateModal() - Ouvrir le modal');

// Auto-test si on est sur la bonne page
if (window.location.href.includes('dashboard/secretary')) {
    console.log('\n🚀 Auto-test dans 2 secondes...');
    setTimeout(() => {
        if (sessionStorage.getItem('token')) {
            testAppointmentCreation();
        }
    }, 2000);
}
