<?php
/**
 * mhasmic — Comprehensive UI & Architectural Test Suite
 * Validates DOM semantics, 3D assets, luxury copywriting, navigation links,
 * cart drawer, client portal, and responsive design tokens.
 */

error_reporting(E_ALL);
ini_set('display_errors', '1');

$baseDir = dirname(__DIR__);
$results = [
    'passed' => 0,
    'failed' => 0,
    'warnings' => 0,
    'tests' => []
];

function assertTest($description, $condition, $details = '') {
    global $results;
    if ($condition) {
        $results['passed']++;
        $results['tests'][] = ['status' => 'PASS', 'desc' => $description, 'details' => $details];
        echo "  [PASS] $description\n";
    } else {
        $results['failed']++;
        $results['tests'][] = ['status' => 'FAIL', 'desc' => $description, 'details' => $details];
        echo "  [FAIL] $description : $details\n";
    }
}

echo "=========================================================\n";
echo "   MHASMIC ATELIER — COMPREHENSIVE UI TEST SUITE        \n";
echo "   Cinematic 3D Minimalism & Luxury Artisan Lighting    \n";
echo "=========================================================\n\n";

// ── TEST SUITE 1: 3D Asset Integrity & Vault Protection ──
echo "SUITE 1: Protected 3D Vault & Engine Verification\n";
$publicGlbPath = $baseDir . DIRECTORY_SEPARATOR . 'assets' . DIRECTORY_SEPARATOR . 'lumina_sahara_cellular_wave_full_lamp.glb';
assertTest("Raw GLB is NOT exposed in public assets/", !file_exists($publicGlbPath), $publicGlbPath);

$vaultMhmPath = $baseDir . DIRECTORY_SEPARATOR . 'assets' . DIRECTORY_SEPARATOR . 'vault' . DIRECTORY_SEPARATOR . 'lumina_sahara.mhm';
assertTest("Encrypted MHM2 vault file exists", file_exists($vaultMhmPath), $vaultMhmPath);
if (file_exists($vaultMhmPath)) {
    $mhmSize = filesize($vaultMhmPath);
    assertTest("Encrypted MHM2 vault is non-empty (> 1MB)", $mhmSize > 1000000, "Size: " . number_format($mhmSize) . " bytes");
    $fp = fopen($vaultMhmPath, 'rb');
    $mhmHeader = fread($fp, 6);
    fclose($fp);
    assertTest("Protected vault has valid MHM2 v2 header", substr($mhmHeader, 0, 4) === 'MHM2' && ord($mhmHeader[4]) === 2);
    assertTest("Protected vault does not expose raw glTF header", substr($mhmHeader, 0, 4) !== 'glTF');
}

$sourceGlbPath = $baseDir . DIRECTORY_SEPARATOR . 'vault_source' . DIRECTORY_SEPARATOR . 'lumina_sahara_cellular_wave_full_lamp.glb';
assertTest("Source GLB safely archived in vault_source/", file_exists($sourceGlbPath), $sourceGlbPath);
if (file_exists($sourceGlbPath)) {
    $fileSize = filesize($sourceGlbPath);
    assertTest("Source GLB file is non-empty (> 1MB)", $fileSize > 1000000, "Size: " . number_format($fileSize) . " bytes");

    $fp = fopen($sourceGlbPath, 'rb');
    $magic = fread($fp, 4);
    $version = unpack('V', fread($fp, 4))[1];
    fclose($fp);
    assertTest("Source GLB header has valid magic 'glTF'", $magic === 'glTF', "Magic: $magic");
    assertTest("Source GLB binary is version 2", $version === 2, "Version: $version");
}

$securityFiles = [
    '.htaccess',
    'vault_source/.htaccess',
    'vault_source/index.php',
    'assets/vault/.htaccess',
    'assets/vault/index.php',
    'api/model.php',
    'api/index.php',
    'scripts/protect_models.ps1'
];
foreach ($securityFiles as $sf) {
    $fullSf = $baseDir . DIRECTORY_SEPARATOR . str_replace('/', DIRECTORY_SEPARATOR, $sf);
    assertTest("Protection file exists: $sf", file_exists($fullSf), $fullSf);
}

