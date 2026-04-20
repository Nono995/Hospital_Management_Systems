@echo off
echo Verification de la base de donnees...
"C:\xampp\mysql\bin\mysql.exe" -u root -e "USE hospital_db; SHOW TABLES;"
"C:\xampp\mysql\bin\mysql.exe" -u root -e "USE hospital_db; SELECT COUNT(*) as total_tables FROM information_schema.tables WHERE table_schema = 'hospital_db';"
"C:\xampp\mysql\bin\mysql.exe" -u root -e "USE hospital_db; SELECT COUNT(*) as activity_logs_count FROM activity_logs;"
echo.
echo Verification terminee.
pause
