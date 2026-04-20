// 🧪 TESTS CONSOLIDÉS - Système Af-MeD
// Script unique contenant tous les tests pour éviter les doublons

console.log('🧪 TESTS CONSOLIDÉS DU SYSTÈME AF-MED');
console.log('=====================================');

// ===== TESTS DU DASHBOARD MÉDECIN =====
function testDoctorDashboard() {
    console.log('\n🩺 TESTS DASHBOARD MÉDECIN');
    console.log('===========================');
    
    const results = {
        apis: false,
        components: false,
        navigation: false,
        functionality: false
    };
    
    // Test des APIs
    console.log('\n📡 Test des APIs médecin...');
    if (typeof window.doctorAPI !== 'undefined') {
        const requiredMethods = ['getPatients', 'getConsultationStats', 'getPrescriptions', 'createPrescription'];
        let methodsFound = 0;
        
        requiredMethods.forEach(method => {
            if (typeof window.doctorAPI[method] === 'function') {
                console.log(`✅ ${method} disponible`);
                methodsFound++;
            } else {
                console.log(`❌ ${method} manquante`);
            }
        });
        
        results.apis = methodsFound >= 3;
    } else {
        console.log('❌ doctorAPI non disponible');
    }
    
    // Test des composants
    console.log('\n⚛️ Test des composants React...');
    const components = document.querySelectorAll('[class*="gradient"], [class*="rounded-2xl"]');
    results.components = components.length > 0;
    console.log(results.components ? `✅ ${components.length} composants modernes trouvés` : '❌ Composants modernes non trouvés');
    
    // Test de la navigation
    console.log('\n🧭 Test de la navigation...');
    const navElements = document.querySelectorAll('nav, [role="navigation"], [class*="tab"]');
    results.navigation = navElements.length > 0;
    console.log(results.navigation ? `✅ ${navElements.length} éléments de navigation trouvés` : '❌ Navigation non trouvée');
    
    // Test des fonctionnalités
    console.log('\n🔧 Test des fonctionnalités...');
    const buttons = document.querySelectorAll('button');
    const forms = document.querySelectorAll('form');
    results.functionality = buttons.length > 0 && forms.length >= 0;
    console.log(results.functionality ? `✅ ${buttons.length} boutons, ${forms.length} formulaires` : '❌ Fonctionnalités limitées');
    
    return results;
}

// ===== TESTS DU DESIGN =====
function testDesignImprovements() {
    console.log('\n🎨 TESTS AMÉLIORATIONS DESIGN');
    console.log('==============================');
    
    const results = {
        gradients: false,
        animations: false,
        responsive: false,
        colors: false
    };
    
    // Test des gradients
    console.log('\n🌈 Test des gradients...');
    const gradientElements = document.querySelectorAll('[class*="gradient"]');
    results.gradients = gradientElements.length > 0;
    console.log(results.gradients ? `✅ ${gradientElements.length} éléments avec gradients` : '❌ Gradients non trouvés');
    
    // Test des animations
    console.log('\n✨ Test des animations...');
    const animatedElements = document.querySelectorAll('[class*="hover:"], [class*="transition"], [class*="animate"]');
    results.animations = animatedElements.length > 0;
    console.log(results.animations ? `✅ ${animatedElements.length} éléments animés` : '❌ Animations non trouvées');
    
    // Test du responsive
    console.log('\n📱 Test du responsive...');
    const responsiveElements = document.querySelectorAll('[class*="md:"], [class*="lg:"], [class*="xl:"]');
    results.responsive = responsiveElements.length > 0;
    console.log(results.responsive ? `✅ ${responsiveElements.length} éléments responsive` : '❌ Responsive non implémenté');
    
    // Test des couleurs
    console.log('\n🎨 Test des couleurs...');
    const coloredElements = document.querySelectorAll('[class*="blue-"], [class*="green-"], [class*="purple-"]');
    results.colors = coloredElements.length > 0;
    console.log(results.colors ? `✅ ${coloredElements.length} éléments colorés` : '❌ Palette de couleurs limitée');
    
    return results;
}

