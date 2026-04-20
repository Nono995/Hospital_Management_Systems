@echo off
echo Import de la base de donnees...
cd /d "%~dp0"
C:\xampp\mysql\bin\mysql.exe -uroot < backend\backups\hospital_db_complete_import.sql
if %ERRORLEVEL% EQU 0 (
    echo SUCCES: Base de donnees importee!
) else (
    echo ERREUR: Verifiez que MySQL est demarre dans XAMPP
)
pause
