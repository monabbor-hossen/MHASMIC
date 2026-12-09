<?php
/**
 * MHASMIC Atelier — Protected 3D Sculpture Stream Gateway
 *
 * Security model:
 * 1. Rejects non-POST requests and missing custom X-Mhasmic-Client header.
 * 2. Validates same-origin metadata (Sec-Fetch-Site, Origin, Referer).
 * 3. Issues short-lived (25s) single-use session tokens bound to HttpOnly SameSite=Strict session.
 * 4. Wraps the pre-encrypted MHM2 vault payload in a fresh per-request ChaCha20 transport layer (MHMT).
 */

declare(strict_types=1);

error_reporting(0);
ini_set('display_errors', '0');

function sendJsonError(int $status, string $message): void {
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store, no-cache, must-revalidate, private');
    header('Pragma: no-cache');
    header('X-Content-Type-Options: nosniff');
    echo json_encode(['ok' => false, 'error' => $message]);
    exit;
}

function validateSameOrigin(): void {
    $secFetchSite = strtolower((string)($_SERVER['HTTP_SEC_FETCH_SITE'] ?? ''));
    if ($secFetchSite !== '' && $secFetchSite !== 'same-origin') {
        sendJsonError(403, 'Origin policy mismatch');
    }

    $clientFlag = (string)($_SERVER['HTTP_X_MHASMIC_CLIENT'] ?? '');
    if ($clientFlag !== '1') {
        sendJsonError(403, 'Client header required');
    }

    $serverHost = strtolower((string)($_SERVER['HTTP_HOST'] ?? ''));
    if ($serverHost === '') {
        return;
    }

    $origin = (string)($_SERVER['HTTP_ORIGIN'] ?? '');
    if ($origin !== '') {
        $parsedOrigin = parse_url($origin);
        $originHost = strtolower((string)($parsedOrigin['host'] ?? ''));
        if (isset($parsedOrigin['port'])) {
            $originHost .= ':' . $parsedOrigin['port'];
        }
        $hostOnly = explode(':', $serverHost)[0];
        $originHostOnly = explode(':', $originHost)[0];
        if ($originHost !== $serverHost && $originHostOnly !== $hostOnly) {
            sendJsonError(403, 'Cross-origin request rejected');
        }
    }

    $referer = (string)($_SERVER['HTTP_REFERER'] ?? '');
    if ($referer !== '') {
        $parsedRef = parse_url($referer);
        $refHost = strtolower((string)($parsedRef['host'] ?? ''));
        $hostOnly = explode(':', $serverHost)[0];
        if ($refHost !== '' && $refHost !== $hostOnly) {
            sendJsonError(403, 'Referer policy rejected');
        }
    }
}

function getTransportSeedHex(): string {
    $a = [0x6D, 0x38, 0x91, 0xC4, 0x2F, 0x7A, 0x05, 0xE2, 0x5B, 0x94, 0x1E, 0xD3, 0x4A, 0x80, 0xF7, 0x29];
    $b = [0xA1, 0x5C, 0x0E, 0x73, 0xB8, 0x42, 0x9D, 0x16, 0x6F, 0xC0, 0x35, 0x8A, 0xE4, 0x19, 0x77, 0xD1];
    $out = '';
    for ($i = 0; $i < 16; $i++) {
        $out .= chr($a[$i] ^ 0x3C);
        $out .= chr(($b[$i] + 0x27) & 0xFF);
    }
    return bin2hex($out);
}

function chacha20QuarterRound(array &$x, int $a, int $b, int $c, int $d): void {
    $rotl = static function (int $v, int $n): int {
        $v &= 0xFFFFFFFF;
        return (($v << $n) & 0xFFFFFFFF) | ($v >> (32 - $n));
    };

    $x[$a] = ($x[$a] + $x[$b]) & 0xFFFFFFFF; $x[$d] = $rotl($x[$d] ^ $x[$a], 16);
    $x[$c] = ($x[$c] + $x[$d]) & 0xFFFFFFFF; $x[$b] = $rotl($x[$b] ^ $x[$c], 12);
    $x[$a] = ($x[$a] + $x[$b]) & 0xFFFFFFFF; $x[$d] = $rotl($x[$d] ^ $x[$a], 8);
    $x[$c] = ($x[$c] + $x[$d]) & 0xFFFFFFFF; $x[$b] = $rotl($x[$b] ^ $x[$c], 7);
}

