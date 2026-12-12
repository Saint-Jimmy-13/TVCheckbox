<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/src/db.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST' && !verify_same_origin()) {
    http_response_code(403);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['error' => 'Invalid request origin']);
    exit;
}

start_app_session();
$_SESSION = [];

if (ini_get('session.use_cookies')) {
    $params = session_get_cookie_params();
    setcookie(
        session_name(),
        '',
        time() - 42000,
        $params['path'],
        $params['domain'],
        (bool) $params['secure'],
        (bool) $params['httponly']
    );
}

session_destroy();

$accept = (string) ($_SERVER['HTTP_ACCEPT'] ?? '');
$xhr = strtolower((string) ($_SERVER['HTTP_X_REQUESTED_WITH'] ?? '')) === 'xmlhttprequest';

if ($xhr || str_contains($accept, 'application/json')) {
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['status' => 'ok']);
    exit;
}

header('Location: /home.html');
exit;
