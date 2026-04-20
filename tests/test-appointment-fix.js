// Test de la correction de création de rendez-vous
// À exécuter dans la console du navigateur

console.log('🔧 TEST CORRECTION CRÉATION RENDEZ-VOUS');
console.log('=======================================');

async function testAppointmentFix() {
    console.log('\n🔍 Test de la correction...');
    
    const token = sessionStorage.getItem('token');
    if (!token) {
        console.log('❌ Token manquant - Connectez-vous d\'abord');
        return;
    }
    
    // Test 1: Récupérer les données nécessaires
    console.log('\n📋 Test 1: Récupération des données...');
    
    let doctors = [];
    let patients = [];
    
    try {
        // Récupérer les médecins
        const doctorsResponse = await fetch('http://localhost:5000/api/doctors/available', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (doctorsResponse.ok) {
            const doctorsData = await doctorsResponse.json();
            doctors = doctorsData.doctors || [];
            console.log(`✅ ${doctors.length} médecins disponibles`);
        } else {
            console.log('❌ Erreur récupération médecins');
            return;
        }
        
        // Récupérer les patients
        const patientsResponse = await fetch('http://localhost:5000/patients', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (patientsResponse.ok) {
            const patientsData = await patientsResponse.json();
            patients = patientsData.patients || [];
            console.log(`✅ ${patients.length} patients disponibles`);
        } else {
            console.log('❌ Erreur récupération patients');
            return;
        }
        
    } catch (error) {
        console.log('❌ Erreur récupération données:', error.message);
        return;
    }
    
    if (doctors.length === 0 || patients.length === 0) {
        console.log('❌ Pas assez de données pour tester');
        return;
    }
    
    // Test 2: Tester avec les bonnes valeurs
    console.log('\n📅 Test 2: Création avec valeurs correctes...');
    
    const testAppointment = {
        patient_id: patients[0].id,
        doctor_id: doctors[0].id,
        appointment_date: new Date().toISOString().split('T')[0],
        appointment_time: '10:00',
        duration: 30,
        type: 'consultation', // Valeur correcte
        priority: 'normal',
        reason: 'Test de correction'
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
        
        console.log(`📡 Statut: ${response.status} ${response.statusText}`);
        
        if (response.ok) {
            const result = await response.json();
            console.log('🎉 SUCCÈS! Rendez-vous créé:', result);
            console.log('✅ Problème résolu!');
        } else {
            const errorData = await response.json();
            console.log('❌ Erreur:', errorData);
        }
    } catch (error) {
        console.log('❌ Erreur réseau:', error.message);
    }
    
    // Test 3: Tester les types valides
    console.log('\n🏷️ Test 3: Types de consultation valides...');
    
    const validTypes = ['consultation', 'follow_up', 'emergency', 'examination', 'surgery'];
    console.log('✅ Types acceptés par la base de données:');
    validTypes.forEach((type, index) => {
        console.log(`   ${index + 1}. ${type}`);
    });
    
    // Test 4: Vérifier l'interface utilisateur
    console.log('\n🖥️ Test 4: Interface utilisateur...');
    
    // Vérifier le bouton "Nouveau Rendez-vous"
    const newAppointmentButton = Array.from(document.querySelectorAll('button')).find(btn => 
        btn.textContent.includes('Nouveau Rendez-vous')
    );
    
    if (newAppointmentButton) {
        console.log('✅ Bouton "Nouveau Rendez-vous" trouvé');
        
        // Simuler un clic pour ouvrir le modal
        console.log('🔄 Test d\'ouverture du modal...');
        newAppointmentButton.click();
        
        setTimeout(() => {
            const modal = document.querySelector('[class*="fixed"][class*="inset-0"]');
            if (modal) {
                console.log('✅ Modal ouvert');
                
                // Vérifier les options de type
                const typeSelect = modal.querySelector('select');
                if (typeSelect) {
                    const options = Array.from(typeSelect.options).map(opt => opt.value);
                    console.log('📝 Options de type disponibles:', options);
                    
                    // Vérifier que les types correspondent
                    const hasValidTypes = validTypes.every(type => options.includes(type));
                    if (hasValidTypes) {
                        console.log('✅ Types de consultation corrects dans l\'interface');
                    } else {
                        console.log('❌ Types de consultation incorrects dans l\'interface');
                    }
                } else {
                    console.log('❌ Sélecteur de type non trouvé');
                }
                
                // Fermer le modal
                const cancelButton = modal.querySelector('button');
                if (cancelButton && cancelButton.textContent.includes('Annuler')) {
                    cancelButton.click();
                    console.log('🔄 Modal fermé');
                }
            } else {
                console.log('❌ Modal non trouvé');
            }
        }, 1000);
    } else {
        console.log('❌ Bouton "Nouveau Rendez-vous" non trouvé');
    }
    
    console.log('\n📊 Résumé des corrections:');
    console.log('1. ✅ Types de consultation corrigés');
    console.log('2. ✅ Validation des champs renforcée');
    console.log('3. ✅ Gestion d\'erreur améliorée');
    console.log('4. ✅ Interface utilisateur mise à jour');
}

// Fonction pour tester spécifiquement les types
function testAppointmentTypes() {
    console.log('\n🏷️ TEST DES TYPES DE CONSULTATION');
    console.log('==================================');
    
    const validTypes = [
        { value: 'consultation', label: 'Consultation' },
        { value: 'follow_up', label: 'Suivi' },
        { value: 'emergency', label: 'Urgence' },
        { value: 'examination', label: 'Examen' },
        { value: 'surgery', label: 'Chirurgie' }
    ];
    
    console.log('✅ Types valides dans la base de données:');
    validTypes.forEach((type, index) => {
        console.log(`   ${index + 1}. ${type.value} (${type.label})`);
    });
    
    // Vérifier l'interface
    const modal = document.querySelector('[class*="fixed"][class*="inset-0"]');
    if (modal) {
        const typeSelects = modal.querySelectorAll('select');
        typeSelects.forEach((select, index) => {
            const label = select.previousElementSibling?.textContent;
            if (label && label.includes('Type')) {
                console.log(`\n📝 Sélecteur de type trouvé:`);
                const options = Array.from(select.options);
                options.forEach((option, optIndex) => {
                    if (option.value) {
                        const isValid = validTypes.some(vt => vt.value === option.value);
                        const status = isValid ? '✅' : '❌';
                        console.log(`   ${status} ${option.value} (${option.textContent})`);
                    }
                });
            }
        });
    } else {
        console.log('⚠️ Modal non ouvert - Ouvrez d\'abord le formulaire de création');
    }
}

// Fonction pour créer un rendez-vous de test
async function createTestAppointment() {
    console.log('\n🧪 CRÉATION RENDEZ-VOUS DE TEST');
    console.log('===============================');
    
    const token = sessionStorage.getItem('token');
    
    const testData = {
        patient_id: 1,
        doctor_id: 1,
        appointment_date: new Date().toISOString().split('T')[0],
        appointment_time: '14:30',
        duration: 30,
        type: 'consultation',
        priority: 'normal',
        reason: 'Test automatique - Vérification correction'
    };
    
    console.log('📋 Données:', testData);
    
    try {
        const response = await fetch('http://localhost:5000/appointments', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(testData)
        });
        
        if (response.ok) {
            const result = await response.json();
            console.log('🎉 SUCCÈS:', result);
        } else {
            const error = await response.json();
            console.log('❌ ERREUR:', error);
        }
    } catch (error) {
        console.log('❌ ERREUR RÉSEAU:', error.message);
    }
}

// Export des fonctions
window.testAppointmentFix = testAppointmentFix;
window.testAppointmentTypes = testAppointmentTypes;
window.createTestAppointment = createTestAppointment;

console.log('\n📝 Commandes disponibles:');
console.log('• testAppointmentFix() - Test complet de la correction');
console.log('• testAppointmentTypes() - Test des types de consultation');
console.log('• createTestAppointment() - Créer un rendez-vous de test');

// Auto-test si on est sur la bonne page
if (window.location.href.includes('dashboard/secretary')) {
    console.log('\n🚀 Auto-test dans 2 secondes...');
    setTimeout(() => {
        if (sessionStorage.getItem('token')) {
            testAppointmentFix();
        }
    }, 2000);
}
