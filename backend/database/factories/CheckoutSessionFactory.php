<?php

namespace Database\Factories;

use App\Models\CheckoutSession;
use App\Models\Cart;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class CheckoutSessionFactory extends Factory
{
    protected $model = CheckoutSession::class;

    public function definition(): array
    {
        return [
            'id' => $this->faker->uuid(),
            'user_id' => User::factory(),
            'cart_id' => Cart::factory(),
            'status' => 'active',
            'subtotal' => 1000,
            'tax_amount' => 100,
            'shipping_cost' => 50,
            'discount' => 0,
            'total' => 1150,
            'currency' => 'INR',
            'expires_at' => now()->addHour(),
        ];
    }
}
