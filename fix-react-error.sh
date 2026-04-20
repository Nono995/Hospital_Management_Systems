#!/bin/bash
echo "Correction de l'erreur React Hook..."

echo "1. Suppression des node_modules existants..."
rm -rf node_modules
rm -rf frontend/node_modules

echo "2. Suppression des package-lock.json..."
rm -f package-lock.json
rm -f frontend/package-lock.json

echo "3. Installation des dépendances racine..."
npm install

echo "4. Installation des dépendances frontend..."
cd frontend
npm install

echo "5. Vérification des versions..."
npm list react react-dom react-router-dom

echo ""
echo "Correction terminée ! Vous pouvez maintenant démarrer l'application avec:"
echo "npm run dev"
echo ""
