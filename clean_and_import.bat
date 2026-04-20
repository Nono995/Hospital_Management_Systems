@echo off
chcp 65001 >nul
echo ========================================
echo   NETTOYAGE ET IMPORT BASE DE DONNEES
echo ========================================
cd /d "%~dp0"

echo.
echo Suppression ancienne base...
C:\xampp\mysql\bin\mysql.exe -uroot -e "DROP DATABASE IF EXISTS hospital_db;"

echo.
echo Creation de la base...
C:\xampp\mysql\bin\mysql.exe -uroot -e "CREATE DATABASE hospital_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

echo.
echo Import avec encodage UTF-8...
C:\xampp\mysql\bin\mysql.exe -uroot --default-character-set=utf8mb4 hospital_db < prefixed_import_cleanchars.sql 2>error.log

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ========================================
    echo   IMPORT REUSSI !
    echo ========================================
    del error.log 2>nul
) else (
    echo.
    echo ========================================
    echo   ERREUR - Voir error.log
    echo ========================================
    type error.log
)

echo.
pause
