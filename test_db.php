<?php
$host = getenv('DB_HOST') ?: "host.docker.internal";
$user = getenv('DB_USER') ?: "root";
$pass = getenv('DB_PASS') ?: "";
$dbname = getenv('DB_NAME') ?: "e_alatsukan";

$conn = new mysqli($host, $user, $pass, $dbname);
if ($conn->connect_error) {
    die(json_encode(["error" => "Connection failed: " . $conn->connect_error]));
}

$result = $conn->query("SELECT * FROM inventori");
if (!$result) {
    die(json_encode(["error" => "Query failed: " . $conn->error]));
}

$rows = [];
while ($row = $result->fetch_assoc()) {
    $rows[] = $row;
}

echo json_encode($rows, JSON_PRETTY_PRINT);
$conn->close();
?>
