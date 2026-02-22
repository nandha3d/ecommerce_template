<?php

namespace Database\Factories;

use App\Models\Order;
use App\Models\User;
use App\Models\Address;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

class OrderFactory extends Factory
{
    protected $model = Order::class;

    public function definition(): array
    {
        return [
            'order_number' => 'ORD-' . strtoupper(Str::random(10)),
            'user_id' => User::factory(),
            'status' => 'pending',
            'subtotal' => 2000,
            'shipping' => 500,
            'tax' => 200,
            'discount' => 0,
            'total' => 2700,
            'shipping_address_id' => Address::factory(),
            'billing_address_id' => Address::factory(),
            'payment_status' => 'pending',
            'payment_method' => 'cod',
            'currency_code' => 'INR',
        ];
    }
}
