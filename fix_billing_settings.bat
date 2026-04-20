@echo off
echo Ajout des parametres de facturation...
C:\xampp\mysql\bin\mysql.exe -u root < fix_billing_settings.sql
echo.
echo Termine!
pause
