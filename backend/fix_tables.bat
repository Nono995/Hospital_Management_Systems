@echo off
"C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -h localhost hospital_db -e "source %~dp0fix_appointments_tables.sql"
pause