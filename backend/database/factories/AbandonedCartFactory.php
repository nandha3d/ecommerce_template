<?php

namespace Database\Factories;

use App\Models\AbandonedCart;
use App\Models\Cart;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

class AbandonedCartFactory extends Factory
{
    protected $model = AbandonedCart::class;

    public function definition(): array
    {
        return [
            'cart_id' => Cart::factory(),
            'user_id' => User::factory(),
            'email' => $this->faker->safeEmail(),
            'phone' => $this->faker->phoneNumber(),
            'cart_value' => 5000,
            'items_count' => 1,
            'recovery_status' => 'pending',
            'recovery_token' => Str::random(40),
            'abandoned_at' => now()->subHour(),
        ];
    }
}
