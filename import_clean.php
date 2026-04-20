<?php
// Importation du fichier SQL nettoyé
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

// Recréer la base de données proprement
$conn->query("DROP DATABASE IF EXISTS hospital_db");
$conn->query("CREATE DATABASE hospital_db");
$conn->select_db($dbname);

echo "Base de données recréée<br>";

$sql_file = 'clean_import.sql';

if (!file_exists($sql_file)) {
    die("Fichier nettoyé non trouvé. Exécutez d'abord clean_sql.php");
}

echo "Importation du fichier nettoyé...<br>";

$content = file_get_contents($sql_file);
$queries = explode(';', $content);

$success_count = 0;
$error_count = 0;
$table_count = 0;

foreach ($queries as $query) {
    $query = trim($query);

    // Ignorer les commentaires et commandes vides
    if (empty($query) || strpos($query, '--') === 0 || strpos(strtoupper($query), 'SET ') === 0) {
        continue;
    }

    // Compter les CREATE TABLE
    if (preg_match('/CREATE TABLE/i', $query)) {
        $table_count++;
    }

    // Exécuter la requête
    if ($conn->query($query) === TRUE) {
        $success_count++;
    } else {
        echo "Erreur: " . $conn->error . "<br>";
        echo "Requête: " . substr($query, 0, 100) . "...<br>";
        $error_count++;
    }
}

echo "<br><strong>Résultats:</strong><br>";
echo "Tables créées: $table_count<br>";
echo "Requêtes réussies: $success_count<br>";
echo "Erreurs: $error_count<br>";

if ($error_count === 0) {
    echo "<br>✅ Importation réussie! Toutes les données ont été importées.<br>";
} else {
    echo "<br>⚠️ Certaines erreurs sont survenues, mais la plupart des données ont été importées.<br>";
}

$conn->close();
?>
