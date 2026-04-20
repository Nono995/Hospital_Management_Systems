@echo off
echo ========================================
echo   IMPORTATION COMPLETE HOSPITAL_DB
echo ========================================
echo.

echo ETAPE 1: Nettoyage du fichier SQL...
php clean_sql.php

if not exist clean_import.sql (
    echo ERREUR: Echec du nettoyage
    pause
    exit /b 1
)
echo    OK - Fichier nettoye cree

echo.
echo ETAPE 2: Importation des donnees...
php import_clean.php

echo.
echo ETAPE 3: Verification finale...
php verify_final.php

echo.
echo ========================================
echo   IMPORTATION TERMINEE AVEC SUCCES !
echo ========================================
echo.
echo Votre base de donnees hospital_db est prete !
echo.
echo Prochaines etapes :
echo - Ouvrez http://localhost/phpmyadmin/
echo - Verifiez la base hospital_db
echo - Lancez votre application
echo.

pause
