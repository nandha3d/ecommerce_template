<?php

namespace Database\Factories;

use Core\Product\Models\Product;
use App\Models\Brand;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

class ProductFactory extends Factory
{
    protected $model = Product::class;

    public function definition(): array
    {
        $name = $this->faker->words(3, true);
        return [
            'name' => $name,
            'slug' => Str::slug($name),
            'description' => $this->faker->paragraphs(3, true),
            'short_description' => $this->faker->sentence(),
            'price' => $this->faker->numberBetween(1000, 10000),
            'sku' => strtoupper(Str::random(10)),
            'stock_quantity' => $this->faker->numberBetween(10, 100),
            'stock_status' => 'in_stock',
            'brand_id' => Brand::factory(),
            'is_active' => true,
            'is_featured' => $this->faker->boolean(20),
            'weight' => $this->faker->randomFloat(2, 0.5, 5),
            'length' => $this->faker->randomFloat(2, 5, 20),
            'breadth' => $this->faker->randomFloat(2, 5, 20),
            'height' => $this->faker->randomFloat(2, 5, 20),
        ];
    }
}
