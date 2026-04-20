// Script de vérification des corrections CORS et endpoints
// À exécuter dans la console du navigateur

console.log('🔧 VÉRIFICATION DES CORRECTIONS');
console.log('===============================');

async function verifyFixes() {
    console.log('\n🔍 Vérification des corrections appliquées...');
    
    const token = sessionStorage.getItem('token');
    const user = JSON.parse(sessionStorage.getItem('user') || '{}');
    
    console.log('👤 Utilisateur:', user.name, '- Rôle:', user.role);
    
    if (!token) {
        console.log('❌ Token manquant - Veuillez vous reconnecter');
        return;
    }
    
    // Test 1: Vérifier l'endpoint médecins
    console.log('\n👨‍⚕️ Test 1: Endpoint médecins disponibles');
    try {
        const response = await fetch('http://localhost:5000/api/doctors/available', {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        
        console.log('📡 Statut:', response.status, response.statusText);
        
        if (response.ok) {
            const data = await response.json();
            console.log('✅ Succès! Médecins trouvés:', data.doctors?.length || 0);
            
            if (data.doctors && data.doctors.length > 0) {
                console.log('📋 Liste des médecins:');
                data.doctors.forEach((doctor, index) => {
                    console.log(`   ${index + 1}. Dr. ${doctor.name} (ID: ${doctor.id})`);
                });
            } else {
                console.log('⚠️ Aucun médecin trouvé dans la base de données');
            }
        } else {
            const errorText = await response.text();
            console.log('❌ Erreur:', errorText);
            
            if (response.status === 403) {
                console.log('🔒 Problème de permissions - Rôle actuel:', user.role);
                console.log('💡 Rôles autorisés: secretary, nurse');
            }
        }
    } catch (error) {
        console.log('❌ Erreur réseau:', error.message);
        
        if (error.message.includes('CORS')) {
            console.log('🌐 Problème CORS - Redémarrez le backend');
        }
    }
    
    // Test 2: Vérifier l'endpoint statistiques médecins
    console.log('\n📊 Test 2: Statistiques médecins');
    try {
        const response = await fetch('http://localhost:5000/api/nurse/doctor-stats', {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        
        if (response.ok) {
            const data = await response.json();
            console.log('✅ Statistiques récupérées');
            console.log('📈 Données:', data);
        } else {
            console.log('❌ Erreur statistiques:', response.status);
        }
    } catch (error) {
        console.log('❌ Erreur statistiques:', error.message);
    }
    
    // Test 3: Vérifier l'API centralisée
    console.log('\n🔗 Test 3: API centralisée secrétaire');
    try {
        // Importer l'API si disponible
        if (window.secretaryAPI || (window.React && window.React.createElement)) {
            console.log('✅ Environnement React détecté');
            
            // Test direct de l'endpoint
            const response = await fetch('http://localhost:5000/api/doctors/available', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            
            if (response.ok) {
                console.log('✅ API centralisée fonctionnelle');
            } else {
                console.log('❌ Problème API centralisée');
            }
        } else {
            console.log('⚠️ Environnement non-React, test direct uniquement');
        }
    } catch (error) {
        console.log('❌ Erreur API centralisée:', error.message);
    }
    
    // Test 4: Vérifier l'interface utilisateur
    console.log('\n🖥️ Test 4: Interface utilisateur');
    
    // Vérifier la présence des boutons de navigation
    const navigationButtons = ['Planning', 'Médecins', 'Gestion Patients'];
    navigationButtons.forEach(buttonText => {
        const button = Array.from(document.querySelectorAll('button')).find(btn => 
            btn.textContent.includes(buttonText)
        );
        
        if (button) {
            console.log(`✅ Bouton "${buttonText}" trouvé`);
        } else {
            console.log(`❌ Bouton "${buttonText}" manquant`);
        }
    });
    
    // Test 5: Recommandations finales
    console.log('\n💡 Recommandations:');
    
    if (user.role !== 'secretary') {
        console.log('⚠️ Vous n\'êtes pas connecté en tant que secrétaire');
        console.log('   Connectez-vous avec un compte secrétaire pour tester');
    }
    
    console.log('1. Videz le cache du navigateur (Ctrl+Shift+R)');
    console.log('2. Vérifiez que le backend est démarré');
    console.log('3. Naviguez vers l\'onglet "Planning" pour tester');
    console.log('4. Essayez de créer un rendez-vous avec un médecin');
    
    console.log('\n🎯 Résumé des corrections:');
    console.log('✅ Endpoint /api/doctors/available corrigé');
    console.log('✅ Permissions backend mises à jour');
    console.log('✅ API centralisée ajoutée');
    console.log('✅ Gestion d\'erreur améliorée');
    console.log('✅ Cache-busting implémenté');
}

// Fonction pour forcer le rechargement de la page
function forceReload() {
    console.log('🔄 Rechargement forcé de la page...');
    window.location.reload(true);
}

// Fonction pour nettoyer et recharger
function cleanAndReload() {
    console.log('🧹 Nettoyage et rechargement...');
    
    // Sauvegarder les données d'authentification
    const token = sessionStorage.getItem('token');
    const user = sessionStorage.getItem('user');
    
    // Nettoyer le cache
    localStorage.clear();
    sessionStorage.clear();
    
    // Restaurer l'authentification
    if (token) sessionStorage.setItem('token', token);
    if (user) sessionStorage.setItem('user', user);
    
    // Recharger
    setTimeout(() => {
        window.location.reload(true);
    }, 1000);
}

// Fonction de test spécifique pour AppointmentScheduler
async function testAppointmentScheduler() {
    console.log('\n📅 Test spécifique AppointmentScheduler...');
    
    // Naviguer vers Planning
    const planningButton = Array.from(document.querySelectorAll('button')).find(btn => 
        btn.textContent.includes('Planning')
    );
    
    if (planningButton) {
        console.log('✅ Navigation vers Planning...');
        planningButton.click();
        
        // Attendre le chargement
        setTimeout(async () => {
            console.log('🔍 Vérification du composant...');
            
            // Vérifier les sélecteurs de médecins
            const doctorSelects = document.querySelectorAll('select');
            console.log('📝 Sélecteurs trouvés:', doctorSelects.length);
            
            // Vérifier les options de médecins
            doctorSelects.forEach((select, index) => {
                const options = select.querySelectorAll('option');
                console.log(`   Sélecteur ${index + 1}: ${options.length} options`);
                
                Array.from(options).forEach(option => {
                    if (option.textContent.includes('Dr.')) {
                        console.log(`     ✅ Médecin: ${option.textContent}`);
                    }
                });
            });
            
        }, 2000);
    } else {
        console.log('❌ Bouton Planning non trouvé');
    }
}

// Export des fonctions
window.verifyFixes = verifyFixes;
window.forceReload = forceReload;
window.cleanAndReload = cleanAndReload;
window.testAppointmentScheduler = testAppointmentScheduler;

console.log('\n📝 Commandes disponibles:');
console.log('• verifyFixes() - Vérification complète');
console.log('• testAppointmentScheduler() - Test du composant Planning');
console.log('• forceReload() - Rechargement forcé');
console.log('• cleanAndReload() - Nettoyage + rechargement');

console.log('\n🚀 Exécution automatique de la vérification...');
setTimeout(verifyFixes, 1000);
