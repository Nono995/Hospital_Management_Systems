// Test complet des fonctionnalités médecins dans l'espace secrétaire
// À exécuter dans la console du navigateur sur http://localhost:3000/dashboard/secretary

console.log('🩺 TEST DES FONCTIONNALITÉS MÉDECINS - ESPACE SECRÉTAIRE');
console.log('=========================================================');

// Fonction principale de test
async function testSecretaryDoctorFunctions() {
    console.log('\n📋 Début des tests...');
    
    // Test 1: Vérifier la présence des composants
    await testComponentsPresence();
    
    // Test 2: Tester le chargement des médecins
    await testDoctorsLoading();
    
    // Test 3: Tester la planification de rendez-vous
    await testAppointmentScheduling();
    
    // Test 4: Tester l'affectation de patients aux médecins
    await testPatientDoctorAssignment();
    
    // Test 5: Tester les APIs backend
    await testBackendAPIs();
    
    console.log('\n✅ Tests terminés !');
}

// Test 1: Vérifier la présence des composants
async function testComponentsPresence() {
    console.log('\n🔍 Test 1: Vérification des composants...');
    
    const tests = [
        {
            name: 'Navigation Planning',
            selector: '[data-testid="planning-nav"], button:contains("Planning")',
            description: 'Bouton de navigation vers le planning'
        },
        {
            name: 'Section Gestion Patients',
            selector: '[data-testid="patients-nav"], button:contains("Gestion Patients")',
            description: 'Section de gestion des patients'
        }
    ];
    
    tests.forEach(test => {
        try {
            const element = document.querySelector(test.selector) || 
                           Array.from(document.querySelectorAll('button')).find(btn => 
                               btn.textContent.includes(test.name.split(' ')[0])
                           );
            
            if (element) {
                console.log(`✅ ${test.name}: Trouvé`);
            } else {
                console.log(`❌ ${test.name}: Non trouvé`);
            }
        } catch (error) {
            console.log(`❌ ${test.name}: Erreur - ${error.message}`);
        }
    });
}

