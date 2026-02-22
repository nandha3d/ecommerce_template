<?php

namespace Database\Factories;

use App\Models\FailedPayment;
use App\Models\Order;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

class FailedPaymentFactory extends Factory
{
    protected $model = FailedPayment::class;

    public function definition(): array
    {
        return [
            'order_id' => Order::factory(),
            'user_id' => User::factory(),
            'email' => $this->faker->safeEmail(),
            'amount' => 5000,
            'currency' => 'INR',
            'failure_code' => 'payment_failed',
            'failure_reason' => 'Insufficient funds',
            'recovery_status' => 'pending',
            'recovery_token' => Str::random(64),
            'recovery_attempts' => 0,
        ];
    }
}
