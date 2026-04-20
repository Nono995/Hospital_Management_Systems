@echo off
echo ========================================
echo   RESTAURATION RAPIDE BASE DE DONNEES
echo ========================================

echo.
echo Configuration de votre base de donnees MySQL :
echo - Nom de la base : hospital_db
echo - Utilisateur : root
echo - Mot de passe : (a configurer dans backend\.env)

echo.
echo ETAPES :
echo 1. Assurez-vous que MySQL est demarre
echo 2. Configurez le mot de passe dans backend\.env
echo 3. Choisissez une option de restauration

echo.
echo OPTIONS DISPONIBLES :
echo 1. Restaurer la sauvegarde la plus recente (26/06/2025 21:41:55)
echo 2. Restaurer le schema de base avec donnees de test
echo 3. Annuler

echo.
set /p choice="Votre choix (1-3) : "

if "%choice%"=="1" (
    echo.
    echo Restauration de la sauvegarde la plus recente...
    echo Entrez votre mot de passe MySQL quand demande :
    mysql -u root -p hospital_db < backend\backups\hospital_db_backup_20250626_214155.sql
    if %errorlevel% equ 0 (
        echo.
        echo ✅ SUCCES ! Votre base de donnees a ete restauree
        echo.
        echo Comptes disponibles :
        echo - Admin : admin@hopital.com
        echo - Dr. Nono : nono@hopital.com  
        echo - Secretaire : secretaire@hopital.com
        echo - Caissier : caissier@hopital.com
        echo - Infirmiere : infirmiere@hopital.com
        echo - Labo : labo@hopital.com
        echo - Pharmacie : pharmacie@hopital.com
        echo.
        echo Mot de passe par defaut : 123456
    ) else (
        echo ❌ Erreur lors de la restauration
        echo Verifiez que MySQL est demarre et le mot de passe correct
    )
) else if "%choice%"=="2" (
    echo.
    echo Restauration du schema de base...
    echo Entrez votre mot de passe MySQL quand demande :
    mysql -u root -p hospital_db < backend\schema.sql
    if %errorlevel% equ 0 (
        echo ✅ Schema de base restaure avec succes
    ) else (
        echo ❌ Erreur lors de la restauration du schema
    )
) else if "%choice%"=="3" (
    echo Operation annulee
) else (
    echo Option invalide
)

echo.
pause