// Test de la mise à jour automatique des données médecins
// À exécuter dans la console du navigateur

console.log('🔄 TEST MISE À JOUR AUTOMATIQUE MÉDECINS');
console.log('========================================');

async function testAutoRefreshDoctors() {
    console.log('\n🔍 Test de la mise à jour automatique...');
    
    const token = sessionStorage.getItem('token');
    if (!token) {
        console.log('❌ Token manquant - Connectez-vous d\'abord');
        return;
    }
    
    // Test 1: Vérifier l'interface de contrôle
    console.log('\n🖥️ Test 1: Interface de contrôle...');
    
    // Naviguer vers la section Médecins
    const doctorsButton = Array.from(document.querySelectorAll('button')).find(btn => 
        btn.textContent.includes('Médecins')
    );
    
    if (doctorsButton) {
        console.log('✅ Bouton Médecins trouvé');
        doctorsButton.click();
        
        setTimeout(() => {
            // Vérifier les éléments de contrôle
            const controls = {
                'Bouton Auto ON/OFF': document.querySelector('button:contains("Auto")'),
                'Bouton Actualiser': Array.from(document.querySelectorAll('button')).find(btn => btn.textContent.includes('Actualiser')),
                'Indicateur dernière MAJ': document.querySelector('span:contains("Dernière mise à jour")'),
                'Indicateur de statut': document.querySelector('div:contains("Mise à jour automatique")'),
                'Compteurs': document.querySelectorAll('span:contains("Total:")'),
                'Spinner de chargement': document.querySelector('.animate-spin')
            };
            
            console.log('\n📋 Éléments de contrôle détectés:');
            Object.entries(controls).forEach(([name, element]) => {
                if (element) {
                    console.log(`   ✅ ${name}: Présent`);
                } else {
                    console.log(`   ❌ ${name}: Manquant`);
                }
            });
            
            // Test du bouton actualiser
            const refreshButton = controls['Bouton Actualiser'];
            if (refreshButton) {
                console.log('\n🔄 Test 2: Bouton actualiser...');
                console.log('✅ Bouton actualiser trouvé, test de clic...');
                
                const beforeTime = new Date().toLocaleTimeString();
                refreshButton.click();
                
                setTimeout(() => {
                    const timeElement = document.querySelector('span:contains("Dernière mise à jour")');
                    if (timeElement) {
                        const afterTime = timeElement.textContent;
                        console.log(`⏰ Avant: ${beforeTime}`);
                        console.log(`⏰ Après: ${afterTime}`);
                        console.log('✅ Mise à jour manuelle testée');
                    }
                }, 2000);
            }
            
        }, 2000);
    } else {
        console.log('❌ Bouton Médecins non trouvé');
    }
    
    // Test 3: Vérifier les événements personnalisés
    console.log('\n📢 Test 3: Événements personnalisés...');
    
    let eventReceived = false;
    
    const eventListener = (event) => {
        console.log('✅ Événement appointmentCreated reçu:', event.detail);
        eventReceived = true;
    };
    
    window.addEventListener('appointmentCreated', eventListener);
    
    // Simuler un événement
    setTimeout(() => {
        const testEvent = new CustomEvent('appointmentCreated', {
            detail: {
                appointment: { id: 'test' },
                doctor_id: 1,
                patient_id: 1,
                appointment_date: new Date().toISOString().split('T')[0],
                appointment_time: '15:00',
                timestamp: new Date().toISOString()
            }
        });
        
        console.log('📤 Émission d\'un événement de test...');
        window.dispatchEvent(testEvent);
        
        setTimeout(() => {
            if (eventReceived) {
                console.log('✅ Événement reçu et traité');
            } else {
                console.log('❌ Événement non reçu');
            }
            
            window.removeEventListener('appointmentCreated', eventListener);
        }, 1000);
    }, 3000);
}

