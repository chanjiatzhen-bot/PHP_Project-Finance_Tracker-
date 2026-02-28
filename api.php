<?php
header("Content-Type: application/json");
$host = "localhost";
$user = "root";
$pass = "";
$db   = "finance_db";

$conn = new mysqli($host, $user, $pass, $db);

if ($conn->connect_error) {
    die(json_encode(["error" => "Connection failed"]));
}

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    // Fetch all transactions from SQL
    $result = $conn->query("SELECT * FROM transactions ORDER BY date DESC");
    echo json_encode($result->fetch_all(MYSQLI_ASSOC));
} 

elseif ($method === 'POST') {
    // Save new transaction to SQL
    $data = json_decode(file_get_contents("php://input"), true);
    $stmt = $conn->prepare("INSERT INTO transactions (description, amount, category, date) VALUES (?, ?, ?, ?)");
    $stmt->bind_param("sdss", $data['description'], $data['amount'], $data['category'], $data['date']);
    $stmt->execute();
    echo json_encode(["status" => "success", "id" => $stmt->insert_id]);
}

elseif ($method === 'DELETE') {
    // Delete transaction from SQL
    $id = $_GET['id'];
    $stmt = $conn->prepare("DELETE FROM transactions WHERE id = ?");
    $stmt->bind_param("i", $id);
    $stmt->execute();
    echo json_encode(["status" => "success"]);
}

$conn->close();
?>