<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class ITUserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     * Creates an IT user for license management
     */
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'it@waferkings.com'],
            [
                'name' => 'IT Admin',
                'email' => 'it@waferkings.com',
                'password' => Hash::make('it@wafer2024'),
                'phone' => '9876543211',
                'is_admin' => false, // Not a regular admin
                'role' => 'it', // IT role for license management
                'email_verified_at' => now(),
            ]
        );
    }
}
