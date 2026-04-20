@echo off
echo ========================================
echo Importing Hospital Database with Notifications
echo ========================================

echo.
echo Step 1: Importing base database...
C:\xampp\mysql\bin\mysql.exe -u root < backend\backups\hospital_db_complete_import.sql
if %errorlevel% neq 0 (
    echo ERROR: Base database import failed!
    pause
    exit /b 1
)
echo Base database imported successfully!

echo.
echo Step 2: Adding notifications table...
C:\xampp\mysql\bin\mysql.exe -u root < add_notifications_table.sql
if %errorlevel% neq 0 (
    echo ERROR: Notifications table creation failed!
    pause
    exit /b 1
)
echo Notifications table added successfully!

echo.
echo ========================================
echo Import completed successfully!
echo ========================================
pause
