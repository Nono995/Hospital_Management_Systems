@echo off
echo ========================================
echo   IMPORTATION COMPLETE HOSPITAL_DB
echo ========================================
echo.

echo ETAPE 1: Nettoyage du fichier SQL...
"C:\xampp\php\php.exe" clean_sql.php

if not exist clean_import.sql (
    echo ERREUR: Echec du nettoyage
    echo Tentative d'importation directe...
    goto direct_import
)
echo    OK - Fichier nettoye cree

echo.
echo ETAPE 2: Importation des donnees...
"C:\xampp\php\php.exe" import_clean.php

goto end

:direct_import
echo.
echo Importation directe sans nettoyage...
"C:\xampp\mysql\bin\mysql.exe" -u root -e "DROP DATABASE IF EXISTS hospital_db; CREATE DATABASE hospital_db;"
"C:\xampp\mysql\bin\mysql.exe" -u root hospital_db < prefixed_import_cleanchars.sql

:end
echo.
echo ========================================
echo   PROCESSUS TERMINE !
echo ========================================
echo.
echo Verifiez dans phpMyAdmin :
echo - http://localhost/phpmyadmin/
echo - Base : hospital_db
echo.

pause
