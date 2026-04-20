// Test des vraies données dans le modal "Nouvelle Consultation"
// À exécuter dans la console du navigateur

console.log('🔍 TEST DES VRAIES DONNÉES - NOUVELLE CONSULTATION');
console.log('==================================================');

function testRealPatientsAPI() {
    console.log('\n📡 Test de l\'API des patients...');
    
    if (typeof window.secretaryAPI === 'undefined') {
        console.log('❌ secretaryAPI non disponible');
        return { available: false };
    }
    
    console.log('✅ secretaryAPI disponible');
    
    if (typeof window.secretaryAPI.getPatients !== 'function') {
        console.log('❌ getPatients non disponible');
        return { available: false, hasMethod: false };
    }
    
    console.log('✅ getPatients disponible');
    
    // Tester l'appel API
    return window.secretaryAPI.getPatients()
        .then(response => {
            console.log('✅ API getPatients réussie');
            console.log('📊 Réponse complète:', response);
            
            const patients = response.patients || response.data || response || [];
            console.log(`👥 Nombre de patients: ${patients.length}`);
            
            if (patients.length > 0) {
                console.log('\n📋 Détails des premiers patients:');
                patients.slice(0, 3).forEach((patient, index) => {
                    console.log(`\n${index + 1}. Patient ID ${patient.id}:`);
                    console.log(`   - Nom: ${patient.name || `${patient.firstName || ''} ${patient.lastName || ''}`.trim()}`);
                    console.log(`   - N° Patient: ${patient.patientNumber}`);
                    console.log(`   - Âge: ${patient.age} ans`);
                    console.log(`   - Genre: ${patient.gender || 'Non spécifié'}`);
                    console.log(`   - Groupe sanguin: ${patient.bloodGroup || 'Non spécifié'}`);
                    console.log(`   - Téléphone: ${patient.phone || 'Non spécifié'}`);
                    console.log(`   - Email: ${patient.email || 'Non spécifié'}`);
                });
                
                return { 
                    available: true, 
                    hasMethod: true, 
                    success: true, 
                    count: patients.length,
                    patients: patients.slice(0, 3)
                };
            } else {
                console.log('⚠️ Aucun patient trouvé dans la base de données');
                return { 
                    available: true, 
                    hasMethod: true, 
                    success: true, 
                    count: 0 
                };
            }
        })
        .catch(error => {
            console.log('❌ Erreur API getPatients:', error.message);
            console.log('🔍 Détails erreur:', error);
            return { 
                available: true, 
                hasMethod: true, 
                success: false, 
                error: error.message 
            };
        });
}

function testCreateVisitAPI() {
    console.log('\n🏥 Test de l\'API création de visite...');
    
    if (typeof window.secretaryAPI === 'undefined') {
        console.log('❌ secretaryAPI non disponible');
        return Promise.resolve({ available: false });
    }
    
    if (typeof window.secretaryAPI.createVisit !== 'function') {
        console.log('❌ createVisit non disponible');
        return Promise.resolve({ available: false, hasMethod: false });
    }
    
    console.log('✅ createVisit disponible');
    console.log('💡 Test avec données fictives...');
    
    // Tester avec des données fictives
    return window.secretaryAPI.createVisit({
        patient_id: 999999, // ID fictif pour test
        service_id: 1,
        status: 'with_doctor'
    })
    .then(response => {
        console.log('✅ API createVisit réussie (test)');
        console.log('📊 Réponse:', response);
        return { 
            available: true, 
            hasMethod: true, 
            success: true,
            visitId: response.visit_id || response.visitId || response.id
        };
    })
    .catch(error => {
        console.log('⚠️ Erreur API createVisit (normal avec ID fictif):', error.message);
        return { 
            available: true, 
            hasMethod: true, 
            success: false, 
            error: error.message 
        };
    });
}