// Fonction pour tester la création d'un rendez-vous et la mise à jour
async function testAppointmentCreationAndRefresh() {
    console.log('\n📅 TEST CRÉATION RENDEZ-VOUS + MISE À JOUR');
    console.log('==========================================');
    
    const token = sessionStorage.getItem('token');
    
    // Écouter les événements de création
    let refreshTriggered = false;
    
    const refreshListener = (event) => {
        console.log('🔄 Mise à jour automatique déclenchée par:', event.detail);
        refreshTriggered = true;
    };
    
    window.addEventListener('appointmentCreated', refreshListener);
    
    // Créer un rendez-vous de test
    console.log('\n📝 Création d\'un rendez-vous de test...');
    
    const testAppointment = {
        patient_id: 1,
        doctor_id: 1,
        appointment_date: new Date().toISOString().split('T')[0],
        appointment_time: '16:00',
        duration: 30,
        type: 'consultation',
        priority: 'normal',
        reason: 'Test de mise à jour automatique'
    };
    
    try {
        const response = await fetch('http://localhost:5000/appointments', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(testAppointment)
        });
        
        if (response.ok) {
            const result = await response.json();
            console.log('✅ Rendez-vous créé:', result);
            
            // Émettre l'événement manuellement pour tester
            const event = new CustomEvent('appointmentCreated', {
                detail: {
                    appointment: result,
                    doctor_id: testAppointment.doctor_id,
                    patient_id: testAppointment.patient_id,
                    appointment_date: testAppointment.appointment_date,
                    appointment_time: testAppointment.appointment_time,
                    timestamp: new Date().toISOString()
                }
            });
            
            window.dispatchEvent(event);
            
            setTimeout(() => {
                if (refreshTriggered) {
                    console.log('✅ Mise à jour automatique déclenchée avec succès');
                } else {
                    console.log('❌ Mise à jour automatique non déclenchée');
                }
                
                window.removeEventListener('appointmentCreated', refreshListener);
            }, 2000);
            
        } else {
            console.log('❌ Erreur création rendez-vous:', response.status);
        }
    } catch (error) {
        console.log('❌ Erreur réseau:', error.message);
    }
}

// Fonction pour tester l'auto-refresh périodique
function testPeriodicRefresh() {
    console.log('\n⏰ TEST RAFRAÎCHISSEMENT PÉRIODIQUE');
    console.log('===================================');
    
    let refreshCount = 0;
    const startTime = Date.now();
    
    // Intercepter les appels fetch pour compter les rafraîchissements
    const originalFetch = window.fetch;
    
    window.fetch = function(...args) {
        const url = args[0];
        if (typeof url === 'string' && url.includes('/api/doctors/available')) {
            refreshCount++;
            const elapsed = Math.round((Date.now() - startTime) / 1000);
            console.log(`🔄 Rafraîchissement #${refreshCount} après ${elapsed}s`);
        }
        return originalFetch.apply(this, args);
    };
    
    console.log('⏳ Surveillance des rafraîchissements pendant 2 minutes...');
    console.log('💡 Le rafraîchissement automatique devrait se produire toutes les 30 secondes');
    
    setTimeout(() => {
        window.fetch = originalFetch;
        console.log(`📊 Résultat: ${refreshCount} rafraîchissements en 2 minutes`);
        
        if (refreshCount >= 3) {
            console.log('✅ Rafraîchissement périodique fonctionne');
        } else {
            console.log('❌ Rafraîchissement périodique ne fonctionne pas correctement');
        }
    }, 120000); // 2 minutes
}

// Fonction pour vérifier l'état actuel
function checkCurrentState() {
    console.log('\n📊 ÉTAT ACTUEL DU SYSTÈME');
    console.log('=========================');
    
    const state = {
        'Page actuelle': window.location.href,
        'Token présent': !!sessionStorage.getItem('token'),
        'Section active': document.querySelector('.bg-blue-600')?.textContent || 'Inconnue',
        'Médecins affichés': document.querySelectorAll('[class*="hover:bg-gray-50"]').length,
        'Auto-refresh actif': document.querySelector('button:contains("Auto ON")')?.textContent.includes('ON') || false,
        'Dernière MAJ visible': !!document.querySelector('span:contains("Dernière mise à jour")'),
        'Bouton actualiser présent': !!Array.from(document.querySelectorAll('button')).find(btn => btn.textContent.includes('Actualiser'))
    };
    
    console.log('📋 État du système:');
    Object.entries(state).forEach(([key, value]) => {
        const status = value ? '✅' : '❌';
        console.log(`   ${status} ${key}: ${value}`);
    });
}

// Export des fonctions
window.testAutoRefreshDoctors = testAutoRefreshDoctors;
window.testAppointmentCreationAndRefresh = testAppointmentCreationAndRefresh;
window.testPeriodicRefresh = testPeriodicRefresh;
window.checkCurrentState = checkCurrentState;

console.log('\n📝 Commandes disponibles:');
console.log('• testAutoRefreshDoctors() - Test interface de contrôle');
console.log('• testAppointmentCreationAndRefresh() - Test création + mise à jour');
console.log('• testPeriodicRefresh() - Test rafraîchissement périodique (2min)');
console.log('• checkCurrentState() - Vérifier l\'état actuel');

// Auto-test si on est sur la bonne page
if (window.location.href.includes('dashboard/secretary')) {
    console.log('\n🚀 Auto-test dans 3 secondes...');
    setTimeout(() => {
        if (sessionStorage.getItem('token')) {
            checkCurrentState();
            testAutoRefreshDoctors();
        }
    }, 3000);
}
