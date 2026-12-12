<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';

/**
 * Returns a shared PDO PostgreSQL connection.
 */
function get_db(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $host = env_value('DB_HOST', 'localhost');
    $port = env_value('DB_PORT', '5432');
    $name = env_value('DB_NAME', 'tvcheckbox');
    $user = env_value('DB_USER', 'tvcheckbox');
    $pass = env_value('DB_PASS', 'tvcheckbox_dev_password');

    $dsn = sprintf('pgsql:host=%s;port=%s;dbname=%s', $host, $port, $name);

    $pdo = new PDO($dsn, $user, $pass, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);

    return $pdo;
}

/**
 * Starts the PHP session with secure defaults.
 */
function start_app_session(): void
{
    if (session_status() === PHP_SESSION_NONE) {
        $isHttps = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
            || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
        session_set_cookie_params([
            'httponly' => true,
            'samesite' => 'Lax',
            'secure' => $isHttps,
        ]);
        session_start();
    }
}

/**
 * Verifies same-origin for state-changing requests when an Origin header is sent.
 */
function verify_same_origin(): bool
{
    $origin = trim((string) ($_SERVER['HTTP_ORIGIN'] ?? ''));
    if ($origin === '') {
        return true;
    }
    $host = trim((string) ($_SERVER['HTTP_HOST'] ?? ''));
    $originHost = (string) parse_url($origin, PHP_URL_HOST);
    $originPort = parse_url($origin, PHP_URL_PORT);
    $originAuthority = $originPort ? ($originHost . ':' . $originPort) : $originHost;

    return $host !== '' && strcasecmp($originAuthority, $host) === 0;
}

/**
 * Ensures the user is authenticated on page routes, redirecting to /home.html otherwise.
 */
function require_page_auth(): string
{
    start_app_session();
    if (empty($_SESSION['user']) || !is_string($_SESSION['user'])) {
        header('Location: /home.html');
        exit;
    }
    return $_SESSION['user'];
}

/**
 * Ensures the user is authenticated on JSON API endpoints, returning 401 otherwise.
 */
function require_api_auth(): string
{
    start_app_session();
    if (empty($_SESSION['user']) || !is_string($_SESSION['user'])) {
        http_response_code(401);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['error' => 'Unauthorized']);
        exit;
    }
    return $_SESSION['user'];
}
