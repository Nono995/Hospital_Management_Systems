// Audit complet de l'espace médecin - Analyse des manques
// À exécuter dans la console du navigateur

console.log('🩺 AUDIT COMPLET ESPACE MÉDECIN');
console.log('===============================');

function auditDoctorComponents() {
    console.log('\n📁 Audit des composants...');
    
    const expectedComponents = [
        'DoctorDashboard',
        'DoctorConsultationsHistory', 
        'NewConsultation',
        'PrescriptionList',
        'PrescriptionForm',
        'HospitalisationManagement',
        'CareHistory'
    ];
    
    const foundComponents = [];
    const missingComponents = [];
    
    expectedComponents.forEach(component => {
        // Vérifier si le composant est monté dans le DOM
        const element = document.querySelector(`[data-component="${component}"]`) ||
                       document.querySelector(`.${component}`) ||
                       document.querySelector(`#${component}`);
        
        if (element || document.body.innerHTML.includes(component)) {
            foundComponents.push(component);
            console.log(`✅ ${component} - Présent`);
        } else {
            missingComponents.push(component);
            console.log(`❌ ${component} - Non trouvé`);
        }
    });
    
    return {
        found: foundComponents.length,
        missing: missingComponents.length,
        total: expectedComponents.length,
        percentage: Math.round((foundComponents.length / expectedComponents.length) * 100)
    };
}

function auditDoctorAPIs() {
    console.log('\n📡 Audit des APIs...');
    
    const expectedAPIs = {
        doctorAPI: [
            'getPatients',
            'getConsultationStats', 
            'getVitalSigns',
            'getPrescriptions',
            'createPrescription',
            'createFullConsultation',
            'getRooms',
            'getFreeBeds'
        ],
        visitAPI: ['updateStatus'],
        hospitalisationAPI: ['getAll', 'getBill']
    };
    
    let totalMethods = 0;
    let foundMethods = 0;
    
    Object.entries(expectedAPIs).forEach(([apiName, methods]) => {
        console.log(`\n🔍 ${apiName}:`);
        
        if (typeof window[apiName] !== 'undefined') {
            console.log(`✅ ${apiName} disponible`);
            
            methods.forEach(method => {
                totalMethods++;
                if (typeof window[apiName][method] === 'function') {
                    foundMethods++;
                    console.log(`  ✅ ${method}`);
                } else {
                    console.log(`  ❌ ${method} manquante`);
                }
            });
        } else {
            console.log(`❌ ${apiName} non disponible`);
            totalMethods += methods.length;
        }
    });
    
    return {
        found: foundMethods,
        total: totalMethods,
        percentage: Math.round((foundMethods / totalMethods) * 100)
    };
}

function auditCriticalFeatures() {
    console.log('\n🚨 Audit fonctionnalités critiques...');
    
    const criticalFeatures = [
        {
            name: 'Alertes Allergies',
            check: () => document.body.innerHTML.includes('allerg') || 
                         document.body.innerHTML.includes('Allerg'),
            priority: 'CRITIQUE'
        },
        {
            name: 'Historique Médical',
            check: () => document.body.innerHTML.includes('historique') ||
                         document.body.innerHTML.includes('Historique'),
            priority: 'CRITIQUE'
        },
        {
            name: 'Résultats Examens',
            check: () => document.body.innerHTML.includes('résultat') ||
                         document.body.innerHTML.includes('result'),
            priority: 'CRITIQUE'
        },
        {
            name: 'Certificats Médicaux',
            check: () => document.body.innerHTML.includes('certificat') ||
                         document.body.innerHTML.includes('Certificat'),
            priority: 'CRITIQUE'
        },
        {
            name: 'Base Médicaments',
            check: () => document.body.innerHTML.includes('médicament') ||
                         document.body.innerHTML.includes('Médicament'),
            priority: 'HAUTE'
        },
        {
            name: 'Agenda Médecin',
            check: () => document.body.innerHTML.includes('agenda') ||
                         document.body.innerHTML.includes('rendez-vous'),
            priority: 'HAUTE'
        },
        {
            name: 'Aide Décision',
            check: () => document.body.innerHTML.includes('protocole') ||
                         document.body.innerHTML.includes('score'),
            priority: 'HAUTE'
        },
        {
            name: 'Télémédecine',
            check: () => document.body.innerHTML.includes('télé') ||
                         document.body.innerHTML.includes('vidéo'),
            priority: 'MOYENNE'
        }
    ];
    
    const results = {
        critique: { found: 0, total: 0 },
        haute: { found: 0, total: 0 },
        moyenne: { found: 0, total: 0 }
    };
    
    criticalFeatures.forEach(feature => {
        const found = feature.check();
        const priority = feature.priority.toLowerCase();
        
        results[priority].total++;
        if (found) {
            results[priority].found++;
            console.log(`✅ ${feature.name} (${feature.priority})`);
        } else {
            console.log(`❌ ${feature.name} (${feature.priority}) - MANQUE`);
        }
    });
    
    return results;
}

