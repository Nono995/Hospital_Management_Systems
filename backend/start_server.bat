@echo off
echo 🚀 Démarrage du serveur AF-MED Backend...
echo.
cd /d "%~dp0"
echo 📂 Dossier: %CD%
echo.
echo 🔧 Démarrage du serveur Flask...
python app.py
echo.
echo ⚠️ Le serveur s'est arrêté
pause