// ===== TESTS UX =====
function testUXRestructuration() {
    console.log('\n🏗️ TESTS RESTRUCTURATION UX');
    console.log('=============================');
    
    const results = {
        workflow: false,
        prioritization: false,
        notifications: false,
        accessibility: false
    };
    
    // Test du workflow
    console.log('\n🔄 Test du workflow...');
    const workflowElements = document.querySelectorAll('[data-step], [class*="step"], [class*="workflow"]');
    results.workflow = workflowElements.length > 0;
    console.log(results.workflow ? `✅ ${workflowElements.length} éléments de workflow` : '❌ Workflow non structuré');
    
    // Test de la priorisation
    console.log('\n🚨 Test de la priorisation...');
    const priorityElements = document.querySelectorAll('[data-priority], [class*="urgent"], [class*="priority"]');
    results.prioritization = priorityElements.length > 0;
    console.log(results.prioritization ? `✅ ${priorityElements.length} éléments de priorité` : '❌ Priorisation non visible');
    
    // Test des notifications
    console.log('\n🔔 Test des notifications...');
    const notificationElements = document.querySelectorAll('[class*="notification"], [class*="alert"], [class*="badge"]');
    results.notifications = notificationElements.length > 0;
    console.log(results.notifications ? `✅ ${notificationElements.length} éléments de notification` : '❌ Système de notifications absent');
    
    // Test de l'accessibilité
    console.log('\n♿ Test de l\'accessibilité...');
    const accessibleElements = document.querySelectorAll('[aria-label], [aria-labelledby], [role]');
    const headings = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
    results.accessibility = accessibleElements.length > 0 && headings.length > 0;
    console.log(results.accessibility ? `✅ ${accessibleElements.length} éléments ARIA, ${headings.length} titres` : '❌ Accessibilité à améliorer');
    
    return results;
}

// ===== TESTS DE PERFORMANCE =====
function testPerformance() {
    console.log('\n⚡ TESTS PERFORMANCE');
    console.log('====================');
    
    const startTime = performance.now();
    
    const metrics = {
        domElements: document.querySelectorAll('*').length,
        images: document.querySelectorAll('img').length,
        stylesheets: document.styleSheets.length,
        scripts: document.querySelectorAll('script').length
    };
    
    const endTime = performance.now();
    const testTime = endTime - startTime;
    
    console.log(`📊 Métriques DOM:`);
    console.log(`   - Éléments total: ${metrics.domElements}`);
    console.log(`   - Images: ${metrics.images}`);
    console.log(`   - Feuilles de style: ${metrics.stylesheets}`);
    console.log(`   - Scripts: ${metrics.scripts}`);
    console.log(`   - Temps de test: ${testTime.toFixed(2)}ms`);
    
    const performance_score = {
        dom: metrics.domElements < 2000,
        speed: testTime < 100,
        resources: metrics.images < 20 && metrics.stylesheets < 10
    };
    
    const performanceGood = Object.values(performance_score).filter(Boolean).length >= 2;
    console.log(performanceGood ? '✅ Performance acceptable' : '⚠️ Performance à optimiser');
    
    return { metrics, performance_score, performanceGood };
}

// ===== TESTS DE LA SIDEBAR ET HEADER =====
function testSidebarAndHeader() {
    console.log('\n📱 TESTS SIDEBAR ET HEADER');
    console.log('===========================');
    
    const results = {
        sidebar: false,
        header: false,
        userMenu: false,
        responsive: false
    };
    
    // Test de la sidebar
    console.log('\n📋 Test de la sidebar...');
    const sidebar = document.querySelector('aside, [role="complementary"]');
    results.sidebar = !!sidebar;
    console.log(results.sidebar ? '✅ Sidebar présente' : '❌ Sidebar non trouvée');
    
    // Test du header
    console.log('\n🎯 Test du header...');
    const header = document.querySelector('header, [role="banner"]');
    results.header = !!header;
    console.log(results.header ? '✅ Header présent' : '❌ Header non trouvé');
    
    // Test du menu utilisateur
    console.log('\n👤 Test du menu utilisateur...');
    const userMenu = document.querySelector('[class*="user"], [class*="profile"], [class*="dropdown"]');
    results.userMenu = !!userMenu;
    console.log(results.userMenu ? '✅ Menu utilisateur présent' : '❌ Menu utilisateur non trouvé');
    
    // Test responsive
    console.log('\n📱 Test responsive sidebar/header...');
    const mobileElements = document.querySelectorAll('[class*="md:hidden"], [class*="mobile"]');
    results.responsive = mobileElements.length > 0;
    console.log(results.responsive ? `✅ ${mobileElements.length} éléments responsive` : '❌ Responsive non implémenté');
    
    return results;
}

