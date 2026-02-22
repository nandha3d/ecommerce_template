<?php

namespace Database\Seeders;

use App\Models\Warehouse;
use Illuminate\Database\Seeder;

class WarehouseSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        Warehouse::updateOrCreate(
            ['code' => 'WH-MAIN'],
            [
                'name' => 'Main Warehouse',
                'address' => 'Your Warehouse Address',
                'city' => 'Your City',
                'state' => 'Your State',
                'pincode' => '000000',
                'phone' => '0000000000',
                'contact_person' => 'Warehouse Manager',
                'email' => 'warehouse@waferkings.com',
                'is_primary' => true,
                'is_active' => true,
            ]
        );

        $this->command->info('Created default warehouse.');
        $this->command->warn('Remember to update warehouse details in database before going live!');
    }
}
