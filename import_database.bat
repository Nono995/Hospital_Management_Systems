@echo off
echo ========================================
echo   IMPORT BASE DE DONNEES HOSPITAL_DB
echo ========================================
echo.

REM Configuration
set DB_NAME=hospital_db
set DB_USER=root
set DB_PASS=
set SQL_FILE=backend\backups\hospital_db_complete_import.sql

REM Chemin MySQL (ajustez si nécessaire)
set MYSQL_PATH=C:\xampp\mysql\bin\mysql.exe

echo 1. Verification du fichier SQL...
if not exist "%SQL_FILE%" (
    echo ERREUR: Fichier SQL introuvable: %SQL_FILE%
    pause
    exit /b 1
)
echo    OK - Fichier trouve

echo.
echo 2. Suppression ancienne base (si existe)...
"%MYSQL_PATH%" -u%DB_USER% -e "DROP DATABASE IF EXISTS %DB_NAME%;"

echo.
echo 3. Import de la base de donnees...
echo    Cela peut prendre quelques minutes...
"%MYSQL_PATH%" -u%DB_USER% < "%SQL_FILE%"

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ========================================
    echo   IMPORT REUSSI !
    echo ========================================
    echo.
    echo Base de donnees: %DB_NAME%
    echo Fichier importe: %SQL_FILE%
    echo.
    echo Vous pouvez maintenant demarrer le backend
) else (
    echo.
    echo ========================================
    echo   ERREUR LORS DE L'IMPORT
    echo ========================================
    echo.
    echo Verifiez:
    echo - MySQL est demarre dans XAMPP
    echo - Le chemin MySQL est correct
    echo - Le fichier SQL est valide
)

echo.
pause
