// Script de vérification de la route des consultations du médecin
// À exécuter dans la console du navigateur

console.log('🩺 VÉRIFICATION ROUTE CONSULTATIONS MÉDECIN');
console.log('============================================');

function checkConsultationsRoute() {
    console.log('\n🔍 Vérification de la route /dashboard/doctor/consultations...');
    
    const results = {
        routeExists: false,
        componentLoaded: false,
        apiAvailable: false,
        navigationWorks: false
    };
    
    // Vérifier l'URL actuelle
    const currentUrl = window.location.href;
    console.log(`📍 URL actuelle: ${currentUrl}`);
    
    // Vérifier si on est sur la route des consultations
    if (currentUrl.includes('/dashboard/doctor/consultations')) {
        results.routeExists = true;
        console.log('✅ Route consultations détectée');
    } else {
        console.log('⚠️ Pas sur la route consultations');
        console.log('💡 Naviguez vers: http://localhost:3000/dashboard/doctor/consultations');
    }
    
    // Vérifier si le composant est chargé
    const consultationsElements = [
        'h2[class*="text-2xl"]', // Titre "Historique des consultations"
        'input[placeholder*="Rechercher"]', // Champ de recherche
        'table', // Tableau des consultations
        'select' // Sélecteur de tri
    ];
    
    let elementsFound = 0;
    consultationsElements.forEach(selector => {
        const element = document.querySelector(selector);
        if (element) {
            elementsFound++;
            console.log(`✅ Élément trouvé: ${selector}`);
        } else {
            console.log(`❌ Élément manquant: ${selector}`);
        }
    });
    
    results.componentLoaded = elementsFound >= 3;
    
    // Vérifier les APIs
    console.log('\n📡 Vérification des APIs...');
    if (typeof window.doctorAPI !== 'undefined') {
        console.log('✅ doctorAPI disponible');
        
        if (typeof window.doctorAPI.getConsultedPatients === 'function') {
            console.log('✅ getConsultedPatients disponible');
            results.apiAvailable = true;
        } else {
            console.log('❌ getConsultedPatients manquante');
        }
    } else {
        console.log('❌ doctorAPI non disponible');
    }
    
    // Vérifier la navigation
    console.log('\n🧭 Vérification de la navigation...');
    const sidebarLinks = document.querySelectorAll('a[href*="/dashboard/doctor/consultations"]');
    if (sidebarLinks.length > 0) {
        console.log(`✅ ${sidebarLinks.length} lien(s) vers consultations trouvé(s)`);
        results.navigationWorks = true;
    } else {
        console.log('❌ Aucun lien vers consultations trouvé');
    }
    
    return results;
}

function testConsultationsData() {
    console.log('\n📊 Test des données de consultations...');
    
    // Vérifier s'il y a des données affichées
    const tableRows = document.querySelectorAll('tbody tr');
    const loadingSpinner = document.querySelector('.animate-spin');
    const errorMessage = document.querySelector('.bg-red-50');
    const noDataMessage = document.querySelector('.text-center.py-8');
    
    if (loadingSpinner) {
        console.log('⏳ Chargement en cours...');
        return { status: 'loading' };
    }
    
    if (errorMessage) {
        console.log('❌ Erreur détectée:', errorMessage.textContent);
        return { status: 'error', message: errorMessage.textContent };
    }
    
    if (noDataMessage && noDataMessage.textContent.includes('Aucune consultation')) {
        console.log('📭 Aucune consultation trouvée (normal si pas de données)');
        return { status: 'no_data' };
    }
    
    if (tableRows.length > 0) {
        console.log(`✅ ${tableRows.length} consultation(s) affichée(s)`);
        
        // Analyser les données du premier patient
        const firstRow = tableRows[0];
        const cells = firstRow.querySelectorAll('td');
        if (cells.length >= 5) {
            console.log('📋 Données du premier patient:');
            console.log(`   - N° Patient: ${cells[0]?.textContent?.trim()}`);
            console.log(`   - Nom: ${cells[1]?.textContent?.trim()}`);
            console.log(`   - Service: ${cells[2]?.textContent?.trim()}`);
            console.log(`   - Date: ${cells[3]?.textContent?.trim()}`);
            console.log(`   - Diagnostic: ${cells[4]?.textContent?.trim()}`);
        }
        
        return { status: 'success', count: tableRows.length };
    }
    
    console.log('⚠️ État indéterminé');
    return { status: 'unknown' };
}

function testConsultationsFeatures() {
    console.log('\n🔧 Test des fonctionnalités...');
    
    const features = {
        search: false,
        sort: false,
        pagination: false,
        modal: false
    };
    
    // Test du champ de recherche
    const searchInput = document.querySelector('input[placeholder*="Rechercher"]');
    if (searchInput) {
        console.log('✅ Champ de recherche présent');
        features.search = true;
        
        // Tester la saisie
        try {
            searchInput.focus();
            searchInput.value = 'test';
            searchInput.dispatchEvent(new Event('input', { bubbles: true }));
            console.log('✅ Recherche fonctionnelle');
        } catch (e) {
            console.log('⚠️ Erreur lors du test de recherche:', e.message);
        }
    } else {
        console.log('❌ Champ de recherche manquant');
    }
    
    // Test du tri
    const sortSelect = document.querySelector('select');
    if (sortSelect) {
        console.log('✅ Sélecteur de tri présent');
        features.sort = true;
        
        const options = sortSelect.querySelectorAll('option');
        console.log(`   - ${options.length} options de tri disponibles`);
    } else {
        console.log('❌ Sélecteur de tri manquant');
    }
    
    // Test de la pagination
    const paginationButtons = document.querySelectorAll('button[aria-label="Pagination"] button, nav button');
    if (paginationButtons.length > 0) {
        console.log(`✅ Pagination présente (${paginationButtons.length} boutons)`);
        features.pagination = true;
    } else {
        console.log('⚠️ Pagination non visible (normal si peu de données)');
    }
    
    // Test du bouton "Voir détails"
    const detailButtons = document.querySelectorAll('button[class*="text-blue-600"]');
    if (detailButtons.length > 0) {
        console.log(`✅ ${detailButtons.length} bouton(s) "Voir détails" trouvé(s)`);
        features.modal = true;
    } else {
        console.log('❌ Boutons "Voir détails" manquants');
    }
    
    return features;
}

