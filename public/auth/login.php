<?php
declare(strict_types=1);

require_once dirname(__DIR__, 2) . '/src/db.php';

start_app_session();

if ($_SERVER['REQUEST_METHOD'] !== 'POST' || !isset($_POST['login_submit'])) {
    header('Location: /auth/login.html');
    exit;
}

$username = trim((string) ($_POST['username'] ?? ''));
$password = (string) ($_POST['password'] ?? '');
$errorMessage = '';
$ctaHref = '/auth/login.html';
$ctaLabel = 'Try again';

if ($username === '' || $password === '') {
    $errorMessage = 'Please enter both your username and password.';
} else {
    try {
        $pdo = get_db();
        $stmt = $pdo->prepare('SELECT username, passwd FROM utente WHERE username = :username');
        $stmt->execute([':username' => $username]);
        $user = $stmt->fetch();

        if (!$user) {
            $errorMessage = 'No account found with that username.';
            $ctaHref = '/auth/signup.html';
            $ctaLabel = 'Create an account';
        } elseif (!password_verify($password, (string) $user['passwd'])) {
            $errorMessage = 'Incorrect password. Please try again.';
        } else {
            session_regenerate_id(true);
            $_SESSION['user'] = (string) $user['username'];
            header('Location: /index.php');
            exit;
        }
    } catch (Throwable $e) {
        $errorMessage = 'Unable to connect to the database. Please try again later.';
    }
}

http_response_code(401);
$safeError = htmlspecialchars($errorMessage, ENT_QUOTES, 'UTF-8');
$safeHref = htmlspecialchars($ctaHref, ENT_QUOTES, 'UTF-8');
$safeLabel = htmlspecialchars($ctaLabel, ENT_QUOTES, 'UTF-8');
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="icon" type="image/x-icon" href="/assets/images/favicon.ico">
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css">
    <title>TV Checkbox — Login Error</title>
    <style>
        body {
            background: url("/assets/images/wallpaper.jpeg") center / cover no-repeat fixed;
            min-height: 100vh;
        }
    </style>
</head>
<body class="d-flex align-items-center justify-content-center">
    <div class="card shadow-lg p-4 text-center" style="max-width: 440px; width: 92%; border-radius: 15px;">
        <h3 class="mb-3 text-danger">Login Failed</h3>
        <p class="mb-4"><?php echo $safeError; ?></p>
        <div class="d-grid gap-2">
            <a class="btn btn-warning fw-bold text-dark" href="<?php echo $safeHref; ?>"><?php echo $safeLabel; ?></a>
            <a class="btn btn-outline-secondary" href="/auth/login.html">Back to Login</a>
        </div>
    </div>
</body>
</html>
