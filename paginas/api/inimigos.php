<?php
require_once 'config.php';

$result = $mysqli->query('SELECT id, nome, descricao, foto_url, status FROM inimigos WHERE status <> \'Inativo\' ORDER BY nome ASC');
if (!$result) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Não foi possível carregar os inimigos.']);
    exit;
}

$data = [];
while ($row = $result->fetch_assoc()) $data[] = $row;
echo json_encode(['success' => true, 'data' => $data], JSON_UNESCAPED_UNICODE);