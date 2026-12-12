<?php
declare(strict_types=1);

/**
 * Generates a crisp SVG poster card for Demo Mode items or titles missing a TMDB poster.
 */
header('Content-Type: image/svg+xml; charset=utf-8');
header('Cache-Control: public, max-age=86400');
header("Content-Security-Policy: default-src 'none'");
header('X-Content-Type-Options: nosniff');

$title = mb_substr(trim((string) ($_GET['title'] ?? 'TVCheckbox')), 0, 100);
$year = substr((string) preg_replace('/[^0-9]/', '', (string) ($_GET['year'] ?? '')), 0, 4);
$type = ($_GET['type'] ?? 'movie') === 'tv' ? 'TV SERIES' : 'MOVIE';
$rating = mb_substr(trim((string) ($_GET['rating'] ?? '')), 0, 10);

$c1 = preg_match('/^#[0-9a-fA-F]{6}$/', (string) ($_GET['c1'] ?? '')) ? (string) $_GET['c1'] : '#c87f28';
$c2 = preg_match('/^#[0-9a-fA-F]{6}$/', (string) ($_GET['c2'] ?? '')) ? (string) $_GET['c2'] : '#111827';

// Wrap title into up to 4 lines for clean poster typography
$words = preg_split('/\s+/', $title) ?: ['Untitled'];
$lines = [];
$current = '';
foreach ($words as $word) {
    $candidate = $current === '' ? $word : $current . ' ' . $word;
    if (mb_strlen($candidate) <= 15) {
        $current = $candidate;
    } else {
        if ($current !== '') {
            $lines[] = $current;
        }
        $current = $word;
    }
    if (count($lines) >= 3) {
        break;
    }
}
if ($current !== '' && count($lines) < 4) {
    $lines[] = $current;
}

$esc = static fn(string $s): string => htmlspecialchars($s, ENT_XML1 | ENT_QUOTES, 'UTF-8');

$startY = 230 - ((count($lines) - 1) * 18);
$titleSvg = '';
foreach ($lines as $idx => $line) {
    $y = $startY + ($idx * 36);
    $titleSvg .= sprintf(
        '<text x="150" y="%d" text-anchor="middle" fill="#ffffff" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="26" font-weight="800" letter-spacing="0.5">%s</text>',
        $y,
        $esc($line)
    );
}

$ratingBadge = '';
if ($rating !== '' && $rating !== 'N/A') {
    $ratingBadge = sprintf(
        '<rect x="208" y="22" width="70" height="30" rx="15" fill="rgba(0,0,0,0.55)" stroke="#e2b616" stroke-width="1.5"/>'
        . '<text x="243" y="42" text-anchor="middle" fill="#e2b616" font-family="system-ui, sans-serif" font-size="14" font-weight="700">&#9733; %s</text>',
        $esc($rating)
    );
}

$yearText = $year !== '' ? $esc($year) : '';

echo <<<SVG
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 450" width="300" height="450">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="{$esc($c1)}"/>
      <stop offset="100%" stop-color="{$esc($c2)}"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="30%" r="65%">
      <stop offset="0%" stop-color="rgba(255,255,255,0.20)"/>
      <stop offset="100%" stop-color="rgba(0,0,0,0.45)"/>
    </radialGradient>
  </defs>
  <rect width="300" height="450" fill="url(#bg)"/>
  <rect width="300" height="450" fill="url(#glow)"/>
  <rect x="14" y="14" width="272" height="422" rx="10" fill="none" stroke="rgba(255,255,255,0.18)" stroke-width="1.5"/>
  <rect x="22" y="22" width="96" height="30" rx="15" fill="rgba(0,0,0,0.55)"/>
  <text x="70" y="42" text-anchor="middle" fill="#f8fafc" font-family="system-ui, sans-serif" font-size="12" font-weight="700" letter-spacing="1">{$esc($type)}</text>
  {$ratingBadge}
  <line x1="70" y1="168" x2="230" y2="168" stroke="#e2b616" stroke-width="2" opacity="0.8"/>
  {$titleSvg}
  <line x1="70" y1="335" x2="230" y2="335" stroke="#e2b616" stroke-width="2" opacity="0.8"/>
  <text x="150" y="372" text-anchor="middle" fill="#e2b616" font-family="system-ui, sans-serif" font-size="18" font-weight="700" letter-spacing="2">{$yearText}</text>
  <text x="150" y="416" text-anchor="middle" fill="rgba(255,255,255,0.55)" font-family="system-ui, sans-serif" font-size="11" font-weight="600" letter-spacing="2">TV CHECKBOX</text>
</svg>
SVG;
