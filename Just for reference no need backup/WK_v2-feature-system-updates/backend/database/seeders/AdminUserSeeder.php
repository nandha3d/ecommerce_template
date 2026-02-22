<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'admin@waferkings.com'],
            [
                'name' => 'Admin',
                'email' => 'admin@waferkings.com',
                'password' => Hash::make('admin123'),
                'phone' => '9876543210',
                'is_admin' => true,
                'role' => 'admin',
                'email_verified_at' => now(),
            ]
        );
    }
}
