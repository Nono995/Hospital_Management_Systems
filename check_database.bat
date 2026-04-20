@echo off
echo Verification de la base de donnees...
echo.

echo 1. Liste des bases de donnees :
"C:\xampp\mysql\bin\mysql.exe" -u root -e "SHOW DATABASES;"

echo.
echo 2. Verification si hospital_db existe :
"C:\xampp\mysql\bin\mysql.exe" -u root -e "USE hospital_db; SHOW TABLES;"

echo.
echo 3. Comptage des tables dans hospital_db :
"C:\xampp\mysql\bin\mysql.exe" -u root -e "SELECT COUNT(*) as table_count FROM information_schema.tables WHERE table_schema = 'hospital_db';"

echo.
echo 4. Tables importantes :
"C:\xampp\mysql\bin\mysql.exe" -u root -e "USE hospital_db; SHOW TABLES LIKE 'users'; SHOW TABLES LIKE 'patients'; SHOW TABLES LIKE 'services';"

echo.
pause
