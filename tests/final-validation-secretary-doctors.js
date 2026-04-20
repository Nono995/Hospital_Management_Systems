// Script de validation finale - Fonctionnalités médecins dans l'espace secrétaire
// À exécuter dans la console du navigateur sur http://localhost:3000/dashboard/secretary

console.log('🏥 VALIDATION FINALE - FONCTIONNALITÉS MÉDECINS SECRÉTAIRE');
console.log('===========================================================');

async function runFinalValidation() {
    console.log('\n🔍 Début de la validation finale...');
    
    const results = {
        apis: {},
        ui: {},
        functionality: {},
        overall: 'PENDING'
    };
    
    // 1. Test des APIs Backend
    console.log('\n📡 Test des APIs Backend...');
    await testBackendAPIs(results);
    
    // 2. Test de l'Interface Utilisateur
    console.log('\n🖥️ Test de l\'Interface Utilisateur...');
    await testUserInterface(results);
    
    // 3. Test des Fonctionnalités
    console.log('\n⚙️ Test des Fonctionnalités...');
    await testFunctionalities(results);
    
    // 4. Génération du rapport final
    console.log('\n📊 Génération du rapport final...');
    generateFinalReport(results);
    
    return results;
}

async function testBackendAPIs(results) {
    const token = sessionStorage.getItem('token');
    if (!token) {
        console.log('❌ Token d\'authentification manquant');
        results.apis.auth = 'FAILED';
        return;
    }
    
    const apis = [
        {
            name: 'doctors_available',
            url: 'http://localhost:5000/api/doctors/available',
            description: 'Récupération des médecins disponibles'
        },
        {
            name: 'doctor_stats',
            url: 'http://localhost:5000/api/nurse/doctor-stats',
            description: 'Statistiques des médecins'
        },
        {
            name: 'patients',
            url: 'http://localhost:5000/patients',
            description: 'Liste des patients'
        },
        {
            name: 'services',
            url: 'http://localhost:5000/services',
            description: 'Services hospitaliers'
        },
        {
            name: 'appointments',
            url: 'http://localhost:5000/appointments',
            description: 'Rendez-vous'
        }
    ];
    
    for (const api of apis) {
        try {
            const response = await fetch(api.url, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            
            if (response.ok) {
                const data = await response.json();
                console.log(`✅ ${api.description}: OK`);
                results.apis[api.name] = 'PASSED';
                
                // Vérification des données
                if (api.name === 'doctors_available' && data.doctors) {
                    console.log(`   📋 ${data.doctors.length} médecins trouvés`);
                }
                if (api.name === 'patients' && data.patients) {
                    console.log(`   👥 ${data.patients.length} patients trouvés`);
                }
            } else {
                console.log(`❌ ${api.description}: Erreur ${response.status}`);
                results.apis[api.name] = 'FAILED';
            }
        } catch (error) {
            console.log(`❌ ${api.description}: Erreur réseau`);
            results.apis[api.name] = 'ERROR';
        }
    }
}

async function testUserInterface(results) {
    const uiElements = [
        {
            name: 'navigation_doctors',
            selector: 'button',
            text: 'Médecins',
            description: 'Bouton navigation Médecins'
        },
        {
            name: 'navigation_planning',
            selector: 'button',
            text: 'Planning',
            description: 'Bouton navigation Planning'
        },
        {
            name: 'navigation_patients',
            selector: 'button',
            text: 'Gestion Patients',
            description: 'Bouton navigation Patients'
        }
    ];
    
    for (const element of uiElements) {
        try {
            const buttons = Array.from(document.querySelectorAll(element.selector));
            const found = buttons.find(btn => btn.textContent.includes(element.text));
            
            if (found) {
                console.log(`✅ ${element.description}: Trouvé`);
                results.ui[element.name] = 'PASSED';
            } else {
                console.log(`❌ ${element.description}: Non trouvé`);
                results.ui[element.name] = 'FAILED';
            }
        } catch (error) {
            console.log(`❌ ${element.description}: Erreur`);
            results.ui[element.name] = 'ERROR';
        }
    }
    
    // Test de navigation vers la section médecins
    try {
        const doctorsButton = Array.from(document.querySelectorAll('button')).find(btn => 
            btn.textContent.includes('Médecins')
        );
        
        if (doctorsButton) {
            console.log('🔄 Test de navigation vers Médecins...');
            doctorsButton.click();
            
            // Attendre le chargement
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            // Vérifier si le composant s'est chargé
            const doctorContent = document.querySelector('[class*="doctor"], [class*="médecin"]') ||
                                document.querySelector('h2, h3').textContent.includes('Médecins');
            
            if (doctorContent) {
                console.log('✅ Navigation vers Médecins: Réussie');
                results.ui.navigation_success = 'PASSED';
            } else {
                console.log('❌ Navigation vers Médecins: Échec');
                results.ui.navigation_success = 'FAILED';
            }
        }
    } catch (error) {
        console.log('❌ Test de navigation: Erreur');
        results.ui.navigation_success = 'ERROR';
    }
}

async function testFunctionalities(results) {
    const token = sessionStorage.getItem('token');
    
    // Test 1: Récupération et affichage des médecins
    try {
        const response = await fetch('http://localhost:5000/api/doctors/available', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (response.ok) {
            const data = await response.json();
            if (data.doctors && data.doctors.length > 0) {
                console.log('✅ Fonctionnalité médecins: Données disponibles');
                results.functionality.doctors_data = 'PASSED';
            } else {
                console.log('⚠️ Fonctionnalité médecins: Aucune donnée');
                results.functionality.doctors_data = 'WARNING';
            }
        } else {
            console.log('❌ Fonctionnalité médecins: Erreur API');
            results.functionality.doctors_data = 'FAILED';
        }
    } catch (error) {
        console.log('❌ Fonctionnalité médecins: Erreur');
        results.functionality.doctors_data = 'ERROR';
    }
    
    // Test 2: Statistiques des médecins
    try {
        const response = await fetch('http://localhost:5000/api/nurse/doctor-stats', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (response.ok) {
            console.log('✅ Statistiques médecins: Disponibles');
            results.functionality.doctor_stats = 'PASSED';
        } else {
            console.log('❌ Statistiques médecins: Erreur');
            results.functionality.doctor_stats = 'FAILED';
        }
    } catch (error) {
        console.log('❌ Statistiques médecins: Erreur');
        results.functionality.doctor_stats = 'ERROR';
    }
    
    // Test 3: Intégration planning-médecins
    try {
        const planningButton = Array.from(document.querySelectorAll('button')).find(btn => 
            btn.textContent.includes('Planning')
        );
        
        if (planningButton) {
            console.log('✅ Intégration planning: Bouton disponible');
            results.functionality.planning_integration = 'PASSED';
        } else {
            console.log('❌ Intégration planning: Bouton manquant');
            results.functionality.planning_integration = 'FAILED';
        }
    } catch (error) {
        console.log('❌ Intégration planning: Erreur');
        results.functionality.planning_integration = 'ERROR';
    }
}

function generateFinalReport(results) {
    console.log('\n📊 RAPPORT FINAL DE VALIDATION');
    console.log('================================');
    
    // Calcul du score global
    const allTests = [
        ...Object.values(results.apis),
        ...Object.values(results.ui),
        ...Object.values(results.functionality)
    ];
    
    const passed = allTests.filter(test => test === 'PASSED').length;
    const total = allTests.length;
    const score = Math.round((passed / total) * 100);
    
    console.log(`\n🎯 SCORE GLOBAL: ${score}% (${passed}/${total} tests réussis)`);
    
    // Détail par catégorie
    console.log('\n📡 APIs Backend:');
    Object.entries(results.apis).forEach(([key, value]) => {
        const icon = value === 'PASSED' ? '✅' : value === 'FAILED' ? '❌' : '⚠️';
        console.log(`   ${icon} ${key}: ${value}`);
    });
    
    console.log('\n🖥️ Interface Utilisateur:');
    Object.entries(results.ui).forEach(([key, value]) => {
        const icon = value === 'PASSED' ? '✅' : value === 'FAILED' ? '❌' : '⚠️';
        console.log(`   ${icon} ${key}: ${value}`);
    });
    
    console.log('\n⚙️ Fonctionnalités:');
    Object.entries(results.functionality).forEach(([key, value]) => {
        const icon = value === 'PASSED' ? '✅' : value === 'FAILED' ? '❌' : '⚠️';
        console.log(`   ${icon} ${key}: ${value}`);
    });
    
    // Verdict final
    if (score >= 90) {
        results.overall = 'EXCELLENT';
        console.log('\n🏆 VERDICT: EXCELLENT - Toutes les fonctionnalités médecins sont opérationnelles');
    } else if (score >= 75) {
        results.overall = 'BON';
        console.log('\n✅ VERDICT: BON - Les fonctionnalités principales fonctionnent');
    } else if (score >= 50) {
        results.overall = 'MOYEN';
        console.log('\n⚠️ VERDICT: MOYEN - Quelques problèmes à résoudre');
    } else {
        results.overall = 'PROBLÉMATIQUE';
        console.log('\n❌ VERDICT: PROBLÉMATIQUE - Corrections nécessaires');
    }
    
    console.log('\n📝 Recommandations:');
    if (score < 100) {
        console.log('   • Vérifier les tests en échec');
        console.log('   • Contrôler la connectivité backend');
        console.log('   • Valider les permissions utilisateur');
    } else {
        console.log('   • Système entièrement fonctionnel');
        console.log('   • Prêt pour la production');
    }
    
    console.log('\n🔗 Liens utiles:');
    console.log('   • Dashboard: http://localhost:3000/dashboard/secretary');
    console.log('   • Backend: http://localhost:5000');
    console.log('   • Tests: Exécuter runFinalValidation()');
}

// Export des fonctions
window.runFinalValidation = runFinalValidation;

console.log('\n🚀 INSTRUCTIONS:');
console.log('Exécutez: runFinalValidation()');
console.log('Pour une validation complète des fonctionnalités médecins');

// Auto-exécution si demandé
if (window.location.href.includes('dashboard/secretary')) {
    console.log('\n⏰ Auto-validation dans 3 secondes...');
    setTimeout(() => {
        console.log('🔄 Lancement de la validation automatique...');
        runFinalValidation();
    }, 3000);
}
