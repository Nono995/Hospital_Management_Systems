// Test des nouvelles fonctionnalités : patients consultés et modification médecins
// À exécuter dans la console du navigateur

console.log('👨‍⚕️ TEST PATIENTS CONSULTÉS + MODIFICATION MÉDECINS');
console.log('===================================================');

async function testDoctorEditAndPatients() {
    console.log('\n🔍 Test des nouvelles fonctionnalités...');
    
    const token = sessionStorage.getItem('token');
    if (!token) {
        console.log('❌ Token manquant - Connectez-vous d\'abord');
        return;
    }
    
    // Test 1: Vérifier les nouvelles données patients consultés
    console.log('\n📊 Test 1: Données patients consultés...');
    try {
        const response = await fetch('http://localhost:5000/api/doctors/available', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (response.ok) {
            const data = await response.json();
            console.log('✅ Données reçues:', data);
            
            if (data.doctors && data.doctors.length > 0) {
                console.log('\n📋 Nouvelles statistiques par médecin:');
                data.doctors.forEach((doctor, index) => {
                    console.log(`\n${index + 1}. Dr. ${doctor.name}:`);
                    console.log(`   📅 RDV aujourd'hui: ${doctor.today_appointments || 0}`);
                    console.log(`   📈 RDV cette semaine: ${doctor.current_week_appointments || 0}`);
                    console.log(`   👥 Patients consultés: ${doctor.patients_consulted || 0}`);
                    console.log(`   🔮 RDV à venir: ${doctor.upcoming_appointments || 0}`);
                    console.log(`   👥 Patients avec RDV: ${doctor.unique_patients_with_appointments || 0}`);
                    console.log(`   ✅ RDV terminés: ${doctor.patients_completed_appointments || 0}`);
                    console.log(`   🎓 Spécialité: ${doctor.specialization || 'Non renseignée'}`);
                    console.log(`   🏥 Département: ${doctor.department || 'Non renseigné'}`);
                });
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
            // Vérifier les nouvelles statistiques dans l'interface
            const doctorCards = document.querySelectorAll('[class*="hover:bg-gray-50"]');
            console.log(`👨‍⚕️ ${doctorCards.length} cartes de médecins trouvées`);
            
            if (doctorCards.length > 0) {
                const firstCard = doctorCards[0];
                
                // Vérifier les boutons d'actions
                const actionButtons = firstCard.querySelectorAll('button');
                console.log(`🔘 ${actionButtons.length} boutons d'actions trouvés`);
                
                const buttonTypes = {
                    'Détails': false,
                    'Modifier': false,
                    'Appeler': false,
                    'Email': false
                };
                
                actionButtons.forEach(button => {
                    const text = button.textContent;
                    if (text.includes('Détails')) buttonTypes['Détails'] = true;
                    if (text.includes('Modifier')) buttonTypes['Modifier'] = true;
                    if (text.includes('Appeler')) buttonTypes['Appeler'] = true;
                    if (text.includes('Email')) buttonTypes['Email'] = true;
                });
                
                console.log('\n🔘 Boutons d\'actions détectés:');
                Object.entries(buttonTypes).forEach(([type, found]) => {
                    console.log(`   ${found ? '✅' : '❌'} ${type}`);
                });
                
                // Vérifier les statistiques affichées
                const stats = firstCard.querySelectorAll('.text-lg.font-bold');
                if (stats.length >= 4) {
                    console.log('\n📊 Statistiques affichées:');
                    const labels = firstCard.querySelectorAll('.text-xs.text-gray-500');
                    labels.forEach((label, index) => {
                        if (stats[index]) {
                            console.log(`   ${label.textContent}: ${stats[index].textContent}`);
                        }
                    });
                }
                
                // Test du bouton Modifier
                const modifyButton = Array.from(actionButtons).find(btn => 
                    btn.textContent.includes('Modifier')
                );
                
                if (modifyButton) {
                    console.log('\n✏️ Test 3: Bouton Modifier...');
                    console.log('✅ Bouton Modifier trouvé, test d\'ouverture...');
                    modifyButton.click();
                    
                    setTimeout(() => {
                        const editModal = document.querySelector('[class*="fixed"][class*="inset-0"]');
                        if (editModal && editModal.textContent.includes('Modifier les informations')) {
                            console.log('✅ Modal de modification ouvert');
                            
                            // Vérifier les champs du formulaire
                            const formFields = {
                                'Nom': editModal.querySelector('input[type="text"]'),
                                'Email': editModal.querySelector('input[type="email"]'),
                                'Spécialité': editModal.querySelector('select'),
                                'Téléphone': editModal.querySelector('input[type="tel"]'),
                                'Département': editModal.querySelectorAll('input[type="text"]')[1],
                                'Licence': editModal.querySelectorAll('input[type="text"]')[2],
                                'Horaires': editModal.querySelectorAll('input[type="time"]')
                            };
                            
                            console.log('\n📝 Champs du formulaire:');
                            Object.entries(formFields).forEach(([name, field]) => {
                                if (field) {
                                    if (name === 'Horaires') {
                                        console.log(`   ✅ ${name}: ${field.length} champs`);
                                    } else {
                                        console.log(`   ✅ ${name}: Présent`);
                                    }
                                } else {
                                    console.log(`   ❌ ${name}: Manquant`);
                                }
                            });
                            
                            // Vérifier les options de spécialité
                            const specialtySelect = formFields['Spécialité'];
                            if (specialtySelect) {
                                const options = Array.from(specialtySelect.options);
                                console.log(`\n🎓 ${options.length} spécialités disponibles:`);
                                options.slice(0, 5).forEach((option, index) => {
                                    if (option.value) {
                                        console.log(`   ${index + 1}. ${option.textContent}`);
                                    }
                                });
                                if (options.length > 5) {
                                    console.log(`   ... et ${options.length - 5} autres`);
                                }
                            }
                            
                            // Fermer le modal
                            const cancelButton = editModal.querySelector('button:contains("Annuler")') || 
                                                editModal.querySelector('button:last-child');
                            if (cancelButton) {
                                setTimeout(() => {
                                    cancelButton.click();
                                    console.log('🔄 Modal fermé');
                                }, 2000);
                            }
                        } else {
                            console.log('❌ Modal de modification non trouvé');
                        }
                    }, 1000);
                } else {
                    console.log('❌ Bouton Modifier non trouvé');
                }
            }
        }, 2000);
    } else {
        console.log('❌ Bouton Médecins non trouvé');
    }
}

// Fonction pour tester la modification d'un médecin
async function testDoctorModification() {
    console.log('\n✏️ TEST MODIFICATION MÉDECIN');
    console.log('=============================');
    
    const token = sessionStorage.getItem('token');
    
    // Récupérer la liste des médecins
    try {
        const response = await fetch('http://localhost:5000/api/doctors/available', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (response.ok) {
            const data = await response.json();
            if (data.doctors && data.doctors.length > 0) {
                const doctor = data.doctors[0];
                console.log(`📝 Test de modification pour Dr. ${doctor.name}`);
                
                // Données de test pour la modification
                const updateData = {
                    name: doctor.name,
                    email: doctor.email,
                    specialization: 'Cardiologie',
                    department: 'Service de Cardiologie - Test',
                    license_number: '123456789',
                    phone_number: '+33 1 23 45 67 89',
                    working_hours: {
                        start: '09:00',
                        end: '17:00',
                        days: [1, 2, 3, 4, 5]
                    }
                };
                
                console.log('📋 Données de test:', updateData);
                
                // Effectuer la modification
                const updateResponse = await fetch(`http://localhost:5000/api/doctors/${doctor.id}`, {
                    method: 'PUT',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(updateData)
                });
                
                if (updateResponse.ok) {
                    const result = await updateResponse.json();
                    console.log('✅ Modification réussie:', result);
                    
                    // Vérifier que les données ont été mises à jour
                    setTimeout(async () => {
                        const verifyResponse = await fetch('http://localhost:5000/api/doctors/available', {
                            headers: { 'Authorization': `Bearer ${token}` }
                        });
                        
                        if (verifyResponse.ok) {
                            const verifyData = await verifyResponse.json();
                            const updatedDoctor = verifyData.doctors.find(d => d.id === doctor.id);
                            
                            if (updatedDoctor) {
                                console.log('\n🔍 Vérification des modifications:');
                                console.log(`   Spécialité: ${updatedDoctor.specialization}`);
                                console.log(`   Département: ${updatedDoctor.department}`);
                                console.log(`   Licence: ${updatedDoctor.license_number}`);
                                console.log(`   Téléphone: ${updatedDoctor.phone_number}`);
                                
                                if (updatedDoctor.specialization === 'Cardiologie') {
                                    console.log('🎉 SUCCÈS: Les modifications ont été appliquées !');
                                } else {
                                    console.log('⚠️ Les modifications ne semblent pas avoir été appliquées');
                                }
                            }
                        }
                    }, 1000);
                    
                } else {
                    const error = await updateResponse.json();
                    console.log('❌ Erreur modification:', error);
                }
            }
        }
    } catch (error) {
        console.log('❌ Erreur:', error.message);
    }
}

// Fonction pour vérifier les statistiques patients
function checkPatientStats() {
    console.log('\n👥 VÉRIFICATION STATISTIQUES PATIENTS');
    console.log('=====================================');
    
    // Vérifier dans l'interface
    const doctorCards = document.querySelectorAll('[class*="hover:bg-gray-50"]');
    
    if (doctorCards.length > 0) {
        console.log(`📊 Analyse de ${doctorCards.length} cartes de médecins:`);
        
        doctorCards.forEach((card, index) => {
            const doctorName = card.querySelector('h4')?.textContent;
            const stats = card.querySelectorAll('.text-lg.font-bold');
            const labels = card.querySelectorAll('.text-xs.text-gray-500');
            
            if (doctorName && stats.length >= 4) {
                console.log(`\n${index + 1}. ${doctorName}:`);
                
                labels.forEach((label, statIndex) => {
                    if (stats[statIndex]) {
                        const labelText = label.textContent;
                        const value = stats[statIndex].textContent;
                        
                        if (labelText.includes('Patients consultés')) {
                            console.log(`   👥 ${labelText}: ${value} ✅`);
                        } else {
                            console.log(`   📊 ${labelText}: ${value}`);
                        }
                    }
                });
            }
        });
    } else {
        console.log('❌ Aucune carte de médecin trouvée');
    }
}

// Export des fonctions
window.testDoctorEditAndPatients = testDoctorEditAndPatients;
window.testDoctorModification = testDoctorModification;
window.checkPatientStats = checkPatientStats;

console.log('\n📝 Commandes disponibles:');
console.log('• testDoctorEditAndPatients() - Test complet des nouvelles fonctionnalités');
console.log('• testDoctorModification() - Test de modification d\'un médecin');
console.log('• checkPatientStats() - Vérifier les statistiques patients');

// Auto-test si on est sur la bonne page
if (window.location.href.includes('dashboard/secretary')) {
    console.log('\n🚀 Auto-test dans 3 secondes...');
    setTimeout(() => {
        if (sessionStorage.getItem('token')) {
            testDoctorEditAndPatients();
        }
    }, 3000);
}