$threeFiles = [
    'src/vendor/three.min.js',
    'src/vendor/GLTFLoader.js',
    'src/vendor/OrbitControls.js',
    'src/vendor/gsap.min.js',
    'src/ui/three-scene.js'
];
foreach ($threeFiles as $tf) {
    $fullTf = $baseDir . DIRECTORY_SEPARATOR . str_replace('/', DIRECTORY_SEPARATOR, $tf);
    assertTest("3D library file exists: $tf", file_exists($fullTf), $fullTf);
}

// ── TEST SUITE 2: HTML Pages & Semantic DOM Structure ──
echo "\nSUITE 2: HTML Page Verification & DOM Architecture\n";
$pages = [
    'index.html',
    '404.html',
    'admin/index.html',
    'pages/shop/collection.html',
    'pages/shop/product.html',
    'pages/shop/cart.html',
    'pages/shop/checkout.html',
    'pages/shop/order-success.html',
    'pages/shop/wishlist.html',
    'pages/account/account.html',
    'pages/account/orders.html',
    'pages/studio/about.html',
    'pages/studio/contact.html',
    'pages/studio/faq.html',
    'pages/studio/vault.html',
    'pages/legal/privacy.html',
    'pages/legal/terms.html'
];

foreach ($pages as $page) {
    $pagePath = $baseDir . DIRECTORY_SEPARATOR . str_replace('/', DIRECTORY_SEPARATOR, $page);
    $pageDir = dirname($pagePath);
    assertTest("Page exists: $page", file_exists($pagePath), $pagePath);
    
    $html = file_get_contents($pagePath);
    assertTest("$page has <!DOCTYPE html>", stripos($html, '<!DOCTYPE html>') !== false);
    assertTest("$page has lang=\"en\"", stripos($html, 'lang="en"') !== false);
    assertTest("$page has viewport meta tag", stripos($html, 'name="viewport"') !== false);
    assertTest("$page has descriptive meta title", preg_match('/<title>[^<]+<\/title>/i', $html));
    assertTest("$page has meta description", stripos($html, 'name="description"') !== false);
    
    // Check navigation
    assertTest("$page has semantic <header> or nav", stripos($html, '<header') !== false || stripos($html, '<nav') !== false);
    assertTest("$page links to Atelier Vault page (vault.html)", stripos($html, 'vault.html') !== false);
    assertTest("$page has cart drawer", stripos($html, 'id="cart-drawer"') !== false);
    assertTest("$page has cart overlay", stripos($html, 'id="cart-overlay"') !== false);
    
    // Check all referenced stylesheet files exist relative to the page folder
    preg_match_all('/<link[^>]+rel=["\']stylesheet["\'][^>]+href=["\']([^"\']+)["\']/i', $html, $cssMatches);
    foreach ($cssMatches[1] as $cssRef) {
        if (strpos($cssRef, 'http') === 0) continue; // Google fonts
        $cssFile = realpath($pageDir . DIRECTORY_SEPARATOR . str_replace('/', DIRECTORY_SEPARATOR, $cssRef));
        assertTest("$page links valid CSS: $cssRef", $cssFile !== false && file_exists($cssFile), $cssRef);
    }
    
    // Check all referenced local JS script files exist relative to the page folder
    preg_match_all('/<script[^>]+src=["\']([^"\']+)["\']/i', $html, $jsMatches);
    foreach ($jsMatches[1] as $jsRef) {
        if (strpos($jsRef, 'http') === 0) continue;
        $jsFile = realpath($pageDir . DIRECTORY_SEPARATOR . str_replace('/', DIRECTORY_SEPARATOR, $jsRef));
        assertTest("$page links valid JS: $jsRef", $jsFile !== false && file_exists($jsFile), $jsRef);
    }
}

// ── TEST SUITE 3: 3D Canvas & Interactive Toolbar Wiring ──
echo "\nSUITE 3: 3D Canvas & Interactive Controls Wiring\n";
$indexHtml = file_get_contents($baseDir . DIRECTORY_SEPARATOR . 'index.html');
$productHtml = file_get_contents($baseDir . DIRECTORY_SEPARATOR . 'pages' . DIRECTORY_SEPARATOR . 'shop' . DIRECTORY_SEPARATOR . 'product.html');

