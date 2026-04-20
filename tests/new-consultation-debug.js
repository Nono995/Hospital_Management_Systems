// Script de diagnostic pour identifier les problèmes du modal "Nouvelle Consultation"
// À exécuter dans la console du navigateur

console.log('🔧 DIAGNOSTIC NOUVELLE CONSULTATION');
console.log('===================================');

function debugModalState() {
    console.log('\n🔍 1. État du modal...');
    
    const modal = document.querySelector('.fixed.inset-0');
    if (modal) {
        console.log('✅ Modal présent dans le DOM');
        
        // Vérifier la visibilité
        const isVisible = modal.style.display !== 'none' && !modal.hidden;
        console.log(`👁️ Visible: ${isVisible ? 'OUI' : 'NON'}`);
        
        // Vérifier les étapes
        const step1 = modal.querySelector('input[placeholder*="Rechercher"]');
        const step2 = modal.querySelector('textarea[placeholder*="diagnostic"]');
        
        console.log(`📋 Étape 1 (recherche): ${step1 ? 'PRÉSENTE' : 'ABSENTE'}`);
        console.log(`📝 Étape 2 (formulaire): ${step2 ? 'PRÉSENTE' : 'ABSENTE'}`);
        
        return { present: true, visible: isVisible, step1: !!step1, step2: !!step2 };
    } else {
        console.log('❌ Modal non trouvé dans le DOM');
        return { present: false };
    }
}

function debugPatientLoading() {
    console.log('\n🔍 2. Chargement des patients...');
    
    // Tester l'API des patients
    if (typeof window.secretaryAPI !== 'undefined') {
        console.log('✅ secretaryAPI disponible');
        
        if (typeof window.secretaryAPI.getPatients === 'function') {
            console.log('✅ getPatients disponible');
            
            // Tester l'appel API
            window.secretaryAPI.getPatients()
                .then(response => {
                    console.log('✅ API getPatients réussie');
                    console.log(`📊 Patients trouvés: ${response.patients?.length || 0}`);
                    if (response.patients?.length > 0) {
                        console.log(`👤 Premier patient: ${response.patients[0].firstName} ${response.patients[0].lastName}`);
                    }
                })
                .catch(error => {
                    console.log('❌ Erreur API getPatients:', error.message);
                    console.log('🔍 Détails:', error);
                });
        } else {
            console.log('❌ getPatients non disponible');
        }
    } else {
        console.log('❌ secretaryAPI non disponible');
    }
}

function debugConsultationCreation() {
    console.log('\n🔍 3. Création de consultation...');
    
    // Vérifier doctorAPI
    if (typeof window.doctorAPI !== 'undefined') {
        console.log('✅ doctorAPI disponible');
        
        const requiredMethods = ['createFullConsultation'];
        requiredMethods.forEach(method => {
            if (typeof window.doctorAPI[method] === 'function') {
                console.log(`✅ ${method} disponible`);
            } else {
                console.log(`❌ ${method} manquante`);
            }
        });
    } else {
        console.log('❌ doctorAPI non disponible');
    }
    
    // Vérifier secretaryAPI pour createVisit
    if (typeof window.secretaryAPI !== 'undefined') {
        if (typeof window.secretaryAPI.createVisit === 'function') {
            console.log('✅ createVisit disponible');
        } else {
            console.log('❌ createVisit manquante');
        }
    }
}

function debugFormInteractions() {
    console.log('\n🔍 4. Interactions formulaire...');
    
    const modal = document.querySelector('.fixed.inset-0');
    if (!modal) {
        console.log('❌ Modal non ouvert - ouvrez le modal d\'abord');
        return;
    }
    
    // Vérifier les champs de recherche
    const searchInput = modal.querySelector('input[placeholder*="Rechercher"]');
    if (searchInput) {
        console.log('✅ Champ de recherche trouvé');
        console.log(`📝 Valeur actuelle: "${searchInput.value}"`);
        console.log(`🔒 Désactivé: ${searchInput.disabled ? 'OUI' : 'NON'}`);
    } else {
        console.log('❌ Champ de recherche non trouvé');
    }
    
    // Vérifier les patients affichés
    const patientCards = modal.querySelectorAll('[class*="cursor-pointer"]');
    console.log(`👥 Patients affichés: ${patientCards.length}`);
    
    // Vérifier les boutons
    const buttons = modal.querySelectorAll('button');
    console.log(`🔘 Boutons trouvés: ${buttons.length}`);
    buttons.forEach((btn, index) => {
        const text = btn.textContent.trim();
        const disabled = btn.disabled;
        console.log(`   ${index + 1}. "${text}" - ${disabled ? 'DÉSACTIVÉ' : 'ACTIF'}`);
    });
}

