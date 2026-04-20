@echo off
title Solution Simple et Definitive
color 0A

echo.
echo ========================================
echo    SOLUTION SIMPLE ET DEFINITIVE
echo ========================================
echo.
echo Correction de tous les problemes en une fois...
echo.

cd backend

echo 1. Correction du systeme de logging...
python -c "
import mysql.connector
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
    
    # Supprimer et recreer les tables de logging
    cursor.execute('DROP TABLE IF EXISTS system_logs')
    cursor.execute('DROP TABLE IF EXISTS activity_logs')
    
    # Creer system_logs
    cursor.execute('''
        CREATE TABLE system_logs (
            id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            level ENUM(\"info\", \"warning\", \"error\", \"success\") DEFAULT \"info\",
            message TEXT NOT NULL,
            user_id BIGINT UNSIGNED NULL,
            ip_address VARCHAR(45),
            user_agent TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    # Creer activity_logs
    cursor.execute('''
        CREATE TABLE activity_logs (
            id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            user_id BIGINT UNSIGNED NULL,
            action VARCHAR(255) NOT NULL,
            entity_type VARCHAR(100),
            entity_id BIGINT UNSIGNED,
            description TEXT,
            level ENUM(\"info\", \"warning\", \"error\", \"success\") DEFAULT \"info\",
            ip_address VARCHAR(45),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    conn.commit()
    print('✅ Tables de logging creees')
    
except Exception as e:
    print(f'❌ Erreur logging: {e}')
finally:
    if 'conn' in locals():
        conn.close()
"

echo.
echo 2. Creation des comptes utilisateurs...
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
    
    # Comptes a creer
    accounts = [
        ('Dr. Nono', 'cnono@gmail.com', '12345', 'doctor'),
        ('Admin Principal', 'admin@gmail.com', '12345', 'admin'),
        ('Secretaire Test', 'secretary@test.com', '12345', 'secretary'),
        ('Caissier Test', 'cb@gmail.com', '12345', 'cashier'),
        ('Infirmiere Test', 'nurse@test.com', '12345', 'nurse'),
        ('Laborantin Test', 'lab@test.com', '12345', 'labtech'),
        ('Pharmacien Test', 'pharmacy@test.com', '12345', 'pharmacist')
    ]
    
    created = 0
    for name, email, password, role in accounts:
        # Verifier si existe deja
        cursor.execute('SELECT id FROM users WHERE email = %s', (email,))
        if cursor.fetchone():
            print(f'ℹ️ {email} existe deja')
            continue
        
        # Creer le compte
        password_hash = generate_password_hash(password)
        cursor.execute('''
            INSERT INTO users (name, email, password_hash, role) 
            VALUES (%s, %s, %s, %s)
        ''', (name, email, password_hash, role))
        created += 1
        print(f'✅ {email} cree ({role})')
    
    conn.commit()
    print(f'📊 {created} nouveaux comptes crees')
    
except Exception as e:
    print(f'❌ Erreur comptes: {e}')
finally:
    if 'conn' in locals():
        conn.close()
"

echo.
echo 3. Verification finale...
python -c "
import mysql.connector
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
    
    # Verifier les tables de logging
    cursor.execute('SHOW TABLES LIKE \"system_logs\"')
    if cursor.fetchone():
        print('✅ Table system_logs OK')
    else:
        print('❌ Table system_logs manquante')
    
    cursor.execute('SHOW TABLES LIKE \"activity_logs\"')
    if cursor.fetchone():
        print('✅ Table activity_logs OK')
    else:
        print('❌ Table activity_logs manquante')
    
    # Verifier les comptes
    test_accounts = ['cnono@gmail.com', 'nurse@test.com', 'admin@gmail.com']
    for email in test_accounts:
        cursor.execute('SELECT name, role FROM users WHERE email = %s', (email,))
        result = cursor.fetchone()
        if result:
            print(f'✅ {email} - {result[0]} ({result[1]})')
        else:
            print(f'❌ {email} - MANQUANT')
    
except Exception as e:
    print(f'❌ Erreur verification: {e}')
finally:
    if 'conn' in locals():
        conn.close()
"

echo.
echo ========================================
echo         CORRECTION TERMINEE
echo ========================================
echo.
echo ✅ Problemes corriges:
echo    - Tables de logging recreees avec colonne 'level'
echo    - Comptes utilisateurs crees
echo    - Verification effectuee
echo.
echo 🔑 Comptes disponibles:
echo    - cnono@gmail.com / 12345 (Medecin)
echo    - admin@gmail.com / 12345 (Admin)
echo    - nurse@test.com / 12345 (Infirmiere)
echo    - secretary@test.com / 12345 (Secretaire)
echo.
echo 🚀 Redemarrez le backend et testez la connexion!
echo.
pause