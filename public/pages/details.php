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
    <link rel="stylesheet" href="/assets/css/details.css">
    <title>TV Checkbox — Details</title>
</head>
<body>
    <header class="subpage-nav">
        <a href="/index.php" class="btn btn-outline-warning btn-sm"><i class="fa-solid fa-arrow-left me-1"></i>Home</a>
        <div class="d-flex gap-2">
            <a href="/pages/watched.php" class="btn btn-outline-info btn-sm"><i class="fa-solid fa-book-open me-1"></i>Watched</a>
            <a href="/pages/favorites.php" class="btn btn-outline-danger btn-sm"><i class="fa-solid fa-heart me-1"></i>Favorites</a>
        </div>
    </header>

    <main id="details-box" class="container py-4">
        <div id="title" class="details-title">Loading...</div>
        <div class="details-layout">
            <div id="image" class="details-poster"></div>
            <div class="description">
                <table class="table-info">
                    <tr><td id="runtimeStr-contentRating-releaseDate"></td></tr>
                    <tr><td id="genres"></td></tr>
                    <tr><td id="companies"></td></tr>
                    <tr><td id="stars"></td></tr>
                    <tr><td id="rating"></td></tr>
                    <tr><td id="plot"></td></tr>
                </table>
                <div class="link-btn">
                    <button type="button" class="btn action-btn" id="preferiti" disabled>Add to Favorites</button>
                    <button type="button" class="btn action-btn" id="guardati" disabled>Add to Watched</button>
                    <button type="button" class="btn action-btn" id="wiki" disabled>Wikipedia</button>
                </div>
                <div id="status-feedback" class="status-feedback" role="status" aria-live="polite"></div>
            </div>
        </div>
    </main>

    <script src="/assets/js/details.js"></script>
</body>
</html>
