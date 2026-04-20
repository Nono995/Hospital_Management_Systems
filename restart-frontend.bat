@echo off
echo 🔄 Redémarrage complet du frontend...

echo 📁 Changement de répertoire...
cd frontend

echo 🧹 Nettoyage du cache...
if exist "node_modules\.cache" rmdir /S /Q "node_modules\.cache"
if exist ".eslintcache" del ".eslintcache"

echo 🚀 Démarrage du serveur de développement...
npm start

pause
