@echo off
echo 🚀 DÉMARRAGE SERVEUR BACKEND AF-MED
echo =====================================

cd backend

echo 📊 Vérification des données...
python fix_endpoints_simple.py

echo.
echo 🌐 Démarrage du serveur backend...
echo ⚠️  GARDEZ CETTE FENÊTRE OUVERTE
echo.
echo 🔗 Une fois démarré, testez l'interface:
echo    http://localhost:3000/dashboard/nurse
echo    Email: cela@gmail.com
echo    Mot de passe: password123
echo    Onglet: 'Chambres & Lits'
echo.

python app.py
