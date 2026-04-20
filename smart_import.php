<?php
// Script de nettoyage et d'importation PHP/MySQLi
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

// Créer la base de données si elle n'existe pas
$sql = "CREATE DATABASE IF NOT EXISTS hospital_db";
if ($conn->query($sql) === TRUE) {
    echo "Base de données créée/vérifiée avec succès<br>";
} else {
    echo "Erreur lors de la création de la base: " . $conn->error . "<br>";
}

// Sélectionner la base de données
$conn->select_db($dbname);

echo "Base de données sélectionnée<br>";

// Fonction pour nettoyer les chaînes problématiques
function clean_sql_string($string) {
    // Échapper les apostrophes et les caractères spéciaux
    $string = str_replace("'", "\'", $string);
    $string = str_replace('"', '\"', $string);
    // Nettoyer les caractères de nouvelle ligne problématiques
    $string = preg_replace('/\r\n|\r|\n/', ' ', $string);
    return $string;
}

// Lire le fichier SQL
$sql_file = 'prefixed_import_cleanchars.sql';

if (file_exists($sql_file)) {
    echo "Fichier SQL trouvé, analyse en cours...<br>";

    $sql_content = file_get_contents($sql_file);

    // Séparer les requêtes par point-virgule
    $queries = [];
    $lines = explode("\n", $sql_content);
    $current_query = "";
    $in_string = false;
    $string_char = "";

    foreach ($lines as $line) {
        $line = trim($line);

        // Gérer les chaînes SQL
        $pos = 0;
        while ($pos < strlen($line)) {
            $char = $line[$pos];

            if (!$in_string && ($char === '"' || $char === "'")) {
                $in_string = true;
                $string_char = $char;
            } elseif ($in_string && $char === $string_char && ($pos === 0 || $line[$pos-1] !== "\\")) {
                $in_string = false;
                $string_char = "";
            } elseif (!$in_string && $char === ";") {
                $current_query .= $line;
                if (!empty(trim($current_query))) {
                    $queries[] = trim($current_query);
                }
                $current_query = "";
                $pos++; // Sauter le point-virgule
                continue;
            }

            if ($pos < strlen($line)) {
                $current_query .= $char;
            }
            $pos++;
        }

        if (!$in_string && !empty($current_query)) {
            $current_query .= " ";
        }
    }

    // Ajouter la dernière requête si elle existe
    if (!empty(trim($current_query))) {
        $queries[] = trim($current_query);
    }

    echo "Nombre de requêtes trouvées: " . count($queries) . "<br>";

    $success_count = 0;
    $error_count = 0;
    $table_count = 0;

    foreach ($queries as $i => $query) {
        $query = trim($query);

        // Ignorer les commentaires et les commandes SET/USE
        if (empty($query) || preg_match('/^(SET|USE|--|\s*$)/i', $query)) {
            continue;
        }

        // Compter les CREATE TABLE
        if (preg_match('/^CREATE TABLE/i', $query)) {
            $table_count++;
        }

        // Exécuter la requête
        if ($conn->query($query) === TRUE) {
            $success_count++;
            if ($success_count % 10 === 0) {
                echo "Requêtes réussies: $success_count<br>";
            }
        } else {
            echo "Erreur à la requête $i: " . $conn->error . "<br>";
            echo "Requête problématique: " . substr($query, 0, 200) . "...<br>";
            $error_count++;
        }
    }

    echo "<br><strong>Résultats finaux:</strong><br>";
    echo "Tables créées: $table_count<br>";
    echo "Requêtes réussies: $success_count<br>";
    echo "Erreurs: $error_count<br>";

} else {
    echo "Fichier SQL non trouvé: $sql_file<br>";
}

$conn->close();
?>
