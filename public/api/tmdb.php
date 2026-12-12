<?php
declare(strict_types=1);

require_once dirname(__DIR__, 2) . '/src/db.php';
require_once dirname(__DIR__, 2) . '/src/demo_catalog.php';

require_api_auth();
header('Content-Type: application/json; charset=utf-8');

$action = trim((string) ($_GET['action'] ?? ''));
$apiKey = env_value('TMDB_API_KEY', '');

/**
 * Builds a fallback SVG poster URL when TMDB has no poster_path.
 */
function build_fallback_poster(string $title, string $releaseDate, string $mediaType, string $rating): string
{
    $year = substr($releaseDate, 0, 4);
    return '/api/poster.php?' . http_build_query([
        'title' => $title,
        'year' => $year,
        'type' => $mediaType,
        'rating' => $rating,
    ]);
}

/**
 * Performs a GET request to TMDB v3 API.
 * Supports both TMDB v3 API keys and v4 Bearer Read Access Tokens.
 */
function tmdb_request(string $path, array $query, string $apiKey): ?array
{
    $isBearer = str_contains($apiKey, '.');
    if (!$isBearer) {
        $query['api_key'] = $apiKey;
    }
    $query['language'] = 'en-US';

    $url = 'https://api.themoviedb.org/3' . $path . '?' . http_build_query($query);
    $headers = ['Accept: application/json'];
    if ($isBearer) {
        $headers[] = 'Authorization: Bearer ' . $apiKey;
    }

    if (function_exists('curl_init')) {
        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT => 10,
            CURLOPT_HTTPHEADER => $headers,
        ]);
        $body = curl_exec($ch);
        $status = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);
        if (!is_string($body) || $status < 200 || $status >= 300) {
            return null;
        }
        $decoded = json_decode($body, true);
        return is_array($decoded) ? $decoded : null;
    }

    $context = stream_context_create([
        'http' => [
            'method' => 'GET',
            'timeout' => 10,
            'header' => implode("\r\n", $headers),
            'ignore_errors' => true,
        ],
    ]);
    $body = @file_get_contents($url, false, $context);
    if (!is_string($body)) {
        return null;
    }
    $decoded = json_decode($body, true);
    return is_array($decoded) ? $decoded : null;
}

function normalize_tmdb_list_item(array $raw, string $defaultMediaType): array
{
    $mediaType = ($raw['media_type'] ?? $defaultMediaType) === 'tv' ? 'tv' : 'movie';
    $title = (string) ($raw['title'] ?? $raw['name'] ?? 'Untitled');
    $releaseDate = (string) ($raw['release_date'] ?? $raw['first_air_date'] ?? '');
    $vote = isset($raw['vote_average']) && (float) $raw['vote_average'] > 0
        ? number_format((float) $raw['vote_average'], 1)
        : 'N/A';

    $image = !empty($raw['poster_path'])
        ? 'https://image.tmdb.org/t/p/w500' . $raw['poster_path']
        : build_fallback_poster($title, $releaseDate, $mediaType, $vote);

    return [
        'id' => (string) ($raw['id'] ?? ''),
        'mediaType' => $mediaType,
        'title' => $title,
        'image' => $image,
        'releaseDate' => $releaseDate,
        'rating' => $vote,
        'plot' => (string) ($raw['overview'] ?? 'No plot summary available.'),
    ];
}

function extract_tmdb_certification(array $raw, string $mediaType): string
{
    if ($mediaType === 'movie' && !empty($raw['release_dates']['results']) && is_array($raw['release_dates']['results'])) {
        foreach (['US', 'IT', 'GB'] as $country) {
            foreach ($raw['release_dates']['results'] as $entry) {
                if (($entry['iso_3166_1'] ?? '') !== $country) {
                    continue;
                }
                foreach ($entry['release_dates'] ?? [] as $rd) {
                    if (!empty($rd['certification'])) {
                        return (string) $rd['certification'];
                    }
                }
            }
        }
    }

    if ($mediaType === 'tv' && !empty($raw['content_ratings']['results']) && is_array($raw['content_ratings']['results'])) {
        foreach (['US', 'IT', 'GB'] as $country) {
            foreach ($raw['content_ratings']['results'] as $entry) {
                if (($entry['iso_3166_1'] ?? '') === $country && !empty($entry['rating'])) {
                    return (string) $entry['rating'];
                }
            }
        }
    }

    return 'N/A';
}

