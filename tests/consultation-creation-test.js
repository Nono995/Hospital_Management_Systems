// Test de la création de consultation - Diagnostic des erreurs 400
// À exécuter dans la console du navigateur

console.log('🔧 TEST CRÉATION CONSULTATION - DIAGNOSTIC ERREUR 400');
console.log('====================================================');

function testConsultationAPIParameters() {
    console.log('\n📋 Test des paramètres API...');
    
    // Paramètres attendus par le backend selon l'analyse
    const expectedParams = {
        required: ['visitId', 'diagnosis'],
        optional: ['notes', 'prescriptionText', 'prescriptionNotes', 'testTypes']
    };
    
    console.log('✅ Paramètres requis par le backend:');
    expectedParams.required.forEach(param => {
        console.log(`   - ${param} (obligatoire)`);
    });
    
    console.log('📝 Paramètres optionnels:');
    expectedParams.optional.forEach(param => {
        console.log(`   - ${param} (optionnel)`);
    });
    
    return expectedParams;
}

function simulateConsultationCreation() {
    console.log('\n🧪 Simulation création consultation...');
    
    if (typeof window.doctorAPI === 'undefined') {
        console.log('❌ doctorAPI non disponible');
        return Promise.resolve({ available: false });
    }
    
    if (typeof window.doctorAPI.createFullConsultation !== 'function') {
        console.log('❌ createFullConsultation non disponible');
        return Promise.resolve({ available: false, hasMethod: false });
    }
    
    console.log('✅ API createFullConsultation disponible');
    
    // Données de test avec les bons paramètres
    const testData = {
        visitId: 999999,  // ID fictif pour test
        diagnosis: 'Test diagnostic - consultation de routine',
        notes: 'Notes de test pour la consultation',
        prescriptionText: 'Paracétamol 500mg - 3 fois par jour',
        prescriptionNotes: 'À prendre après les repas',
        testTypes: [1, 2]  // IDs de types d'examens
    };
    
    console.log('📊 Données de test:');
    Object.entries(testData).forEach(([key, value]) => {
        console.log(`   ${key}: ${JSON.stringify(value)}`);
    });
    
    console.log('\n🚀 Tentative de création...');
    
    return window.doctorAPI.createFullConsultation(testData)
        .then(response => {
            console.log('✅ Création réussie (inattendu avec ID fictif)');
            console.log('📊 Réponse:', response);
            return { 
                available: true, 
                hasMethod: true, 
                success: true,
                response: response
            };
        })
        .catch(error => {
            console.log('⚠️ Erreur attendue avec ID fictif:');
            console.log(`   Status: ${error.response?.status || 'N/A'}`);
            console.log(`   Message: ${error.response?.data?.message || error.message}`);
            
            // Analyser le type d'erreur
            if (error.response?.status === 400) {
                console.log('🔍 Erreur 400 - Vérification des paramètres...');
                if (error.response.data?.message?.includes('manquants')) {
                    console.log('❌ Paramètres manquants détectés');
                } else {
                    console.log('❌ Autre erreur 400');
                }
            } else if (error.response?.status === 404) {
                console.log('✅ Erreur 404 - Normal avec ID fictif (visite inexistante)');
            } else if (error.response?.status === 500) {
                console.log('❌ Erreur 500 - Problème serveur');
            }
            
            return { 
                available: true, 
                hasMethod: true, 
                success: false,
                error: error.response?.data?.message || error.message,
                status: error.response?.status
            };
        });
}

