<?php

namespace Database\Seeders;

use App\Models\ModuleLicense;
use Illuminate\Database\Seeder;

class ModuleLicenseSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $modules = [
            [
                'module_key' => 'coupons',
                'module_name' => 'Coupons & Discounts',
                'description' => 'Apply discount codes at checkout with percent, fixed, or free shipping discounts',
                'is_active' => false, // Disabled by default until licensed
            ],
            [
                'module_key' => 'abandoned_checkout',
                'module_name' => 'Abandoned Checkout Recovery',
                'description' => 'Automatically send recovery emails to customers who abandon their carts',
                'is_active' => false, // Disabled by default until licensed
            ],
            [
                'module_key' => 'track_order',
                'module_name' => 'Order Tracking',
                'description' => 'Allow customers to track their order status',
                'is_active' => true, // Enabled by default
            ],
        ];

        foreach ($modules as $module) {
            ModuleLicense::updateOrCreate(
                ['module_key' => $module['module_key']],
                $module
            );
        }
    }
}
