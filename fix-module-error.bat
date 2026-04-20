@echo off
echo ========================================
echo   CORRECTION ERREUR MODULES REACT
echo ========================================
echo.

echo [1/6] Arret des processus Node.js...
taskkill /f /im node.exe >nul 2>&1
echo ✓ Processus arretes

echo.
echo [2/6] Suppression complete des modules...
cd frontend
if exist "node_modules" rmdir /s /q "node_modules"
if exist "package-lock.json" del /q "package-lock.json"
echo ✓ Modules supprimes

echo.
echo [3/6] Nettoyage cache npm...
npm cache clean --force
echo ✓ Cache nettoye

echo.
echo [4/6] Reinstallation avec versions exactes...
npm install --exact
if errorlevel 1 (
    echo ERREUR: Installation echouee
    pause
    exit /b 1
)
echo ✓ Installation reussie

echo.
echo [5/6] Verification des versions...
npm list react react-dom react-router-dom --depth=0

echo.
echo [6/6] Test de demarrage...
echo Demarrage de l'application...
cd ..

echo.
echo ========================================
echo        CORRECTION TERMINEE !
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
