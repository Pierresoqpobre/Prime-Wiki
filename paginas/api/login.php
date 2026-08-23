<?php
require_once 'config.php';
session_start();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Método não permitido.']);
    exit;
}

$identifier = trim($_POST['identifier'] ?? '');
$senha = trim($_POST['senha'] ?? '');

if (strlen($identifier) === 0 || strlen($senha) === 0) {
    echo json_encode(['success' => false, 'message' => 'Preencha usuário/email e senha.']);
    exit;
}

$stmt = $mysqli->prepare('SELECT id, nome, email, senha, is_admin FROM usuarios WHERE nome = ? OR email = ? LIMIT 1');
$stmt->bind_param('ss', $identifier, $identifier);
$stmt->execute();
$result = $stmt->get_result();
$user = $result->fetch_assoc();

if (!$user || !password_verify($senha, $user['senha'])) {
    if (!$user || !primePasswordMatches($senha, $user['senha'])) {
        echo json_encode(['success' => false, 'message' => 'Usuário ou senha incorretos.']);
        $stmt->close();
        $mysqli->close();
        exit;
    }
}

if (!password_verify($senha, $user['senha'])) {
    $senhaHash = primeHashPassword($senha);
    $upgrade = $mysqli->prepare('UPDATE usuarios SET senha = ? WHERE id = ?');
    $upgrade->bind_param('si', $senhaHash, $user['id']);
    $upgrade->execute();
    $upgrade->close();
}

session_regenerate_id(true);
$_SESSION['prime_user_id'] = (int)$user['id'];
$_SESSION['prime_admin'] = (int)$user['is_admin'] === 1;

echo json_encode(['success' => true, 'user' => ['id' => $user['id'], 'nome' => $user['nome'], 'email' => $user['email'], 'admin' => $_SESSION['prime_admin']]]);
$stmt->close();
$mysqli->close();
