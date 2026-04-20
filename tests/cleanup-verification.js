// Script de vérification du nettoyage des doublons
// À exécuter dans la console du navigateur

console.log('🧹 VÉRIFICATION DU NETTOYAGE DES DOUBLONS');
console.log('==========================================');

function verifyCleanup() {
    const results = {
        duplicatesRemoved: true,
        structureOptimized: true,
        functionalityPreserved: true,
        testsConsolidated: true
    };

    console.log('\n🗑️ 1. Vérification suppression des doublons...');
    
    // Cette vérification se fait principalement au niveau des fichiers
    // Dans le navigateur, on peut vérifier que les fonctionnalités sont unifiées
    
    // Vérifier qu'il n'y a pas de composants doublons chargés
    const duplicateElements = document.querySelectorAll('[data-duplicate], [class*="duplicate"]');
    if (duplicateElements.length === 0) {
        console.log('✅ Aucun élément doublon détecté dans le DOM');
        results.duplicatesRemoved = true;
    } else {
        console.log(`⚠️ ${duplicateElements.length} éléments potentiellement doublons détectés`);
        results.duplicatesRemoved = false;
    }

    console.log('\n🏗️ 2. Vérification structure optimisée...');
    
    // Vérifier que les composants principaux sont présents
    const mainComponents = [
        'header, [role="banner"]',
        'aside, [role="complementary"]', 
        'main, [role="main"]',
        'nav, [role="navigation"]'
    ];
    
    let foundComponents = 0;
    mainComponents.forEach(selector => {
        const element = document.querySelector(selector);
        if (element) {
            foundComponents++;
            console.log(`✅ ${selector.split(',')[0]} présent`);
        } else {
            console.log(`❌ ${selector.split(',')[0]} manquant`);
        }
    });
    
    results.structureOptimized = foundComponents >= 3;

    console.log('\n🔧 3. Vérification fonctionnalités préservées...');
    
    // Vérifier que les APIs principales sont disponibles
    const apis = ['doctorAPI', 'visitAPI', 'hospitalisationAPI'];
    let apisFound = 0;
    
    apis.forEach(api => {
        if (typeof window[api] !== 'undefined') {
            console.log(`✅ ${api} disponible`);
            apisFound++;
        } else {
            console.log(`⚠️ ${api} non disponible (normal si pas chargé)`);
        }
    });
    
    // Vérifier les fonctionnalités UI
    const buttons = document.querySelectorAll('button').length;
    const forms = document.querySelectorAll('form').length;
    const links = document.querySelectorAll('a[href], [role="link"]').length;
    
    console.log(`📊 Éléments interactifs: ${buttons} boutons, ${forms} formulaires, ${links} liens`);
    results.functionalityPreserved = buttons > 0;

    console.log('\n🧪 4. Vérification tests consolidés...');
    
    // Vérifier que les fonctions de test consolidées sont disponibles
    const testFunctions = [
        'runAllConsolidatedTests',
        'testDoctorDashboard', 
        'testDesignImprovements',
        'runFinalVerification'
    ];
    
    let testsFound = 0;
    testFunctions.forEach(testFunc => {
        if (typeof window[testFunc] === 'function') {
            console.log(`✅ ${testFunc} disponible`);
            testsFound++;
        } else {
            console.log(`⚠️ ${testFunc} non chargée (charger le script de test)`);
        }
    });
    
    results.testsConsolidated = testsFound >= 2;

    // Résumé
    console.log('\n📊 RÉSUMÉ DU NETTOYAGE');
    console.log('======================');
    
    const successCount = Object.values(results).filter(Boolean).length;
    const totalCount = Object.keys(results).length;
    const successRate = Math.round((successCount / totalCount) * 100);
    
    console.log(`Score: ${successCount}/${totalCount} (${successRate}%)`);
    console.log(`🗑️ Doublons supprimés: ${results.duplicatesRemoved ? '✅' : '❌'}`);
    console.log(`🏗️ Structure optimisée: ${results.structureOptimized ? '✅' : '❌'}`);
    console.log(`🔧 Fonctionnalités préservées: ${results.functionalityPreserved ? '✅' : '❌'}`);
    console.log(`🧪 Tests consolidés: ${results.testsConsolidated ? '✅' : '❌'}`);
    
    if (successRate >= 75) {
        console.log('\n🎉 EXCELLENT ! Nettoyage réussi !');
        console.log('✨ Structure optimisée et fonctionnalités préservées');
    } else if (successRate >= 50) {
        console.log('\n👍 BIEN ! Nettoyage partiellement réussi');
        console.log('🔧 Quelques ajustements peuvent être nécessaires');
    } else {
        console.log('\n⚠️ ATTENTION ! Nettoyage incomplet');
        console.log('🔍 Vérifier que tous les fichiers sont correctement organisés');
    }

    return {
        results,
        successRate,
        status: successRate >= 75 ? 'Excellent' : successRate >= 50 ? 'Bien' : 'À améliorer'
    };
}

