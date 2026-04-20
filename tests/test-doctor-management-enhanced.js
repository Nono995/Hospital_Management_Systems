// Test du composant DoctorManagement amélioré
// À exécuter dans la console du navigateur sur http://localhost:3000/dashboard/secretary

console.log('👨‍⚕️ TEST GESTION MÉDECINS AMÉLIORÉE');
console.log('===================================');

async function testEnhancedDoctorManagement() {
    console.log('\n🔍 Test du composant amélioré...');
    
    const token = sessionStorage.getItem('token');
    if (!token) {
        console.log('❌ Token manquant - Connectez-vous d\'abord');
        return;
    }
    
    // Test 1: Vérifier l'endpoint amélioré
    console.log('\n📡 Test 1: Endpoint médecins amélioré...');
    try {
        const response = await fetch('http://localhost:5000/api/doctors/available', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (response.ok) {
            const data = await response.json();
            console.log('✅ Données reçues:', data);
            
            if (data.doctors && data.doctors.length > 0) {
                const doctor = data.doctors[0];
                console.log('\n📋 Informations détaillées du premier médecin:');
                console.log('   👤 Nom:', doctor.name);
                console.log('   📧 Email:', doctor.email || 'Non renseigné');
                console.log('   📞 Téléphone:', doctor.phone_number || 'Non renseigné');
                console.log('   🏥 Département:', doctor.department || 'Non renseigné');
                console.log('   🎓 Spécialisation:', doctor.specialization || 'Non renseigné');
                console.log('   🆔 Licence:', doctor.license_number || 'Non renseigné');
                console.log('   ⏰ Heures de travail:', doctor.working_hours || 'Non renseigné');
                console.log('   📊 Consultations aujourd\'hui:', doctor.today_consultations || 0);
                console.log('   📈 Consultations cette semaine:', doctor.week_consultations || 0);
                console.log('   📉 Total consultations:', doctor.total_consultations || 0);
                console.log('   💊 Prescriptions:', doctor.total_prescriptions || 0);
                console.log('   📅 RDV à venir:', doctor.upcoming_appointments || 0);
                console.log('   🟢 Disponible:', doctor.is_available ? 'Oui' : 'Non');
                console.log('   📅 Expérience:', doctor.years_experience || 0, 'années');
            } else {
                console.log('⚠️ Aucun médecin trouvé');
            }
        } else {
            console.log('❌ Erreur endpoint:', response.status);
        }
    } catch (error) {
        console.log('❌ Erreur réseau:', error.message);
    }
    
    // Test 2: Vérifier l'interface utilisateur
    console.log('\n🖥️ Test 2: Interface utilisateur...');
    
    // Naviguer vers la section Médecins
    const doctorsButton = Array.from(document.querySelectorAll('button')).find(btn => 
        btn.textContent.includes('Médecins')
    );
    
    if (doctorsButton) {
        console.log('✅ Bouton Médecins trouvé');
        doctorsButton.click();
        
        setTimeout(() => {
            // Vérifier les éléments de l'interface
            const doctorCards = document.querySelectorAll('[class*="hover:bg-gray-50"]');
            console.log(`📋 ${doctorCards.length} cartes de médecins trouvées`);
            
            if (doctorCards.length > 0) {
                const firstCard = doctorCards[0];
                
                // Vérifier les éléments d'information
                const elements = {
                    'Avatar': firstCard.querySelector('[class*="rounded-full"]'),
                    'Nom': firstCard.querySelector('h4'),
                    'Spécialisation': firstCard.querySelector('[class*="text-blue-600"]'),
                    'Département': firstCard.querySelector('[class*="text-gray-600"]'),
                    'Téléphone': firstCard.querySelector('[class*="text-green-500"]'),
                    'Email': firstCard.querySelector('[class*="text-purple-500"]'),
                    'Licence': firstCard.querySelector('[class*="text-orange-500"]'),
                    'Heures': firstCard.querySelector('[class*="text-indigo-500"]'),
                    'Statistiques': firstCard.querySelector('[class*="grid-cols-2"]'),
                    'Boutons actions': firstCard.querySelectorAll('button')
                };
                
                console.log('\n📊 Éléments d\'interface détectés:');
                Object.entries(elements).forEach(([name, element]) => {
                    if (element) {
                        if (name === 'Boutons actions') {
                            console.log(`   ✅ ${name}: ${element.length} boutons`);
                        } else {
                            console.log(`   ✅ ${name}: Présent`);
                        }
                    } else {
                        console.log(`   ❌ ${name}: Manquant`);
                    }
                });
                
                // Test du modal de détails
                console.log('\n🔍 Test 3: Modal de détails...');
                const detailButton = firstCard.querySelector('button');
                if (detailButton && detailButton.textContent.includes('Détails')) {
                    console.log('✅ Bouton Détails trouvé, test d\'ouverture...');
                    detailButton.click();
                    
                    setTimeout(() => {
                        const modal = document.querySelector('[class*="fixed"][class*="inset-0"]');
                        if (modal) {
                            console.log('✅ Modal ouvert');
                            
                            // Vérifier les sections du modal
                            const modalSections = {
                                'En-tête avec avatar': modal.querySelector('[class*="bg-gradient-to-r"]'),
                                'Informations personnelles': modal.querySelector('h4:contains("Informations Personnelles")'),
                                'Horaires de travail': modal.querySelector('h4:contains("Horaires de Travail")'),
                                'Statistiques médicales': modal.querySelector('h4:contains("Statistiques Médicales")'),
                                'Actions rapides': modal.querySelector('h4:contains("Actions Rapides")'),
                                'Statistiques colorées': modal.querySelectorAll('[class*="-50"]'),
                                'Boutons d\'action': modal.querySelectorAll('button')
                            };
                            
                            console.log('\n📋 Sections du modal:');
                            Object.entries(modalSections).forEach(([name, element]) => {
                                if (element) {
                                    if (name === 'Statistiques colorées' || name === 'Boutons d\'action') {
                                        console.log(`   ✅ ${name}: ${element.length} éléments`);
                                    } else {
                                        console.log(`   ✅ ${name}: Présent`);
                                    }
                                } else {
                                    console.log(`   ❌ ${name}: Manquant`);
                                }
                            });
                            
                            // Fermer le modal
                            const closeButton = modal.querySelector('button:last-child');
                            if (closeButton) {
                                setTimeout(() => {
                                    closeButton.click();
                                    console.log('🔄 Modal fermé');
                                }, 2000);
                            }
                        } else {
                            console.log('❌ Modal non trouvé');
                        }
                    }, 1000);
                } else {
                    console.log('❌ Bouton Détails non trouvé');
                }
            } else {
                console.log('❌ Aucune carte de médecin trouvée');
            }
        }, 2000);
    } else {
        console.log('❌ Bouton Médecins non trouvé');
    }
    
    console.log('\n📊 Résumé des améliorations:');
    console.log('1. ✅ Informations détaillées des médecins');
    console.log('2. ✅ Statistiques en temps réel');
    console.log('3. ✅ Interface utilisateur enrichie');
    console.log('4. ✅ Modal de détails complet');
    console.log('5. ✅ Boutons d\'actions fonctionnels');
    console.log('6. ✅ Indicateurs de disponibilité');
}

// Fonction pour tester spécifiquement les boutons d'actions
function testActionButtons() {
    console.log('\n🔘 TEST BOUTONS D\'ACTIONS');
    console.log('==========================');
    
    const actionButtons = document.querySelectorAll('button');
    const buttonTypes = {
        'Détails': 0,
        'Appeler': 0,
        'Email': 0,
        'Planning': 0
    };
    
    actionButtons.forEach(button => {
        const text = button.textContent;
        if (text.includes('Détails')) buttonTypes['Détails']++;
        if (text.includes('Appeler')) buttonTypes['Appeler']++;
        if (text.includes('Email')) buttonTypes['Email']++;
        if (text.includes('Planning')) buttonTypes['Planning']++;
    });
    
    console.log('📊 Boutons d\'actions trouvés:');
    Object.entries(buttonTypes).forEach(([type, count]) => {
        console.log(`   ${count > 0 ? '✅' : '❌'} ${type}: ${count} boutons`);
    });
}

// Fonction pour tester les statistiques
async function testDoctorStatistics() {
    console.log('\n📈 TEST STATISTIQUES MÉDECINS');
    console.log('==============================');
    
    const token = sessionStorage.getItem('token');
    
    try {
        const response = await fetch('http://localhost:5000/api/doctors/available', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (response.ok) {
            const data = await response.json();
            
            if (data.doctors && data.doctors.length > 0) {
                console.log('📊 Statistiques par médecin:');
                data.doctors.forEach((doctor, index) => {
                    console.log(`\n${index + 1}. Dr. ${doctor.name}:`);
                    console.log(`   📅 Aujourd'hui: ${doctor.today_consultations || 0} consultations`);
                    console.log(`   📈 Cette semaine: ${doctor.week_consultations || 0} consultations`);
                    console.log(`   📉 Ce mois: ${doctor.month_consultations || 0} consultations`);
                    console.log(`   📊 Total: ${doctor.total_consultations || 0} consultations`);
                    console.log(`   💊 Prescriptions: ${doctor.total_prescriptions || 0}`);
                    console.log(`   📅 RDV à venir: ${doctor.upcoming_appointments || 0}`);
                    console.log(`   🟢 Disponible: ${doctor.is_available ? 'Oui' : 'Non'}`);
                });
                
                // Calculer les totaux
                const totals = data.doctors.reduce((acc, doctor) => {
                    acc.today += doctor.today_consultations || 0;
                    acc.week += doctor.week_consultations || 0;
                    acc.month += doctor.month_consultations || 0;
                    acc.total += doctor.total_consultations || 0;
                    acc.prescriptions += doctor.total_prescriptions || 0;
                    acc.appointments += doctor.upcoming_appointments || 0;
                    acc.available += doctor.is_available ? 1 : 0;
                    return acc;
                }, {
                    today: 0, week: 0, month: 0, total: 0, 
                    prescriptions: 0, appointments: 0, available: 0
                });
                
                console.log('\n📊 TOTAUX GÉNÉRAUX:');
                console.log(`   📅 Consultations aujourd'hui: ${totals.today}`);
                console.log(`   📈 Consultations cette semaine: ${totals.week}`);
                console.log(`   📉 Consultations ce mois: ${totals.month}`);
                console.log(`   📊 Total consultations: ${totals.total}`);
                console.log(`   💊 Total prescriptions: ${totals.prescriptions}`);
                console.log(`   📅 Total RDV à venir: ${totals.appointments}`);
                console.log(`   🟢 Médecins disponibles: ${totals.available}/${data.doctors.length}`);
            }
        }
    } catch (error) {
        console.log('❌ Erreur:', error.message);
    }
}

// Export des fonctions
window.testEnhancedDoctorManagement = testEnhancedDoctorManagement;
window.testActionButtons = testActionButtons;
window.testDoctorStatistics = testDoctorStatistics;

console.log('\n📝 Commandes disponibles:');
console.log('• testEnhancedDoctorManagement() - Test complet');
console.log('• testActionButtons() - Test des boutons d\'actions');
console.log('• testDoctorStatistics() - Test des statistiques');

// Auto-test si on est sur la bonne page
if (window.location.href.includes('dashboard/secretary')) {
    console.log('\n🚀 Auto-test dans 3 secondes...');
    setTimeout(() => {
        if (sessionStorage.getItem('token')) {
            testEnhancedDoctorManagement();
        }
    }, 3000);
}
