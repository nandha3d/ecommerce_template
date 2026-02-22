<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            AdminUserSeeder::class,
            ITUserSeeder::class,
            ProductSeeder::class,
            PageSeeder::class,
            WarehouseSeeder::class,
            ModuleLicenseSeeder::class,
        ]);
    }
}
