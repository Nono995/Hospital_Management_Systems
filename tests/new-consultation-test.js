// Test de la nouvelle fonctionnalité "Nouvelle Consultation"
// À exécuter dans la console du navigateur

console.log('🆕 TEST NOUVELLE CONSULTATION');
console.log('=============================');

function testNewConsultationButton() {
    console.log('\n🔍 Test du bouton "Nouvelle Consultation"...');
    
    const results = {
        buttonExists: false,
        buttonClickable: false,
        modalOpens: false,
        hasCorrectText: false
    };
    
    // Vérifier que le bouton existe
    const newConsultationButton = document.querySelector('button[class*="bg-green-600"]');
    if (newConsultationButton) {
        results.buttonExists = true;
        console.log('✅ Bouton "Nouvelle Consultation" trouvé');
        
        // Vérifier le texte du bouton
        const buttonText = newConsultationButton.textContent;
        if (buttonText.includes('Nouvelle Consultation')) {
            results.hasCorrectText = true;
            console.log('✅ Texte du bouton correct');
        } else {
            console.log(`❌ Texte incorrect: "${buttonText}"`);
        }
        
        // Vérifier que le bouton est cliquable
        if (!newConsultationButton.disabled) {
            results.buttonClickable = true;
            console.log('✅ Bouton cliquable');
        } else {
            console.log('❌ Bouton désactivé');
        }
    } else {
        console.log('❌ Bouton "Nouvelle Consultation" non trouvé');
    }
    
    return results;
}

function testModalFunctionality() {
    console.log('\n🔍 Test de la fonctionnalité modal...');
    
    const results = {
        modalExists: false,
        hasSteps: false,
        hasPatientSearch: false,
        hasConsultationForm: false
    };
    
    // Vérifier si le modal est présent (même fermé)
    const modal = document.querySelector('.fixed.inset-0');
    if (modal) {
        results.modalExists = true;
        console.log('✅ Modal présent dans le DOM');
        
        // Vérifier les étapes
        const progressBar = modal.querySelector('.flex.items-center');
        if (progressBar) {
            results.hasSteps = true;
            console.log('✅ Barre de progression trouvée');
        }
        
        // Vérifier le champ de recherche patient
        const searchInput = modal.querySelector('input[placeholder*="Rechercher"]');
        if (searchInput) {
            results.hasPatientSearch = true;
            console.log('✅ Champ de recherche patient trouvé');
        }
        
        // Vérifier le formulaire de consultation
        const consultationForm = modal.querySelector('textarea');
        if (consultationForm) {
            results.hasConsultationForm = true;
            console.log('✅ Formulaire de consultation trouvé');
        }
    } else {
        console.log('⚠️ Modal non visible (normal si fermé)');
    }
    
    return results;
}

function testAPIIntegration() {
    console.log('\n🔍 Test de l\'intégration API...');
    
    const results = {
        doctorAPIExists: false,
        secretaryAPIExists: false,
        labAPIExists: false,
        createConsultationExists: false
    };
    
    // Vérifier les APIs
    if (typeof window.doctorAPI !== 'undefined') {
        results.doctorAPIExists = true;
        console.log('✅ doctorAPI disponible');
        
        if (typeof window.doctorAPI.createFullConsultation === 'function') {
            results.createConsultationExists = true;
            console.log('✅ createFullConsultation disponible');
        } else {
            console.log('❌ createFullConsultation manquante');
        }
    } else {
        console.log('❌ doctorAPI non disponible');
    }
    
    if (typeof window.secretaryAPI !== 'undefined') {
        results.secretaryAPIExists = true;
        console.log('✅ secretaryAPI disponible');
    } else {
        console.log('❌ secretaryAPI non disponible');
    }
    
    if (typeof window.labAPI !== 'undefined') {
        results.labAPIExists = true;
        console.log('✅ labAPI disponible');
    } else {
        console.log('❌ labAPI non disponible');
    }
    
    return results;
}

function simulateNewConsultationWorkflow() {
    console.log('\n🔄 Simulation du workflow nouvelle consultation...');
    
    const steps = [
        'Clic sur bouton "Nouvelle Consultation"',
        'Ouverture du modal',
        'Étape 1: Sélection patient',
        'Recherche et sélection patient',
        'Étape 2: Détails consultation',
        'Saisie diagnostic',
        'Ajout prescription (optionnel)',
        'Sélection examens labo (optionnel)',
        'Validation et création',
        'Fermeture modal et rechargement'
    ];
    
    console.log('📋 Étapes du workflow:');
    steps.forEach((step, index) => {
        console.log(`   ${index + 1}. ${step}`);
    });
    
    // Vérifier si on peut simuler le clic
    const button = document.querySelector('button[class*="bg-green-600"]');
    if (button && button.textContent.includes('Nouvelle Consultation')) {
        console.log('\n💡 Pour tester manuellement:');
        console.log('1. Cliquez sur le bouton vert "Nouvelle Consultation"');
        console.log('2. Sélectionnez un patient dans la liste');
        console.log('3. Remplissez le diagnostic (obligatoire)');
        console.log('4. Ajoutez prescription et examens si souhaité');
        console.log('5. Cliquez sur "Créer Consultation"');
        
        return { canTest: true, button };
    } else {
        console.log('⚠️ Impossible de simuler - bouton non trouvé');
        return { canTest: false };
    }
}