function testModalConsultationFlow() {
    console.log('\n🔍 Test du workflow modal...');
    
    const modal = document.querySelector('.fixed.inset-0');
    if (!modal) {
        console.log('❌ Modal non ouvert - ouvrez le modal d\'abord');
        return { modalOpen: false };
    }
    
    console.log('✅ Modal ouvert');
    
    // Vérifier l'étape actuelle
    const step1Elements = modal.querySelector('input[placeholder*="Rechercher"]');
    const step2Elements = modal.querySelector('textarea[placeholder*="diagnostic"]');
    
    if (step1Elements && !step2Elements) {
        console.log('📍 Étape 1: Sélection patient');
        
        const patientCards = modal.querySelectorAll('[class*="cursor-pointer"]');
        console.log(`👥 ${patientCards.length} patients disponibles`);
        
        if (patientCards.length > 0) {
            console.log('💡 Sélectionnez un patient pour passer à l\'étape 2');
        }
        
        return { modalOpen: true, step: 1, patientsAvailable: patientCards.length };
        
    } else if (step2Elements) {
        console.log('📍 Étape 2: Formulaire consultation');
        
        // Vérifier les champs du formulaire
        const diagnosticField = modal.querySelector('textarea[placeholder*="diagnostic"]');
        const submitButton = modal.querySelector('button[type="submit"]');
        
        const diagnosticValue = diagnosticField?.value || '';
        const buttonDisabled = submitButton?.disabled || false;
        
        console.log(`📝 Diagnostic saisi: "${diagnosticValue}"`);
        console.log(`🔘 Bouton soumission: ${buttonDisabled ? 'DÉSACTIVÉ' : 'ACTIF'}`);
        
        if (diagnosticValue.trim()) {
            console.log('✅ Diagnostic présent - prêt pour soumission');
        } else {
            console.log('⚠️ Diagnostic manquant - saisissez un diagnostic');
        }
        
        return { 
            modalOpen: true, 
            step: 2, 
            diagnosticPresent: diagnosticValue.trim().length > 0,
            canSubmit: !buttonDisabled && diagnosticValue.trim().length > 0
        };
    } else {
        console.log('❓ Étape indéterminée');
        return { modalOpen: true, step: 0 };
    }
}

function debugConsultationData() {
    console.log('\n🔍 Debug des données de consultation...');
    
    const modal = document.querySelector('.fixed.inset-0');
    if (!modal) {
        console.log('❌ Modal non ouvert');
        return { available: false };
    }
    
    // Extraire les données du formulaire
    const diagnosticField = modal.querySelector('textarea[placeholder*="diagnostic"]');
    const notesField = modal.querySelector('textarea[placeholder*="Notes"]');
    const prescriptionField = modal.querySelector('textarea[placeholder*="Médicaments"]');
    const prescriptionNotesField = modal.querySelector('input[placeholder*="Notes prescription"]');
    
    const data = {
        diagnosis: diagnosticField?.value || '',
        notes: notesField?.value || '',
        prescriptionText: prescriptionField?.value || '',
        prescriptionNotes: prescriptionNotesField?.value || '',
        testTypes: []
    };
    
    // Récupérer les examens sélectionnés
    const checkboxes = modal.querySelectorAll('input[type="checkbox"]:checked');
    data.testTypes = Array.from(checkboxes).map((cb, index) => index + 1); // IDs simulés
    
    console.log('📊 Données actuelles du formulaire:');
    Object.entries(data).forEach(([key, value]) => {
        console.log(`   ${key}: ${JSON.stringify(value)}`);
    });
    
    // Vérifier la validité
    const isValid = data.diagnosis.trim().length > 0;
    console.log(`✅ Données valides: ${isValid ? 'OUI' : 'NON'}`);
    
    if (!isValid) {
        console.log('⚠️ Diagnostic requis pour la soumission');
    }
    
    return { available: true, data, isValid };
}

function testVisitCreation() {
    console.log('\n🏥 Test création de visite...');
    
    if (typeof window.secretaryAPI === 'undefined') {
        console.log('❌ secretaryAPI non disponible');
        return Promise.resolve({ available: false });
    }
    
    if (typeof window.secretaryAPI.createVisit !== 'function') {
        console.log('❌ createVisit non disponible');
        return Promise.resolve({ available: false, hasMethod: false });
    }
    
    console.log('✅ API createVisit disponible');
    
    // Test avec données fictives
    const testVisitData = {
        patient_id: 999999,  // ID fictif
        service_id: 1,
        status: 'with_doctor'
    };
    
    console.log('📊 Données de test visite:', testVisitData);
    
    return window.secretaryAPI.createVisit(testVisitData)
        .then(response => {
            console.log('✅ Création visite réussie (inattendu avec ID fictif)');
            console.log('📊 Réponse:', response);
            return { 
                available: true, 
                hasMethod: true, 
                success: true,
                visitId: response.visit_id || response.visitId || response.id
            };
        })
        .catch(error => {
            console.log('⚠️ Erreur création visite (normal avec ID fictif):');
            console.log(`   Status: ${error.response?.status || 'N/A'}`);
            console.log(`   Message: ${error.response?.data?.message || error.message}`);
            
            return { 
                available: true, 
                hasMethod: true, 
                success: false,
                error: error.response?.data?.message || error.message
            };
        });
}

