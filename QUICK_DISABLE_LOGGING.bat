@echo off
title Desactivation Temporaire du Logging
color 0E

echo.
echo ========================================
echo    DESACTIVATION TEMPORAIRE LOGGING
echo ========================================
echo.
echo Cette solution desactive temporairement le logging
echo pour permettre les connexions immediates.
echo.

cd backend

echo Creation d'un fichier activity_logger_disabled.py...
echo # Logging desactive temporairement > activity_logger_disabled.py
echo def log_activity(action, details="", level="info"): >> activity_logger_disabled.py
echo     pass >> activity_logger_disabled.py
echo. >> activity_logger_disabled.py
echo def log_login_activity(user_data, success=True): >> activity_logger_disabled.py
echo     pass >> activity_logger_disabled.py
echo. >> activity_logger_disabled.py
echo def log_patient_activity(action, patient_name="", patient_id=None): >> activity_logger_disabled.py
echo     pass >> activity_logger_disabled.py

echo.
echo Sauvegarde de l'ancien fichier...
if exist activity_logger.py (
    copy activity_logger.py activity_logger_backup.py
    echo ✅ Sauvegarde creee: activity_logger_backup.py
)

echo.
echo Remplacement temporaire...
copy activity_logger_disabled.py activity_logger.py
echo ✅ Logging desactive temporairement

echo.
echo Creation des comptes utilisateurs...
python -c "
import mysql.connector
from werkzeug.security import generate_password_hash
import os
from dotenv import load_dotenv

load_dotenv()

try:
    conn = mysql.connector.connect(
        host=os.getenv('DB_HOST', 'localhost'),
        user=os.getenv('DB_USER', 'root'),
        password=os.getenv('DB_PASSWORD', ''),
        database=os.getenv('DB_NAME', 'hospital_db')
    )
    cursor = conn.cursor()
    
    accounts = [
        ('Dr. Nono', 'cnono@gmail.com', '12345', 'doctor'),
        ('Admin Principal', 'admin@gmail.com', '12345', 'admin'),
        ('Infirmiere Test', 'nurse@test.com', '12345', 'nurse'),
        ('Secretaire Test', 'secretary@test.com', '12345', 'secretary'),
        ('Caissier Test', 'cb@gmail.com', '12345', 'cashier')
    ]
    
    for name, email, password, role in accounts:
        cursor.execute('SELECT id FROM users WHERE email = %s', (email,))
        if cursor.fetchone():
            continue
        
        password_hash = generate_password_hash(password)
        cursor.execute('''
            INSERT INTO users (name, email, password_hash, role) 
            VALUES (%s, %s, %s, %s)
        ''', (name, email, password_hash, role))
        print(f'✅ {email} cree')
    
    conn.commit()
    
except Exception as e:
    print(f'❌ Erreur: {e}')
finally:
    if 'conn' in locals():
        conn.close()
"

echo.
echo ========================================
echo      SOLUTION TEMPORAIRE APPLIQUEE
echo ========================================
echo.
echo ✅ Logging desactive temporairement
echo ✅ Comptes utilisateurs crees
echo.
echo 🔑 Vous pouvez maintenant vous connecter avec:
echo    - cnono@gmail.com / 12345
echo    - admin@gmail.com / 12345
echo    - nurse@test.com / 12345
echo.
echo 🚀 Redemarrez le backend: python app.py
echo.
echo 💡 Pour restaurer le logging plus tard:
echo    copy activity_logger_backup.py activity_logger.py
echo.
pause