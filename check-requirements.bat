@echo off
echo ========================================
echo   VERIFICATION DES PREREQUIS
echo ========================================

echo.
echo 1. Verification de Node.js...
node --version
if %errorlevel% neq 0 (
    echo ❌ Node.js n'est pas installe ou pas dans le PATH
    echo Telechargez Node.js depuis: https://nodejs.org/
) else (
    echo ✅ Node.js detecte
)

echo.
echo 2. Verification de Python...
python --version
if %errorlevel% neq 0 (
    echo ❌ Python n'est pas installe ou pas dans le PATH
    echo Telechargez Python depuis: https://www.python.org/downloads/
) else (
    echo ✅ Python detecte
)

echo.
echo 3. Verification de MySQL...
mysql --version
if %errorlevel% neq 0 (
    echo ❌ MySQL n'est pas installe ou pas dans le PATH
    echo Telechargez MySQL depuis: https://dev.mysql.com/downloads/
) else (
    echo ✅ MySQL detecte
)

echo.
echo ========================================
echo   VERIFICATION TERMINEE
echo ========================================
pause