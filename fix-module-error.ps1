# Script PowerShell pour corriger l'erreur de modules React
Write-Host "=== CORRECTION ERREUR MODULES REACT ===" -ForegroundColor Green

# Vérifier si nous sommes dans le bon dossier
if (-not (Test-Path "frontend\package.json")) {
    Write-Host "ERREUR: Ce script doit être exécuté depuis la racine du projet" -ForegroundColor Red
    pause
    exit 1
}

Write-Host "1. Arrêt des processus Node.js..." -ForegroundColor Yellow
Get-Process -Name "node" -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue

Write-Host "2. Suppression complète des modules frontend..." -ForegroundColor Yellow
Set-Location "frontend"
if (Test-Path "node_modules") {
    Remove-Item -Recurse -Force "node_modules"
    Write-Host "   ✓ node_modules supprimé" -ForegroundColor Green
}
if (Test-Path "package-lock.json") {
    Remove-Item -Force "package-lock.json"
    Write-Host "   ✓ package-lock.json supprimé" -ForegroundColor Green
}

Write-Host "3. Nettoyage du cache npm..." -ForegroundColor Yellow
npm cache clean --force

Write-Host "4. Installation avec versions exactes..." -ForegroundColor Yellow
npm install --exact
if ($LASTEXITCODE -ne 0) {
    Write-Host "ERREUR lors de l'installation" -ForegroundColor Red
    Set-Location ".."
    pause
    exit 1
}

Write-Host "5. Vérification des versions installées..." -ForegroundColor Yellow
npm list react react-dom react-router-dom --depth=0

Set-Location ".."

Write-Host ""
Write-Host "=== CORRECTION TERMINÉE ===" -ForegroundColor Green
Write-Host ""
Write-Host "L'application peut maintenant être démarrée avec:" -ForegroundColor Cyan
Write-Host "npm run dev" -ForegroundColor White
Write-Host ""

$choice = Read-Host "Démarrer automatiquement l'application ? (O/N)"
if ($choice -eq "O" -or $choice -eq "o") {
    Write-Host "Démarrage de l'application..." -ForegroundColor Green
    Start-Process cmd -ArgumentList "/k", "npm run dev"
}

Write-Host "Appuyez sur une touche pour continuer..."
pause
