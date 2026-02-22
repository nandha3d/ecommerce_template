<?php

namespace Database\Factories;

use App\Models\Currency;
use Illuminate\Database\Eloquent\Factories\Factory;

class CurrencyFactory extends Factory
{
    protected $model = Currency::class;

    public function definition(): array
    {
        return [
            'code' => 'USD',
            'name' => 'US Dollar',
            'symbol' => '$',
            'symbol_position' => 'before',
            'decimal_places' => 2,
            'exchange_rate' => 1.0,
            'is_default' => true,
            'is_base' => true,
            'is_active' => true,
        ];
    }

    public function inr()
    {
        return $this->state([
            'code' => 'INR',
            'name' => 'Indian Rupee',
            'symbol' => '₹',
            'exchange_rate' => 83.0,
            'is_default' => false,
            'is_base' => false,
        ]);
    }
}
