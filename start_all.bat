@echo off
echo ========================================
echo Demarrage de l'application complete
echo ========================================

echo Demarrage du backend...
start "Backend Flask" cmd /k "cd backend && python app.py"

timeout /t 3 /nobreak >nul

echo Demarrage du frontend...
start "Frontend React" cmd /k "cd frontend && npm start"

echo.
echo ========================================
echo Application demarree!
echo Backend: http://localhost:5000
echo Frontend: http://localhost:3000
echo ========================================