assertTest("index.html has 3D canvas element (#hero-canvas)", stripos($indexHtml, 'id="hero-canvas"') !== false);
assertTest("index.html has 3D toolbar (.canvas-3d-toolbar)", stripos($indexHtml, 'canvas-3d-toolbar') !== false);
assertTest("index.html has lamp toggle button (#tool-lamp-toggle)", stripos($indexHtml, 'id="tool-lamp-toggle"') !== false);
assertTest("index.html has exploded view toggle (#tool-explode-toggle)", stripos($indexHtml, 'id="tool-explode-toggle"') !== false);
assertTest("index.html has auto-rotate toggle (#tool-rotate-toggle)", stripos($indexHtml, 'id="tool-rotate-toggle"') !== false);
assertTest("index.html has reset view button (#tool-reset-view)", stripos($indexHtml, 'id="tool-reset-view"') !== false);
assertTest("index.html has Kelvin warmth toggle (#tool-kelvin-toggle)", stripos($indexHtml, 'id="tool-kelvin-toggle"') !== false);
assertTest("index.html has Kelvin label (#kelvin-label)", stripos($indexHtml, 'id="kelvin-label"') !== false);

assertTest("product.html has 3D canvas element (#hero-canvas)", stripos($productHtml, 'id="hero-canvas"') !== false);
assertTest("product.html has exploded view button (#product-explode-btn)", stripos($productHtml, 'id="product-explode-btn"') !== false);
assertTest("product.html has touch-to-illuminate widget (#product-lamp-toggle)", stripos($productHtml, 'id="product-lamp-toggle"') !== false);
assertTest("product.html has materials matrix", stripos($productHtml, 'materials-matrix') !== false);

$vaultHtml = file_get_contents($baseDir . DIRECTORY_SEPARATOR . 'pages' . DIRECTORY_SEPARATOR . 'studio' . DIRECTORY_SEPARATOR . 'vault.html');
assertTest("vault.html has QR video scanner (#vault-qr-video)", stripos($vaultHtml, 'id="vault-qr-video"') !== false);
assertTest("vault.html has QR file upload (#vault-qr-file)", stripos($vaultHtml, 'id="vault-qr-file"') !== false);
assertTest("vault.html has provenance dossier (#vault-dossier)", stripos($vaultHtml, 'id="vault-dossier"') !== false);

// ── TEST SUITE 4: Luxury Brand Compliance & Forbidden Term Audit ──
echo "\nSUITE 4: Luxury Brand Tone & Forbidden Term Audit\n";
$forbiddenRegex = '/\b(3D\s*print(?:ing|ed|er)?|plastic(?:s)?|manufactur(?:e|ing|ed|er)?|add\s+to\s+cart|buy\s+now|subscribe)\b/i';

$auditFiles = [
    'index.html',
    '404.html',
    'admin/index.html',
    'pages/shop/collection.html',
    'pages/shop/product.html',
    'pages/shop/cart.html',
    'pages/shop/checkout.html',
    'pages/shop/order-success.html',
    'pages/shop/wishlist.html',
    'pages/account/account.html',
    'pages/account/orders.html',
    'pages/studio/about.html',
    'pages/studio/contact.html',
    'pages/studio/faq.html',
    'pages/studio/vault.html',
    'pages/legal/privacy.html',
    'pages/legal/terms.html',
    'src/core/routes.js',
    'src/core/utils.js',
    'src/core/catalog.js',
    'src/services/auth.service.js',
    'src/services/admin-cms.service.js',
    'src/services/cart.service.js',
    'src/services/checkout.service.js',
    'src/services/receipt.service.js',
    'src/services/orders.service.js',
    'src/services/wishlist.service.js',
    'src/services/contact.service.js',
    'src/services/vault.service.js',
    'src/ui/animations.js',
    'src/ui/app.js',
    'src/ui/init.js',
    'src/ui/three-scene.js',
    'api/model.php',
    'src/styles/base/base.css',
    'src/styles/base/layout.css',
    'src/styles/base/animations.css',
    'src/styles/components/components.css',
    'src/styles/pages/pages.css',
    'src/styles/themes/dark-mode.css',
    'src/styles/themes/responsive.css'
];