function chacha20TransformPure(string $key, string $nonce, int $counter, string $input): string {
    $keyWords = array_values(unpack('V8', $key));
    $nonceWords = array_values(unpack('V3', $nonce));

    $state = [
        0x61707865, 0x3320646E, 0x79622D32, 0x6B206574,
        $keyWords[0], $keyWords[1], $keyWords[2], $keyWords[3],
        $keyWords[4], $keyWords[5], $keyWords[6], $keyWords[7],
        $counter & 0xFFFFFFFF, $nonceWords[0], $nonceWords[1], $nonceWords[2]
    ];

    $len = strlen($input);
    $out = '';
    $pos = 0;

    while ($pos < $len) {
        $state[12] = $counter & 0xFFFFFFFF;
        $work = $state;
        for ($r = 0; $r < 10; $r++) {
            chacha20QuarterRound($work, 0, 4, 8, 12);
            chacha20QuarterRound($work, 1, 5, 9, 13);
            chacha20QuarterRound($work, 2, 6, 10, 14);
            chacha20QuarterRound($work, 3, 7, 11, 15);
            chacha20QuarterRound($work, 0, 5, 10, 15);
            chacha20QuarterRound($work, 1, 6, 11, 12);
            chacha20QuarterRound($work, 2, 7, 8, 13);
            chacha20QuarterRound($work, 3, 4, 9, 14);
        }

        $ks = '';
        for ($i = 0; $i < 16; $i++) {
            $ks .= pack('V', ($work[$i] + $state[$i]) & 0xFFFFFFFF);
        }

        $chunkLen = min(64, $len - $pos);
        $chunk = substr($input, $pos, $chunkLen);
        $out .= $chunk ^ substr($ks, 0, $chunkLen);
        $pos += $chunkLen;
        $counter++;
    }

    return $out;
}

function chacha20Encrypt(string $key, string $nonce, int $counter, string $input): string {
    if (function_exists('openssl_encrypt') && in_array('chacha20', openssl_get_cipher_methods(), true)) {
        $iv = pack('V', $counter) . $nonce;
        $encrypted = openssl_encrypt($input, 'chacha20', $key, OPENSSL_RAW_DATA, $iv);
        if (is_string($encrypted) && strlen($encrypted) === strlen($input)) {
            return $encrypted;
        }
    }
    return chacha20TransformPure($key, $nonce, $counter, $input);
}

function resolveVaultFile(string $modelId): ?string {
    $vaultDir = realpath(__DIR__ . '/../assets/vault');
    if ($vaultDir === false) {
        return null;
    }

    $aliases = [
        'lumina-sahara' => 'lumina_sahara.mhm',
        'meridian-arc'  => 'lumina_sahara.mhm',
        'umbra-01'      => 'lumina_sahara.mhm',
        'vela-03'       => 'lumina_sahara.mhm',
        'solum-02'      => 'lumina_sahara.mhm',
        'luma-04'       => 'lumina_sahara.mhm',
        'aethel-05'     => 'lumina_sahara.mhm',
    ];

    $normalized = strtolower(trim($modelId));
    if (isset($aliases[$normalized])) {
        $candidate = $vaultDir . DIRECTORY_SEPARATOR . $aliases[$normalized];
        if (is_file($candidate)) {
            return $candidate;
        }
    }

    // Strict allowlisted slug lookup for future catalog editions
    if (preg_match('/^[a-z0-9_-]{2,48}$/', $normalized)) {
        $slugFile = str_replace('-', '_', $normalized) . '.mhm';
        $candidate = realpath($vaultDir . DIRECTORY_SEPARATOR . $slugFile);
        if ($candidate !== false && strpos($candidate, $vaultDir . DIRECTORY_SEPARATOR) === 0 && is_file($candidate)) {
            return $candidate;
        }
    }

    return null;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    sendJsonError(405, 'Method not allowed');
}

validateSameOrigin();

