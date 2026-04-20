@echo off
echo ========================================
echo Correction de la Base de Donnees
echo ========================================

echo.
echo Execution des corrections...
C:\xampp\mysql\bin\mysql.exe -u root < fix_database.sql

if %errorlevel% neq 0 (
    echo.
    echo ERREUR: La correction a echoue!
    pause
    exit /b 1
)

echo.
echo ========================================
echo Corrections appliquees avec succes!
echo ========================================
pause
