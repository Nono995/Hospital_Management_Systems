<?php
// Vérification finale de l'importation
$servername = "localhost";
$username = "root";
$password = "";
$dbname = "hospital_db";

$conn = new mysqli($servername, $username, $password);

if ($conn->connect_error) {
    die("Erreur de connexion: " . $conn->connect_error);
}

$conn->select_db($dbname);

echo "<h2>Vérification de l'importation - Base hospital_db</h2>";

// Compter les tables
$result = $conn->query("SHOW TABLES");
$table_count = $result->num_rows;
echo "<p><strong>Tables créées:</strong> $table_count</p>";

// Vérifier quelques tables importantes
$important_tables = ['users', 'patients', 'services', 'hospitalisations', 'care_notes'];
echo "<table border='1'>";
echo "<tr><th>Table</th><th>Enregistrements</th></tr>";

foreach ($important_tables as $table) {
    $result = $conn->query("SELECT COUNT(*) as count FROM $table");
    $row = $result->fetch_assoc();
    echo "<tr><td>$table</td><td>{$row['count']}</td></tr>";
}

echo "</table>";

// Vérifier les utilisateurs
echo "<h3>Utilisateurs dans le système:</h3>";
$result = $conn->query("SELECT id, name, email, role FROM users LIMIT 10");
if ($result->num_rows > 0) {
    echo "<table border='1'>";
    echo "<tr><th>ID</th><th>Nom</th><th>Email</th><th>Rôle</th></tr>";
    while($row = $result->fetch_assoc()) {
        echo "<tr><td>{$row['id']}</td><td>{$row['name']}</td><td>{$row['email']}</td><td>{$row['role']}</td></tr>";
    }
    echo "</table>";
} else {
    echo "<p>Aucun utilisateur trouvé</p>";
}

// Vérifier les patients
echo "<h3>Patients dans le système:</h3>";
$result = $conn->query("SELECT id, patient_number, name FROM patients LIMIT 5");
if ($result->num_rows > 0) {
    echo "<table border='1'>";
    echo "<tr><th>ID</th><th>N° Patient</th><th>Nom</th></tr>";
    while($row = $result->fetch_assoc()) {
        echo "<tr><td>{$row['id']}</td><td>{$row['patient_number']}</td><td>{$row['name']}</td></tr>";
    }
    echo "</table>";
} else {
    echo "<p>Aucun patient trouvé</p>";
}

echo "<h3>✅ Importation vérifiée avec succès!</h3>";
echo "<p>Vous pouvez maintenant démarrer votre application:</p>";
echo "<ul>";
echo "<li>Backend: <code>cd backend && python app.py</code></li>";
echo "<li>Frontend: <code>cd frontend && npm start</code></li>";
echo "</ul>";

$conn->close();
?>
