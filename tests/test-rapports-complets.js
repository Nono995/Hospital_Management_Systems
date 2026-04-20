// Test complet du système de rapports avec vraies données
// À exécuter dans la console du navigateur sur la page Rapports

console.log('📊 TEST SYSTÈME DE RAPPORTS COMPLETS');
console.log('=====================================');

async function testRapportsComplets() {
    console.log('\n🔍 Test du système de rapports avec vraies données...');
    
    const token = sessionStorage.getItem('token');
    if (!token) {
        console.log('❌ Token manquant - Connectez-vous d\'abord');
        return;
    }
    
    // Test 1: Statistiques temps réel
    console.log('\n📈 Test 1: Statistiques temps réel...');
    try {
        const response = await fetch('http://localhost:5000/api/reports/stats/realtime', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (response.ok) {
            const data = await response.json();
            console.log('✅ Statistiques temps réel reçues:', data);
            
            if (data.status === 'success' && data.stats) {
                console.log('\n📊 Statistiques détaillées:');
                console.log(`   📅 Aujourd'hui: ${data.stats.today?.patients || 0} patients, ${(data.stats.today?.revenue || 0).toLocaleString('fr-FR', { style: 'currency', currency: 'XAF' })}`);
                console.log(`   📈 Cette semaine: ${data.stats.week?.patients || 0} patients, ${(data.stats.week?.revenue || 0).toLocaleString('fr-FR', { style: 'currency', currency: 'XAF' })}`);
                console.log(`   📊 Ce mois: ${data.stats.month?.patients || 0} patients, ${(data.stats.month?.revenue || 0).toLocaleString('fr-FR', { style: 'currency', currency: 'XAF' })}`);
                console.log(`   ⏳ En attente: ${data.stats.pending?.waitingPatients || 0} patients, ${data.stats.pending?.appointments || 0} RDV`);
            }
        } else {
            console.log('❌ Erreur statistiques temps réel:', response.status);
        }
    } catch (error) {
        console.log('❌ Erreur réseau statistiques:', error.message);
    }
    
    // Test 2: Rapport quotidien
    console.log('\n📅 Test 2: Rapport quotidien...');
    try {
        const reportConfig = {
            reportType: 'daily',
            startDate: new Date().toISOString().split('T')[0],
            endDate: new Date().toISOString().split('T')[0],
            serviceId: null
        };
        
        const response = await fetch('http://localhost:5000/api/reports/generate', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(reportConfig)
        });
        
        if (response.ok) {
            const data = await response.json();
            console.log('✅ Rapport quotidien généré:', data);
            
            if (data.status === 'success' && data.reportData) {
                const report = data.reportData;
                console.log('\n📋 Résumé du rapport quotidien:');
                console.log(`   👥 Total patients: ${report.summary?.totalPatients || 0}`);
                console.log(`   🏥 Total visites: ${report.summary?.totalVisites || 0}`);
                console.log(`   💰 Revenus total: ${(report.summary?.totalRevenue || 0).toLocaleString('fr-FR', { style: 'currency', currency: 'XAF' })}`);
                console.log(`   ✅ Taux completion: ${report.summary?.completionRate || 0}%`);
                
                if (report.dailyStats && report.dailyStats.length > 0) {
                    console.log(`\n📊 ${report.dailyStats.length} jours de données disponibles`);
                }
                
                if (report.serviceBreakdown && report.serviceBreakdown.length > 0) {
                    console.log(`\n🏥 ${report.serviceBreakdown.length} services actifs:`);
                    report.serviceBreakdown.slice(0, 3).forEach((service, index) => {
                        console.log(`   ${index + 1}. ${service.service}: ${service.count} visites`);
                    });
                }
                
                if (report.doctorStats && report.doctorStats.length > 0) {
                    console.log(`\n👨‍⚕️ ${report.doctorStats.length} médecins actifs:`);
                    report.doctorStats.slice(0, 3).forEach((doctor, index) => {
                        console.log(`   ${index + 1}. Dr. ${doctor.doctor}: ${doctor.consultations} consultations`);
                    });
                }
            }
        } else {
            console.log('❌ Erreur rapport quotidien:', response.status);
        }
    } catch (error) {
        console.log('❌ Erreur génération rapport:', error.message);
    }
    
    // Test 3: Rapport hebdomadaire
    console.log('\n📈 Test 3: Rapport hebdomadaire...');
    try {
        const reportConfig = {
            reportType: 'weekly',
            startDate: null, // Sera calculé automatiquement
            endDate: null,
            serviceId: null
        };
        
        const response = await fetch('http://localhost:5000/api/reports/generate', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(reportConfig)
        });
        
        if (response.ok) {
            const data = await response.json();
            console.log('✅ Rapport hebdomadaire généré');
            
            if (data.status === 'success' && data.reportData) {
                const report = data.reportData;
                console.log(`   📊 Période: ${report.reportConfig?.startDate} - ${report.reportConfig?.endDate}`);
                console.log(`   👥 Patients semaine: ${report.summary?.totalPatients || 0}`);
                console.log(`   💰 Revenus semaine: ${(report.summary?.totalRevenue || 0).toLocaleString('fr-FR', { style: 'currency', currency: 'XAF' })}`);
            }
        } else {
            console.log('❌ Erreur rapport hebdomadaire:', response.status);
        }
    } catch (error) {
        console.log('❌ Erreur rapport hebdomadaire:', error.message);
    }
    
    // Test 4: Rapport mensuel
    console.log('\n📊 Test 4: Rapport mensuel...');
    try {
        const reportConfig = {
            reportType: 'monthly',
            startDate: null, // Sera calculé automatiquement
            endDate: null,
            serviceId: null
        };
        
        const response = await fetch('http://localhost:5000/api/reports/generate', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(reportConfig)
        });
        
        if (response.ok) {
            const data = await response.json();
            console.log('✅ Rapport mensuel généré');
            
            if (data.status === 'success' && data.reportData) {
                const report = data.reportData;
                console.log(`   📊 Période: ${report.reportConfig?.startDate} - ${report.reportConfig?.endDate}`);
                console.log(`   👥 Patients mois: ${report.summary?.totalPatients || 0}`);
                console.log(`   💰 Revenus mois: ${(report.summary?.totalRevenue || 0).toLocaleString('fr-FR', { style: 'currency', currency: 'XAF' })}`);
            }
        } else {
            console.log('❌ Erreur rapport mensuel:', response.status);
        }
    } catch (error) {
        console.log('❌ Erreur rapport mensuel:', error.message);
    }
    
    // Test 5: Interface utilisateur
    console.log('\n🖥️ Test 5: Interface utilisateur...');
    
    // Vérifier les éléments de l'interface
    const elements = {
        'Statistiques temps réel': document.querySelector('[class*="from-blue-50 to-indigo-100"]'),
        'Configuration rapport': document.querySelector('select[value]'),
        'Bouton génération': document.querySelector('button:contains("Générer Rapport")'),
        'Graphiques': document.querySelector('[class*="h-40"]'),
        'Export CSV': document.querySelector('button:contains("Exporter CSV")'),
        'Impression': document.querySelector('button:contains("Imprimer")')
    };
    
    console.log('\n🔍 Éléments interface:');
    Object.entries(elements).forEach(([name, element]) => {
        console.log(`   ${element ? '✅' : '❌'} ${name}`);
    });
    
    // Test des graphiques
    const chartElements = document.querySelectorAll('[style*="height"]');
    console.log(`\n📊 ${chartElements.length} éléments graphiques trouvés`);
    
    // Test des données affichées
    const statCards = document.querySelectorAll('.text-2xl.font-bold');
    console.log(`📈 ${statCards.length} cartes de statistiques affichées`);
    
    console.log('\n🎉 Test complet terminé !');
}

