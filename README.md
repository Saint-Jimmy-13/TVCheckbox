# TV Checkbox

A web application to discover movies and TV series, inspect title details, and manage personal **Favorites** and **Watched** lists backed by PostgreSQL.

Originally created as a university Web Technologies (LTW) project and modernized for PHP 8.2, PostgreSQL 16, and the [TMDB API](https://www.themoviedb.org/).

> **Live Demo (GitHub Pages):** [https://saint-jimmy-13.github.io/TVCheckbox/](https://saint-jimmy-13.github.io/TVCheckbox/)
> *(Use the 1-click **Try Demo** button, log in with `demo` / `Demo123`, or register a local browser account.)*

## Features

- **User Authentication**: Account registration and login with `password_hash` / `password_verify`, case-insensitive username/email uniqueness, and session-based route protection.
- **Discovery Dashboard**: Featured carousel of popular movies & TV series plus a Top Classics grid.
- **Search & Category Browsing**: Search across all titles or filter specifically by Movies or TV Series, plus quick views for *Most Popular Movies*, *Most Popular TV Series*, and *Coming Soon*.
- **Title Details**: View release date, content rating, runtime, genres, production companies, cast, rating, plot summary, and a Wikipedia lookup link.
- **Personal Lists**: Add or remove titles from your **Favorites** and **Watched** lists, persisted in PostgreSQL (`JSONB`) with server-side deduplication.
- **Out-of-the-Box Demo Mode**: Runs immediately with a built-in 24-title demo catalog when `TMDB_API_KEY` is not set; add a free TMDB API key in `.env` for live TMDB data.
- **GitHub Pages Static Demo**: Includes a standalone client-side build in `docs/` (browser `localStorage`, built-in demo catalog, and optional in-browser TMDB key).

## Tech Stack

- **Backend**: PHP 8.2 (Apache), PDO PostgreSQL
- **Database**: PostgreSQL 16
- **Frontend**: HTML5, CSS3, Vanilla JavaScript, Bootstrap 5 (CDN), Font Awesome 6 (CDN)
- **Containerization**: Docker & Docker Compose

## Quick Start (Docker)

1. Clone the repository:
   ```bash
   git clone https://github.com/Saint-Jimmy-13/TVCheckbox.git
   cd TVCheckbox
   ```

2. *(Optional)* Create a `.env` file to customize ports, database credentials, or enable live TMDB data:
   ```bash
   cp .env.example .env
   ```
   To use live data from [TMDB](https://www.themoviedb.org/settings/api), set `TMDB_API_KEY` in `.env` (supports either a v3 API key or a v4 Read Access Token). Leave it empty to use the built-in demo catalog.

3. Start the web app and PostgreSQL database:
   ```bash
   docker compose up -d --build
   ```

4. Open [http://localhost:8080](http://localhost:8080) in your browser, sign up for an account, and start tracking movies and TV series.

5. To stop the containers:
   ```bash
   docker compose down
   ```
   *(Add `-v` if you also want to remove the PostgreSQL data volume.)*

## Manual Local Setup (Without Docker)

1. Ensure **PHP 8.2+** (with the `pdo_pgsql`, `mbstring`, and `curl` extensions) and **PostgreSQL 14+** are installed.
2. Create a PostgreSQL database and load the schema:
   ```bash
   createdb tvcheckbox
   psql -d tvcheckbox -f db/init.sql
   ```
3. Copy `.env.example` to `.env` and update `DB_HOST=localhost`, `DB_NAME`, `DB_USER`, and `DB_PASS` to match your local PostgreSQL role (and optionally set `TMDB_API_KEY`):
   ```bash
   cp .env.example .env
   ```
4. Start PHP's built-in server pointing to `public/`:
   ```bash
   php -S localhost:8080 -t public
   ```
5. Open [http://localhost:8080](http://localhost:8080) in your browser.

## GitHub Pages Deployment

The `docs/` directory contains a static, subpath-safe demo that runs directly on GitHub Pages without PHP or PostgreSQL (data is stored locally in the visitor's browser `localStorage`).

In repository **Settings → Pages**:
- **Source**: `Deploy from a branch`
- **Branch**: `main`
- **Folder**: `/docs`

## Project Structure

```text
TVCheckbox/
├── db/
│   └── init.sql                 # PostgreSQL schema (utente & dataset tables)
├── docs/                        # Static GitHub Pages demo (localStorage + demo/TMDB catalog)
│   ├── index.html               # Landing page with 1-click Try Demo
│   ├── app.html                 # Dashboard
│   ├── auth/                    # Client-side login & signup pages
│   ├── pages/                   # Details, favorites, watched, and search pages
│   └── assets/                  # Subpath-safe CSS, JS (demo-backend.js), and images
├── public/                      # PHP web root
│   ├── index.php                # Authenticated dashboard
│   ├── home.html                # Public landing page
│   ├── logout.php               # Session teardown
│   ├── api/
│   │   ├── tmdb.php             # Server-side TMDB proxy + demo catalog fallback
│   │   ├── lists.php            # Authenticated GET/POST endpoint for user lists
│   │   └── poster.php           # Dynamic SVG poster generator for demo/missing posters
│   ├── auth/
│   │   ├── login.html
│   │   ├── login.php
│   │   ├── signup.html
│   │   └── signup.php
│   ├── pages/
│   │   ├── details.php
│   │   ├── favorites.php
│   │   ├── search.php
│   │   └── watched.php
│   └── assets/
│       ├── css/
│       ├── js/
│       └── images/
├── src/                         # Non-public backend modules
│   ├── config.php               # .env loader and env helpers
│   ├── db.php                   # Shared PDO connection, auth guards, and origin check
│   └── demo_catalog.php         # Built-in 24-title demo movie & TV catalog
├── Dockerfile
├── docker-compose.yml
├── .env.example
├── .gitignore
├── LICENSE
└── README.md
```

## Authors

- Alessio Tomassini
- Christian Pizzuti
- Alessio Rago

## License

This project is licensed under the [MIT License](LICENSE).