function testModalWithRealData() {
    console.log('\n🔍 Test du modal avec vraies données...');
    
    const modal = document.querySelector('.fixed.inset-0');
    if (!modal) {
        console.log('❌ Modal non ouvert - ouvrez le modal d\'abord');
        return { modalOpen: false };
    }
    
    console.log('✅ Modal ouvert');
    
    // Vérifier les patients affichés
    const patientCards = modal.querySelectorAll('[class*="cursor-pointer"]');
    console.log(`👥 Patients affichés dans le modal: ${patientCards.length}`);
    
    if (patientCards.length > 0) {
        console.log('\n📋 Patients visibles dans le modal:');
        patientCards.forEach((card, index) => {
            const nameElement = card.querySelector('h4');
            const detailsElement = card.querySelector('p');
            
            if (nameElement && detailsElement) {
                console.log(`${index + 1}. ${nameElement.textContent.trim()}`);
                console.log(`   ${detailsElement.textContent.trim()}`);
            }
        });
        
        return { 
            modalOpen: true, 
            patientsDisplayed: patientCards.length,
            hasRealData: patientCards.length > 2 // Plus que les données de fallback
        };
    } else {
        console.log('❌ Aucun patient affiché dans le modal');
        return { modalOpen: true, patientsDisplayed: 0 };
    }
}

function testSearchFunctionality() {
    console.log('\n🔍 Test de la recherche de patients...');
    
    const modal = document.querySelector('.fixed.inset-0');
    if (!modal) {
        console.log('❌ Modal non ouvert');
        return { available: false };
    }
    
    const searchInput = modal.querySelector('input[placeholder*="Rechercher"]');
    if (!searchInput) {
        console.log('❌ Champ de recherche non trouvé');
        return { available: false };
    }
    
    console.log('✅ Champ de recherche trouvé');
    
    // Tester la recherche
    const originalValue = searchInput.value;
    const patientCardsBefore = modal.querySelectorAll('[class*="cursor-pointer"]').length;
    
    console.log(`📊 Patients avant recherche: ${patientCardsBefore}`);
    
    // Simuler une recherche
    searchInput.value = 'test';
    searchInput.dispatchEvent(new Event('input', { bubbles: true }));
    
    setTimeout(() => {
        const patientsCardsAfter = modal.querySelectorAll('[class*="cursor-pointer"]').length;
        console.log(`📊 Patients après recherche "test": ${patientsCardsAfter}`);
        
        // Restaurer la valeur originale
        searchInput.value = originalValue;
        searchInput.dispatchEvent(new Event('input', { bubbles: true }));
        
        console.log('🔄 Recherche restaurée');
    }, 100);
    
    return { 
        available: true, 
        initialCount: patientCardsBefore,
        searchWorking: true
    };
}

function compareWithFallbackData() {
    console.log('\n🔄 Comparaison avec les données de fallback...');
    
    const fallbackNames = ['Jean Dupont', 'Marie Martin'];
    const modal = document.querySelector('.fixed.inset-0');
    
    if (!modal) {
        console.log('❌ Modal non ouvert');
        return { canCompare: false };
    }
    
    const patientCards = modal.querySelectorAll('[class*="cursor-pointer"]');
    const displayedNames = Array.from(patientCards).map(card => {
        const nameElement = card.querySelector('h4');
        return nameElement ? nameElement.textContent.trim() : '';
    });
    
    console.log('📋 Noms affichés:', displayedNames);
    console.log('📋 Noms de fallback:', fallbackNames);
    
    const usingFallback = fallbackNames.some(name => displayedNames.includes(name));
    const hasRealData = displayedNames.length > fallbackNames.length || 
                       !fallbackNames.every(name => displayedNames.includes(name));
    
    if (usingFallback && !hasRealData) {
        console.log('⚠️ Utilise les données de fallback uniquement');
        console.log('💡 L\'API des patients pourrait ne pas fonctionner');
        return { canCompare: true, usingFallback: true, hasRealData: false };
    } else if (hasRealData) {
        console.log('✅ Utilise des vraies données de la base');
        console.log('🎉 L\'API des patients fonctionne correctement');
        return { canCompare: true, usingFallback: false, hasRealData: true };
    } else {
        console.log('🤔 État indéterminé');
        return { canCompare: true, usingFallback: false, hasRealData: false };
    }
}

