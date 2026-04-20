<?php
// Script de nettoyage des données problématiques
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

$conn->select_db($dbname);

// Données nettoyées pour la table care_notes
$clean_data = [
    [1, 1, 'observation', 'Valeur trouvée : 1,25 g/L (soit 6,9 mmol/L) Interpretation : Glycémie élevée à jeun -> hyperglycémie modérée, compatible avec une intolérance au glucose (prédiabète).', 11, '2025-05-25 20:11:58'],
    [2, 1, 'treatment', 'Valeur trouvée : 1,25 g/L (soit 6,9 mmol/L) Interpretation : Glycémie élevée à jeun -> hyperglycémie modérée, compatible avec une intolérance au glucose (prédiabète).', 11, '2025-05-25 20:12:10'],
    [3, 1, 'treatment', 'Valeur trouvée : 1,25 g/L (soit 6,9 mmol/L) Interpretation : Glycémie élevée à jeun -> hyperglycémie modérée, compatible avec une intolérance au glucose (prédiabète).', 11, '2025-05-25 20:14:03'],
    [4, 1, 'medication', 'Avant le repas : 1,35 g/L Apres le repas (2h postprandial) : 2,10 g/L Interpretation : Valeurs anormalement élevées -> probable diabète de type 2 (à confirmer par bilan biologique complet : HbA1c, glycémie à jeun répétée).', 11, '2025-05-25 20:21:20'],
    [5, 2, 'medication', 'Avant le repas : 1,35 g/L Apres le repas (2h postprandial) : 2,10 g/L Interpretation : Valeurs anormalement élevées -> probable diabète de type 2 (à confirmer par bilan biologique complet : HbA1c, glycémie à jeun répétée).', 11, '2025-05-25 20:23:50'],
    [6, 2, 'treatment', 'Paracétamol 500 mg - 1 comprimé toutes les 6 heures en cas de douleur, maximum 4 g/jour. Ibuprofène 400 mg - 1 comprimé 3 fois par jour après les repas, pendant 3 à 5 jours (si pas de contre-indication digestive ou rénale). Gel fluoré topique (ex. : Elmex Sensitive) - Application locale 2 fois par jour après le brossage. Rinçage antiseptique : Bain de bouche à base de chlorexidine.', 11, '2025-05-25 20:24:35'],
    [7, 3, 'treatment', 'Paracétamol 500 mg - 1 comprimé toutes les 6 heures en cas de douleur, maximum 4 g/jour. Ibuprofène 400 mg - 1 comprimé 3 fois par jour après les repas, pendant 3 à 5 jours (si pas de contre-indication digestive ou rénale). Gel fluoré topique (ex. : Elmex Sensitive) - Application locale 2 fois par jour après le brossage. Rinçage antiseptique : Bain de bouche à base de chlorexidine.', 11, '2025-05-25 20:26:16'],
    [8, 3, 'observation', 'Paracétamol 500 mg - 1 comprimé toutes les 6 heures en cas de douleur, maximum 4 g/jour. Ibuprofène 400 mg - 1 comprimé 3 fois par jour après les repas, pendant 3 à 5 jours (si pas de contre-indication digestive ou rénale). Gel fluoré topique (ex. : Elmex Sensitive) - Application locale 2 fois par jour après le brossage. Rinçage antiseptique : Bain de bouche à base de chlorexidine.', 11, '2025-05-25 20:26:23'],
    [9, 1, 'medication', '1,25 g/L (soit 6,9 mmol/L) Interpretation : Glycémie élevée à jeun -> hyperglycémie modérée, compatible avec une intolérance au glucose (prédiabète).', 11, '2025-05-26 10:52:24'],
    [10, 2, 'observation', 'Note Paracétamol 500 mg : 1 à 2 comprimés toutes les 6 heures en cas de douleur, sans dépasser 4 g par jour. Ibuprofène 400 mg : 1 comprimé toutes les 8 heures en cas de douleur persistante (à prendre après un repas et uniquement si pas de contre-indications gastriques ou rénales). Bain de bouche antiseptique (Chlorhexidine 0,12%) : 1 bain de bouche matin et soir pendant 7 jours, après le brossage. Ne pas rincer après usage.', 11, '2025-05-28 13:25:09'],
    [11, 3, 'observation', 'Insuffisance cardiaque congestive : essoufflement d\'effort progressif, fatigue et oedèmes des membres inférieurs, signes classiques d\'insuffisance cardiaque chronique. Cardiomyopathie hypertrophique obstructive : dyspnée à l\'effort, précordialgies et syncope, évoquant une hypertrophie ventriculaire gauche obstructive. Un souffle systolique intensifié par la manœuvre de Valsalva peut être présent.', 11, '2025-05-29 16:55:29'],
    [12, 6, 'observation', 'Insuffisance cardiaque congestive : essoufflement d\'effort progressif, fatigue et oedèmes des membres inférieurs, signes classiques d\'insuffisance cardiaque chronique. Cardiomyopathie hypertrophique obstructive : dyspnée à l\'effort, précordialgies et syncope, évoquant une hypertrophie ventriculaire gauche obstructive. Un souffle systolique intensifié par la manœuvre de Valsalva peut être présent.', 11, '2025-05-29 16:56:51'],
    [13, 6, 'treatment', 'Insuffisance cardiaque congestive : essoufflement d\'effort progressif, fatigue et oedèmes des membres inférieurs, signes classiques d\'insuffisance cardiaque chronique. Cardiomyopathie hypertrophique obstructive : dyspnée à l\'effort, précordialgies et syncope, évoquant une hypertrophie ventriculaire gauche obstructive. Un souffle systolique intensifié par la manœuvre de Valsalva peut être présent.', 11, '2025-05-29 16:56:58'],
    [14, 6, 'medication', 'Insuffisance cardiaque congestive : essoufflement d\'effort progressif, fatigue et oedèmes des membres inférieurs, signes classiques d\'insuffisance cardiaque chronique. Cardiomyopathie hypertrophique obstructive : dyspnée à l\'effort, précordialgies et syncope, évoquant une hypertrophie ventriculaire gauche obstructive. Un souffle systolique intensifié par la manœuvre de Valsalva peut être présent.', 11, '2025-05-29 16:57:03'],
    [15, 2, 'medication', 'Données de test diverses.', 11, '2025-06-18 12:41:53'],
    [16, 11, 'observation', '1. Connectez-vous en tant que médecin 2. Allez dans les détails d\'hospitalisation 3. Vérifiez qu\'aucun service ne s\'ajoute automatiquement 4. Testez l\'ajout manuel de services', 11, '2025-06-26 17:08:37']
];

// Vider la table d'abord
$conn->query("DELETE FROM care_notes");

// Insérer les données nettoyées
foreach ($clean_data as $data) {
    $id = $data[0];
    $hospitalisation_id = $data[1];
    $type = $data[2];
    $note = mysqli_real_escape_string($conn, $data[3]);
    $created_by = $data[4];
    $created_at = $data[5];

    $sql = "INSERT INTO care_notes (id, hospitalisation_id, type, note, created_by, created_at)
            VALUES ($id, $hospitalisation_id, '$type', '$note', $created_by, '$created_at')";

    if ($conn->query($sql) === TRUE) {
        echo "Données insérées: ID $id<br>";
    } else {
        echo "Erreur insertion ID $id: " . $conn->error . "<br>";
    }
}

echo "<br>Nettoyage de la table care_notes terminé!<br>";
$conn->close();
?>
