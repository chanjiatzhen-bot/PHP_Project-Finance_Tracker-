<?php
session_start();
header("Content-Type: application/json");
$conn = new mysqli("localhost", "root", "", "finance_db");

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $result = $conn->query("SELECT * FROM categories");
    echo json_encode($result->fetch_all(MYSQLI_ASSOC));
} 

elseif ($method === 'POST') {
    $data = json_decode(file_get_contents("php://input"), true);
    $stmt = $conn->prepare("INSERT INTO categories (name, icon) VALUES (?, ?)");
    $stmt->bind_param("ss", $data['name'], $data['icon']);
    $stmt->execute();
    echo json_encode(["status" => "success"]);
}

elseif ($method === 'DELETE') {
    $id = $_GET['id'];
    $conn->query("DELETE FROM categories WHERE id = $id");
    echo json_encode(["status" => "deleted"]);
}
$conn->close();
?>