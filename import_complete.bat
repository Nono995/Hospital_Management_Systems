@echo off
echo ========================================
echo   IMPORT COMPLET (Base + Tables Extra)
echo ========================================
cd /d "%~dp0"

echo.
echo Etape 1: Import base principale...
C:\xampp\mysql\bin\mysql.exe -uroot < backend\backups\hospital_db_complete_import.sql

echo.
echo Etape 2: Ajout tables manquantes...
C:\xampp\mysql\bin\mysql.exe -uroot < add_missing_tables.sql

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ========================================
    echo   IMPORT COMPLET REUSSI !
    echo ========================================
) else (
    echo.
    echo ========================================
    echo   ERREUR
    echo ========================================
)

pause
