@echo off
echo ========================================
echo   CORRECTION DU FICHIER SQL
echo ========================================
echo.

echo Correction du fichier prefixed_import_cleanchars.sql...
"C:\xampp\php\php.exe" fix_sql_directly.php

if exist prefixed_import_cleanchars.sql (
    echo    OK - Fichier corrige
) else (
    echo    ERREUR - Fichier non trouve
    pause
    exit /b 1
)

echo.
echo ========================================
echo   CORRECTION TERMINEE !
echo ========================================
echo.
echo Votre fichier SQL a ete nettoye des erreurs.
echo Vous pouvez maintenant l'importer via :
echo - phpMyAdmin : http://localhost/phpmyadmin/
echo - Ou directement avec MySQL
echo.

pause