function normalize_tmdb_details(array $raw, string $mediaType): array
{
    $title = (string) ($raw['title'] ?? $raw['name'] ?? 'Untitled');
    $releaseDate = (string) ($raw['release_date'] ?? $raw['first_air_date'] ?? 'N/A');
    $vote = isset($raw['vote_average']) && (float) $raw['vote_average'] > 0
        ? number_format((float) $raw['vote_average'], 1)
        : 'N/A';

    $image = !empty($raw['poster_path'])
        ? 'https://image.tmdb.org/t/p/w500' . $raw['poster_path']
        : build_fallback_poster($title, $releaseDate, $mediaType, $vote);

    if ($mediaType === 'movie') {
        $runtime = !empty($raw['runtime']) ? ((int) $raw['runtime']) . ' min' : 'N/A';
    } else {
        $epRuntime = $raw['episode_run_time'][0] ?? null;
        $seasons = $raw['number_of_seasons'] ?? null;
        if ($epRuntime) {
            $runtime = ((int) $epRuntime) . ' min / ep';
        } elseif ($seasons) {
            $runtime = ((int) $seasons) . ($seasons == 1 ? ' season' : ' seasons');
        } else {
            $runtime = 'N/A';
        }
    }

    $genres = array_map(static fn(array $g): string => (string) ($g['name'] ?? ''), $raw['genres'] ?? []);
    $genres = array_filter($genres);

    $companies = array_map(static fn(array $c): string => (string) ($c['name'] ?? ''), $raw['production_companies'] ?? []);
    $companies = array_slice(array_filter($companies), 0, 4);

    $cast = array_slice($raw['credits']['cast'] ?? [], 0, 5);
    $stars = array_map(static fn(array $p): string => (string) ($p['name'] ?? ''), $cast);
    $stars = array_filter($stars);

    $wikiUrl = 'https://en.wikipedia.org/wiki/Special:Search?search=' . rawurlencode($title);

    return [
        'id' => (string) ($raw['id'] ?? ''),
        'mediaType' => $mediaType,
        'title' => $title,
        'image' => $image,
        'contentRating' => extract_tmdb_certification($raw, $mediaType),
        'releaseDate' => $releaseDate !== '' ? $releaseDate : 'N/A',
        'runtimeStr' => $runtime,
        'genres' => $genres ? implode(', ', $genres) : 'N/A',
        'companies' => $companies ? implode(', ', $companies) : 'N/A',
        'stars' => $stars ? implode(', ', $stars) : 'N/A',
        'rating' => $vote,
        'plot' => !empty($raw['overview']) ? (string) $raw['overview'] : 'No plot summary available.',
        'wikiUrl' => $wikiUrl,
    ];
}

/**
 * Handles requests using the built-in demo catalog.
 */
function serve_demo_response(string $action): void
{
    $catalog = get_demo_catalog();

    $stripMeta = static function (array $item): array {
        unset($item['palette'], $item['categories']);
        return $item;
    };

    if (in_array($action, ['popular_movies', 'popular_tv', 'top_movies', 'coming_soon'], true)) {
        $filtered = array_values(array_filter(
            $catalog,
            static fn(array $item): bool => in_array($action, $item['categories'], true)
        ));
        echo json_encode([
            'source' => 'demo',
            'items' => array_map($stripMeta, $filtered),
        ]);
        return;
    }

    if ($action === 'search') {
        $query = mb_strtolower(trim((string) ($_GET['q'] ?? '')));
        $type = (string) ($_GET['type'] ?? 'all');

        $filtered = array_values(array_filter($catalog, static function (array $item) use ($query, $type): bool {
            if ($type === 'movie' && $item['mediaType'] !== 'movie') {
                return false;
            }
            if ($type === 'tv' && $item['mediaType'] !== 'tv') {
                return false;
            }
            if ($query === '') {
                return true;
            }
            $haystack = mb_strtolower(
                $item['title'] . ' ' . $item['genres'] . ' ' . $item['stars'] . ' ' . $item['plot']
            );
            return str_contains($haystack, $query);
        }));

        echo json_encode([
            'source' => 'demo',
            'items' => array_map($stripMeta, $filtered),
        ]);
        return;
    }

    if ($action === 'details') {
        $id = trim((string) ($_GET['id'] ?? ''));
        $mediaType = (string) ($_GET['media_type'] ?? '');

        foreach ($catalog as $item) {
            if ($item['id'] === $id && ($mediaType === '' || $item['mediaType'] === $mediaType)) {
                echo json_encode([
                    'source' => 'demo',
                    'item' => $stripMeta($item),
                ]);
                return;
            }
        }

        http_response_code(404);
        echo json_encode(['error' => 'Title not found in demo catalog']);
        return;
    }

    http_response_code(400);
    echo json_encode(['error' => 'Invalid action']);
}

