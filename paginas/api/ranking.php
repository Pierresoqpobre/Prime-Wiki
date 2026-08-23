<?php
require_once 'config.php';

$ordem = strtolower($_GET['ordem'] ?? 'asc');
$orderSql = $ordem === 'desc' ? 'DESC' : 'ASC';

$query = "
    SELECT nome, tempo
    FROM usuarios
    ORDER BY tempo IS NULL ASC, tempo $orderSql, nome ASC
    LIMIT 100
";
$result = $mysqli->query($query);
if (!$result) {
    echo json_encode(['success' => false, 'message' => 'Erro ao consultar ranking.']);
    exit;
}

$data = [];
while ($row = $result->fetch_assoc()) {
    $data[] = [
        'nome' => $row['nome'],
        'tempo' => $row['tempo']
    ];
}

echo json_encode(['success' => true, 'data' => $data]);
$result->free();
$mysqli->close();