// ===== FONCTION DE TEST COMPLÈTE =====
function runAllConsolidatedTests() {
    console.log('🚀 DÉMARRAGE DES TESTS CONSOLIDÉS');
    console.log('==================================');
    
    const testResults = {
        doctor: testDoctorDashboard(),
        design: testDesignImprovements(),
        ux: testUXRestructuration(),
        performance: testPerformance(),
        layout: testSidebarAndHeader()
    };
    
    // Calcul du score global
    console.log('\n📊 RÉSUMÉ GLOBAL');
    console.log('================');
    
    let totalTests = 0;
    let passedTests = 0;
    
    Object.entries(testResults).forEach(([category, results]) => {
        if (category === 'performance') {
            totalTests += 1;
            if (results.performanceGood) passedTests += 1;
            console.log(`${category}: ${results.performanceGood ? '✅' : '❌'}`);
        } else {
            const categoryTests = Object.values(results);
            const categoryPassed = categoryTests.filter(Boolean).length;
            totalTests += categoryTests.length;
            passedTests += categoryPassed;
            console.log(`${category}: ${categoryPassed}/${categoryTests.length} (${Math.round(categoryPassed/categoryTests.length*100)}%)`);
        }
    });
    
    const globalScore = Math.round((passedTests / totalTests) * 100);
    
    console.log('\n🎯 SCORE GLOBAL');
    console.log('===============');
    console.log(`Score: ${passedTests}/${totalTests} (${globalScore}%)`);
    
    if (globalScore >= 80) {
        console.log('🎉 EXCELLENT ! Système prêt pour la production');
    } else if (globalScore >= 60) {
        console.log('👍 BIEN ! Quelques améliorations mineures possibles');
    } else {
        console.log('⚠️ ATTENTION ! Plusieurs points à améliorer');
    }
    
    // Recommandations
    console.log('\n💡 RECOMMANDATIONS');
    console.log('==================');
    
    if (!testResults.doctor.apis) {
        console.log('- Vérifier que les APIs médecin sont correctement chargées');
    }
    if (!testResults.design.gradients) {
        console.log('- Appliquer les styles CSS avec gradients');
    }
    if (!testResults.ux.workflow) {
        console.log('- Implémenter le workflow de consultation guidé');
    }
    if (!testResults.layout.sidebar) {
        console.log('- Vérifier que la sidebar est correctement affichée');
    }
    
    console.log('\n🔧 ACTIONS RAPIDES');
    console.log('==================');
    console.log('1. Actualiser la page (Ctrl+F5)');
    console.log('2. Vérifier la console pour les erreurs');
    console.log('3. Tester sur différents navigateurs');
    console.log('4. Valider sur mobile et desktop');
    
    return {
        globalScore,
        testResults,
        recommendation: globalScore >= 80 ? 'Production Ready' : globalScore >= 60 ? 'Minor Improvements' : 'Major Improvements Needed'
    };
}

// ===== TESTS SPÉCIFIQUES =====
function testSpecificFeatures() {
    console.log('\n🔍 TESTS SPÉCIFIQUES');
    console.log('====================');
    
    // Test des routes
    console.log('\n🛣️ Test des routes...');
    const currentPath = window.location.pathname;
    console.log(`Route actuelle: ${currentPath}`);
    
    // Test du localStorage/sessionStorage
    console.log('\n💾 Test du stockage...');
    const token = sessionStorage.getItem('token');
    const user = sessionStorage.getItem('user');
    console.log(`Token: ${token ? 'Présent' : 'Absent'}`);
    console.log(`Utilisateur: ${user ? 'Présent' : 'Absent'}`);
    
    // Test des erreurs console
    console.log('\n🐛 Test des erreurs...');
    const originalError = console.error;
    let errorCount = 0;
    console.error = function(...args) {
        errorCount++;
        originalError.apply(console, args);
    };
    
    setTimeout(() => {
        console.error = originalError;
        console.log(`Erreurs détectées: ${errorCount}`);
    }, 1000);
}

// ===== EXPORT ET AUTO-EXÉCUTION =====
if (typeof window !== 'undefined') {
    // Rendre les fonctions disponibles globalement
    window.testDoctorDashboard = testDoctorDashboard;
    window.testDesignImprovements = testDesignImprovements;
    window.testUXRestructuration = testUXRestructuration;
    window.testPerformance = testPerformance;
    window.testSidebarAndHeader = testSidebarAndHeader;
    window.runAllConsolidatedTests = runAllConsolidatedTests;
    window.testSpecificFeatures = testSpecificFeatures;
    
    console.log('\n🎮 COMMANDES DISPONIBLES');
    console.log('========================');
    console.log('runAllConsolidatedTests() - Test complet');
    console.log('testDoctorDashboard() - Tests dashboard médecin');
    console.log('testDesignImprovements() - Tests design');
    console.log('testUXRestructuration() - Tests UX');
    console.log('testPerformance() - Tests performance');
    console.log('testSidebarAndHeader() - Tests layout');
    console.log('testSpecificFeatures() - Tests spécifiques');
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        testDoctorDashboard,
        testDesignImprovements,
        testUXRestructuration,
        testPerformance,
        testSidebarAndHeader,
        runAllConsolidatedTests,
        testSpecificFeatures
    };
}
