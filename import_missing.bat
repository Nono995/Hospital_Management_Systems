@echo off
echo ========================================
echo Import des 26 tables manquantes
echo ========================================

echo.
echo Tables a importer:
echo - activity_logs
echo - appointment_notifications
echo - appointments
echo - billing_settings
echo - care_notes
echo - dispensing_log
echo - doctor_availability
echo - doctor_availability_slots
echo - doctor_schedules
echo - drug_interactions
echo - financial_reports
echo - hospitalisation_bill_items
echo - hospitalisation_bills
echo - hospitalisation_payments
echo - hospitalisation_services
echo - inventory
echo - invoice_templates
echo - lab_test_payments
echo - medical_appointments
echo - notification_preferences
echo - prescription_items
echo - system_alerts
echo - system_logs
echo - user_sessions
echo - user_settings
echo - waiting_queue

echo.
echo Import en cours...
C:\xampp\mysql\bin\mysql.exe -u root < import_missing_tables.sql

if %errorlevel% neq 0 (
    echo.
    echo ERREUR: L'import a echoue!
    pause
    exit /b 1
)

echo.
echo ========================================
echo Import termine avec succes!
echo Total: 45 tables dans la base
echo ========================================
pause