if (session_status() === PHP_SESSION_NONE) {
    $isHttps = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
        || ((int)($_SERVER['SERVER_PORT'] ?? 0) === 443);
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/',
        'httponly' => true,
        'samesite' => 'Strict',
        'secure' => $isHttps,
    ]);
    session_start();
}

$rawBody = file_get_contents('php://input');
$payload = is_string($rawBody) ? json_decode($rawBody, true) : null;
if (!is_array($payload)) {
    sendJsonError(400, 'Invalid request payload');
}

$action = (string)($_GET['action'] ?? ($payload['action'] ?? ''));
$modelId = (string)($payload['id'] ?? 'lumina-sahara');

if (!isset($_SESSION['mhm_tokens']) || !is_array($_SESSION['mhm_tokens'])) {
    $_SESSION['mhm_tokens'] = [];
}

// Prune expired tokens
$now = time();
foreach ($_SESSION['mhm_tokens'] as $tokKey => $tokMeta) {
    if (!is_array($tokMeta) || ($tokMeta['exp'] ?? 0) < $now) {
        unset($_SESSION['mhm_tokens'][$tokKey]);
    }
}

if ($action === 'handshake') {
    $vaultFile = resolveVaultFile($modelId);
    if ($vaultFile === null) {
        sendJsonError(404, 'Sculpture asset not found');
    }

    if (count($_SESSION['mhm_tokens']) >= 12) {
        $oldestKey = array_key_first($_SESSION['mhm_tokens']);
        if ($oldestKey !== null) {
            unset($_SESSION['mhm_tokens'][$oldestKey]);
        }
    }

    $token = bin2hex(random_bytes(24));
    $salt = bin2hex(random_bytes(16));
    $_SESSION['mhm_tokens'][$token] = [
        'id'   => strtolower(trim($modelId)),
        'salt' => $salt,
        'exp'  => $now + 25,
    ];

    http_response_code(200);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store, no-cache, must-revalidate, private, max-age=0');
    header('Pragma: no-cache');
    header('X-Content-Type-Options: nosniff');
    echo json_encode([
        'ok'    => true,
        'token' => $token,
        'salt'  => $salt,
        'ttl'   => 25,
    ]);
    exit;
}

if ($action === 'stream') {
    $token = (string)($payload['token'] ?? '');
    $salt = (string)($payload['salt'] ?? '');
    $normId = strtolower(trim($modelId));

    if ($token === '' || !isset($_SESSION['mhm_tokens'][$token])) {
        sendJsonError(403, 'Session token invalid or already used');
    }

    $entry = $_SESSION['mhm_tokens'][$token];
    // Strictly single-use: invalidate immediately before streaming
    unset($_SESSION['mhm_tokens'][$token]);

    if (($entry['exp'] ?? 0) < $now || !hash_equals((string)($entry['salt'] ?? ''), $salt) || ($entry['id'] ?? '') !== $normId) {
        sendJsonError(403, 'Session token verification failed');
    }

    $vaultFile = resolveVaultFile($normId);
    if ($vaultFile === null) {
        sendJsonError(404, 'Sculpture asset not found');
    }

    $mhmBytes = file_get_contents($vaultFile);
    if (!is_string($mhmBytes) || strlen($mhmBytes) < 54 || substr($mhmBytes, 0, 4) !== 'MHM2') {
        sendJsonError(500, 'Protected vault integrity error');
    }

    $transportKey = hash('sha256', $token . ':' . $salt . ':' . getTransportSeedHex(), true);
    $transportNonce = random_bytes(12);
    $wrappedCipher = chacha20Encrypt($transportKey, $transportNonce, 1, $mhmBytes);
    $frame = 'MHMT' . $transportNonce . $wrappedCipher;

    http_response_code(200);
    header('Content-Type: application/octet-stream');
    header('Content-Length: ' . strlen($frame));
    header('Cache-Control: no-store, no-cache, must-revalidate, private, max-age=0');
    header('Pragma: no-cache');
    header('Expires: 0');
    header('X-Content-Type-Options: nosniff');
    header('X-Robots-Tag: noindex, nofollow');
    echo $frame;
    exit;
}

sendJsonError(400, 'Unsupported action');