// Test 2: Tester le chargement des médecins
async function testDoctorsLoading() {
    console.log('\n👨‍⚕️ Test 2: Chargement des médecins...');
    
    try {
        const token = sessionStorage.getItem('token');
        if (!token) {
            console.log('❌ Token d\'authentification manquant');
            return;
        }
        
        // Test de l'API des médecins disponibles
        const response = await fetch('http://localhost:5000/api/doctors/available', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (response.ok) {
            const data = await response.json();
            console.log(`✅ API médecins disponibles: ${data.doctors?.length || 0} médecins trouvés`);
            
            if (data.doctors && data.doctors.length > 0) {
                console.log('📋 Médecins disponibles:');
                data.doctors.forEach((doctor, index) => {
                    console.log(`   ${index + 1}. Dr. ${doctor.name} (ID: ${doctor.id})`);
                });
            }
        } else {
            console.log(`❌ Erreur API médecins: ${response.status} - ${response.statusText}`);
        }
    } catch (error) {
        console.log(`❌ Erreur lors du test des médecins: ${error.message}`);
    }
}

// Test 3: Tester la planification de rendez-vous
async function testAppointmentScheduling() {
    console.log('\n📅 Test 3: Planification de rendez-vous...');
    
    try {
        // Simuler un clic sur le bouton Planning
        const planningButton = Array.from(document.querySelectorAll('button')).find(btn => 
            btn.textContent.includes('Planning')
        );
        
        if (planningButton) {
            console.log('✅ Bouton Planning trouvé');
            planningButton.click();
            
            // Attendre que le composant se charge
            setTimeout(() => {
                const appointmentElements = document.querySelectorAll('[class*="appointment"], [class*="rendez-vous"]');
                if (appointmentElements.length > 0) {
                    console.log('✅ Interface de planification chargée');
                } else {
                    console.log('❌ Interface de planification non trouvée');
                }
            }, 1000);
        } else {
            console.log('❌ Bouton Planning non trouvé');
        }
    } catch (error) {
        console.log(`❌ Erreur lors du test de planification: ${error.message}`);
    }
}

// Test 4: Tester l'affectation de patients aux médecins
async function testPatientDoctorAssignment() {
    console.log('\n👥 Test 4: Affectation patients-médecins...');
    
    try {
        const token = sessionStorage.getItem('token');
        
        // Test de récupération des patients
        const patientsResponse = await fetch('http://localhost:5000/patients', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (patientsResponse.ok) {
            const patientsData = await patientsResponse.json();
            console.log(`✅ Patients disponibles: ${patientsData.patients?.length || 0}`);
        } else {
            console.log(`❌ Erreur récupération patients: ${patientsResponse.status}`);
        }
        
        // Test de récupération des services
        const servicesResponse = await fetch('http://localhost:5000/services', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (servicesResponse.ok) {
            const servicesData = await servicesResponse.json();
            console.log(`✅ Services disponibles: ${servicesData.services?.length || 0}`);
        } else {
            console.log(`❌ Erreur récupération services: ${servicesResponse.status}`);
        }
        
    } catch (error) {
        console.log(`❌ Erreur lors du test d'affectation: ${error.message}`);
    }
}

// Test 5: Tester les APIs backend
async function testBackendAPIs() {
    console.log('\n🔌 Test 5: APIs Backend...');
    
    const token = sessionStorage.getItem('token');
    const apis = [
        {
            name: 'Médecins disponibles',
            url: 'http://localhost:5000/api/doctors/available',
            method: 'GET'
        },
        {
            name: 'Patients',
            url: 'http://localhost:5000/patients',
            method: 'GET'
        },
        {
            name: 'Services',
            url: 'http://localhost:5000/services',
            method: 'GET'
        },
        {
            name: 'Rendez-vous',
            url: 'http://localhost:5000/appointments',
            method: 'GET'
        }
    ];
    
    for (const api of apis) {
        try {
            const response = await fetch(api.url, {
                method: api.method,
                headers: { 'Authorization': `Bearer ${token}` }
            });
            
            if (response.ok) {
                console.log(`✅ ${api.name}: OK (${response.status})`);
            } else {
                console.log(`❌ ${api.name}: Erreur ${response.status}`);
            }
        } catch (error) {
            console.log(`❌ ${api.name}: Erreur réseau - ${error.message}`);
        }
    }
}

// Fonction pour tester les fonctionnalités spécifiques aux médecins
async function testDoctorSpecificFeatures() {
    console.log('\n🩺 Test des fonctionnalités spécifiques aux médecins...');
    
    try {
        const token = sessionStorage.getItem('token');
        
        // Test des statistiques médecins
        const statsResponse = await fetch('http://localhost:5000/api/nurse/doctor-stats', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (statsResponse.ok) {
            const statsData = await statsResponse.json();
            console.log('✅ Statistiques médecins disponibles');
            console.log('📊 Données:', statsData);
        } else {
            console.log(`❌ Erreur statistiques médecins: ${statsResponse.status}`);
        }
        
    } catch (error) {
        console.log(`❌ Erreur test fonctionnalités médecins: ${error.message}`);
    }
}

// Fonction utilitaire pour vérifier l'état de l'application
function checkApplicationState() {
    console.log('\n🔍 État de l\'application:');
    console.log('- URL actuelle:', window.location.href);
    console.log('- Token présent:', !!sessionStorage.getItem('token'));
    console.log('- Utilisateur connecté:', !!sessionStorage.getItem('user'));
    
    const user = sessionStorage.getItem('user');
    if (user) {
        try {
            const userData = JSON.parse(user);
            console.log('- Rôle utilisateur:', userData.role);
            console.log('- Nom utilisateur:', userData.name);
        } catch (e) {
            console.log('- Erreur parsing utilisateur');
        }
    }
}

// Test complet de l'interface utilisateur
async function testSecretaryUI() {
    console.log('\n🖥️ Test de l\'interface utilisateur...');

    try {
        // Test de navigation vers la section médecins
        const doctorsButton = Array.from(document.querySelectorAll('button')).find(btn =>
            btn.textContent.includes('Médecins')
        );

        if (doctorsButton) {
            console.log('✅ Bouton Médecins trouvé');
            doctorsButton.click();

            // Attendre le chargement
            setTimeout(() => {
                const doctorElements = document.querySelectorAll('[class*="doctor"], [class*="médecin"]');
                if (doctorElements.length > 0) {
                    console.log('✅ Interface de gestion des médecins chargée');
                } else {
                    console.log('❌ Interface de gestion des médecins non trouvée');
                }
            }, 1000);
        } else {
            console.log('❌ Bouton Médecins non trouvé');
        }

        // Test des autres sections
        const sections = ['Planning', 'Gestion Patients'];
        sections.forEach(section => {
            const button = Array.from(document.querySelectorAll('button')).find(btn =>
                btn.textContent.includes(section)
            );
            if (button) {
                console.log(`✅ Section ${section}: Disponible`);
            } else {
                console.log(`❌ Section ${section}: Non trouvée`);
            }
        });

    } catch (error) {
        console.log(`❌ Erreur test UI: ${error.message}`);
    }
}

// Test de création de rendez-vous avec médecin
async function testAppointmentCreation() {
    console.log('\n📅 Test de création de rendez-vous...');

    try {
        const token = sessionStorage.getItem('token');

        // Récupérer les médecins et patients pour le test
        const [doctorsResponse, patientsResponse] = await Promise.all([
            fetch('http://localhost:5000/api/doctors/available', {
                headers: { 'Authorization': `Bearer ${token}` }
            }),
            fetch('http://localhost:5000/patients', {
                headers: { 'Authorization': `Bearer ${token}` }
            })
        ]);

        if (doctorsResponse.ok && patientsResponse.ok) {
            const doctorsData = await doctorsResponse.json();
            const patientsData = await patientsResponse.json();

            console.log(`✅ Données disponibles: ${doctorsData.doctors?.length || 0} médecins, ${patientsData.patients?.length || 0} patients`);

            if (doctorsData.doctors?.length > 0 && patientsData.patients?.length > 0) {
                console.log('✅ Prêt pour la création de rendez-vous');

                // Test de création (simulation)
                const testAppointment = {
                    patient_id: patientsData.patients[0].id,
                    doctor_id: doctorsData.doctors[0].id,
                    appointment_date: new Date().toISOString().split('T')[0],
                    appointment_time: '10:00',
                    duration: 30,
                    type: 'consultation',
                    priority: 'normal',
                    reason: 'Test de fonctionnalité'
                };

                console.log('📋 Données de test préparées:', testAppointment);
            }
        } else {
            console.log('❌ Erreur lors de la récupération des données pour le test');
        }

    } catch (error) {
        console.log(`❌ Erreur test création rendez-vous: ${error.message}`);
    }
}

// Exporter les fonctions pour utilisation
window.testSecretaryDoctorFunctions = testSecretaryDoctorFunctions;
window.testDoctorSpecificFeatures = testDoctorSpecificFeatures;
window.checkApplicationState = checkApplicationState;
window.testSecretaryUI = testSecretaryUI;
window.testAppointmentCreation = testAppointmentCreation;

console.log('\n📝 Instructions:');
console.log('1. Test complet: testSecretaryDoctorFunctions()');
console.log('2. Test interface: testSecretaryUI()');
console.log('3. Test rendez-vous: testAppointmentCreation()');
console.log('4. Test spécifique médecins: testDoctorSpecificFeatures()');
console.log('5. Vérifier état: checkApplicationState()');

// Lancer automatiquement le test de base
console.log('\n🚀 Lancement automatique du test de base...');
setTimeout(() => {
    checkApplicationState();
}, 1000);
