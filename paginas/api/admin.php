<?php
require_once 'config.php';
session_start();

if (empty($_SESSION['prime_user_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Acesso administrativo necessário.']);
    exit;
}

$accessStmt = $mysqli->prepare('SELECT is_admin FROM usuarios WHERE id = ? LIMIT 1');
$accessStmt->bind_param('i', $_SESSION['prime_user_id']);
$accessStmt->execute();
$accessResult = $accessStmt->get_result()->fetch_assoc();
$accessStmt->close();

if (!$accessResult || (int)$accessResult['is_admin'] !== 1) {
    $_SESSION = [];
    http_response_code(403);
    echo json_encode(['success' => false, 'message' => 'Acesso administrativo necessário.']);
    exit;
}

function adminResponse($payload, $status = 200) {
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $users = [];
    $userResult = $mysqli->query('SELECT id, nome, email, tempo FROM usuarios ORDER BY id DESC');
    if ($userResult) {
        while ($row = $userResult->fetch_assoc()) $users[] = $row;
    }

    $enemies = [];
    $enemyResult = $mysqli->query('SELECT id, nome, descricao, foto_url, status FROM inimigos ORDER BY id DESC');
    if ($enemyResult) {
        while ($row = $enemyResult->fetch_assoc()) $enemies[] = $row;
    }
    adminResponse(['success' => true, 'users' => $users, 'enemies' => $enemies]);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') adminResponse(['success' => false, 'message' => 'Método não permitido.'], 405);

$action = $_POST['action'] ?? '';
$entity = $_POST['entity'] ?? '';
$id = (int)($_POST['id'] ?? 0);

if ($action === 'delete' && $id > 0 && in_array($entity, ['user', 'enemy'], true)) {
    $table = $entity === 'user' ? 'usuarios' : 'inimigos';
    $stmt = $mysqli->prepare("DELETE FROM $table WHERE id = ?");
    $stmt->bind_param('i', $id);
    $stmt->execute();
    adminResponse(['success' => true]);
}

if ($entity === 'enemy') {
    $nome = trim($_POST['nome'] ?? '');
    $descricao = trim($_POST['descricao'] ?? '');
    $fotoUrl = trim($_POST['foto_url'] ?? '');
    $status = trim($_POST['status'] ?? 'Ativo') ?: 'Ativo';
    if ($nome === '') adminResponse(['success' => false, 'message' => 'O nome do inimigo é obrigatório.'], 422);

    if ($id > 0) {
        $stmt = $mysqli->prepare('UPDATE inimigos SET nome = ?, descricao = ?, foto_url = ?, status = ? WHERE id = ?');
        $stmt->bind_param('ssssi', $nome, $descricao, $fotoUrl, $status, $id);
    } else {
        $stmt = $mysqli->prepare('INSERT INTO inimigos (nome, descricao, foto_url, status) VALUES (?, ?, ?, ?)');
        $stmt->bind_param('ssss', $nome, $descricao, $fotoUrl, $status);
    }
    if (!$stmt->execute()) adminResponse(['success' => false, 'message' => 'Não foi possível salvar o inimigo.'], 422);
    adminResponse(['success' => true]);
}

if ($entity === 'user') {
    $nome = trim($_POST['nome'] ?? '');
    $email = trim($_POST['email'] ?? '');
    $senha = $_POST['senha'] ?? '';
    $tempoInput = trim($_POST['tempo'] ?? '');
    $tempo = $tempoInput === '' ? null : (is_numeric($tempoInput) ? $tempoInput : false);
    if ($nome === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || $tempo === false) {
        adminResponse(['success' => false, 'message' => 'Confira nome, email e tempo.'], 422);
    }

    if ($id > 0) {
        if ($senha !== '') {
            $senhaHash = primeHashPassword($senha);
            $stmt = $mysqli->prepare('UPDATE usuarios SET nome = ?, email = ?, senha = ?, tempo = ? WHERE id = ?');
            $stmt->bind_param('ssssi', $nome, $email, $senhaHash, $tempo, $id);
        } else {
            $stmt = $mysqli->prepare('UPDATE usuarios SET nome = ?, email = ?, tempo = ? WHERE id = ?');
            $stmt->bind_param('sssi', $nome, $email, $tempo, $id);
        }
    } else {
        $senhaHash = $senha !== '' ? primeHashPassword($senha) : primeHashPassword('troque-esta-senha');
        $stmt = $mysqli->prepare('INSERT INTO usuarios (nome, email, senha, tempo) VALUES (?, ?, ?, ?)');
        $stmt->bind_param('ssss', $nome, $email, $senhaHash, $tempo);
    }
    if (!$stmt->execute()) adminResponse(['success' => false, 'message' => 'Não foi possível salvar o usuário.'], 422);
    adminResponse(['success' => true]);
}

adminResponse(['success' => false, 'message' => 'Operação inválida.'], 400);