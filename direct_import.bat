@echo off
echo ========================================
echo   IMPORTATION DIRECTE MYSQL
echo ========================================
echo.

echo Suppression de l'ancienne base...
"C:\xampp\mysql\bin\mysql.exe" -u root -e "DROP DATABASE IF EXISTS hospital_db;"

echo Creation de la nouvelle base...
"C:\xampp\mysql\bin\mysql.exe" -u root -e "CREATE DATABASE hospital_db;"

echo.
echo Importation du fichier SQL...
"C:\xampp\mysql\bin\mysql.exe" -u root hospital_db < prefixed_import_cleanchars.sql

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ========================================
    echo   IMPORTATION REUSSIE !
    echo ========================================
    echo.
    echo Base de donnees: hospital_db
    echo Toutes les tables ont ete importees avec succes!
    echo.
    echo Verifiez dans phpMyAdmin: http://localhost/phpmyadmin/
) else (
    echo.
    echo ========================================
    echo   ERREUR LORS DE L'IMPORTATION
    echo ========================================
    echo.
    echo Des erreurs persistent dans le fichier SQL.
    echo Utilisez phpMyAdmin pour l'importation manuelle.
)

echo.
pause
