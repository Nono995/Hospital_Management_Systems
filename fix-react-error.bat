@echo off
echo Correction de l'erreur React Hook...

echo 1. Suppression des node_modules existants...
if exist node_modules rmdir /s /q node_modules
if exist frontend\node_modules rmdir /s /q frontend\node_modules

echo 2. Suppression des package-lock.json...
if exist package-lock.json del package-lock.json
if exist frontend\package-lock.json del frontend\package-lock.json

echo 3. Installation des dépendances racine...
npm install

echo 4. Installation des dépendances frontend...
cd frontend
npm install

echo 5. Vérification des versions...
npm list react react-dom react-router-dom

echo.
echo Correction terminée ! Vous pouvez maintenant démarrer l'application avec:
echo npm run dev
echo.
pause
