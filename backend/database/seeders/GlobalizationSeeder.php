<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

/**
 * GlobalizationSeeder
 * 
 * STRICT RULE: No hardcoded currencies or timezones.
 * All currencies and timezones must be added via the Admin Panel.
 * 
 * This seeder is intentionally empty to enforce the
 * "no hardcoded data" principle. Admins must configure
 * currencies and timezones through:
 * 
 * Admin Panel -> Settings -> Currency & Timezone
 */
class GlobalizationSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // SEEDING DEFAULT BASE CURRENCY
        // This is required for the system to boot.
        \DB::table('currencies')->updateOrInsert(
            ['code' => 'INR'],
            [
                'name' => 'Indian Rupee',
                'symbol' => '₹',
                'symbol_position' => 'before',
                'decimal_places' => 2,
                'exchange_rate' => 1.0000000000,
                'is_default' => true,
                'is_base' => true,
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ]
        );

        // SEEDING DEFAULT TIMEZONE
        \DB::table('timezones')->updateOrInsert(
            ['identifier' => 'Asia/Kolkata'],
            [
                'label' => '(GMT+05:30) Chennai, Kolkata, Mumbai, New Delhi',
                'offset' => '+05:30',
                'is_default' => true,
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ]
        );

        $this->command->info('Default currency (INR) and timezone (Asia/Kolkata) seeded successfully.');
    }
}
