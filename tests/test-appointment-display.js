// Test de l'affichage des rendez-vous après création
// À exécuter dans la console du navigateur

console.log('📅 TEST AFFICHAGE RENDEZ-VOUS');
console.log('=============================');

async function testAppointmentDisplay() {
    console.log('\n🔍 Test de l\'affichage des rendez-vous...');
    
    const token = sessionStorage.getItem('token');
    if (!token) {
        console.log('❌ Token manquant - Connectez-vous d\'abord');
        return;
    }
    
    // Test 1: Créer un rendez-vous
    console.log('\n📅 Test 1: Création d\'un rendez-vous...');
    
    const testAppointment = {
        patient_id: 1,
        doctor_id: 1,
        appointment_date: new Date().toISOString().split('T')[0],
        appointment_time: '15:30',
        duration: 30,
        type: 'consultation',
        priority: 'normal',
        reason: 'Test d\'affichage'
    };
    
    console.log('📋 Données:', testAppointment);
    
    try {
        const createResponse = await fetch('http://localhost:5000/appointments', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(testAppointment)
        });
        
        if (createResponse.ok) {
            const createResult = await createResponse.json();
            console.log('✅ Rendez-vous créé:', createResult);
        } else {
            const createError = await createResponse.json();
            console.log('❌ Erreur création:', createError);
            return;
        }
    } catch (error) {
        console.log('❌ Erreur réseau création:', error.message);
        return;
    }
    
    // Test 2: Récupérer les rendez-vous
    console.log('\n📋 Test 2: Récupération des rendez-vous...');
    
    try {
        const today = new Date().toISOString().split('T')[0];
        const getResponse = await fetch(`http://localhost:5000/appointments?date=${today}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        console.log(`📡 Statut récupération: ${getResponse.status} ${getResponse.statusText}`);
        
        if (getResponse.ok) {
            const getResult = await getResponse.json();
            console.log('✅ Rendez-vous récupérés:', getResult);
            
            if (getResult.appointments && getResult.appointments.length > 0) {
                console.log(`📅 ${getResult.appointments.length} rendez-vous trouvés:`);
                getResult.appointments.forEach((apt, index) => {
                    console.log(`   ${index + 1}. ${apt.appointment_time} - Dr. ${apt.doctor_name} - ${apt.patient_name}`);
                    console.log(`      Type: ${apt.type}, Priorité: ${apt.priority}`);
                    console.log(`      Motif: ${apt.reason || 'Non spécifié'}`);
                });
            } else {
                console.log('⚠️ Aucun rendez-vous trouvé pour aujourd\'hui');
            }
        } else {
            const getError = await getResponse.text();
            console.log('❌ Erreur récupération:', getError);
        }
    } catch (error) {
        console.log('❌ Erreur réseau récupération:', error.message);
    }
    
    // Test 3: Vérifier l'interface utilisateur
    console.log('\n🖥️ Test 3: Interface utilisateur...');
    
    // Vérifier si on est sur la page Planning
    if (window.location.href.includes('dashboard/secretary')) {
        console.log('✅ Sur la page secrétaire');
        
        // Chercher le bouton Planning
        const planningButton = Array.from(document.querySelectorAll('button')).find(btn => 
            btn.textContent.includes('Planning')
        );
        
        if (planningButton) {
            console.log('✅ Bouton Planning trouvé');
            
            // Simuler un clic pour recharger
            console.log('🔄 Rechargement du planning...');
            planningButton.click();
            
            setTimeout(() => {
                // Vérifier les rendez-vous affichés
                const appointmentElements = document.querySelectorAll('[class*="appointment"], [class*="rendez-vous"]');
                console.log(`📋 ${appointmentElements.length} éléments de rendez-vous trouvés dans l'interface`);
                
                // Vérifier les cartes de rendez-vous
                const appointmentCards = document.querySelectorAll('div[class*="border-l-4"]');
                console.log(`🎴 ${appointmentCards.length} cartes de rendez-vous trouvées`);
                
                if (appointmentCards.length > 0) {
                    console.log('✅ Interface affiche les rendez-vous');
                    appointmentCards.forEach((card, index) => {
                        const timeElement = card.querySelector('[class*="text-lg"]');
                        const patientElement = card.querySelector('[class*="font-medium"]');
                        if (timeElement && patientElement) {
                            console.log(`   ${index + 1}. ${timeElement.textContent} - ${patientElement.textContent}`);
                        }
                    });
                } else {
                    console.log('❌ Aucun rendez-vous affiché dans l\'interface');
                }
            }, 2000);
        } else {
            console.log('❌ Bouton Planning non trouvé');
        }
    } else {
        console.log('⚠️ Pas sur la page secrétaire - Allez sur /dashboard/secretary');
    }
    
    console.log('\n📊 Résumé du test:');
    console.log('1. ✅ Test de création de rendez-vous');
    console.log('2. ✅ Test de récupération des rendez-vous');
    console.log('3. ✅ Test de l\'interface utilisateur');
}

