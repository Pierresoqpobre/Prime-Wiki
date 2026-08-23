<?php
require_once 'config.php';
session_start();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Método não permitido.']);
    exit;
}

$nome = trim($_POST['nome'] ?? '');
$senha = $_POST['senha'] ?? '';

$stmt = $mysqli->prepare('SELECT id, nome, email, senha, is_admin FROM usuarios WHERE nome = ? LIMIT 1');
$stmt->bind_param('s', $nome);
$stmt->execute();
$user = $stmt->get_result()->fetch_assoc();
$stmt->close();

if ($user && (int)$user['is_admin'] === 1 && primePasswordMatches($senha, $user['senha'])) {
    session_regenerate_id(true);
    $_SESSION['prime_user_id'] = (int)$user['id'];
    $_SESSION['prime_admin'] = true;
    echo json_encode(['success' => true, 'user' => ['id' => $user['id'], 'nome' => $user['nome'], 'email' => $user['email'], 'admin' => true]]);
    exit;
}

http_response_code(401);
echo json_encode(['success' => false, 'message' => 'Credenciais administrativas inválidas.']);