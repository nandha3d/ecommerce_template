<?php

namespace Database\Factories;

use App\Models\ReturnRequest;
use App\Models\Order;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

class ReturnRequestFactory extends Factory
{
    protected $model = ReturnRequest::class;

    public function definition(): array
    {
        return [
            'return_number' => 'RET-' . strtoupper(Str::random(10)),
            'order_id' => Order::factory(),
            'user_id' => User::factory(),
            'status' => 'pending',
            'reason' => 'Damaged',
            'total_refund_amount' => 0,
        ];
    }
}