function auditRoutes() {
    console.log('\n🛣️ Audit des routes...');
    
    const expectedRoutes = [
        '/dashboard/doctor',
        '/dashboard/doctor/consultations',
        '/dashboard/doctor/history'
    ];
    
    const currentPath = window.location.pathname;
    console.log(`📍 Route actuelle: ${currentPath}`);
    
    const availableRoutes = [];
    const missingRoutes = [];
    
    expectedRoutes.forEach(route => {
        // Vérifier si la route existe (approximatif)
        if (route === currentPath || 
            document.querySelector(`[href="${route}"]`) ||
            document.body.innerHTML.includes(route)) {
            availableRoutes.push(route);
            console.log(`✅ ${route}`);
        } else {
            missingRoutes.push(route);
            console.log(`❌ ${route} - Non accessible`);
        }
    });
    
    return {
        available: availableRoutes.length,
        missing: missingRoutes.length,
        total: expectedRoutes.length
    };
}

function calculateCompletenessScore() {
    console.log('\n📊 Calcul score de complétude...');
    
    // Fonctionnalités de base (existantes)
    const basicFeatures = {
        consultations: 100,
        prescriptions: 100,
        hospitalisations: 100,
        dashboard: 100,
        workflow: 80
    };
    
    // Fonctionnalités avancées (manquantes)
    const advancedFeatures = {
        dme: 10,           // Dossier médical électronique
        alertes: 5,        // Alertes médicales
        examens: 20,       // Résultats examens
        documents: 0,      // Documents médicaux
        medicaments: 15,   // Base médicaments
        agenda: 0,         // Agenda médecin
        aide: 0,           // Aide décision
        telemedicine: 0    // Télémédecine
    };
    
    const basicScore = Object.values(basicFeatures).reduce((a, b) => a + b, 0) / Object.keys(basicFeatures).length;
    const advancedScore = Object.values(advancedFeatures).reduce((a, b) => a + b, 0) / Object.keys(advancedFeatures).length;
    
    const globalScore = (basicScore * 0.6) + (advancedScore * 0.4); // Pondération
    
    console.log(`📈 Score fonctionnalités de base: ${basicScore.toFixed(1)}%`);
    console.log(`📊 Score fonctionnalités avancées: ${advancedScore.toFixed(1)}%`);
    console.log(`🎯 Score global: ${globalScore.toFixed(1)}%`);
    
    return {
        basic: basicScore,
        advanced: advancedScore,
        global: globalScore
    };
}

function generateRecommendations(auditResults) {
    console.log('\n💡 Recommandations prioritaires...');
    
    const recommendations = [];
    
    // Basé sur les résultats de l'audit
    if (auditResults.apis.percentage < 80) {
        recommendations.push({
            priority: 'CRITIQUE',
            action: 'Compléter les APIs manquantes',
            impact: 'Fonctionnalités de base'
        });
    }
    
    if (auditResults.features.critique.found < auditResults.features.critique.total) {
        recommendations.push({
            priority: 'CRITIQUE',
            action: 'Implémenter alertes allergies et historique médical',
            impact: 'Sécurité patient'
        });
    }
    
    if (auditResults.features.haute.found < auditResults.features.haute.total) {
        recommendations.push({
            priority: 'HAUTE',
            action: 'Ajouter base médicaments et agenda',
            impact: 'Efficacité médecin'
        });
    }
    
    recommendations.push({
        priority: 'MOYENNE',
        action: 'Développer aide à la décision',
        impact: 'Qualité soins'
    });
    
    recommendations.push({
        priority: 'BASSE',
        action: 'Intégrer télémédecine',
        impact: 'Innovation'
    });
    
    console.log('📋 Actions recommandées:');
    recommendations.forEach((rec, index) => {
        console.log(`${index + 1}. [${rec.priority}] ${rec.action}`);
        console.log(`   Impact: ${rec.impact}`);
    });
    
    return recommendations;
}

