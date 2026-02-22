<?php
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

echo "<h1>WaferKings Debugger</h1>";

// 1. Check Core Directory
$coreDir = __DIR__ . '/core';
if (!is_dir($coreDir)) {
    die("<p style='color:red'>ERROR: 'core' directory missing.</p>");
}
echo "<p style='color:green'>OK: 'core' directory exists.</p>";

// 2. Check Autoload
$autoload = $coreDir . '/vendor/autoload.php';
if (!file_exists($autoload)) {
    die("<p style='color:red'>ERROR: 'core/vendor/autoload.php' missing. Run composer install.</p>");
}
echo "<p style='color:green'>OK: Autoload found.</p>";

// 3. Check Permissions
$paths = [
    $coreDir . '/storage',
    $coreDir . '/storage/logs',
    $coreDir . '/storage/framework',
    $coreDir . '/storage/framework/views',
    $coreDir . '/bootstrap/cache'
];

foreach ($paths as $path) {
    if (!is_dir($path)) {
        echo "<p style='color:orange'>WARNING: '$path' missing. Creating...</p>";
        @mkdir($path, 0755, true);
    }

    if (is_writable($path)) {
        echo "<p style='color:green'>OK: '$path' is writable.</p>";
    } else {
        echo "<p style='color:red'>ERROR: '$path' is NOT writable. Fix permissions.</p>";
    }
}

// 4. Try Bootstrapping Laravel
echo "<h2>Bootstrapping Laravel...</h2>";
try {
    require $autoload;
    $app = require_once $coreDir . '/bootstrap/app.php';
    $kernel = $app->make(Illuminate\Contracts\Http\Kernel::class);
    echo "<p style='color:green'>OK: Laravel Kernel booted successfully.</p>";
} catch (Throwable $e) {
    echo "<p style='color:red'>CRITICAL ERROR during boot:</p>";
    echo "<pre>" . $e->getMessage() . "\n" . $e->getTraceAsString() . "</pre>";
    die();
}

// 5. Check Log File
$logFile = $coreDir . '/storage/logs/laravel.log';
if (file_exists($logFile)) {
    echo "<h2>Latest Log Entries:</h2><pre style='background:#f4f4f4;padding:10px;overflow:auto;max-height:300px;'>";
    $lines = file($logFile);
    $lastLines = array_slice($lines, -20);
    foreach ($lastLines as $line) {
        echo htmlspecialchars($line);
    }
    echo "</pre>";
} else {
    echo "<p>No log file found at $logFile</p>";
}