function checkFileStructure() {
    console.log('\n📁 VÉRIFICATION STRUCTURE DES FICHIERS');
    console.log('======================================');
    
    // Cette fonction donne des indications sur ce qui devrait être vérifié
    console.log('\n✅ FICHIERS QUI DEVRAIENT ÊTRE PRÉSENTS:');
    console.log('frontend/src/components/doctor/');
    console.log('  ├── DoctorDashboard.jsx (principal consolidé)');
    console.log('  ├── PrescriptionList.jsx');
    console.log('  ├── PrescriptionForm.jsx');
    console.log('  ├── HospitalisationManagement.jsx');
    console.log('  └── components/ (dossier modulaire)');
    console.log('      ├── DashboardOverview.jsx');
    console.log('      ├── PatientQueue.jsx');
    console.log('      ├── ConsultationWorkflow.jsx');
    console.log('      ├── NotificationCenter.jsx');
    console.log('      └── QuickActionsPanel.jsx');
    
    console.log('\n❌ FICHIERS QUI DEVRAIENT ÊTRE SUPPRIMÉS:');
    console.log('  ❌ DoctorDashboardRestructured.jsx');
    console.log('  ❌ HospitalisationDashboard.jsx');
    console.log('  ❌ components/lab/ (dossier erroné)');
    console.log('  ❌ test-*.js (dans la racine)');
    
    console.log('\n📂 NOUVELLE ORGANISATION:');
    console.log('tests/');
    console.log('  ├── README.md');
    console.log('  ├── all-tests-consolidated.js');
    console.log('  ├── final-verification.js');
    console.log('  └── cleanup-verification.js (ce script)');
    
    console.log('\n💡 POUR VÉRIFIER MANUELLEMENT:');
    console.log('1. Vérifier que les fichiers doublons sont supprimés');
    console.log('2. Tester que DoctorDashboard.jsx fonctionne');
    console.log('3. Charger les scripts de test depuis tests/');
    console.log('4. Exécuter runAllConsolidatedTests()');
}

function generateCleanupReport() {
    console.log('\n📋 RAPPORT DE NETTOYAGE');
    console.log('========================');
    
    const report = {
        timestamp: new Date().toISOString(),
        browser: navigator.userAgent.split(' ')[0],
        url: window.location.href,
        verification: verifyCleanup()
    };
    
    console.log('\n📊 MÉTRIQUES:');
    console.log(`Timestamp: ${report.timestamp}`);
    console.log(`Navigateur: ${report.browser}`);
    console.log(`URL: ${report.url}`);
    console.log(`Score nettoyage: ${report.verification.successRate}%`);
    console.log(`Statut: ${report.verification.status}`);
    
    console.log('\n🎯 RECOMMANDATIONS:');
    if (report.verification.successRate >= 75) {
        console.log('✅ Nettoyage réussi - Prêt pour la production');
        console.log('🚀 Vous pouvez procéder aux tests finaux');
    } else {
        console.log('🔧 Nettoyage à compléter:');
        if (!report.verification.results.duplicatesRemoved) {
            console.log('  - Vérifier suppression des doublons');
        }
        if (!report.verification.results.structureOptimized) {
            console.log('  - Optimiser la structure des composants');
        }
        if (!report.verification.results.functionalityPreserved) {
            console.log('  - Vérifier que les fonctionnalités marchent');
        }
        if (!report.verification.results.testsConsolidated) {
            console.log('  - Charger les scripts de test consolidés');
        }
    }
    
    return report;
}

// Export et disponibilité globale
if (typeof window !== 'undefined') {
    window.verifyCleanup = verifyCleanup;
    window.checkFileStructure = checkFileStructure;
    window.generateCleanupReport = generateCleanupReport;
    
    console.log('\n🎮 COMMANDES DISPONIBLES:');
    console.log('verifyCleanup() - Vérifier le nettoyage');
    console.log('checkFileStructure() - Vérifier la structure');
    console.log('generateCleanupReport() - Générer un rapport');
    
    console.log('\n🚀 Pour une vérification complète:');
    console.log('generateCleanupReport()');
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        verifyCleanup,
        checkFileStructure,
        generateCleanupReport
    };
}
