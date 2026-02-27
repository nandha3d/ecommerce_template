<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class SuperAdminSeeder extends Seeder
{
    public function run(): void
    {
        $email = 'superadmin@shopkart.com';
        $password = 'superadmin123';

        User::updateOrCreate(
            ['email' => $email],
            [
                'name' => 'Super Admin',
                'email' => $email,
                'password' => Hash::make($password),
                'role' => 'super_admin',
                'email_verified_at' => now(),
            ]
        );

        $this->command->info("Super Admin created:");
        $this->command->line("Email: <info>{$email}</info>");
        $this->command->line("Password: <info>{$password}</info>");
    }
}