function debugNetworkRequests() {
    console.log('\n🔍 5. Requêtes réseau...');
    
    // Intercepter les requêtes fetch
    const originalFetch = window.fetch;
    const requests = [];
    
    window.fetch = function(...args) {
        const url = args[0];
        console.log(`🌐 Requête: ${url}`);
        requests.push({ url, timestamp: new Date() });
        
        return originalFetch.apply(this, args)
            .then(response => {
                console.log(`✅ Réponse ${response.status}: ${url}`);
                return response;
            })
            .catch(error => {
                console.log(`❌ Erreur requête: ${url}`, error);
                throw error;
            });
    };
    
    // Restaurer après 10 secondes
    setTimeout(() => {
        window.fetch = originalFetch;
        console.log(`📊 Total requêtes interceptées: ${requests.length}`);
    }, 10000);
    
    console.log('🎯 Interception activée pour 10 secondes');
}

function debugConsoleErrors() {
    console.log('\n🔍 6. Erreurs console...');
    
    // Capturer les erreurs
    const originalError = console.error;
    const originalWarn = console.warn;
    const errors = [];
    const warnings = [];
    
    console.error = function(...args) {
        errors.push(args.join(' '));
        originalError.apply(console, args);
    };
    
    console.warn = function(...args) {
        warnings.push(args.join(' '));
        originalWarn.apply(console, args);
    };
    
    setTimeout(() => {
        console.error = originalError;
        console.warn = originalWarn;
        
        console.log(`🐛 Erreurs capturées: ${errors.length}`);
        errors.forEach((error, index) => {
            console.log(`   ${index + 1}. ${error}`);
        });
        
        console.log(`⚠️ Avertissements capturés: ${warnings.length}`);
        warnings.forEach((warning, index) => {
            console.log(`   ${index + 1}. ${warning}`);
        });
    }, 5000);
    
    console.log('🎯 Capture d\'erreurs activée pour 5 secondes');
}

function simulatePatientSelection() {
    console.log('\n🔍 7. Simulation sélection patient...');
    
    const modal = document.querySelector('.fixed.inset-0');
    if (!modal) {
        console.log('❌ Modal non ouvert');
        return;
    }
    
    const patientCards = modal.querySelectorAll('[class*="cursor-pointer"]');
    if (patientCards.length > 0) {
        console.log(`👥 ${patientCards.length} patients disponibles`);
        console.log('💡 Cliquez sur un patient pour tester la sélection');
        
        // Ajouter des listeners temporaires pour debug
        patientCards.forEach((card, index) => {
            const originalClick = card.onclick;
            card.onclick = function(e) {
                console.log(`🎯 Patient ${index + 1} sélectionné`);
                if (originalClick) {
                    originalClick.call(this, e);
                }
            };
        });
        
        return { available: true, count: patientCards.length };
    } else {
        console.log('❌ Aucun patient disponible pour sélection');
        return { available: false, count: 0 };
    }
}