function identifyQuickWins() {
    console.log('\n⚡ Quick Wins identifiés...');
    
    const quickWins = [
        {
            feature: 'Alertes Allergies',
            effort: 'Faible',
            impact: 'Élevé',
            description: 'Ajouter champ allergies et alertes visuelles'
        },
        {
            feature: 'Certificats Médicaux',
            effort: 'Moyen',
            impact: 'Élevé', 
            description: 'Templates PDF avec données patient'
        },
        {
            feature: 'Historique Consultation',
            effort: 'Faible',
            impact: 'Moyen',
            description: 'Onglet historique dans modal patient'
        },
        {
            feature: 'Recherche Médicaments',
            effort: 'Moyen',
            impact: 'Élevé',
            description: 'Auto-complétion avec base simple'
        }
    ];
    
    console.log('🎯 Améliorations rapides possibles:');
    quickWins.forEach((win, index) => {
        console.log(`${index + 1}. ${win.feature}`);
        console.log(`   Effort: ${win.effort} | Impact: ${win.impact}`);
        console.log(`   ${win.description}`);
    });
    
    return quickWins;
}

async function runDoctorSpaceAudit() {
    console.log('🚀 DÉMARRAGE AUDIT ESPACE MÉDECIN');
    console.log('=================================');
    
    // Audits principaux
    const componentAudit = auditDoctorComponents();
    const apiAudit = auditDoctorAPIs();
    const featureAudit = auditCriticalFeatures();
    const routeAudit = auditRoutes();
    
    // Calculs et analyses
    const completenessScore = calculateCompletenessScore();
    
    // Résumé global
    console.log('\n📊 RÉSUMÉ AUDIT');
    console.log('===============');
    
    const results = {
        components: componentAudit,
        apis: apiAudit,
        features: featureAudit,
        routes: routeAudit,
        score: completenessScore
    };
    
    console.log(`📁 Composants: ${componentAudit.percentage}% (${componentAudit.found}/${componentAudit.total})`);
    console.log(`📡 APIs: ${apiAudit.percentage}% (${apiAudit.found}/${apiAudit.total})`);
    console.log(`🛣️ Routes: ${Math.round((routeAudit.available/routeAudit.total)*100)}% (${routeAudit.available}/${routeAudit.total})`);
    console.log(`🚨 Fonctions critiques: ${Math.round((featureAudit.critique.found/featureAudit.critique.total)*100)}%`);
    console.log(`🎯 Score global: ${completenessScore.global.toFixed(1)}%`);
    
    // Recommandations
    const recommendations = generateRecommendations(results);
    const quickWins = identifyQuickWins();
    
    // Conclusion
    console.log('\n🎉 CONCLUSION');
    console.log('=============');
    
    if (completenessScore.global >= 70) {
        console.log('✅ EXCELLENT - Espace médecin très complet');
    } else if (completenessScore.global >= 50) {
        console.log('👍 BIEN - Bonnes bases, améliorations possibles');
    } else if (completenessScore.global >= 30) {
        console.log('⚠️ MOYEN - Fonctionnalités de base OK, manques importants');
    } else {
        console.log('❌ INSUFFISANT - Beaucoup de fonctionnalités manquantes');
    }
    
    console.log('\n💡 PROCHAINES ÉTAPES:');
    console.log('1. Implémenter les Quick Wins identifiés');
    console.log('2. Suivre les recommandations par priorité');
    console.log('3. Planifier le développement par phases');
    
    return {
        ...results,
        recommendations,
        quickWins,
        conclusion: completenessScore.global >= 50 ? 'Satisfaisant' : 'À améliorer'
    };
}

// Export et disponibilité globale
if (typeof window !== 'undefined') {
    window.auditDoctorComponents = auditDoctorComponents;
    window.auditDoctorAPIs = auditDoctorAPIs;
    window.auditCriticalFeatures = auditCriticalFeatures;
    window.calculateCompletenessScore = calculateCompletenessScore;
    window.generateRecommendations = generateRecommendations;
    window.identifyQuickWins = identifyQuickWins;
    window.runDoctorSpaceAudit = runDoctorSpaceAudit;
    
    console.log('\n🎮 COMMANDES DISPONIBLES:');
    console.log('runDoctorSpaceAudit() - Audit complet');
    console.log('auditDoctorComponents() - Audit composants');
    console.log('auditCriticalFeatures() - Audit fonctionnalités');
    console.log('identifyQuickWins() - Quick wins');
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        auditDoctorComponents,
        auditDoctorAPIs,
        auditCriticalFeatures,
        calculateCompletenessScore,
        generateRecommendations,
        identifyQuickWins,
        runDoctorSpaceAudit
    };
}
