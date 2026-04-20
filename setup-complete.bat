@echo off
echo ========================================
echo   CONFIGURATION COMPLETE HOSP_GES_MVP
echo ========================================

echo.
echo Ce script va :
echo 1. Creer la base de donnees hospital_db
echo 2. Restaurer vos donnees
echo 3. Configurer l'environnement
echo 4. Lancer le projet

echo.
set /p confirm="Continuer ? (o/N) : "
if /i not "%confirm%"=="o" (
    echo Operation annulee
    pause
    exit /b
)

echo.
echo ETAPE 1 : Creation de la base de donnees
echo Entrez votre mot de passe MySQL root :
mysql -u root -p < create-database.sql
if %errorlevel% neq 0 (
    echo ❌ Erreur creation base de donnees
    pause
    exit /b 1
)

echo.
echo ETAPE 2 : Restauration des donnees
echo Entrez votre mot de passe MySQL root :
mysql -u root -p hospital_db < backend\backups\hospital_db_backup_20250626_214155.sql
if %errorlevel% neq 0 (
    echo ❌ Erreur restauration donnees
    pause
    exit /b 1
)

echo.
echo ETAPE 3 : Configuration terminee
echo ✅ Base de donnees restauree avec succes !

echo.
echo COMPTES DISPONIBLES :
echo =====================
echo Admin        : admin@hopital.com
echo Dr. Nono     : nono@hopital.com  
echo Dr. Michel   : docteur@hopital.com
echo Secretaire   : secretaire@hopital.com
echo Caissier     : caissier@hopital.com
echo Infirmiere   : infirmiere@hopital.com
echo Laborantin   : labo@hopital.com
echo Pharmacien   : pharmacie@hopital.com
echo.
echo Mot de passe par defaut : 123456

echo.
echo ETAPE 4 : Lancement du projet
set /p launch="Lancer le projet maintenant ? (o/N) : "
if /i "%launch%"=="o" (
    echo Demarrage du projet...
    npm run dev
) else (
    echo.
    echo Pour lancer le projet plus tard, utilisez :
    echo npm run dev
)

echo.
pause