// Fonction pour tester l'export CSV
async function testExportCSV() {
    console.log('\n📄 TEST EXPORT CSV');
    console.log('==================');
    
    // Simuler un clic sur le bouton d'export CSV
    const exportButton = Array.from(document.querySelectorAll('button')).find(btn => 
        btn.textContent.includes('Exporter CSV')
    );
    
    if (exportButton) {
        console.log('✅ Bouton Export CSV trouvé');
        exportButton.click();
        console.log('📥 Export CSV déclenché');
    } else {
        console.log('❌ Bouton Export CSV non trouvé');
    }
}

// Fonction pour tester l'impression
async function testPrint() {
    console.log('\n🖨️ TEST IMPRESSION');
    console.log('==================');
    
    const printButton = Array.from(document.querySelectorAll('button')).find(btn => 
        btn.textContent.includes('Imprimer')
    );
    
    if (printButton) {
        console.log('✅ Bouton Impression trouvé');
        printButton.click();
        console.log('🖨️ Impression déclenchée');
    } else {
        console.log('❌ Bouton Impression non trouvé');
    }
}

// Fonction pour tester les différents types de rapports
async function testAllReportTypes() {
    console.log('\n📋 TEST TOUS LES TYPES DE RAPPORTS');
    console.log('==================================');
    
    const reportTypes = ['daily', 'weekly', 'monthly', 'custom'];
    
    for (const type of reportTypes) {
        console.log(`\n📊 Test rapport ${type}...`);
        
        // Changer le type de rapport dans l'interface
        const selectElement = document.querySelector('select');
        if (selectElement) {
            selectElement.value = type;
            selectElement.dispatchEvent(new Event('change'));
            
            // Attendre un peu pour que le rapport se génère
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            console.log(`✅ Rapport ${type} configuré`);
        }
    }
}

// Export des fonctions
window.testRapportsComplets = testRapportsComplets;
window.testExportCSV = testExportCSV;
window.testPrint = testPrint;
window.testAllReportTypes = testAllReportTypes;

console.log('\n📝 Commandes disponibles:');
console.log('• testRapportsComplets() - Test complet du système de rapports');
console.log('• testExportCSV() - Test de l\'export CSV');
console.log('• testPrint() - Test de l\'impression');
console.log('• testAllReportTypes() - Test de tous les types de rapports');

// Auto-test si on est sur la bonne page
if (window.location.href.includes('dashboard/secretary')) {
    console.log('\n🚀 Auto-test dans 3 secondes...');
    setTimeout(() => {
        if (sessionStorage.getItem('token')) {
            testRapportsComplets();
        }
    }, 3000);
}
