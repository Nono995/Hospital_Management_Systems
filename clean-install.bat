@echo off
echo ========================================
echo   NETTOYAGE ET REINSTALLATION COMPLETE
echo ========================================
echo.

echo [1/8] Arret des processus Node.js...
taskkill /f /im node.exe >nul 2>&1
echo ✓ Processus arretes

echo.
echo [2/8] Suppression des caches et modules...
if exist "node_modules" rmdir /s /q "node_modules"
if exist "frontend\node_modules" rmdir /s /q "frontend\node_modules"
if exist "package-lock.json" del /q "package-lock.json"
if exist "frontend\package-lock.json" del /q "frontend\package-lock.json"
echo ✓ Fichiers supprimes

echo.
echo [3/8] Nettoyage cache npm...
npm cache clean --force
echo ✓ Cache nettoye

echo.
echo [4/8] Installation dependances racine...
npm install
if errorlevel 1 (
    echo ERREUR: Installation racine echouee
    pause
    exit /b 1
)
echo ✓ Dependances racine installees

echo.
echo [5/8] Installation dependances frontend...
cd frontend
npm install
if errorlevel 1 (
    echo ERREUR: Installation frontend echouee
    cd ..
    pause
    exit /b 1
)
echo ✓ Dependances frontend installees

echo.
echo [6/8] Verification des versions React...
npm list react react-dom react-router-dom --depth=0
cd ..

echo.
echo [7/8] Test de compilation...
cd frontend
npm run build >nul 2>&1
if errorlevel 1 (
    echo ATTENTION: Erreurs de compilation detectees
) else (
    echo ✓ Compilation reussie
)
cd ..

echo.
echo [8/8] Demarrage de l'application...
echo ✓ Pret a demarrer

echo.
echo ========================================
echo        INSTALLATION TERMINEE !
echo ========================================
echo.
echo L'application peut maintenant etre demarree avec:
echo npm run dev
echo.
echo Demarrer automatiquement ? (O/N)
set /p choice=
if /i "%choice%"=="O" (
    start cmd /k "npm run dev"
)

pause