if ($apiKey === '') {
    serve_demo_response($action);
    exit;
}

// Live TMDB mode
switch ($action) {
    case 'popular_movies':
        $data = tmdb_request('/movie/popular', ['page' => 1], $apiKey);
        if ($data === null) {
            serve_demo_response($action);
            exit;
        }
        $items = array_map(
            static fn(array $r): array => normalize_tmdb_list_item($r, 'movie'),
            array_slice($data['results'] ?? [], 0, 20)
        );
        echo json_encode(['source' => 'tmdb', 'items' => $items]);
        break;

    case 'popular_tv':
        $data = tmdb_request('/tv/popular', ['page' => 1], $apiKey);
        if ($data === null) {
            serve_demo_response($action);
            exit;
        }
        $items = array_map(
            static fn(array $r): array => normalize_tmdb_list_item($r, 'tv'),
            array_slice($data['results'] ?? [], 0, 20)
        );
        echo json_encode(['source' => 'tmdb', 'items' => $items]);
        break;

    case 'top_movies':
        $data = tmdb_request('/movie/top_rated', ['page' => 1], $apiKey);
        if ($data === null) {
            serve_demo_response($action);
            exit;
        }
        $items = array_map(
            static fn(array $r): array => normalize_tmdb_list_item($r, 'movie'),
            array_slice($data['results'] ?? [], 0, 12)
        );
        echo json_encode(['source' => 'tmdb', 'items' => $items]);
        break;

    case 'coming_soon':
        $data = tmdb_request('/movie/upcoming', ['page' => 1], $apiKey);
        if ($data === null) {
            serve_demo_response($action);
            exit;
        }
        $items = array_map(
            static fn(array $r): array => normalize_tmdb_list_item($r, 'movie'),
            array_slice($data['results'] ?? [], 0, 20)
        );
        echo json_encode(['source' => 'tmdb', 'items' => $items]);
        break;

    case 'search':
        $query = trim((string) ($_GET['q'] ?? ''));
        $type = (string) ($_GET['type'] ?? 'all');
        if ($query === '') {
            $fallbackEndpoint = $type === 'tv' ? '/tv/popular' : '/movie/popular';
            $fallbackType = $type === 'tv' ? 'tv' : 'movie';
            $data = tmdb_request($fallbackEndpoint, ['page' => 1], $apiKey);
            if ($data === null) {
                serve_demo_response($action);
                exit;
            }
            $items = array_map(
                static fn(array $r): array => normalize_tmdb_list_item($r, $fallbackType),
                array_slice($data['results'] ?? [], 0, 20)
            );
            echo json_encode(['source' => 'tmdb', 'items' => $items]);
            exit;
        }

        $endpoint = match ($type) {
            'movie' => '/search/movie',
            'tv' => '/search/tv',
            default => '/search/multi',
        };
        $defaultType = $type === 'tv' ? 'tv' : 'movie';

        $data = tmdb_request($endpoint, ['query' => $query, 'page' => 1, 'include_adult' => 'false'], $apiKey);
        if ($data === null) {
            serve_demo_response($action);
            exit;
        }

        $results = array_values(array_filter(
            $data['results'] ?? [],
            static function (array $r) use ($type): bool {
                if ($type !== 'all') {
                    return true;
                }
                return in_array($r['media_type'] ?? '', ['movie', 'tv'], true);
            }
        ));

        $items = array_map(
            static fn(array $r): array => normalize_tmdb_list_item($r, $defaultType),
            array_slice($results, 0, 24)
        );
        echo json_encode(['source' => 'tmdb', 'items' => $items]);
        break;

    case 'details':
        $id = preg_replace('/[^0-9]/', '', (string) ($_GET['id'] ?? ''));
        $mediaType = ($_GET['media_type'] ?? 'movie') === 'tv' ? 'tv' : 'movie';
        if ($id === '') {
            http_response_code(400);
            echo json_encode(['error' => 'Missing title ID']);
            exit;
        }

        $append = $mediaType === 'movie' ? 'credits,release_dates' : 'credits,content_ratings';
        $data = tmdb_request("/{$mediaType}/{$id}", ['append_to_response' => $append], $apiKey);
        if ($data === null) {
            serve_demo_response($action);
            exit;
        }

        echo json_encode([
            'source' => 'tmdb',
            'item' => normalize_tmdb_details($data, $mediaType),
        ]);
        break;

    default:
        http_response_code(400);
        echo json_encode(['error' => 'Invalid action']);
        break;
}
