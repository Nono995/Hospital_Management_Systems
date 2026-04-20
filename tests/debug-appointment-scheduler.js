// Script de diagnostic pour AppointmentScheduler
// À exécuter dans la console du navigateur

console.log('🔧 DIAGNOSTIC APPOINTMENT SCHEDULER');
console.log('===================================');

async function debugAppointmentScheduler() {
    console.log('\n🔍 Début du diagnostic...');
    
    // 1. Vérifier l'état de l'authentification
    console.log('\n👤 Vérification de l\'authentification:');
    const token = sessionStorage.getItem('token');
    const user = sessionStorage.getItem('user');
    
    if (!token) {
        console.log('❌ Token manquant');
        return;
    } else {
        console.log('✅ Token présent');
    }
    
    if (!user) {
        console.log('❌ Utilisateur manquant');
        return;
    } else {
        const userData = JSON.parse(user);
        console.log('✅ Utilisateur connecté:', userData.name, '- Rôle:', userData.role);
    }
    
    // 2. Tester la connectivité backend
    console.log('\n🌐 Test de connectivité backend:');
    try {
        const healthResponse = await fetch('http://localhost:5000/', {
            method: 'GET'
        });
        if (healthResponse.ok) {
            console.log('✅ Backend accessible');
        } else {
            console.log('❌ Backend non accessible:', healthResponse.status);
        }
    } catch (error) {
        console.log('❌ Erreur de connexion backend:', error.message);
        return;
    }
    
    // 3. Tester l'endpoint des médecins
    console.log('\n👨‍⚕️ Test de l\'endpoint médecins:');
    try {
        // Test avec cache-busting
        const doctorsResponse = await fetch(`http://localhost:5000/api/doctors/available?t=${Date.now()}`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
                'Cache-Control': 'no-cache',
                'Pragma': 'no-cache'
            }
        });
        
        console.log('📡 Statut de la réponse:', doctorsResponse.status, doctorsResponse.statusText);
        
        if (doctorsResponse.ok) {
            const data = await doctorsResponse.json();
            console.log('✅ Données reçues:', data);
            console.log('📋 Nombre de médecins:', data.doctors?.length || 0);
            
            if (data.doctors && data.doctors.length > 0) {
                console.log('👨‍⚕️ Médecins disponibles:');
                data.doctors.forEach((doctor, index) => {
                    console.log(`   ${index + 1}. Dr. ${doctor.name} (ID: ${doctor.id})`);
                });
            }
        } else {
            const errorText = await doctorsResponse.text();
            console.log('❌ Erreur:', errorText);
            
            // Analyser l'erreur
            if (doctorsResponse.status === 403) {
                console.log('🔒 Problème de permissions - Vérifiez le rôle utilisateur');
            } else if (doctorsResponse.status === 404) {
                console.log('🔍 Endpoint non trouvé - Vérifiez le backend');
            } else if (doctorsResponse.status === 401) {
                console.log('🔑 Token invalide - Reconnectez-vous');
            }
        }
    } catch (error) {
        console.log('❌ Erreur lors du test:', error.message);
        
        // Vérifier si c'est un problème CORS
        if (error.message.includes('CORS')) {
            console.log('🌐 Problème CORS détecté');
            console.log('💡 Solutions possibles:');
            console.log('   1. Redémarrer le backend');
            console.log('   2. Vider le cache du navigateur');
            console.log('   3. Vérifier la configuration CORS');
        }
    }
    
    // 4. Tester l'endpoint des patients
    console.log('\n👥 Test de l\'endpoint patients:');
    try {
        const patientsResponse = await fetch(`http://localhost:5000/patients?t=${Date.now()}`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
                'Cache-Control': 'no-cache'
            }
        });
        
        if (patientsResponse.ok) {
            const data = await patientsResponse.json();
            console.log('✅ Patients chargés:', data.patients?.length || 0);
        } else {
            console.log('❌ Erreur patients:', patientsResponse.status);
        }
    } catch (error) {
        console.log('❌ Erreur patients:', error.message);
    }
    
    // 5. Vérifier l'état du composant
    console.log('\n🖥️ Vérification de l\'interface:');
    const appointmentElements = document.querySelectorAll('[class*="appointment"], [class*="rendez-vous"]');
    console.log('📋 Éléments de rendez-vous trouvés:', appointmentElements.length);
    
    const doctorSelects = document.querySelectorAll('select');
    console.log('📝 Sélecteurs trouvés:', doctorSelects.length);
    
    // 6. Recommandations
    console.log('\n💡 Recommandations:');
    console.log('1. Vider le cache du navigateur (Ctrl+Shift+R)');
    console.log('2. Vérifier que le backend est démarré');
    console.log('3. Vérifier les permissions utilisateur');
    console.log('4. Redémarrer l\'application si nécessaire');
}

// Fonction pour forcer le rechargement du composant
function forceReloadAppointmentScheduler() {
    console.log('\n🔄 Rechargement forcé du composant...');
    
    // Simuler un clic sur le bouton Planning pour recharger
    const planningButton = Array.from(document.querySelectorAll('button')).find(btn => 
        btn.textContent.includes('Planning')
    );
    
    if (planningButton) {
        console.log('✅ Bouton Planning trouvé, rechargement...');
        planningButton.click();
        
        setTimeout(() => {
            console.log('🔄 Composant rechargé');
        }, 1000);
    } else {
        console.log('❌ Bouton Planning non trouvé');
    }
}

// Fonction pour nettoyer le cache
function clearBrowserCache() {
    console.log('\n🧹 Nettoyage du cache...');
    
    // Vider le localStorage et sessionStorage
    const tokenBackup = sessionStorage.getItem('token');
    const userBackup = sessionStorage.getItem('user');
    
    localStorage.clear();
    sessionStorage.clear();
    
    // Restaurer les données d'authentification
    if (tokenBackup) sessionStorage.setItem('token', tokenBackup);
    if (userBackup) sessionStorage.setItem('user', userBackup);
    
    console.log('✅ Cache nettoyé, données d\'authentification préservées');
    console.log('🔄 Rechargez la page pour appliquer les changements');
}

// Fonction de test rapide
async function quickTest() {
    console.log('\n⚡ Test rapide de l\'endpoint médecins...');
    
    const token = sessionStorage.getItem('token');
    if (!token) {
        console.log('❌ Pas de token');
        return;
    }
    
    try {
        const response = await fetch('http://localhost:5000/api/doctors/available', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (response.ok) {
            const data = await response.json();
            console.log('✅ Succès:', data.doctors?.length || 0, 'médecins');
        } else {
            console.log('❌ Erreur:', response.status);
        }
    } catch (error) {
        console.log('❌ Erreur:', error.message);
    }
}

// Export des fonctions
window.debugAppointmentScheduler = debugAppointmentScheduler;
window.forceReloadAppointmentScheduler = forceReloadAppointmentScheduler;
window.clearBrowserCache = clearBrowserCache;
window.quickTest = quickTest;

console.log('\n📝 Commandes disponibles:');
console.log('• debugAppointmentScheduler() - Diagnostic complet');
console.log('• quickTest() - Test rapide');
console.log('• forceReloadAppointmentScheduler() - Recharger le composant');
console.log('• clearBrowserCache() - Nettoyer le cache');

// Auto-exécution du test rapide
console.log('\n🚀 Exécution automatique du test rapide...');
setTimeout(quickTest, 1000);
