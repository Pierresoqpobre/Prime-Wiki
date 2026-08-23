<?php
header('Content-Type: application/json; charset=utf-8');

$DB_HOST = 'sql303.infinityfree.com';
$DB_USER = 'if0_42579232';
$DB_PASS = 'primeprotocol23';
$DB_NAME = 'if0_42579232_bancoprime';
$DB_PORT = 3306;

$ADMIN_NAME = getenv('PRIME_ADMIN_NAME') ?: 'admin';
$ADMIN_PASSWORD_HASH = getenv('PRIME_ADMIN_PASSWORD_HASH') ?: password_hash('admin123', PASSWORD_DEFAULT);

function primeHashPassword($password) {
    return password_hash((string)$password, PASSWORD_DEFAULT);
}

function primePasswordMatches($password, $storedHash) {
    if ($storedHash === null || $storedHash === '') {
        return false;
    }

    if (password_verify((string)$password, (string)$storedHash)) {
        return true;
    }

    return hash_equals((string)$storedHash, (string)$password);
}

$mysqli = new mysqli($DB_HOST, $DB_USER, $DB_PASS, $DB_NAME, $DB_PORT);
if ($mysqli->connect_errno) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Erro de conexão ao banco de dados.']);
    exit;
}

$mysqli->set_charset('utf8mb4');

$mysqli->query("CREATE TABLE IF NOT EXISTS usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(120) NOT NULL,
    email VARCHAR(180) NOT NULL UNIQUE,
    senha VARCHAR(255) NOT NULL,
    tempo DECIMAL(10,3) NULL,
    is_admin TINYINT(1) NOT NULL DEFAULT 0,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");

$mysqli->query("ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS is_admin TINYINT(1) NOT NULL DEFAULT 0");

$mysqli->query("CREATE TABLE IF NOT EXISTS inimigos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    descricao TEXT,
    foto_url VARCHAR(255),
    status VARCHAR(50) DEFAULT 'Ativo',
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