async function runConsultationCreationTest() {
    console.log('🚀 DÉMARRAGE TEST CRÉATION CONSULTATION');
    console.log('=======================================');
    
    // Phase 1: Test des paramètres
    console.log('\n📋 PHASE 1: Paramètres API');
    const paramsTest = testConsultationAPIParameters();
    
    // Phase 2: Test des APIs
    console.log('\n📡 PHASE 2: Test des APIs');
    const visitTest = await testVisitCreation();
    const consultationTest = await simulateConsultationCreation();
    
    // Phase 3: Test du modal
    console.log('\n🔍 PHASE 3: Test du modal');
    const modalTest = testModalConsultationFlow();
    const dataTest = debugConsultationData();
    
    // Résumé
    console.log('\n📊 RÉSUMÉ DES TESTS');
    console.log('===================');
    
    const results = {
        params: paramsTest,
        visit: visitTest,
        consultation: consultationTest,
        modal: modalTest,
        data: dataTest
    };
    
    console.log(`🏥 API Visite: ${visitTest.available ? '✅ Disponible' : '❌ Indisponible'}`);
    console.log(`📋 API Consultation: ${consultationTest.available ? '✅ Disponible' : '❌ Indisponible'}`);
    console.log(`🔍 Modal: ${modalTest.modalOpen ? '✅ Ouvert' : '❌ Fermé'}`);
    
    if (modalTest.modalOpen) {
        console.log(`   - Étape: ${modalTest.step}`);
        if (modalTest.step === 2) {
            console.log(`   - Peut soumettre: ${modalTest.canSubmit ? 'OUI' : 'NON'}`);
        }
    }
    
    // Diagnostic des erreurs
    console.log('\n🔧 DIAGNOSTIC DES ERREURS:');
    
    if (consultationTest.status === 400) {
        console.log('❌ Erreur 400 détectée:');
        console.log('   - Vérifiez que les paramètres utilisent camelCase');
        console.log('   - visitId (pas visit_id)');
        console.log('   - prescriptionText (pas prescription_text)');
        console.log('   - prescriptionNotes (pas prescription_notes)');
        console.log('   - testTypes (pas test_types)');
    }
    
    if (!modalTest.modalOpen) {
        console.log('💡 Pour tester complètement:');
        console.log('1. Ouvrir le modal "Nouvelle Consultation"');
        console.log('2. Sélectionner un patient');
        console.log('3. Remplir le diagnostic');
        console.log('4. Tenter la soumission');
    }
    
    if (modalTest.step === 2 && !modalTest.canSubmit) {
        console.log('💡 Pour activer la soumission:');
        console.log('1. Saisir un diagnostic (obligatoire)');
        console.log('2. Le bouton sera automatiquement activé');
    }
    
    return results;
}

// Export et disponibilité globale
if (typeof window !== 'undefined') {
    window.testConsultationAPIParameters = testConsultationAPIParameters;
    window.simulateConsultationCreation = simulateConsultationCreation;
    window.testModalConsultationFlow = testModalConsultationFlow;
    window.debugConsultationData = debugConsultationData;
    window.testVisitCreation = testVisitCreation;
    window.runConsultationCreationTest = runConsultationCreationTest;
    
    console.log('\n🎮 COMMANDES DISPONIBLES:');
    console.log('runConsultationCreationTest() - Test complet création consultation');
    console.log('simulateConsultationCreation() - Test API consultation');
    console.log('testModalConsultationFlow() - Test workflow modal');
    console.log('debugConsultationData() - Debug données formulaire');
    
    console.log('\n🔗 POUR DIAGNOSTIQUER L\'ERREUR 400:');
    console.log('1. Ouvrir le modal et aller à l\'étape 2');
    console.log('2. Exécuter: runConsultationCreationTest()');
    console.log('3. Vérifier les paramètres et messages d\'erreur');
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        testConsultationAPIParameters,
        simulateConsultationCreation,
        testModalConsultationFlow,
        debugConsultationData,
        testVisitCreation,
        runConsultationCreationTest
    };
}