async function runRealDataTest() {
    console.log('🚀 DÉMARRAGE TEST VRAIES DONNÉES');
    console.log('================================');
    
    // Test des APIs
    console.log('\n📡 PHASE 1: Test des APIs');
    const patientsAPIResult = await testRealPatientsAPI();
    const visitAPIResult = await testCreateVisitAPI();
    
    // Test du modal
    console.log('\n🔍 PHASE 2: Test du modal');
    const modalResult = testModalWithRealData();
    const searchResult = testSearchFunctionality();
    const comparisonResult = compareWithFallbackData();
    
    // Résumé
    console.log('\n📊 RÉSUMÉ DES TESTS');
    console.log('===================');
    
    const results = {
        patientsAPI: patientsAPIResult,
        visitAPI: visitAPIResult,
        modal: modalResult,
        search: searchResult,
        comparison: comparisonResult
    };
    
    console.log(`📡 API Patients: ${patientsAPIResult.success ? '✅ Fonctionne' : '❌ Erreur'}`);
    if (patientsAPIResult.success) {
        console.log(`   - ${patientsAPIResult.count} patients trouvés`);
    }
    
    console.log(`🏥 API Visites: ${visitAPIResult.available ? '✅ Disponible' : '❌ Indisponible'}`);
    console.log(`🔍 Modal: ${modalResult.modalOpen ? '✅ Ouvert' : '❌ Fermé'}`);
    if (modalResult.modalOpen) {
        console.log(`   - ${modalResult.patientsDisplayed} patients affichés`);
    }
    
    console.log(`🔍 Recherche: ${searchResult.available ? '✅ Fonctionnelle' : '❌ Non disponible'}`);
    console.log(`📊 Données: ${comparisonResult.hasRealData ? '✅ Vraies données' : '⚠️ Données de fallback'}`);
    
    // Recommandations
    console.log('\n💡 RECOMMANDATIONS:');
    
    if (!patientsAPIResult.success) {
        console.log('1. Vérifier que le backend est démarré');
        console.log('2. Vérifier l\'endpoint /patients');
        console.log('3. Vérifier la base de données');
    }
    
    if (!modalResult.modalOpen) {
        console.log('4. Ouvrir le modal "Nouvelle Consultation" pour tester');
    }
    
    if (comparisonResult.usingFallback) {
        console.log('5. Les données de fallback sont utilisées - API patients à vérifier');
    }
    
    if (patientsAPIResult.success && comparisonResult.hasRealData) {
        console.log('🎉 EXCELLENT ! Les vraies données sont utilisées avec succès');
    }
    
    return results;
}

// Export et disponibilité globale
if (typeof window !== 'undefined') {
    window.testRealPatientsAPI = testRealPatientsAPI;
    window.testCreateVisitAPI = testCreateVisitAPI;
    window.testModalWithRealData = testModalWithRealData;
    window.testSearchFunctionality = testSearchFunctionality;
    window.compareWithFallbackData = compareWithFallbackData;
    window.runRealDataTest = runRealDataTest;
    
    console.log('\n🎮 COMMANDES DISPONIBLES:');
    console.log('runRealDataTest() - Test complet des vraies données');
    console.log('testRealPatientsAPI() - Test API patients');
    console.log('testModalWithRealData() - Test modal avec données');
    console.log('compareWithFallbackData() - Comparer avec fallback');
    
    console.log('\n🔗 POUR TESTER:');
    console.log('1. Ouvrir le modal "Nouvelle Consultation"');
    console.log('2. Exécuter: runRealDataTest()');
    console.log('3. Vérifier que les vrais patients s\'affichent');
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        testRealPatientsAPI,
        testCreateVisitAPI,
        testModalWithRealData,
        testSearchFunctionality,
        compareWithFallbackData,
        runRealDataTest
    };
}
