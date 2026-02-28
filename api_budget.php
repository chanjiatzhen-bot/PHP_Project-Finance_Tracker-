<?php
session_start();
header("Content-Type: application/json");

// 1. Connect to Database
$conn = new mysqli("localhost", "root", "", "finance_db");

if ($conn->connect_error) {
    die(json_encode(["error" => "Database connection failed"]));
}

// 2. Check if User is Logged In
if (!isset($_SESSION['user_id'])) {
    die(json_encode(["error" => "Unauthorized"]));
}

$user_id = $_SESSION['user_id'];
$method = $_SERVER['REQUEST_METHOD'];

// --- HANDLE GET (Load Budgets) ---
if ($method === 'GET') {
    $stmt = $conn->prepare("SELECT * FROM budgets WHERE user_id = ?");
    $stmt->bind_param("i", $user_id);
    $stmt->execute();
    $result = $stmt->get_result();
    echo json_encode($result->fetch_all(MYSQLI_ASSOC));
} 

// --- HANDLE POST (Add/Update Budget) ---
elseif ($method === 'POST') {
    $data = json_decode(file_get_contents("php://input"), true);
    
    // Professional SQL trick: If category exists, update the limit. Otherwise, insert new.
    $sql = "INSERT INTO budgets (user_id, category, amount_limit) VALUES (?, ?, ?) 
            ON DUPLICATE KEY UPDATE amount_limit = VALUES(amount_limit)";
    
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("isd", $user_id, $data['category'], $data['limit']);
    $stmt->execute();
    echo json_encode(["status" => "success"]);
}

// --- HANDLE DELETE ---
elseif ($method === 'DELETE') {
    $id = $_GET['id'];
    $stmt = $conn->prepare("DELETE FROM budgets WHERE id = ? AND user_id = ?");
    $stmt->bind_param("ii", $id, $user_id);
    $stmt->execute();
    echo json_encode(["status" => "deleted"]);
}

$conn->close();
?>