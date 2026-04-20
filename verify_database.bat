@echo off
echo ========================================
echo Verification et Correction de la Base
echo ========================================

echo.
echo Execution du script de verification...
C:\xampp\mysql\bin\mysql.exe -u root < verify_and_fix_db.sql

if %errorlevel% neq 0 (
    echo.
    echo ERREUR: La verification a echoue!
    pause
    exit /b 1
)

echo.
echo ========================================
echo Verification terminee avec succes!
echo ========================================
pause