function simulateNavigation() {
    console.log('\n🧭 Simulation de navigation...');
    
    // Vérifier si on peut naviguer vers la route
    const currentPath = window.location.pathname;
    console.log(`📍 Chemin actuel: ${currentPath}`);
    
    if (!currentPath.includes('/dashboard/doctor/consultations')) {
        console.log('🔄 Tentative de navigation vers les consultations...');
        
        // Chercher le lien dans la sidebar
        const consultationsLink = document.querySelector('a[href*="/dashboard/doctor/consultations"]');
        if (consultationsLink) {
            console.log('✅ Lien trouvé dans la sidebar');
            console.log('💡 Cliquez sur "Consultations" dans la sidebar pour naviguer');
            return { canNavigate: true, linkFound: true };
        } else {
            console.log('❌ Lien non trouvé dans la sidebar');
            console.log('💡 Naviguez manuellement vers: /dashboard/doctor/consultations');
            return { canNavigate: false, linkFound: false };
        }
    } else {
        console.log('✅ Déjà sur la page des consultations');
        return { canNavigate: true, alreadyThere: true };
    }
}

function runConsultationsVerification() {
    console.log('🚀 DÉMARRAGE VÉRIFICATION CONSULTATIONS');
    console.log('=======================================');
    
    const routeResults = checkConsultationsRoute();
    const navigationResults = simulateNavigation();
    const dataResults = testConsultationsData();
    const featuresResults = testConsultationsFeatures();
    
    console.log('\n📊 RÉSUMÉ GLOBAL');
    console.log('================');
    
    const globalResults = {
        route: routeResults,
        navigation: navigationResults,
        data: dataResults,
        features: featuresResults
    };
    
    // Calcul du score
    let score = 0;
    let maxScore = 0;
    
    // Score route
    maxScore += 4;
    score += Object.values(routeResults).filter(Boolean).length;
    
    // Score navigation
    maxScore += 2;
    if (navigationResults.canNavigate) score += 1;
    if (navigationResults.linkFound) score += 1;
    
    // Score données
    maxScore += 1;
    if (dataResults.status === 'success' || dataResults.status === 'no_data') score += 1;
    
    // Score fonctionnalités
    maxScore += 4;
    score += Object.values(featuresResults).filter(Boolean).length;
    
    const percentage = Math.round((score / maxScore) * 100);
    
    console.log(`Score: ${score}/${maxScore} (${percentage}%)`);
    console.log(`🔗 Route: ${routeResults.routeExists ? '✅' : '❌'}`);
    console.log(`⚛️ Composant: ${routeResults.componentLoaded ? '✅' : '❌'}`);
    console.log(`📡 API: ${routeResults.apiAvailable ? '✅' : '❌'}`);
    console.log(`🧭 Navigation: ${navigationResults.canNavigate ? '✅' : '❌'}`);
    console.log(`📊 Données: ${dataResults.status === 'success' || dataResults.status === 'no_data' ? '✅' : '❌'}`);
    
    if (percentage >= 80) {
        console.log('\n🎉 EXCELLENT ! Route consultations fonctionnelle');
    } else if (percentage >= 60) {
        console.log('\n👍 BIEN ! Quelques ajustements possibles');
    } else {
        console.log('\n⚠️ ATTENTION ! Problèmes détectés');
    }
    
    console.log('\n💡 ACTIONS RECOMMANDÉES:');
    if (!routeResults.routeExists) {
        console.log('1. Naviguer vers: http://localhost:3000/dashboard/doctor/consultations');
    }
    if (!routeResults.componentLoaded) {
        console.log('2. Vérifier que le composant DoctorConsultationsHistory se charge');
    }
    if (!routeResults.apiAvailable) {
        console.log('3. Vérifier que les APIs sont chargées');
    }
    if (dataResults.status === 'error') {
        console.log('4. Résoudre l\'erreur de chargement des données');
    }
    
    return globalResults;
}

// Export et disponibilité globale
if (typeof window !== 'undefined') {
    window.checkConsultationsRoute = checkConsultationsRoute;
    window.testConsultationsData = testConsultationsData;
    window.testConsultationsFeatures = testConsultationsFeatures;
    window.simulateNavigation = simulateNavigation;
    window.runConsultationsVerification = runConsultationsVerification;
    
    console.log('\n🎮 COMMANDES DISPONIBLES:');
    console.log('runConsultationsVerification() - Vérification complète');
    console.log('checkConsultationsRoute() - Vérifier la route');
    console.log('testConsultationsData() - Tester les données');
    console.log('testConsultationsFeatures() - Tester les fonctionnalités');
    console.log('simulateNavigation() - Tester la navigation');
    
    console.log('\n🔗 POUR TESTER:');
    console.log('1. Naviguez vers: http://localhost:3000/dashboard/doctor/consultations');
    console.log('2. Exécutez: runConsultationsVerification()');
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        checkConsultationsRoute,
        testConsultationsData,
        testConsultationsFeatures,
        simulateNavigation,
        runConsultationsVerification
    };
}
