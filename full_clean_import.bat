@echo off
echo ========================================
echo   NETTOYAGE ET IMPORTATION SQL COMPLETE
echo ========================================
echo.

echo 1. Nettoyage du fichier SQL...
php clean_sql.php

if exist clean_import.sql (
    echo    OK - Fichier nettoye cree
) else (
    echo    ERREUR - Echec du nettoyage
    pause
    exit /b 1
)

echo.
echo 2. Importation du fichier nettoye...
php import_clean.php

echo.
echo ========================================
echo   PROCESSUS TERMINE !
echo ========================================
echo.
echo Verifiez dans phpMyAdmin :
echo - http://localhost/phpmyadmin/
echo - Base : hospital_db
echo - Tables : ~50 tables
echo - Donnees : presentes
echo.

pause
