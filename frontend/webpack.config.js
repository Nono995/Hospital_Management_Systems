// Configuration webpack simple pour éviter les conflits de modules
const path = require('path');

module.exports = {
  resolve: {
    alias: {
      // Forcer l'utilisation des modules locaux
      'react': path.resolve(__dirname, 'node_modules', 'react'),
      'react-dom': path.resolve(__dirname, 'node_modules', 'react-dom'),
      'react-router-dom': path.resolve(__dirname, 'node_modules', 'react-router-dom')
    }
  }
};