function testFormSubmission() {
    console.log('\n🔍 8. Test soumission formulaire...');
    
    const modal = document.querySelector('.fixed.inset-0');
    if (!modal) {
        console.log('❌ Modal non ouvert');
        return;
    }
    
    // Vérifier si on est à l'étape 2
    const diagnosticField = modal.querySelector('textarea[placeholder*="diagnostic"]');
    if (diagnosticField) {
        console.log('✅ Formulaire de consultation trouvé');
        
        const submitButton = modal.querySelector('button[type="submit"]');
        if (submitButton) {
            console.log('✅ Bouton de soumission trouvé');
            console.log(`🔒 Désactivé: ${submitButton.disabled ? 'OUI' : 'NON'}`);
            console.log(`📝 Texte: "${submitButton.textContent.trim()}"`);
            
            // Vérifier les champs requis
            const diagnosis = diagnosticField.value.trim();
            console.log(`📋 Diagnostic saisi: "${diagnosis}"`);
            console.log(`✅ Diagnostic valide: ${diagnosis.length > 0 ? 'OUI' : 'NON'}`);
            
            return { 
                formFound: true, 
                submitButton: true, 
                diagnosisValid: diagnosis.length > 0,
                buttonDisabled: submitButton.disabled
            };
        } else {
            console.log('❌ Bouton de soumission non trouvé');
            return { formFound: true, submitButton: false };
        }
    } else {
        console.log('⚠️ Pas à l\'étape 2 ou formulaire non trouvé');
        return { formFound: false };
    }
}

function runFullDiagnostic() {
    console.log('🚀 DIAGNOSTIC COMPLET NOUVELLE CONSULTATION');
    console.log('============================================');
    
    const results = {
        modal: debugModalState(),
        patients: debugPatientLoading(),
        consultation: debugConsultationCreation(),
        form: debugFormInteractions(),
        submission: testFormSubmission(),
        simulation: simulatePatientSelection()
    };
    
    // Activer les captures
    debugNetworkRequests();
    debugConsoleErrors();
    
    console.log('\n📊 RÉSUMÉ DIAGNOSTIC');
    console.log('====================');
    
    const issues = [];
    
    if (!results.modal.present) {
        issues.push('Modal non présent dans le DOM');
    }
    
    if (typeof window.secretaryAPI === 'undefined') {
        issues.push('secretaryAPI non disponible');
    }
    
    if (typeof window.doctorAPI === 'undefined') {
        issues.push('doctorAPI non disponible');
    }
    
    if (!results.simulation.available) {
        issues.push('Aucun patient disponible pour sélection');
    }
    
    console.log(`🚨 Problèmes détectés: ${issues.length}`);
    issues.forEach((issue, index) => {
        console.log(`   ${index + 1}. ${issue}`);
    });
    
    if (issues.length === 0) {
        console.log('✅ Aucun problème majeur détecté');
        console.log('💡 Testez manuellement le workflow complet');
    } else {
        console.log('⚠️ Problèmes à résoudre avant test complet');
    }
    
    console.log('\n🎯 ACTIONS RECOMMANDÉES:');
    console.log('1. Ouvrir le modal "Nouvelle Consultation"');
    console.log('2. Vérifier que les patients se chargent');
    console.log('3. Sélectionner un patient');
    console.log('4. Remplir le diagnostic');
    console.log('5. Tenter la soumission');
    
    return results;
}

// Export et disponibilité globale
if (typeof window !== 'undefined') {
    window.debugModalState = debugModalState;
    window.debugPatientLoading = debugPatientLoading;
    window.debugConsultationCreation = debugConsultationCreation;
    window.debugFormInteractions = debugFormInteractions;
    window.debugNetworkRequests = debugNetworkRequests;
    window.debugConsoleErrors = debugConsoleErrors;
    window.simulatePatientSelection = simulatePatientSelection;
    window.testFormSubmission = testFormSubmission;
    window.runFullDiagnostic = runFullDiagnostic;
    
    console.log('\n🎮 COMMANDES DISPONIBLES:');
    console.log('runFullDiagnostic() - Diagnostic complet');
    console.log('debugModalState() - État du modal');
    console.log('debugPatientLoading() - Chargement patients');
    console.log('debugFormInteractions() - Interactions formulaire');
    console.log('testFormSubmission() - Test soumission');
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        debugModalState,
        debugPatientLoading,
        debugConsultationCreation,
        debugFormInteractions,
        debugNetworkRequests,
        debugConsoleErrors,
        simulatePatientSelection,
        testFormSubmission,
        runFullDiagnostic
    };
}
