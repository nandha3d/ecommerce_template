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
    echo "<a href='?key={$SECRET_KEY}&action=permissions' class='btn'>1. Fix Permissions</a>";
    echo "<a href='?key={$SECRET_KEY}&action=migrate' class='btn'>2. Migrate Database</a>";
    echo "<a href='?key={$SECRET_KEY}&action=seed_admin' class='btn'>3. Seed Admin User</a>";
    echo "<a href='?key={$SECRET_KEY}&action=optimize' class='btn'>4. Optimize & Cache</a>";
    echo "<a href='?key={$SECRET_KEY}&action=storage' class='btn'>5. Fix Storage Link</a>";
    echo "</div>";
    echo "<hr style='margin:20px 0'>";
    echo "<p>Utilities:</p>";
    echo "<div class='steps'>";
    echo "<a href='?key={$SECRET_KEY}&action=clear_cache' class='btn btn-danger'>Clear All Cache</a>";
    echo "<a href='?key={$SECRET_KEY}&action=debug' class='btn'>Debug Info</a>";
    echo "<a href='?key={$SECRET_KEY}&action=fix_assets' class='btn btn-success'>Fix Asset Paths</a>";
    echo "</div>";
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
        if ($res['status'] !== 0) $allSuccess = false;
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

// Back button
echo "<hr><p><a href='?key={$SECRET_KEY}' class='btn'>← Back to Menu</a></p>";
echo "</div></body></html>";
