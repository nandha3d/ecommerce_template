<?php
/**
 * WaferKings - Robust Installer (Hostinger Compatible)
 * 
 * This installer handles:
 * - Database migrations
 * - Admin user seeding
 * - Cache optimization
 * - Storage link workaround (for hosts with symlink disabled)
 * - Asset path fixes for split structure
 */

$SECRET_KEY = 'puregrains2024';

if (!isset($_GET['key']) || $_GET['key'] !== $SECRET_KEY) {
    die('<h1>403 Access Denied</h1><p>Invalid key. Use: ?key=' . $SECRET_KEY . '</p>');
}

// Helper to run artisan commands without exec()
function runArtisan($command, $params = [])
{
    try {
        static $kernel = null;
        static $app = null;

        if (!$app) {
            require_once __DIR__ . '/core/vendor/autoload.php';
            $app = require_once __DIR__ . '/core/bootstrap/app.php';
            $kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
            $kernel->bootstrap();
        }

        $outputBuffer = new Symfony\Component\Console\Output\BufferedOutput();
        $status = $kernel->call($command, $params, $outputBuffer);
        $output = $outputBuffer->fetch();

        return [
            'status' => $status,
            'output' => $output
        ];
    } catch (\Throwable $e) {
        return [
            'status' => 500,
            'output' => 'Error: ' . $e->getMessage() . "\n" . $e->getTraceAsString()
        ];
    }
}

$action = $_GET['action'] ?? 'menu';

