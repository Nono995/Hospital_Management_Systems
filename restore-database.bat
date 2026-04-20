@echo off
echo ========================================
echo   RESTAURATION BASE DE DONNEES
echo ========================================

echo.
echo Sauvegardes disponibles :
echo 1. Schema de base (structure + donnees de test)
echo 2. Sauvegarde du 26/06/2025 - 21:41:55 (la plus recente)
echo 3. Sauvegarde du 26/06/2025 - 21:36:33
echo 4. Sauvegarde du 26/06/2025 - 21:21:56
echo 5. Sauvegarde du 26/06/2025 - 20:41:24
echo 6. Autres sauvegardes...

echo.
set /p choice="Choisissez une option (1-6) : "

if "%choice%"=="1" (
    echo Restauration du schema de base...
    mysql -u root -p hospital_db < backend\schema.sql
    if %errorlevel% equ 0 (
        echo ✅ Schema de base restaure avec succes
    ) else (
        echo ❌ Erreur lors de la restauration du schema
    )
) else if "%choice%"=="2" (
    echo Restauration de la sauvegarde la plus recente...
    mysql -u root -p hospital_db < backend\backups\hospital_db_backup_20250626_214155.sql
    if %errorlevel% equ 0 (
        echo ✅ Sauvegarde restauree avec succes
    ) else (
        echo ❌ Erreur lors de la restauration
    )
) else if "%choice%"=="3" (
    echo Restauration de la sauvegarde 21:36:33...
    mysql -u root -p hospital_db < backend\backups\hospital_db_backup_20250626_213633.sql
    if %errorlevel% equ 0 (
        echo ✅ Sauvegarde restauree avec succes
    ) else (
        echo ❌ Erreur lors de la restauration
    )
) else if "%choice%"=="4" (
    echo Restauration de la sauvegarde 21:21:56...
    mysql -u root -p hospital_db < backend\backups\hospital_db_backup_20250626_212156.sql
    if %errorlevel% equ 0 (
        echo ✅ Sauvegarde restauree avec succes
    ) else (
        echo ❌ Erreur lors de la restauration
    )
) else if "%choice%"=="5" (
    echo Restauration de la sauvegarde 20:41:24...
    mysql -u root -p hospital_db < backend\backups\hospital_db_backup_20250626_204124.sql
    if %errorlevel% equ 0 (
        echo ✅ Sauvegarde restauree avec succes
    ) else (
        echo ❌ Erreur lors de la restauration
    )
) else if "%choice%"=="6" (
    echo Sauvegardes disponibles dans backend\backups\ :
    dir /b backend\backups\*.sql
    echo.
    set /p backup_file="Entrez le nom du fichier : "
    mysql -u root -p hospital_db < backend\backups\%backup_file%
    if %errorlevel% equ 0 (
        echo ✅ Sauvegarde restauree avec succes
    ) else (
        echo ❌ Erreur lors de la restauration
    )
) else (
    echo Option invalide
)

echo.
pause