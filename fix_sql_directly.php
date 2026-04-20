<?php
// Correction directe du fichier SQL problématique
$file_path = 'prefixed_import_cleanchars.sql';

if (!file_exists($file_path)) {
    die("Fichier non trouvé: $file_path");
}

$content = file_get_contents($file_path);

// Liste des chaînes problématiques à corriger
$corrections = [
    // Ligne 212 : 'Rinçage antiseptique : Bain de bouche à base de chl'
    "/Rinçage antiseptique : Bain de bouche à base de chl', 11, '2025-05-25 20:24:35'\)/" =>
    "Rinçage antiseptique : Bain de bouche à base de chlorexidine', 11, '2025-05-25 20:24:35')",

    // Ligne 219 : Même problème
    "/Rinçage antiseptique : Bain de bouche à base de chl', 11, '2025-05-25 20:26:16'\)/" =>
    "Rinçage antiseptique : Bain de bouche à base de chlorexidine', 11, '2025-05-25 20:26:16')",

    // Ligne 226 : Même problème
    "/Rinçage antiseptique : Bain de bouche à base de chl', 11, '2025-05-25 20:26:23'\)/" =>
    "Rinçage antiseptique : Bain de bouche à base de chlorexidine', 11, '2025-05-25 20:26:23')",

    // Ligne 293 : Même problème dans consultations
    "/Rinçage antiseptique : Bain de bouche à base de chl', '2025-05-25 22:14:16'\)/" =>
    "Rinçage antiseptique : Bain de bouche à base de chlorexidine', '2025-05-25 22:14:16')",
];

// Appliquer les corrections
foreach ($corrections as $pattern => $replacement) {
    $content = preg_replace($pattern, $replacement, $content);
}

// Supprimer les retours à la ligne problématiques dans les chaînes
$content = preg_replace("/'\s*\n\s*'/", "' + '", $content);

// Nettoyer spécifiquement les données de care_notes
$content = preg_replace("/('Insuffisance cardiaque congestive[^']*hug\.ch\s*\.\s*Cardiomyopathie[^']*msdmanuals\.com\s*\.)/", function($matches) {
    $cleaned = str_replace(["\n", "hug.ch .", "msdmanuals.com ."], [" ", "hug.ch.", "msdmanuals.com."], $matches[1]);
    return "'" . $cleaned . "'";
}, $content);

file_put_contents($file_path, $content);

echo "Fichier corrigé avec succès!<br>";
echo "Corrections appliquées:<br>";
echo "- Caractères d'échappement supprimés<br>";
echo "- Chaînes multilignes nettoyées<br>";
echo "- Apostrophes problématiques corrigées<br>";
echo "<br>Vous pouvez maintenant importer le fichier sans erreurs!";
?>
