// Test des vraies statistiques de rendez-vous des médecins
// À exécuter dans la console du navigateur

console.log('📊 TEST VRAIES STATISTIQUES RDV MÉDECINS');
console.log('========================================');

async function testRealAppointmentStats() {
    console.log('\n🔍 Test des vraies données de RDV...');
    
    const token = sessionStorage.getItem('token');
    if (!token) {
        console.log('❌ Token manquant - Connectez-vous d\'abord');
        return;
    }
    
    // Test 1: Vérifier l'endpoint amélioré
    console.log('\n📡 Test 1: Endpoint médecins avec statistiques RDV...');
    try {
        const response = await fetch('http://localhost:5000/api/doctors/available', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (response.ok) {
            const data = await response.json();
            console.log('✅ Données reçues:', data);
            
            if (data.doctors && data.doctors.length > 0) {
                console.log('\n📋 Statistiques RDV par médecin:');
                data.doctors.forEach((doctor, index) => {
                    console.log(`\n${index + 1}. Dr. ${doctor.name}:`);
                    console.log(`   📅 RDV aujourd'hui: ${doctor.today_appointments || 0}`);
                    console.log(`   📈 RDV cette semaine: ${doctor.current_week_appointments || 0}`);
                    console.log(`   📊 RDV ce mois: ${doctor.month_appointments || 0}`);
                    console.log(`   📋 Total RDV: ${doctor.total_appointments || 0}`);
                    console.log(`   🔮 RDV à venir: ${doctor.upcoming_appointments || 0}`);
                    console.log(`   ✅ RDV confirmés: ${doctor.confirmed_appointments || 0}`);
                    console.log(`   ⏳ RDV en attente: ${doctor.pending_appointments || 0}`);
                    console.log(`   🚨 RDV urgents: ${doctor.urgent_appointments || 0}`);
                    console.log(`   👥 Patients uniques: ${doctor.unique_patients_with_appointments || 0}`);
                });
                
                // Calculer les totaux
                const totals = data.doctors.reduce((acc, doctor) => {
                    acc.today += doctor.today_appointments || 0;
                    acc.week += doctor.current_week_appointments || 0;
                    acc.month += doctor.month_appointments || 0;
                    acc.total += doctor.total_appointments || 0;
                    acc.upcoming += doctor.upcoming_appointments || 0;
                    acc.confirmed += doctor.confirmed_appointments || 0;
                    acc.pending += doctor.pending_appointments || 0;
                    acc.urgent += doctor.urgent_appointments || 0;
                    acc.patients += doctor.unique_patients_with_appointments || 0;
                    return acc;
                }, {
                    today: 0, week: 0, month: 0, total: 0, upcoming: 0,
                    confirmed: 0, pending: 0, urgent: 0, patients: 0
                });
                
                console.log('\n📊 TOTAUX GÉNÉRAUX:');
                console.log(`   📅 RDV aujourd'hui: ${totals.today}`);
                console.log(`   📈 RDV cette semaine: ${totals.week}`);
                console.log(`   📊 RDV ce mois: ${totals.month}`);
                console.log(`   📋 Total RDV: ${totals.total}`);
                console.log(`   🔮 RDV à venir: ${totals.upcoming}`);
                console.log(`   ✅ RDV confirmés: ${totals.confirmed}`);
                console.log(`   ⏳ RDV en attente: ${totals.pending}`);
                console.log(`   🚨 RDV urgents: ${totals.urgent}`);
                console.log(`   👥 Total patients uniques: ${totals.patients}`);
            } else {
                console.log('⚠️ Aucun médecin trouvé');
            }
        } else {
            console.log('❌ Erreur endpoint:', response.status);
        }
    } catch (error) {
        console.log('❌ Erreur réseau:', error.message);
    }
    
    // Test 2: Vérifier l'affichage dans l'interface
    console.log('\n🖥️ Test 2: Affichage dans l\'interface...');
    
    // Naviguer vers la section Médecins
    const doctorsButton = Array.from(document.querySelectorAll('button')).find(btn => 
        btn.textContent.includes('Médecins')
    );
    
    if (doctorsButton) {
        console.log('✅ Bouton Médecins trouvé');
        doctorsButton.click();
        
        setTimeout(() => {
            // Vérifier les statistiques globales
            const globalStats = document.querySelectorAll('.bg-gradient-to-br');
            console.log(`📊 ${globalStats.length} cartes de statistiques globales trouvées`);
            
            globalStats.forEach((card, index) => {
                const title = card.querySelector('p')?.textContent;
                const value = card.querySelector('.text-3xl')?.textContent;
                console.log(`   ${index + 1}. ${title}: ${value}`);
            });
            
            // Vérifier les statistiques individuelles des médecins
            const doctorCards = document.querySelectorAll('[class*="hover:bg-gray-50"]');
            console.log(`\n👨‍⚕️ ${doctorCards.length} cartes de médecins trouvées`);
            
            doctorCards.forEach((card, index) => {
                const doctorName = card.querySelector('h4')?.textContent;
                const stats = card.querySelectorAll('.text-lg.font-bold');
                
                if (doctorName && stats.length >= 4) {
                    console.log(`\n${index + 1}. ${doctorName}:`);
                    console.log(`   Aujourd'hui: ${stats[0]?.textContent || '0'}`);
                    console.log(`   Cette semaine: ${stats[1]?.textContent || '0'}`);
                    console.log(`   Total: ${stats[2]?.textContent || '0'}`);
                    console.log(`   RDV à venir: ${stats[3]?.textContent || '0'}`);
                }
            });
            
        }, 2000);
    } else {
        console.log('❌ Bouton Médecins non trouvé');
    }
}

// Fonction pour créer un RDV de test et vérifier la mise à jour
async function createTestAppointmentAndVerify() {
    console.log('\n📅 TEST CRÉATION RDV + VÉRIFICATION STATS');
    console.log('==========================================');
    
    const token = sessionStorage.getItem('token');
    
    // Récupérer les stats avant
    console.log('\n📊 Récupération des stats AVANT création...');
    const beforeResponse = await fetch('http://localhost:5000/api/doctors/available', {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    
    let beforeStats = {};
    if (beforeResponse.ok) {
        const beforeData = await beforeResponse.json();
        if (beforeData.doctors && beforeData.doctors.length > 0) {
            const doctor = beforeData.doctors[0];
            beforeStats = {
                today: doctor.today_appointments || 0,
                week: doctor.current_week_appointments || 0,
                total: doctor.total_appointments || 0,
                upcoming: doctor.upcoming_appointments || 0
            };
            console.log(`✅ Stats AVANT pour Dr. ${doctor.name}:`, beforeStats);
        }
    }
    
    // Créer un RDV de test
    console.log('\n📝 Création d\'un RDV de test...');
    const testAppointment = {
        patient_id: 1,
        doctor_id: 1,
        appointment_date: new Date().toISOString().split('T')[0],
        appointment_time: '14:00',
        duration: 30,
        type: 'consultation',
        priority: 'normal',
        reason: 'Test de vérification des statistiques'
    };
    
    try {
        const createResponse = await fetch('http://localhost:5000/appointments', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(testAppointment)
        });
        
        if (createResponse.ok) {
            const result = await createResponse.json();
            console.log('✅ RDV créé:', result);
            
            // Attendre un peu puis récupérer les nouvelles stats
            setTimeout(async () => {
                console.log('\n📊 Récupération des stats APRÈS création...');
                const afterResponse = await fetch('http://localhost:5000/api/doctors/available', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                
                if (afterResponse.ok) {
                    const afterData = await afterResponse.json();
                    if (afterData.doctors && afterData.doctors.length > 0) {
                        const doctor = afterData.doctors[0];
                        const afterStats = {
                            today: doctor.today_appointments || 0,
                            week: doctor.current_week_appointments || 0,
                            total: doctor.total_appointments || 0,
                            upcoming: doctor.upcoming_appointments || 0
                        };
                        
                        console.log(`✅ Stats APRÈS pour Dr. ${doctor.name}:`, afterStats);
                        
                        // Comparer les stats
                        console.log('\n📈 COMPARAISON:');
                        console.log(`   Aujourd'hui: ${beforeStats.today} → ${afterStats.today} (${afterStats.today > beforeStats.today ? '+' : ''}${afterStats.today - beforeStats.today})`);
                        console.log(`   Cette semaine: ${beforeStats.week} → ${afterStats.week} (${afterStats.week > beforeStats.week ? '+' : ''}${afterStats.week - beforeStats.week})`);
                        console.log(`   Total: ${beforeStats.total} → ${afterStats.total} (${afterStats.total > beforeStats.total ? '+' : ''}${afterStats.total - beforeStats.total})`);
                        console.log(`   À venir: ${beforeStats.upcoming} → ${afterStats.upcoming} (${afterStats.upcoming > beforeStats.upcoming ? '+' : ''}${afterStats.upcoming - beforeStats.upcoming})`);
                        
                        if (afterStats.total > beforeStats.total) {
                            console.log('🎉 SUCCÈS: Les statistiques se mettent à jour correctement !');
                        } else {
                            console.log('⚠️ Les statistiques ne semblent pas se mettre à jour');
                        }
                    }
                }
            }, 2000);
            
        } else {
            console.log('❌ Erreur création RDV:', createResponse.status);
        }
    } catch (error) {
        console.log('❌ Erreur réseau:', error.message);
    }
}

// Fonction pour vérifier les données en temps réel
function monitorRealTimeStats() {
    console.log('\n⏱️ SURVEILLANCE TEMPS RÉEL');
    console.log('===========================');
    
    const token = sessionStorage.getItem('token');
    let previousStats = {};
    
    const checkStats = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/doctors/available', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            
            if (response.ok) {
                const data = await response.json();
                const currentTime = new Date().toLocaleTimeString();
                
                if (data.doctors && data.doctors.length > 0) {
                    const totals = data.doctors.reduce((acc, doctor) => {
                        acc.today += doctor.today_appointments || 0;
                        acc.week += doctor.current_week_appointments || 0;
                        acc.total += doctor.total_appointments || 0;
                        acc.upcoming += doctor.upcoming_appointments || 0;
                        return acc;
                    }, { today: 0, week: 0, total: 0, upcoming: 0 });
                    
                    // Vérifier s'il y a des changements
                    const hasChanges = JSON.stringify(totals) !== JSON.stringify(previousStats);
                    
                    if (hasChanges) {
                        console.log(`🔄 [${currentTime}] Changement détecté:`, totals);
                        previousStats = { ...totals };
                    } else {
                        console.log(`⏱️ [${currentTime}] Pas de changement:`, totals);
                    }
                }
            }
        } catch (error) {
            console.log('❌ Erreur surveillance:', error.message);
        }
    };
    
    console.log('🔄 Surveillance démarrée (vérification toutes les 10 secondes)');
    console.log('💡 Créez un RDV pour voir les changements en temps réel');
    
    // Vérification initiale
    checkStats();
    
    // Surveillance continue
    const interval = setInterval(checkStats, 10000);
    
    // Arrêter après 2 minutes
    setTimeout(() => {
        clearInterval(interval);
        console.log('⏹️ Surveillance arrêtée');
    }, 120000);
    
    return interval;
}

// Export des fonctions
window.testRealAppointmentStats = testRealAppointmentStats;
window.createTestAppointmentAndVerify = createTestAppointmentAndVerify;
window.monitorRealTimeStats = monitorRealTimeStats;

console.log('\n📝 Commandes disponibles:');
console.log('• testRealAppointmentStats() - Test des vraies statistiques');
console.log('• createTestAppointmentAndVerify() - Créer RDV et vérifier mise à jour');
console.log('• monitorRealTimeStats() - Surveillance temps réel (2min)');

// Auto-test si on est sur la bonne page
if (window.location.href.includes('dashboard/secretary')) {
    console.log('\n🚀 Auto-test dans 3 secondes...');
    setTimeout(() => {
        if (sessionStorage.getItem('token')) {
            testRealAppointmentStats();
        }
    }, 3000);
}
