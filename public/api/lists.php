<?php
declare(strict_types=1);

require_once dirname(__DIR__, 2) . '/src/db.php';

$username = require_api_auth();
header('Content-Type: application/json; charset=utf-8');

/**
 * Normalizes and deduplicates a list of movie/TV entries before persisting.
 */
function sanitize_list(mixed $items): array
{
    if (!is_array($items)) {
        return [];
    }

    $seen = [];
    $clean = [];
    foreach ($items as $entry) {
        if (!is_array($entry)) {
            continue;
        }
        $id = trim((string) ($entry['id'] ?? ''));
        $title = trim((string) ($entry['title'] ?? ''));
        if ($id === '' || $title === '') {
            continue;
        }
        $mediaType = ($entry['mediaType'] ?? 'movie') === 'tv' ? 'tv' : 'movie';
        $key = $mediaType . ':' . $id;
        if (isset($seen[$key])) {
            continue;
        }
        $seen[$key] = true;

        $clean[] = [
            'id' => $id,
            'mediaType' => $mediaType,
            'title' => $title,
            'image' => (string) ($entry['image'] ?? ''),
            'releaseDate' => (string) ($entry['releaseDate'] ?? ''),
            'rating' => (string) ($entry['rating'] ?? 'N/A'),
        ];
    }

    return $clean;
}

try {
    $pdo = get_db();

    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        $stmt = $pdo->prepare('SELECT watched, favorites FROM dataset WHERE username = :username');
        $stmt->execute([':username' => $username]);
        $row = $stmt->fetch();

        $watched = $row ? json_decode((string) $row['watched'], true) : [];
        $favorites = $row ? json_decode((string) $row['favorites'], true) : [];

        echo json_encode([
            'watched' => is_array($watched) ? $watched : [],
            'favorites' => is_array($favorites) ? $favorites : [],
        ]);
        exit;
    }

    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $rawBody = file_get_contents('php://input');
        $payload = json_decode((string) $rawBody, true);

        if (!is_array($payload)) {
            http_response_code(400);
            echo json_encode(['error' => 'Invalid JSON payload']);
            exit;
        }

        // Load existing lists so partial updates (only watched or only favorites) are supported
        $stmt = $pdo->prepare('SELECT watched, favorites FROM dataset WHERE username = :username');
        $stmt->execute([':username' => $username]);
        $existing = $stmt->fetch();

        $currentWatched = $existing ? (json_decode((string) $existing['watched'], true) ?: []) : [];
        $currentFavorites = $existing ? (json_decode((string) $existing['favorites'], true) ?: []) : [];

        $watched = array_key_exists('watched', $payload) ? sanitize_list($payload['watched']) : $currentWatched;
        $favorites = array_key_exists('favorites', $payload) ? sanitize_list($payload['favorites']) : $currentFavorites;

        $upsert = $pdo->prepare(
            'INSERT INTO dataset (username, watched, favorites, updated_at)
             VALUES (:username, :watched::jsonb, :favorites::jsonb, CURRENT_TIMESTAMP)
             ON CONFLICT (username)
             DO UPDATE SET watched = EXCLUDED.watched, favorites = EXCLUDED.favorites, updated_at = CURRENT_TIMESTAMP'
        );
        $upsert->execute([
            ':username' => $username,
            ':watched' => json_encode($watched),
            ':favorites' => json_encode($favorites),
        ]);

        echo json_encode([
            'status' => 'ok',
            'watched' => $watched,
            'favorites' => $favorites,
        ]);
        exit;
    }

    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Database error']);
}
