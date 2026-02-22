<?php

namespace Database\Factories;

use App\Models\ProductVariant;
use Core\Product\Models\Product;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

class ProductVariantFactory extends Factory
{
    protected $model = ProductVariant::class;

    public function definition(): array
    {
        return [
            'product_id' => Product::factory(),
            'name' => $this->faker->words(2, true),
            'sku' => strtoupper(Str::random(12)),
            'price' => $this->faker->numberBetween(1000, 10000),
            'stock_quantity' => $this->faker->numberBetween(5, 50),
            'attributes' => ['Size' => 'L', 'Flavor' => 'Chocolate'],
            'is_active' => true,
        ];
    }
}
