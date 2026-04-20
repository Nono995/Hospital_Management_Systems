@echo off
echo ========================================
echo   LANCEMENT HOSP_GES_MVP
echo ========================================

echo.
echo 1. Configuration de la base de donnees...
echo Assurez-vous que MySQL est demarre et que la base 'hospital_db' existe.
echo Configurez le mot de passe MySQL dans backend\.env

echo.
echo 2. Installation des dependances frontend...
cd frontend
call npm install
if %errorlevel% neq 0 (
    echo ❌ Erreur lors de l'installation frontend
    pause
    exit /b 1
)

echo.
echo 3. Installation des dependances backend...
cd ..\backend
python -m pip install -r requirements.txt
if %errorlevel% neq 0 (
    echo ❌ Erreur lors de l'installation backend
    echo Verifiez que Python est installe
    pause
    exit /b 1
)

echo.
echo 4. Demarrage du projet...
cd ..
npm run dev

pause