foreach ($auditFiles as $af) {
    $content = file_get_contents($baseDir . DIRECTORY_SEPARATOR . str_replace('/', DIRECTORY_SEPARATOR, $af));
    $hasForbidden = preg_match_all($forbiddenRegex, $content, $matches);
    $matchedTerms = $hasForbidden ? implode(', ', array_unique($matches[0])) : 'none';
    assertTest("$af has 0 forbidden terms", !$hasForbidden, "Found: $matchedTerms");
}

// Verify luxury terminology presence
$luxuryTerms = [
    'Precision-crafted' => false,
    'Sculpted' => false,
    'Artisan-made' => false,
    'Seamless geometry' => false,
    'Translucent matte finish' => false,
    'Acquire Edition' => false,
    'Request Private Access' => false,
    'Join the Waitlist' => false
];
foreach ($luxuryTerms as $term => &$found) {
    if (stripos($indexHtml, $term) !== false || stripos($productHtml, $term) !== false || stripos($content, $term) !== false) {
        $found = true;
    }
    assertTest("Luxury term present in customer copy: \"$term\"", $found);
}

// ── TEST SUITE 5: Design Tokens & CSS 60-30-10 Palette ──
echo "\nSUITE 5: CSS Design Tokens & 60-30-10 Rule\n";
$baseCss = file_get_contents($baseDir . DIRECTORY_SEPARATOR . 'src' . DIRECTORY_SEPARATOR . 'styles' . DIRECTORY_SEPARATOR . 'base' . DIRECTORY_SEPARATOR . 'base.css');
assertTest("Warm Ivory background token defined (#FBF9F6 / 60%)", stripos($baseCss, '#FBF9F6') !== false || stripos($baseCss, '--ivory') !== false);
assertTest("Deep Espresso dark token defined (#3A2E2A / 30%)", stripos($baseCss, '#3A2E2A') !== false || stripos($baseCss, '--espresso') !== false);
assertTest("Glowing Amber accent token defined (#D97532 / 10%)", stripos($baseCss, '#D97532') !== false || stripos($baseCss, '--amber') !== false);
assertTest("Soft Caramel secondary token defined (#C29B7A)", stripos($baseCss, '#C29B7A') !== false || stripos($baseCss, '--caramel') !== false);
assertTest("Playfair Display typography loaded", stripos($baseCss, 'Playfair Display') !== false);
assertTest("Montserrat typography loaded", stripos($baseCss, 'Montserrat') !== false);

$darkModeCss = file_get_contents($baseDir . DIRECTORY_SEPARATOR . 'src' . DIRECTORY_SEPARATOR . 'styles' . DIRECTORY_SEPARATOR . 'themes' . DIRECTORY_SEPARATOR . 'dark-mode.css');
assertTest(".lamp-on dark mode styling exists", stripos($darkModeCss, '.lamp-on') !== false);

$responsiveCss = file_get_contents($baseDir . DIRECTORY_SEPARATOR . 'src' . DIRECTORY_SEPARATOR . 'styles' . DIRECTORY_SEPARATOR . 'themes' . DIRECTORY_SEPARATOR . 'responsive.css');
assertTest("Mobile media query (<=768px) defined", stripos($responsiveCss, '768px') !== false);
assertTest("Tablet media query (1024px) defined", stripos($responsiveCss, '1024px') !== false);

// ── SUMMARY ──
echo "\n=========================================================\n";
echo "   TEST SUMMARY                                          \n";
echo "   Total Tests: " . ($results['passed'] + $results['failed']) . "\n";
echo "   Passed:      " . $results['passed'] . "\n";
echo "   Failed:      " . $results['failed'] . "\n";
echo "=========================================================\n";

if ($results['failed'] > 0) {
    exit(1);
} else {
    echo "\n>>> ALL UI TESTS PASSED SUCCESSFULLY! <<<\n";
    exit(0);
}
