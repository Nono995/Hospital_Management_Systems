@echo off
echo ========================================
echo   CORRECTION BASE DE DONNEES HOSPITAL
echo ========================================
echo.

echo 1. Importation intelligente du schema...
php smart_import.php

echo.
echo 2. Correction des donnees care_notes...
php fix_care_notes.php

echo.
echo ========================================
echo   IMPORTATION TERMINEE !
echo ========================================
echo.
echo Vous pouvez maintenant :
echo - Ouvrir http://localhost/phpmyadmin/
echo - Verifier la base hospital_db
echo - Demarrer votre application
echo.

pause
