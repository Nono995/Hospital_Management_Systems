@echo off
title Correction Erreur React - Hosp_Ges_MVP
color 0A

echo.
echo ========================================
echo   CORRECTION AUTOMATIQUE REACT HOOK
echo ========================================
echo.

echo [1/6] Verification du repertoire...
if not exist "frontend\package.json" (
    echo ERREUR: Fichier frontend\package.json non trouve
    echo Assurez-vous d'etre dans le dossier Hosp_Ges_MVP
    pause
    exit /b 1
)
echo ✓ Repertoire correct

echo.
echo [2/6] Arret des processus Node.js...
taskkill /f /im node.exe >nul 2>&1
echo ✓ Processus arretes

echo.
echo [3/6] Suppression des node_modules...
if exist "node_modules" (
    echo Suppression node_modules racine...
    rmdir /s /q "node_modules"
)
if exist "frontend\node_modules" (
    echo Suppression frontend\node_modules...
    rmdir /s /q "frontend\node_modules"
)
echo ✓ node_modules supprimes

echo.
echo [4/6] Suppression des package-lock.json...
if exist "package-lock.json" del /q "package-lock.json"
if exist "frontend\package-lock.json" del /q "frontend\package-lock.json"
echo ✓ Fichiers de verrouillage supprimes

echo.
echo [5/6] Nettoyage du cache npm...
npm cache clean --force
echo ✓ Cache nettoye

echo.
echo [6/6] Reinstallation des dependances...
echo Installation dependances racine...
call npm install
if errorlevel 1 (
    echo ERREUR lors de l'installation racine
    pause
    exit /b 1
)

echo Installation dependances frontend...
cd frontend
call npm install
if errorlevel 1 (
    echo ERREUR lors de l'installation frontend
    cd ..
    pause
    exit /b 1
)
cd ..

echo.
echo ========================================
echo        CORRECTION TERMINEE !
echo ========================================
echo.
echo L'application peut maintenant etre demarree avec:
echo npm run dev
echo.
echo Appuyez sur une touche pour demarrer automatiquement...
pause >nul

echo Demarrage de l'application...
start cmd /k "npm run dev"

echo.
echo Application en cours de demarrage...
echo Frontend: http://localhost:3000
echo Backend: http://localhost:5000
echo.
pause