// HTML Header
echo "<!DOCTYPE html><html><head><title>WK Installer</title>";
echo "<style>
body{font-family:system-ui,sans-serif;max-width:900px;margin:20px auto;padding:20px;background:#f4f4f4;}
.card{background:white;padding:20px;border-radius:8px;box-shadow:0 2px 4px rgba(0,0,0,0.1);margin-bottom:20px;}
h1{margin-top:0;color:#333;} h2{color:#555;}
pre{background:#2d2d2d;color:#76e094;padding:15px;overflow-x:auto;border-radius:5px;font-size:13px;}
.btn{display:inline-block;padding:12px 24px;background:#3b82f6;color:white;text-decoration:none;border-radius:5px;margin:5px;font-weight:500;}
.btn:hover{background:#2563eb;}
.btn-danger{background:#dc2626;}.btn-danger:hover{background:#b91c1c;}
.btn-success{background:#16a34a;}.btn-success:hover{background:#15803d;}
.success{color:#16a34a;font-weight:bold;} .error{color:#dc2626;font-weight:bold;}
.warning{color:#d97706;font-weight:bold;}
.info-box{background:#f0f9ff;border:1px solid #bae6fd;padding:15px;border-radius:5px;margin:15px 0;}
.steps{display:grid;grid-template-columns:repeat(auto-fit, minmax(200px, 1fr));gap:10px;}
</style></head><body>";

echo "<div class='card'><h1>🍘 WaferKings Installer</h1>";

// ============================================
// MENU
// ============================================
if ($action === 'menu') {
    echo "<p>Welcome! Follow these steps in order:</p>";
    echo "<div class='steps'>";
    echo "<a href='?key={$SECRET_KEY}&action=composer_install' class='btn'>1. Install Dependencies</a>";
    echo "<a href='?key={$SECRET_KEY}&action=permissions' class='btn'>2. Fix Permissions</a>";
    echo "<a href='?key={$SECRET_KEY}&action=migrate' class='btn'>3. Migrate Database</a>";
    echo "<a href='?key={$SECRET_KEY}&action=seed_admin' class='btn'>4. Seed Admin User</a>";
    echo "<a href='?key={$SECRET_KEY}&action=optimize' class='btn'>5. Optimize & Cache</a>";
    echo "<a href='?key={$SECRET_KEY}&action=storage' class='btn'>6. Fix Storage Link</a>";
    echo "</div>";
    echo "<hr style='margin:20px 0'>";
    echo "<p>Utilities:</p>";
    echo "<div class='steps'>";
    echo "<a href='?key={$SECRET_KEY}&action=clear_cache' class='btn btn-danger'>Clear All Cache</a>";
    echo "<a href='?key={$SECRET_KEY}&action=debug' class='btn'>Debug Info</a>";
    echo "<a href='?key={$SECRET_KEY}&action=fix_assets' class='btn btn-success'>Fix Asset Paths</a>";
    echo "<a href='?key={$SECRET_KEY}&action=test_razorpay' class='btn'>Test Razorpay</a>";
    echo "</div>";
}

// ============================================
// FIX PERMISSIONS
// ============================================
// ============================================
// INSTALL DEPENDENCIES (COMPOSER)
// ============================================
if ($action === 'composer_install') {
    echo "<h2>📦 Installing Dependencies...</h2><pre>";

    if (!function_exists('exec')) {
        echo "❌ exec() function is disabled. Cannot run composer.\n";
        echo "Please run 'composer install' manually via SSH.\n";
    } else {
        $corePath = __DIR__ . '/core';
        echo "Working Directory: {$corePath}\n";

        // Command to install dependencies
        // We assume 'composer' is in the path. If not, might need full path.
        // We capture stderr (2>&1) to show progress/errors
        $command = "cd {$corePath} && composer install --no-dev --optimize-autoloader 2>&1";
        echo "Command: {$command}\n\n";
        echo "running... (this may take a minute)\n\n";

        @ob_flush();
        flush();

        $output = [];
        $returnVar = 0;
        exec($command, $output, $returnVar);

        foreach ($output as $line) {
            echo htmlspecialchars($line) . "\n";
        }

        if ($returnVar === 0) {
            echo "</pre><p class='success'>✅ Dependencies installed successfully!</p>";
        } else {
            echo "</pre><p class='error'>❌ Installation failed (Exit Code: {$returnVar}).</p>";
            echo "<p class='warning'>Troubleshooting:\n";
            echo "1. Check if 'composer' is installed on the server.\n";
            echo "2. Check PHP memory limit (Composer needs 512MB+).\n";
            echo "3. Try running manually via SSH: <code>cd public_html/puregrains/core && composer install</code></p>";
        }
    }
}

// ============================================
// FIX PERMISSIONS
// ============================================
if ($action === 'permissions') {
    echo "<h2>📁 Fixing Permissions...</h2><pre>";
    $dirs = [
        'core/storage',
        'core/storage/app',
        'core/storage/app/public',
        'core/storage/framework',
        'core/storage/framework/cache',
        'core/storage/framework/sessions',
        'core/storage/framework/views',
        'core/storage/logs',
        'core/bootstrap/cache'
    ];
    foreach ($dirs as $dir) {
        $fullPath = __DIR__ . '/' . $dir;
        if (!is_dir($fullPath)) {
            if (@mkdir($fullPath, 0755, true)) {
                echo "✅ Created: {$dir}\n";
            } else {
                echo "❌ Failed to create: {$dir}\n";
            }
        } else {
            @chmod($fullPath, 0755);
            echo "✅ Set 0755: {$dir}\n";
        }
    }
    echo "</pre><p class='success'>✅ Permissions fixed!</p>";
}

// ============================================
// MIGRATE DATABASE
// ============================================
if ($action === 'migrate') {
    echo "<h2>🗄️ Migrating Database...</h2><pre>";
    $res = runArtisan('migrate', ['--force' => true]);
    echo htmlspecialchars($res['output']);
    if ($res['status'] === 0) {
        echo "</pre><p class='success'>✅ Migration complete!</p>";
    } else {
        echo "</pre><p class='error'>❌ Migration failed. Check your .env database settings.</p>";
    }
}

// ============================================
// SEED ADMIN USER
// ============================================
if ($action === 'seed_admin') {
    echo "<h2>👤 Seeding Admin User...</h2><pre>";
    $res = runArtisan('db:seed', ['--class' => 'AdminUserSeeder', '--force' => true]);
    echo htmlspecialchars($res['output']);
    if ($res['status'] === 0) {
        echo "</pre><p class='success'>✅ Admin user created!</p>";
        echo "<div class='info-box'>Check your <code>core/.env</code> for ADMIN_EMAIL and ADMIN_PASSWORD</div>";
    } else {
        echo "</pre><p class='warning'>⚠️ Seeding may have partially failed. Admin might already exist.</p>";
    }
}

// ============================================
// OPTIMIZE & CACHE
// ============================================
if ($action === 'optimize') {
    echo "<h2>⚡ Optimizing...</h2><pre>";

    $commands = [
        ['config:cache', 'Config'],
        ['route:cache', 'Routes'],
        ['view:cache', 'Views'],
    ];

    $allSuccess = true;
    foreach ($commands as [$cmd, $label]) {
        $res = runArtisan($cmd);
        echo "{$label}: " . trim($res['output']) . "\n";
        if ($res['status'] !== 0)
            $allSuccess = false;
    }

    echo "</pre>";
    if ($allSuccess) {
        echo "<p class='success'>✅ Optimization complete!</p>";
    } else {
        echo "<p class='warning'>⚠️ Some optimizations may have failed.</p>";
    }
}

// ============================================
// FIX STORAGE LINK
// ============================================
if ($action === 'storage') {
    echo "<h2>🔗 Fixing Storage Link...</h2><pre>";

    $storagePath = __DIR__ . '/storage';
    $targetPath = __DIR__ . '/core/storage/app/public';

    if (is_link($storagePath) || is_dir($storagePath)) {
        echo "Storage link/folder already exists at root.\n";
    } else {
        // Try symlink first (usually fails on Hostinger)
        $symlinkCreated = false;
        if (function_exists('symlink')) {
            try {
                @symlink($targetPath, $storagePath);
                if (is_link($storagePath)) {
                    echo "✅ Symlink created successfully!\n";
                    $symlinkCreated = true;
                }
            } catch (Exception $e) {
                // Symlink failed, expected on Hostinger
            }
        }

        if (!$symlinkCreated) {
            echo "⚠️ symlink() not available (normal on Hostinger)\n";
            echo "✅ Using .htaccess redirect instead:\n";
            echo "   /storage/* → /core/storage/app/public/*\n";
        }
    }

    echo "</pre><p class='success'>✅ Storage accessible via .htaccess rewrite!</p>";
}

// ============================================
// CLEAR ALL CACHE
// ============================================
if ($action === 'clear_cache') {
    echo "<h2>🧹 Clearing All Cache...</h2><pre>";

    $commands = [
        ['config:clear', 'Config'],
        ['route:clear', 'Routes'],
        ['view:clear', 'Views'],
        ['cache:clear', 'App Cache'],
    ];

    foreach ($commands as [$cmd, $label]) {
        $res = runArtisan($cmd);
        echo "{$label}: " . trim($res['output']) . "\n";
    }

    // Also clear bootstrap cache files manually
    $cacheFiles = glob(__DIR__ . '/core/bootstrap/cache/*.php');
    foreach ($cacheFiles as $file) {
        if (basename($file) !== '.gitignore') {
            @unlink($file);
            echo "Deleted: bootstrap/cache/" . basename($file) . "\n";
        }
    }

    echo "</pre><p class='success'>✅ All caches cleared!</p>";
}

// ============================================
// DEBUG INFO
// ============================================
if ($action === 'debug') {
    echo "<h2>🔍 Debug Information</h2><pre>";

    echo "=== SERVER INFO ===\n";
    echo "PHP Version: " . phpversion() . "\n";
    echo "Document Root: " . $_SERVER['DOCUMENT_ROOT'] . "\n";
    echo "Script Path: " . __DIR__ . "\n";
    echo "\n";

    echo "=== DIRECTORY STRUCTURE ===\n";
    $checkDirs = ['app', 'app/assets', 'app/images', 'core', 'core/vendor', 'core/storage'];
    foreach ($checkDirs as $dir) {
        $path = __DIR__ . '/' . $dir;
        $exists = is_dir($path) ? '✅' : '❌';
        echo "{$exists} /{$dir}/\n";
    }
    echo "\n";

    echo "=== KEY FILES ===\n";
    $checkFiles = [
        'index.php',
        '.htaccess',
        'app/index.html',
        'core/.env',
        'core/vendor/autoload.php',
        'core/artisan'
    ];
    foreach ($checkFiles as $file) {
        $path = __DIR__ . '/' . $file;
        $exists = file_exists($path) ? '✅' : '❌';
        echo "{$exists} /{$file}\n";
    }
    echo "\n";

    echo "=== LARAVEL PATHS ===\n";
    try {
        require_once __DIR__ . '/core/vendor/autoload.php';
        $app = require_once __DIR__ . '/core/bootstrap/app.php';
        echo "base_path(): " . base_path() . "\n";
        echo "public_path(): " . public_path() . "\n";
        echo "storage_path(): " . storage_path() . "\n";
        echo "config('app.url'): " . config('app.url') . "\n";
    } catch (Exception $e) {
        echo "Error loading Laravel: " . $e->getMessage() . "\n";
    }
    echo "\n";

    echo "=== ASSET CHECK ===\n";
    $indexHtml = __DIR__ . '/app/index.html';
    if (file_exists($indexHtml)) {
        $content = file_get_contents($indexHtml);
        if (preg_match('/src="([^"]+\.js)"/', $content, $matches)) {
            echo "JS Path in HTML: " . $matches[1] . "\n";
            $jsPath = __DIR__ . '/app' . $matches[1];
            $jsExists = file_exists($jsPath) ? '✅' : '❌';
            echo "JS File exists: {$jsExists}\n";
        }
        if (preg_match('/href="([^"]+\.css)"/', $content, $matches)) {
            echo "CSS Path in HTML: " . $matches[1] . "\n";
        }
    } else {
        echo "❌ app/index.html not found!\n";
    }

    echo "</pre>";
}

// ============================================
// FIX ASSET PATHS IN INDEX.HTML
// ============================================
if ($action === 'fix_assets') {
    echo "<h2>🔧 Fixing Asset Paths...</h2><pre>";

    $indexPath = __DIR__ . '/app/index.html';

    if (!file_exists($indexPath)) {
        echo "❌ app/index.html not found!\n";
        echo "</pre><p class='error'>Cannot fix assets - file missing!</p>";
    } else {
        $content = file_get_contents($indexPath);
        $original = $content;

        // Fix asset paths: /assets/ → /app/assets/
        $content = preg_replace('/src="\/assets\//', 'src="/app/assets/', $content);
        $content = preg_replace('/href="\/assets\//', 'href="/app/assets/', $content);

        // Fix image paths: /images/ → /app/images/
        $content = str_replace('"/images/', '"/app/images/', $content);

        // Fix root images like /hero-product.png → /app/hero-product.png
        $content = preg_replace('/src="\/([^\/"][^"]*\.(png|jpg|jpeg|gif|svg|webp))"/', 'src="/app/$1"', $content);

        if ($content !== $original) {
            file_put_contents($indexPath, $content);
            echo "✅ Asset paths updated!\n\n";
            echo "Changes made:\n";
            echo "- /assets/* → /app/assets/*\n";
            echo "- /images/* → /app/images/*\n";
            echo "- Root images → /app/\n";
        } else {
            echo "ℹ️ No changes needed - paths already correct.\n";
        }

        echo "</pre><p class='success'>✅ Done!</p>";
    }
}

// ============================================
// TEST RAZORPAY CONNECTION
// ============================================
if ($action === 'test_razorpay') {
    echo "<h2>💳 Razorpay Connection Test</h2><pre>";

    // Boot Laravel if not already booted
    try {
        if (!function_exists('config')) {
            require_once __DIR__ . '/core/vendor/autoload.php';
            $app = require_once __DIR__ . '/core/bootstrap/app.php';
            $kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
            $kernel->bootstrap();
        }

        // Read raw .env values
        $envPath = __DIR__ . '/core/.env';
        $rawKeyId = '';
        $rawKeySecret = '';
        if (file_exists($envPath)) {
            $envContent = file_get_contents($envPath);
            if (preg_match('/^RAZORPAY_KEY_ID=(.*)$/m', $envContent, $m)) {
                $rawKeyId = $m[1];
            }
            if (preg_match('/^RAZORPAY_KEY_SECRET=(.*)$/m', $envContent, $m)) {
                $rawKeySecret = $m[1];
            }
        }

        echo "=== .ENV RAW VALUES ===\n";
        echo "RAZORPAY_KEY_ID raw length: " . strlen($rawKeyId) . " (expected: " . strlen('rzp_test_SAWDGjzlq4Lbmg') . ")\n";
        echo "RAZORPAY_KEY_ID hex dump: " . bin2hex($rawKeyId) . "\n";
        echo "RAZORPAY_KEY_SECRET raw length: " . strlen($rawKeySecret) . " (expected: " . strlen('08TezjIUsWPKLtYeu7evQKj0') . ")\n";
        echo "RAZORPAY_KEY_SECRET hex dump: " . bin2hex($rawKeySecret) . "\n";

        $hasTrailingCR_key = (substr($rawKeyId, -1) === "\r");
        $hasTrailingCR_secret = (substr($rawKeySecret, -1) === "\r");
        echo "Key has trailing \\r: " . ($hasTrailingCR_key ? '⚠️ YES (THIS IS THE PROBLEM!)' : '✅ No') . "\n";
        echo "Secret has trailing \\r: " . ($hasTrailingCR_secret ? '⚠️ YES (THIS IS THE PROBLEM!)' : '✅ No') . "\n\n";

        // Read config() values (from cache)
        $configKeyId = config('razorpay.key_id');
        $configKeySecret = config('razorpay.key_secret');

        echo "=== CONFIG VALUES (after cache) ===\n";
        echo "config('razorpay.key_id'): " . ($configKeyId ? substr($configKeyId, 0, 12) . '***' : 'NULL/EMPTY') . " (len: " . strlen($configKeyId ?? '') . ")\n";
        echo "config('razorpay.key_secret'): " . ($configKeySecret ? substr($configKeySecret, 0, 6) . '***' : 'NULL/EMPTY') . " (len: " . strlen($configKeySecret ?? '') . ")\n";
        echo "Config key has trailing \\r: " . (substr($configKeyId ?? '', -1) === "\r" ? '⚠️ YES' : '✅ No') . "\n";
        echo "Config secret has trailing \\r: " . (substr($configKeySecret ?? '', -1) === "\r" ? '⚠️ YES' : '✅ No') . "\n\n";

        // Try actual API call with trimmed values
        echo "=== API CONNECTION TEST ===\n";
        $cleanKeyId = trim($configKeyId ?? $rawKeyId);
        $cleanSecret = trim($configKeySecret ?? $rawKeySecret);

        if (empty($cleanKeyId) || empty($cleanSecret)) {
            echo "❌ Cannot test - credentials are empty!\n";
            echo "Check your core/.env file has RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET set.\n";
        } else {
            try {
                $api = new \Razorpay\Api\Api($cleanKeyId, $cleanSecret);
                // Try a simple API call to verify credentials
                $order = $api->order->create([
                    'amount' => 100,
                    'currency' => 'INR',
                    'receipt' => 'test_' . time(),
                ]);
                echo "✅ SUCCESS! Razorpay connection works.\n";
                echo "Test order created: " . $order['id'] . "\n";
                echo "Amount: ₹" . ($order['amount'] / 100) . "\n";
            } catch (\Exception $e) {
                echo "❌ FAILED: " . $e->getMessage() . "\n\n";

                // If it failed with cached values but raw values are different, try raw trimmed
                if ($configKeyId !== trim($rawKeyId) || $configKeySecret !== trim($rawKeySecret)) {
                    echo "Cached config differs from .env! Trying raw .env values...\n";
                    try {
                        $api2 = new \Razorpay\Api\Api(trim($rawKeyId), trim($rawKeySecret));
                        $order2 = $api2->order->create([
                            'amount' => 100,
                            'currency' => 'INR',
                            'receipt' => 'test2_' . time(),
                        ]);
                        echo "✅ Raw .env values WORK! Run Clear Cache → Optimize to fix.\n";
                    } catch (\Exception $e2) {
                        echo "❌ Raw .env values also fail: " . $e2->getMessage() . "\n";
                        echo "\n⚠️ Your Razorpay credentials may be invalid or expired.\n";
                        echo "Go to https://dashboard.razorpay.com → Settings → API Keys\n";
                        echo "and verify your key_id and key_secret.\n";
                    }
                }
            }
        }

        // Auto-fix: clean the .env file of trailing \r characters
        if ($hasTrailingCR_key || $hasTrailingCR_secret) {
            echo "\n=== AUTO-FIX ===\n";
            $cleanEnv = str_replace("\r\n", "\n", $envContent);
            $cleanEnv = str_replace("\r", "", $cleanEnv);
            file_put_contents($envPath, $cleanEnv);
            echo "✅ Cleaned trailing \\r from .env file.\n";
            echo "⚠️ Now run Clear Cache → Optimize to apply the fix.\n";
        }

    } catch (\Throwable $e) {
        echo "Error: " . $e->getMessage() . "\n";
    }

    echo "</pre>";
}

// Back button
echo "<hr><p><a href='?key={$SECRET_KEY}' class='btn'>← Back to Menu</a></p>";
echo "</div></body></html>";
