// Vérification rapide de la correction de l'erreur HiUser
// À exécuter dans la console du navigateur

console.log('🔧 VÉRIFICATION CORRECTION HIUSER');
console.log('=================================');

function quickFixVerification() {
    console.log('\n🔍 Vérification de la correction...');
    
    // Test 1: Vérifier qu'il n'y a plus d'erreurs dans la console
    console.log('\n📋 Test 1: Erreurs JavaScript...');
    
    // Capturer les erreurs existantes
    const originalError = console.error;
    let errorCount = 0;
    
    console.error = function(...args) {
        if (args.some(arg => typeof arg === 'string' && arg.includes('HiUser'))) {
            errorCount++;
            console.log('❌ Erreur HiUser détectée:', args);
        }
        originalError.apply(console, args);
    };
    
    setTimeout(() => {
        console.error = originalError;
        if (errorCount === 0) {
            console.log('✅ Aucune erreur HiUser détectée');
        } else {
            console.log(`❌ ${errorCount} erreurs HiUser trouvées`);
        }
    }, 2000);
    
    // Test 2: Vérifier la navigation vers la section Médecins
    console.log('\n🖥️ Test 2: Navigation vers Médecins...');
    
    const doctorsButton = Array.from(document.querySelectorAll('button')).find(btn => 
        btn.textContent.includes('Médecins')
    );
    
    if (doctorsButton) {
        console.log('✅ Bouton Médecins trouvé');
        
        try {
            doctorsButton.click();
            console.log('✅ Clic sur Médecins réussi');
            
            setTimeout(() => {
                // Vérifier que le composant se charge sans erreur
                const doctorElements = document.querySelectorAll('[class*="hover:bg-gray-50"]');
                if (doctorElements.length > 0) {
                    console.log('✅ Composant DoctorManagement chargé avec succès');
                    console.log(`📋 ${doctorElements.length} éléments de médecins trouvés`);
                } else {
                    console.log('⚠️ Composant chargé mais aucun médecin affiché');
                }
                
                // Vérifier les icônes
                const icons = document.querySelectorAll('svg');
                console.log(`🎨 ${icons.length} icônes SVG trouvées`);
                
                if (icons.length > 0) {
                    console.log('✅ Icônes chargées correctement');
                } else {
                    console.log('❌ Problème avec le chargement des icônes');
                }
            }, 1500);
            
        } catch (error) {
            console.log('❌ Erreur lors du clic:', error.message);
        }
    } else {
        console.log('❌ Bouton Médecins non trouvé');
    }
    
    // Test 3: Vérifier l'état de l'application
    console.log('\n📊 Test 3: État de l\'application...');
    
    const appState = {
        'URL actuelle': window.location.href,
        'Token présent': !!sessionStorage.getItem('token'),
        'Utilisateur connecté': !!sessionStorage.getItem('user'),
        'Erreurs JS': document.querySelectorAll('[class*="error"]').length,
        'Composants React': document.querySelectorAll('[data-reactroot], #root > *').length
    };
    
    console.log('📋 État de l\'application:');
    Object.entries(appState).forEach(([key, value]) => {
        console.log(`   ${key}: ${value}`);
    });
    
    console.log('\n✅ Vérification terminée');
    console.log('💡 Si aucune erreur n\'apparaît, la correction est réussie !');
}

// Fonction pour tester spécifiquement les icônes
function testIcons() {
    console.log('\n🎨 TEST DES ICÔNES');
    console.log('==================');
    
    // Liste des icônes utilisées dans le composant
    const expectedIcons = [
        'HiUserGroup', 'HiCalendar', 'HiClipboardList', 'HiChartBar',
        'HiRefresh', 'HiEye', 'HiPhone', 'HiMail', 'HiClock',
        'HiCheckCircle', 'HiExclamationCircle', 'HiLocationMarker',
        'HiAcademicCap', 'HiIdentification', 'HiChatAlt2', 'HiUser'
    ];
    
    console.log('📋 Icônes attendues:');
    expectedIcons.forEach((icon, index) => {
        console.log(`   ${index + 1}. ${icon}`);
    });
    
    // Vérifier les icônes dans le DOM
    const svgElements = document.querySelectorAll('svg');
    console.log(`\n🎨 ${svgElements.length} éléments SVG trouvés dans le DOM`);
    
    if (svgElements.length > 0) {
        console.log('✅ Les icônes se chargent correctement');
        
        // Analyser les classes des icônes
        const iconClasses = Array.from(svgElements).map(svg => svg.className.baseVal || svg.className);
        const uniqueClasses = [...new Set(iconClasses)];
        
        console.log(`📊 ${uniqueClasses.length} types d'icônes différents`);
        uniqueClasses.slice(0, 5).forEach((className, index) => {
            console.log(`   ${index + 1}. ${className}`);
        });
    } else {
        console.log('❌ Aucune icône SVG trouvée');
    }
}

// Fonction pour vérifier les erreurs React
function checkReactErrors() {
    console.log('\n⚛️ VÉRIFICATION ERREURS REACT');
    console.log('==============================');
    
    // Vérifier les erreurs dans la console
    const consoleErrors = [];
    const originalConsoleError = console.error;
    
    console.error = function(...args) {
        consoleErrors.push(args.join(' '));
        originalConsoleError.apply(console, args);
    };
    
    setTimeout(() => {
        console.error = originalConsoleError;
        
        const reactErrors = consoleErrors.filter(error => 
            error.includes('React') || 
            error.includes('Component') || 
            error.includes('Hook') ||
            error.includes('HiUser')
        );
        
        if (reactErrors.length === 0) {
            console.log('✅ Aucune erreur React détectée');
        } else {
            console.log(`❌ ${reactErrors.length} erreurs React trouvées:`);
            reactErrors.forEach((error, index) => {
                console.log(`   ${index + 1}. ${error}`);
            });
        }
    }, 3000);
    
    console.log('⏳ Surveillance des erreurs pendant 3 secondes...');
}

// Export des fonctions
window.quickFixVerification = quickFixVerification;
window.testIcons = testIcons;
window.checkReactErrors = checkReactErrors;

console.log('\n📝 Commandes disponibles:');
console.log('• quickFixVerification() - Vérification complète');
console.log('• testIcons() - Test des icônes');
console.log('• checkReactErrors() - Vérification erreurs React');

// Auto-exécution
console.log('\n🚀 Exécution automatique dans 2 secondes...');
setTimeout(() => {
    quickFixVerification();
}, 2000);
