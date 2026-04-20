@echo off
echo ========================================
echo Demarrage du Backend Flask
echo ========================================

cd backend

echo Verification de l'environnement virtuel...
if not exist "venv" (
    echo Creation de l'environnement virtuel...
    python -m venv venv
)

echo Activation de l'environnement virtuel...
call venv\Scripts\activate

echo Installation des dependances...
pip install -q flask flask-cors flask-jwt-extended pymysql python-dotenv

echo.
echo ========================================
echo Backend demarre sur http://localhost:5000
echo ========================================
echo.

python app.py
