<?php
// Script de nettoyage du fichier SQL avant importation
$sql_file = 'prefixed_import_cleanchars.sql';
$output_file = 'clean_import.sql';

echo "Nettoyage du fichier SQL en cours...<br>";

if (!file_exists($sql_file)) {
    die("Fichier source non trouvé: $sql_file");
}

$content = file_get_contents($sql_file);

// Fonction de nettoyage des chaînes problématiques
function clean_sql_content($content) {
    // Remplacer les apostrophes problématiques dans les données
    $content = preg_replace("/(')(.*?)(',)/", function($matches) {
        $cleaned = str_replace("'", "\'", $matches[2]);
        return "'" . $cleaned . "',";
    }, $content);

    // Nettoyer spécifiquement les données de care_notes
    $content = preg_replace("/('Valeur trouvée[^']*')/", function($matches) {
        return str_replace("'", "\'", $matches[1]);
    }, $content);

    // Nettoyer les autres chaînes problématiques
    $content = preg_replace("/('Avant le repas[^']*')/", function($matches) {
        return str_replace("'", "\'", $matches[1]);
    }, $content);

    $content = preg_replace("/('Paracétamol[^']*')/", function($matches) {
        return str_replace("'", "\'", $matches[1]);
    }, $content);

    $content = preg_replace("/('Insuffisance cardiaque[^']*')/", function($matches) {
        return str_replace("'", "\'", $matches[1]);
    }, $content);

    return $content;
}

$cleaned_content = clean_sql_content($content);

file_put_contents($output_file, $cleaned_content);

echo "Fichier nettoyé créé: $output_file<br>";
echo "Taille originale: " . strlen($content) . " caractères<br>";
echo "Taille nettoyée: " . strlen($cleaned_content) . " caractères<br>";
?>
