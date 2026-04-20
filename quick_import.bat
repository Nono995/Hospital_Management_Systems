"C:\xampp\mysql\bin\mysql.exe" -u root -e "DROP DATABASE IF EXISTS hospital_db; CREATE DATABASE hospital_db;"
"C:\xampp\mysql\bin\mysql.exe" -u root hospital_db < prefixed_import_cleanchars.sql