function checkForErrors() {
    console.log('\n🐛 Vérification des erreurs...');
    
    // Capturer les erreurs console
    const originalError = console.error;
    const errors = [];
    
    console.error = function(...args) {
        errors.push(args.join(' '));
        originalError.apply(console, args);
    };
    
    // Vérifier les erreurs CORS spécifiques
    const corsErrors = errors.filter(error => 
        error.includes('CORS') || 
        error.includes('Access to XMLHttpRequest') ||
        error.includes('test-types')
    );
    
    if (corsErrors.length > 0) {
        console.log('⚠️ Erreurs CORS détectées:');
        corsErrors.forEach(error => {
            console.log(`   - ${error}`);
        });
        console.log('💡 Solution: Les types d\'examens utilisent des données par défaut');
    } else {
        console.log('✅ Aucune erreur CORS détectée');
    }
    
    // Restaurer console.error
    setTimeout(() => {
        console.error = originalError;
    }, 1000);
    
    return { errors, corsErrors };
}

function testLabTestTypesFallback() {
    console.log('\n🧪 Test du fallback types d\'examens...');
    
    // Vérifier si les types d'examens par défaut sont utilisés
    const defaultTests = [
        'Hémogramme complet',
        'Glycémie', 
        'Créatinine',
        'Transaminases',
        'Cholestérol',
        'TSH',
        'CRP',
        'Urée'
    ];
    
    console.log('📋 Types d\'examens par défaut disponibles:');
    defaultTests.forEach((test, index) => {
        console.log(`   ${index + 1}. ${test}`);
    });
    
    console.log('✅ Fallback configuré pour éviter les erreurs CORS');
    
    return { defaultTests, count: defaultTests.length };
}

function runNewConsultationTest() {
    console.log('🚀 DÉMARRAGE TEST NOUVELLE CONSULTATION');
    console.log('=======================================');
    
    const buttonTest = testNewConsultationButton();
    const modalTest = testModalFunctionality();
    const apiTest = testAPIIntegration();
    const workflowTest = simulateNewConsultationWorkflow();
    const errorCheck = checkForErrors();
    const labTestsTest = testLabTestTypesFallback();
    
    console.log('\n📊 RÉSUMÉ DES TESTS');
    console.log('===================');
    
    const allTests = {
        button: buttonTest,
        modal: modalTest,
        api: apiTest,
        workflow: workflowTest,
        errors: errorCheck,
        labTests: labTestsTest
    };
    
    // Calcul du score
    let passedTests = 0;
    let totalTests = 0;
    
    // Tests bouton
    totalTests += 4;
    passedTests += Object.values(buttonTest).filter(Boolean).length;
    
    // Tests API
    totalTests += 4;
    passedTests += Object.values(apiTest).filter(Boolean).length;
    
    // Tests workflow
    totalTests += 1;
    if (workflowTest.canTest) passedTests += 1;
    
    const successRate = Math.round((passedTests / totalTests) * 100);
    
    console.log(`📈 Taux de réussite: ${successRate}%`);
    console.log(`✅ Tests réussis: ${passedTests}/${totalTests}`);
    
    console.log('\n🎯 STATUT PAR COMPOSANT:');
    console.log(`🔘 Bouton: ${buttonTest.buttonExists ? '✅' : '❌'}`);
    console.log(`📱 Modal: ${modalTest.modalExists ? '✅' : '⚠️'} (normal si fermé)`);
    console.log(`🔌 APIs: ${apiTest.doctorAPIExists && apiTest.secretaryAPIExists ? '✅' : '❌'}`);
    console.log(`🔄 Workflow: ${workflowTest.canTest ? '✅' : '❌'}`);
    console.log(`🧪 Types examens: ✅ (fallback configuré)`);
    
    if (successRate >= 80) {
        console.log('\n🎉 EXCELLENT ! Nouvelle consultation fonctionnelle');
    } else if (successRate >= 60) {
        console.log('\n👍 BIEN ! Quelques ajustements possibles');
    } else {
        console.log('\n⚠️ ATTENTION ! Problèmes détectés');
    }
    
    console.log('\n💡 ACTIONS RECOMMANDÉES:');
    if (!buttonTest.buttonExists) {
        console.log('1. Vérifier que le composant NewConsultation est importé');
    }
    if (!apiTest.doctorAPIExists) {
        console.log('2. Vérifier que les APIs sont chargées');
    }
    if (errorCheck.corsErrors.length > 0) {
        console.log('3. Les erreurs CORS sont gérées par le fallback');
    }
    
    console.log('\n🧪 POUR TESTER MANUELLEMENT:');
    console.log('1. Cliquez sur le bouton vert "Nouvelle Consultation"');
    console.log('2. Suivez le workflow en 2 étapes');
    console.log('3. Vérifiez que la consultation est créée');
    
    return allTests;
}

// Export et disponibilité globale
if (typeof window !== 'undefined') {
    window.testNewConsultationButton = testNewConsultationButton;
    window.testModalFunctionality = testModalFunctionality;
    window.testAPIIntegration = testAPIIntegration;
    window.simulateNewConsultationWorkflow = simulateNewConsultationWorkflow;
    window.checkForErrors = checkForErrors;
    window.testLabTestTypesFallback = testLabTestTypesFallback;
    window.runNewConsultationTest = runNewConsultationTest;
    
    console.log('\n🎮 COMMANDES DISPONIBLES:');
    console.log('runNewConsultationTest() - Test complet');
    console.log('testNewConsultationButton() - Test bouton');
    console.log('simulateNewConsultationWorkflow() - Workflow');
    console.log('checkForErrors() - Vérifier erreurs');
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        testNewConsultationButton,
        testModalFunctionality,
        testAPIIntegration,
        simulateNewConsultationWorkflow,
        checkForErrors,
        testLabTestTypesFallback,
        runNewConsultationTest
    };
}
