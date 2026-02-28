<?php

require __DIR__ . '/backend/vendor/autoload.php';
$app = require_once __DIR__ . '/backend/bootstrap/app.php';

use Illuminate\Support\Facades\DB;

$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

echo "Data in license_tiers:\n";
$data = DB::table('license_tiers')->get();
foreach ($data as $row) {
    echo json_encode($row) . "\n";
}