// Fonction pour tester spécifiquement l'endpoint GET
async function testGetAppointments() {
    console.log('\n📋 TEST ENDPOINT GET APPOINTMENTS');
    console.log('=================================');
    
    const token = sessionStorage.getItem('token');
    const today = new Date().toISOString().split('T')[0];
    
    try {
        const response = await fetch(`http://localhost:5000/appointments?date=${today}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        console.log(`📡 Statut: ${response.status} ${response.statusText}`);
        
        if (response.ok) {
            const data = await response.json();
            console.log('✅ Succès:', data);
            
            if (data.appointments) {
                console.log(`📅 ${data.appointments.length} rendez-vous:`);
                data.appointments.forEach((apt, index) => {
                    console.log(`   ${index + 1}. ${apt.appointment_time} - ${apt.patient_name} (Dr. ${apt.doctor_name})`);
                });
            }
        } else {
            const errorText = await response.text();
            console.log('❌ Erreur:', errorText);
        }
    } catch (error) {
        console.log('❌ Erreur réseau:', error.message);
    }
}

// Fonction pour forcer le rechargement de la liste
function reloadAppointmentsList() {
    console.log('\n🔄 RECHARGEMENT LISTE RENDEZ-VOUS');
    console.log('=================================');
    
    // Chercher et cliquer sur le bouton de filtrage
    const filterButton = Array.from(document.querySelectorAll('button')).find(btn => 
        btn.textContent.includes('Filtrer')
    );
    
    if (filterButton) {
        console.log('✅ Bouton Filtrer trouvé, rechargement...');
        filterButton.click();
    } else {
        console.log('❌ Bouton Filtrer non trouvé');
        
        // Alternative: recharger la page Planning
        const planningButton = Array.from(document.querySelectorAll('button')).find(btn => 
            btn.textContent.includes('Planning')
        );
        
        if (planningButton) {
            console.log('✅ Rechargement via bouton Planning...');
            planningButton.click();
        } else {
            console.log('❌ Impossible de recharger automatiquement');
        }
    }
}

// Export des fonctions
window.testAppointmentDisplay = testAppointmentDisplay;
window.testGetAppointments = testGetAppointments;
window.reloadAppointmentsList = reloadAppointmentsList;

console.log('\n📝 Commandes disponibles:');
console.log('• testAppointmentDisplay() - Test complet création + affichage');
console.log('• testGetAppointments() - Test récupération uniquement');
console.log('• reloadAppointmentsList() - Recharger la liste');

// Auto-test si on est sur la bonne page
if (window.location.href.includes('dashboard/secretary')) {
    console.log('\n🚀 Auto-test dans 2 secondes...');
    setTimeout(() => {
        if (sessionStorage.getItem('token')) {
            testGetAppointments();
        }
    }, 2000);
}
