<?php

require __DIR__ . '/backend/vendor/autoload.php';
$app = require_once __DIR__ . '/backend/bootstrap/app.php';

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$tables = DB::select('SHOW TABLES');
$databaseName = DB::getDatabaseName();
$property = "Tables_in_{$databaseName}";

foreach ($tables as $tableObj) {
    $table = $tableObj->$property;
    $columns = DB::select("DESCRIBE $table");
    foreach ($columns as $column) {
        $name = strtolower($column->Field);
        $type = strtolower($column->Type);
        if ((strpos($name, 'price') !== false || strpos($name, 'cost') !== false || strpos($name, 'amount') !== false || strpos($name, 'fee') !== false || strpos($name, 'discount') !== false || strpos($name, 'tax') !== false) && strpos($type, 'decimal') !== false) {
            echo "Missed Column - Table: $table, Field: {$column->Field}, Type: {$column->Type}\n";
        }
    }
}
