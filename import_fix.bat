@echo off
echo ========================================
echo   IMPORT COMPLET BASE DE DONNEES
echo ========================================
cd /d "%~dp0"

echo.
echo Suppression ancienne base...
C:\xampp\mysql\bin\mysql.exe -uroot -e "DROP DATABASE IF EXISTS hospital_db;"

echo.
echo Creation de la base...
C:\xampp\mysql\bin\mysql.exe -uroot -e "CREATE DATABASE hospital_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

echo.
echo Import du fichier SQL...
C:\xampp\mysql\bin\mysql.exe -uroot --default-character-set=utf8mb4 < backend\backups\hospital_db_complete_import.sql

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ========================================
    echo   IMPORT REUSSI !
    echo ========================================
) else (
    echo.
    echo ========================================
    echo   ERREUR LORS DE L'IMPORT
    echo ========================================
    echo Verifiez que MySQL est demarre dans XAMPP
)

echo.
pause
