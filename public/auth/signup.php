<?php
declare(strict_types=1);

require_once dirname(__DIR__, 2) . '/src/db.php';

start_app_session();

if ($_SERVER['REQUEST_METHOD'] !== 'POST' || !isset($_POST['signup_submit'])) {
    header('Location: /auth/signup.html');
    exit;
}

$fullName = trim((string) ($_POST['nome-cognome'] ?? ''));
$email = strtolower(trim((string) ($_POST['email'] ?? '')));
$username = trim((string) ($_POST['username'] ?? ''));
$password = (string) ($_POST['password'] ?? '');
$password2 = (string) ($_POST['password2'] ?? '');

$errorMessage = '';
$ctaHref = '/auth/signup.html';
$ctaLabel = 'Back to Sign Up';

if ($fullName === '' || $email === '' || $username === '' || $password === '') {
    $errorMessage = 'All fields are required.';
} elseif (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errorMessage = 'Please provide a valid email address.';
} elseif (!preg_match('/^[a-zA-Z0-9_.-]{3,50}$/', $username)) {
    $errorMessage = 'Username must be 3 to 50 characters and contain only letters, numbers, dots, underscores, or hyphens.';
} elseif (
    strlen($password) < 6
    || !preg_match('/[0-9]/', $password)
    || !preg_match('/[a-z]/', $password)
    || !preg_match('/[A-Z]/', $password)
) {
    $errorMessage = 'Password must be at least 6 characters and include an uppercase letter, a lowercase letter, and a number.';
} elseif ($password !== $password2) {
    $errorMessage = 'Passwords do not match.';
} else {
    try {
        $pdo = get_db();

        $check = $pdo->prepare('SELECT email, username FROM utente WHERE LOWER(email) = LOWER(:email) OR LOWER(username) = LOWER(:username)');
        $check->execute([':email' => $email, ':username' => $username]);
        $existing = $check->fetch();

        if ($existing) {
            if (strcasecmp((string) $existing['email'], $email) === 0) {
                $errorMessage = 'An account with this email already exists.';
                $ctaHref = '/auth/login.html';
                $ctaLabel = 'Go to Login';
            } else {
                $errorMessage = 'That username is already taken. Please choose another one.';
            }
        } else {
            $hashedPassword = password_hash($password, PASSWORD_DEFAULT);

            $pdo->beginTransaction();
            $insertUser = $pdo->prepare(
                'INSERT INTO utente (email, nome_cognome, username, passwd) VALUES (:email, :name, :username, :passwd)'
            );
            $insertUser->execute([
                ':email' => $email,
                ':name' => $fullName,
                ':username' => $username,
                ':passwd' => $hashedPassword,
            ]);

            $insertDataset = $pdo->prepare(
                "INSERT INTO dataset (username, watched, favorites) VALUES (:username, '[]'::jsonb, '[]'::jsonb)"
            );
            $insertDataset->execute([':username' => $username]);
            $pdo->commit();

            session_regenerate_id(true);
            $_SESSION['user'] = $username;
            header('Location: /index.php');
            exit;
        }
    } catch (Throwable $e) {
        if (isset($pdo) && $pdo->inTransaction()) {
            $pdo->rollBack();
        }
        $errorMessage = 'Unable to create your account right now. Please try again later.';
    }
}

http_response_code(400);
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
    <title>TV Checkbox — Sign Up Error</title>
    <style>
        body {
            background: url("/assets/images/wallpaper.jpeg") center / cover no-repeat fixed;
            min-height: 100vh;
        }
    </style>
</head>
<body class="d-flex align-items-center justify-content-center">
    <div class="card shadow-lg p-4 text-center" style="max-width: 460px; width: 92%; border-radius: 15px;">
        <h3 class="mb-3 text-danger">Registration Failed</h3>
        <p class="mb-4"><?php echo $safeError; ?></p>
        <div class="d-grid gap-2">
            <a class="btn btn-warning fw-bold text-dark" href="<?php echo $safeHref; ?>"><?php echo $safeLabel; ?></a>
            <a class="btn btn-outline-secondary" href="/home.html">Back to Home</a>
        </div>
    </div>
</body>
</html>
