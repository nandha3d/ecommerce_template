<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
$settings = \Illuminate\Support\Facades\DB::table('site_settings')->get();
foreach ($settings as $s) {
    echo "KEY: {$s->key} | VALUE: {$s->value}\n";
}
