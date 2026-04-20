# Script PowerShell pour corriger l'erreur React Hook
Write-Host "=== Correction de l'erreur React Hook ===" -ForegroundColor Green

# Vérifier si nous sommes dans le bon dossier
if (-not (Test-Path "frontend\package.json")) {
    Write-Host "ERREUR: Ce script doit être exécuté depuis la racine du projet" -ForegroundColor Red
    Write-Host "Assurez-vous d'être dans le dossier Hosp_Ges_MVP" -ForegroundColor Yellow
    pause
    exit 1
}

Write-Host "1. Arrêt des processus Node.js en cours..." -ForegroundColor Yellow
Get-Process -Name "node" -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue

Write-Host "2. Suppression des node_modules existants..." -ForegroundColor Yellow
if (Test-Path "node_modules") {
    Remove-Item -Recurse -Force "node_modules"
    Write-Host "   ✓ node_modules racine supprimé" -ForegroundColor Green
}
if (Test-Path "frontend\node_modules") {
    Remove-Item -Recurse -Force "frontend\node_modules"
    Write-Host "   ✓ frontend\node_modules supprimé" -ForegroundColor Green
}

Write-Host "3. Suppression des fichiers de verrouillage..." -ForegroundColor Yellow
if (Test-Path "package-lock.json") {
    Remove-Item -Force "package-lock.json"
    Write-Host "   ✓ package-lock.json racine supprimé" -ForegroundColor Green
}
if (Test-Path "frontend\package-lock.json") {
    Remove-Item -Force "frontend\package-lock.json"
    Write-Host "   ✓ frontend\package-lock.json supprimé" -ForegroundColor Green
}

Write-Host "4. Nettoyage du cache npm..." -ForegroundColor Yellow
npm cache clean --force

Write-Host "5. Installation des dépendances racine..." -ForegroundColor Yellow
npm install
if ($LASTEXITCODE -ne 0) {
    Write-Host "ERREUR lors de l'installation des dépendances racine" -ForegroundColor Red
    pause
    exit 1
}

Write-Host "6. Installation des dépendances frontend..." -ForegroundColor Yellow
Set-Location "frontend"
npm install
if ($LASTEXITCODE -ne 0) {
    Write-Host "ERREUR lors de l'installation des dépendances frontend" -ForegroundColor Red
    Set-Location ".."
    pause
    exit 1
}

Write-Host "7. Vérification des versions..." -ForegroundColor Yellow
npm list react react-dom react-router-dom --depth=0

Set-Location ".."

Write-Host ""
Write-Host "=== CORRECTION TERMINÉE AVEC SUCCÈS ===" -ForegroundColor Green
Write-Host ""
Write-Host "Vous pouvez maintenant démarrer l'application avec:" -ForegroundColor Cyan
Write-Host "npm run dev" -ForegroundColor White
Write-Host ""
Write-Host "Appuyez sur une touche pour continuer..."
pause
