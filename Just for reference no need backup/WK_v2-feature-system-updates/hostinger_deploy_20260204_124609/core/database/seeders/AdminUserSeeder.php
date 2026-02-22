<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminUserSeeder extends Seeder
{
    /**
     * Create admin user from environment variables.
     * 
     * Usage: Set ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME, ADMIN_PHONE in .env
     * Then run: php artisan db:seed --class=AdminUserSeeder
     */
    public function run(): void
    {
        $email = env('ADMIN_EMAIL');
        $password = env('ADMIN_PASSWORD');

        if (!$email || !$password) {
            $this->command->error('ADMIN_EMAIL and ADMIN_PASSWORD must be set in .env');
            $this->command->info('Example:');
            $this->command->info('  ADMIN_EMAIL=admin@example.com');
            $this->command->info('  ADMIN_PASSWORD=secure_password_here');
            return;
        }

        User::updateOrCreate(
            ['email' => $email],
            [
                'name' => env('ADMIN_NAME', 'Admin'),
                'email' => $email,
                'password' => Hash::make($password),
                'phone' => env('ADMIN_PHONE', '0000000000'),
                'is_admin' => true,
                'email_verified_at' => now(),
            ]
        );

        $this->command->info("Admin user created/updated: {$email}");
    }
}
