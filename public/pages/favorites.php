<?php
declare(strict_types=1);

require_once dirname(__DIR__, 2) . '/src/db.php';
require_page_auth();
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="icon" type="image/x-icon" href="/assets/images/favicon.ico">
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css">
    <link rel="stylesheet" href="/assets/css/favorites.css">
    <title>TV Checkbox — Favorites</title>
</head>
<body>
    <header class="page-header">
        <a href="/index.php" class="back-btn btn btn-outline-warning btn-sm"><i class="fa-solid fa-arrow-left me-1"></i>Home</a>
        <h1>Your Favorites</h1>
        <a href="/pages/watched.php" class="alt-btn btn btn-outline-info btn-sm"><i class="fa-solid fa-book-open me-1"></i>Watched</a>
    </header>
    <main id="favorites" class="media-grid"></main>
    <script src="/assets/js/favorites.js"></script>
</body>
</html>
