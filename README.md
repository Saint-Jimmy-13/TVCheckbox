# TV Checkbox

A web application to discover movies and TV series, inspect title details, and keep personal **Favorites** and **Watched** lists backed by PostgreSQL.

Originally created as a university Web Technologies (LTW) project and modernized for PHP 8.2, PostgreSQL 16, and the [TMDB API](https://www.themoviedb.org/).

## Features

- **User Authentication**: Account registration and login with `password_hash` / `password_verify` and session-based route protection.
- **Discovery Dashboard**: Featured carousel of popular movies & TV series plus a Top Classics grid.
- **Search & Category Browsing**: Search across all titles or filter specifically by Movies or TV Series, plus quick views for *Most Popular Movies*, *Most Popular TV Series*, and *Coming Soon*.
- **Title Details**: View release date, content rating, runtime, genres, production companies, cast, rating, plot summary, and a Wikipedia lookup link.
- **Personal Lists**: Add or remove titles from your **Favorites** and **Watched** lists, persisted in PostgreSQL (`JSONB`).
- **Out-of-the-Box Demo Mode**: Runs immediately with a built-in demo catalog when `TMDB_API_KEY` is not set; plug in a free TMDB API key in `.env` for live TMDB data.
- **GitHub Pages Static Demo**: Includes a standalone client-side build in `docs/` (using browser `localStorage`, built-in demo catalog, and optional in-browser TMDB key) ready for GitHub Pages.

## Live Demo (GitHub Pages)

The `docs/` directory contains a static, subpath-safe demo version of TV Checkbox that runs directly on GitHub Pages without PHP or PostgreSQL (accounts and lists are saved in your browser's `localStorage`, with a 1-click **Try Demo** button and optional in-browser TMDB API key support).

To enable it after pushing to GitHub:
1. Open your repository **Settings → Pages**.
2. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
3. Select branch **`main`** and folder **`/docs`**, then click **Save**.
4. Your live demo will be available at `https://<your-username>.github.io/TVCheckbox/`.

## Tech Stack

- **Backend**: PHP 8.2 (Apache), PDO PostgreSQL
- **Database**: PostgreSQL 16
- **Frontend**: HTML5, CSS3, Vanilla JavaScript, Bootstrap 5 (CDN), Font Awesome 6 (CDN)
- **Containerization**: Docker & Docker Compose

## Quick Start (Docker)

1. Copy the example environment file:
   ```bash
   cp .env.example .env
   ```
   *(Optional)* Add a free API key from [TMDB API Settings](https://www.themoviedb.org/settings/api) to `TMDB_API_KEY` in `.env` (supports either a v3 API key or a v4 Read Access Token). Leave it empty to use the built-in demo catalog.

2. Start the app and PostgreSQL database:
   ```bash
   docker compose up -d --build
   ```

3. Open [http://localhost:8080](http://localhost:8080) in your browser, sign up for an account, and start tracking movies and TV series.

4. To stop the containers:
   ```bash
   docker compose down
   ```
   *(Add `-v` if you also want to wipe the PostgreSQL volume.)*

## Manual Local Setup (Without Docker)

1. Ensure PHP 8.2+ (with `pdo_pgsql` and `curl` extensions) and PostgreSQL 14+ are installed.
2. Create a PostgreSQL database and initialize the schema:
   ```bash
   createdb tvcheckbox
   psql -d tvcheckbox -f db/init.sql
   ```
3. Copy `.env.example` to `.env` and update `DB_HOST=localhost`, `DB_NAME`, `DB_USER`, `DB_PASS` (and optionally `TMDB_API_KEY`).
4. Serve the `public/` directory:
   ```bash
   php -S localhost:8080 -t public
   ```

## Project Structure

```text
TVCheckbox/
├── db/
│   └── init.sql                 # PostgreSQL schema (utente & dataset tables)
├── docs/                        # Static GitHub Pages demo (localStorage + demo/TMDB catalog)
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
│   ├── db.php                   # Shared PDO connection & auth guards
│   └── demo_catalog.php         # Built-in demo movie & TV catalog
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
