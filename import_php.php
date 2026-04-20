<?php
// Script d'importation PHP pour la base de données
$servername = "localhost";
$username = "root";
$password = "";
$dbname = "hospital_db";

// Créer la connexion
$conn = new mysqli($servername, $username, $password);

// Vérifier la connexion
if ($conn->connect_error) {
    die("Erreur de connexion: " . $conn->connect_error);
}

echo "Connexion réussie à MySQL<br>";

// Créer la base de données
$sql = "CREATE DATABASE IF NOT EXISTS hospital_db";
if ($conn->query($sql) === TRUE) {
    echo "Base de données créée avec succès<br>";
} else {
    echo "Erreur lors de la création de la base: " . $conn->error . "<br>";
}

// Sélectionner la base de données
$conn->select_db($dbname);

echo "Base de données sélectionnée<br>";

// Lire et exécuter le fichier SQL
$sql_file = 'prefixed_import_cleanchars.sql';

if (file_exists($sql_file)) {
    echo "Fichier SQL trouvé, début de l'importation...<br>";

    $sql_content = file_get_contents($sql_file);

    // Diviser le fichier en requêtes individuelles
    $queries = array_filter(explode(';', $sql_content));

    $success_count = 0;
    $error_count = 0;

    foreach ($queries as $query) {
        $query = trim($query);
        if (!empty($query) && !preg_match('/^(SET|USE|--|\\/\\*|\\/\\*\\*)/i', $query)) {
            if ($conn->query($query) === TRUE) {
                $success_count++;
            } else {
                echo "Erreur: " . $conn->error . "<br>";
                $error_count++;
            }
        }
    }

    echo "Importation terminée!<br>";
    echo "Requêtes réussies: $success_count<br>";
    echo "Erreurs: $error_count<br>";

} else {
    echo "Fichier SQL non trouvé: $sql_file<br>";
}

$conn->close();
?>
