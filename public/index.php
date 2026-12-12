<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/src/db.php';

$username = require_page_auth();
$safeUsername = htmlspecialchars($username, ENT_QUOTES, 'UTF-8');
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="icon" type="image/x-icon" href="/assets/images/favicon.ico">
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css">
    <link rel="stylesheet" href="/assets/css/main.css">
    <title>TV Checkbox — Home</title>
</head>
<body class="dashboard-body">
    <aside id="mySidebar" class="sidebar" aria-label="Navigation menu">
        <button type="button" class="closebtn" id="close-sidebar-btn" aria-label="Close menu">&times;</button>
        <ul class="sidebar-list">
            <li class="sidebar-greeting">
                <h4>Hello, <?php echo $safeUsername; ?></h4>
            </li>
            <li>
                <button type="button" class="btn btn-outline-warning" id="most-pop-movies-btn">
                    <i class="fa-solid fa-film"></i>
                    <span>Most Popular Movies</span>
                </button>
            </li>
            <li>
                <button type="button" class="btn btn-outline-warning" id="most-pop-tvseries-btn">
                    <i class="fa-solid fa-tv"></i>
                    <span>Most Popular TV Series</span>
                </button>
            </li>
            <li>
                <button type="button" class="btn btn-outline-warning" id="coming-soon-btn">
                    <i class="fa-solid fa-bolt"></i>
                    <span>Coming Soon</span>
                </button>
            </li>
            <li class="sidebar-bottom-top">
                <button type="button" class="btn btn-outline-warning" id="contacts-btn">
                    <i class="fa-solid fa-id-card"></i>
                    <span>Credits</span>
                </button>
            </li>
            <li class="sidebar-bottom">
                <button type="button" class="btn btn-outline-warning" id="exit-btn">
                    <i class="fa-solid fa-door-open"></i>
                    <span>Exit</span>
                </button>
            </li>
        </ul>
    </aside>

    <nav class="navbar navbar-expand-sm px-2" id="navbar">
        <div class="d-flex align-items-center" id="sidebar-btn">
            <button type="button" class="openbtn" id="open-sidebar-btn" aria-label="Open menu">&#9776;</button>
            <a href="/index.php" class="navbar-brand text-warning fw-bold ms-2 d-none d-md-inline">TV Checkbox</a>
        </div>

        <div class="d-flex align-items-center mx-auto" id="search-container">
            <form class="d-flex" id="search-box" role="search">
                <input class="form-control" type="search" placeholder="Search movies & TV..." aria-label="Search" id="searchbar">
                <button type="submit" id="search-btn" aria-label="Run search"><i class="fa-solid fa-search"></i></button>
            </form>
            <div class="dropdown ms-2">
                <button class="btn btn-warning dropdown-toggle" id="filtersButton" type="button" data-bs-toggle="dropdown" aria-expanded="false">
                    Filters
                </button>
                <ul class="dropdown-menu dropdown-menu-end p-2">
                    <li>
                        <div class="form-check form-switch">
                            <input class="form-check-input" type="checkbox" role="switch" id="movie-filter">
                            <label class="form-check-label" for="movie-filter">Movies</label>
                        </div>
                    </li>
                    <li>
                        <div class="form-check form-switch">
                            <input class="form-check-input" type="checkbox" role="switch" id="tvseries-filter">
                            <label class="form-check-label" for="tvseries-filter">TV Series</label>
                        </div>
                    </li>
                </ul>
            </div>
        </div>

        <div class="d-flex align-items-center" id="container-link">
            <ul class="navbar-nav flex-row align-items-center">
                <li class="nav-item" id="watched">
                    <a class="nav-shortcut watched-link" href="/pages/watched.php">
                        <i class="fa-solid fa-book-open"></i>
                        <span>Watched</span>
                    </a>
                </li>
                <li class="nav-item" id="favorites">
                    <a class="nav-shortcut favorites-link" href="/pages/favorites.php">
                        <i class="fa-solid fa-heart"></i>
                        <span>Favorites</span>
                    </a>
                </li>
            </ul>
        </div>
    </nav>

    <div id="demo-banner" class="demo-banner d-none">
        <span><i class="fa-solid fa-circle-info me-1"></i>Running with built-in demo catalog. Set <code>TMDB_API_KEY</code> in <code>.env</code> for live TMDB data.</span>
    </div>

    <div class="contact-popup" id="contact-popup" role="dialog" aria-modal="true" aria-labelledby="credits-title">
        <span class="helper"></span>
        <div class="contact-popup-card">
            <button type="button" class="popupCloseButton" id="popup-close-btn" aria-label="Close">&times;</button>
            <h5 id="credits-title" class="fw-bold mb-3">Created By</h5>
            <p class="mb-0">
                Alessio Tomassini<br>
                Christian Pizzuti<br>
                Alessio Rago
            </p>
        </div>
    </div>

    <main class="my-container">
        <section id="carousel1" class="carousel slide pt-3" data-bs-ride="carousel">
            <div class="carousel-indicators" id="carousel-indicators"></div>
            <div class="carousel-inner" id="carousel-inner">
                <div class="carousel-item active">
                    <div class="loading-state">Loading featured titles...</div>
                </div>
            </div>
            <button class="carousel-control-prev" type="button" data-bs-target="#carousel1" data-bs-slide="prev">
                <span class="carousel-control-prev-icon" aria-hidden="true"></span>
                <span class="visually-hidden">Previous</span>
            </button>
            <button class="carousel-control-next" type="button" data-bs-target="#carousel1" data-bs-slide="next">
                <span class="carousel-control-next-icon" aria-hidden="true"></span>
                <span class="visually-hidden">Next</span>
            </button>
        </section>

        <section class="classics-section">
            <h2 class="section-title">CLASSICS</h2>
            <div id="classics" class="classics-grid"></div>
        </section>
    </main>

    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
    <script src="/assets/js/app.js"></script>
</body>
</html>
