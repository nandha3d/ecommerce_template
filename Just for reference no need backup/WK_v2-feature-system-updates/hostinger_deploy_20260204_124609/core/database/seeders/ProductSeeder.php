<?php

namespace Database\Seeders;

use App\Models\Product;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class ProductSeeder extends Seeder
{
    public function run(): void
    {
        $products = [
            [
                'name' => 'Hibiscus Wafer Biscuit',
                'slug' => 'hibiscus-wafer-biscuit',
                'description' => 'Premium Black Rice wafers infused with Hibiscus flower extract. Known for its antioxidant properties and delightful floral notes. Made with traditional herbs and modern techniques for the perfect healthy snack.',
                'short_description' => 'Black Rice wafers with Hibiscus flower extract',
                'price' => 115.00,
                'compare_price' => 135.00,
                'gst_rate' => 5.00,
                'sku' => 'WK-HIB-001',
                'stock' => 100,
                'is_active' => true,
                'image' => '/images/products/hibiscus-wafer.png',
                'category' => 'Herbal Wafers',
                'weight' => '100g',
                'ingredients' => 'Black Rice Flour, Hibiscus Extract, Organic Jaggery, Coconut Oil, Natural Flavors',
                'nutritional_info' => [
                    'calories' => '120 kcal per serving',
                    'protein' => '3g',
                    'carbohydrates' => '22g',
                    'fat' => '3g',
                    'fiber' => '2g',
                ],
                'meta_title' => 'Hibiscus Wafer Biscuit - Premium Black Rice Wafers',
                'meta_description' => 'Try our Hibiscus Wafer Biscuit made with Black Rice and traditional herbs. Healthy, delicious, and perfect for any time snacking.',
            ],
            [
                'name' => 'Avarampoo Wafer Biscuit',
                'slug' => 'avarampoo-wafer-biscuit',
                'description' => 'Traditional Avarampoo (Senna auriculata) infused Black Rice wafers. Avarampoo is known for its blood sugar regulating properties in traditional medicine. A healthy and tasty way to enjoy ancient wisdom.',
                'short_description' => 'Black Rice wafers with Avarampoo flower extract',
                'price' => 115.00,
                'compare_price' => 135.00,
                'gst_rate' => 5.00,
                'sku' => 'WK-AVR-001',
                'stock' => 100,
                'is_active' => true,
                'image' => '/images/products/avarampoo-wafer.png',
                'category' => 'Herbal Wafers',
                'weight' => '100g',
                'ingredients' => 'Black Rice Flour, Avarampoo Extract, Organic Jaggery, Coconut Oil, Natural Flavors',
                'nutritional_info' => [
                    'calories' => '118 kcal per serving',
                    'protein' => '3g',
                    'carbohydrates' => '21g',
                    'fat' => '3g',
                    'fiber' => '2g',
                ],
                'meta_title' => 'Avarampoo Wafer Biscuit - Traditional Herbal Wafers',
                'meta_description' => 'Discover Avarampoo Wafer Biscuit with traditional herbs and Black Rice. Perfect for health-conscious snacking.',
            ],
            [
                'name' => 'Vallarai Wafer Biscuit',
                'slug' => 'vallarai-wafer-biscuit',
                'description' => 'Brain-boosting Vallarai (Centella asiatica) infused Black Rice wafers. Vallarai is traditionally known for enhancing memory and cognitive function. A smart choice for healthy snacking.',
                'short_description' => 'Black Rice wafers with Vallarai herb extract',
                'price' => 115.00,
                'compare_price' => 135.00,
                'gst_rate' => 5.00,
                'sku' => 'WK-VAL-001',
                'stock' => 100,
                'is_active' => true,
                'image' => '/images/products/vallarai-wafer.png',
                'category' => 'Herbal Wafers',
                'weight' => '100g',
                'ingredients' => 'Black Rice Flour, Vallarai Extract, Organic Jaggery, Coconut Oil, Natural Flavors',
                'nutritional_info' => [
                    'calories' => '115 kcal per serving',
                    'protein' => '3g',
                    'carbohydrates' => '20g',
                    'fat' => '3g',
                    'fiber' => '2.5g',
                ],
                'meta_title' => 'Vallarai Wafer Biscuit - Brain-Boosting Herbal Snack',
                'meta_description' => 'Vallarai Wafer Biscuit with brain-boosting herbs and Black Rice. Perfect for students and professionals.',
            ],
            [
                'name' => 'Makhana Wafer Biscuit',
                'slug' => 'makhana-wafer-biscuit',
                'description' => 'Nutritious Makhana (Fox Nuts) infused Black Rice wafers. Makhana is a superfood known for its high protein content and low glycemic index. The perfect guilt-free snack for any time.',
                'short_description' => 'Black Rice wafers with Makhana (Fox Nuts)',
                'price' => 120.00,
                'compare_price' => 145.00,
                'gst_rate' => 5.00,
                'sku' => 'WK-MAK-001',
                'stock' => 100,
                'is_active' => true,
                'image' => '/images/products/makhana-wafer.png',
                'category' => 'Superfood Wafers',
                'weight' => '100g',
                'ingredients' => 'Black Rice Flour, Makhana (Fox Nuts), Organic Jaggery, Coconut Oil, Natural Flavors',
                'nutritional_info' => [
                    'calories' => '125 kcal per serving',
                    'protein' => '4g',
                    'carbohydrates' => '20g',
                    'fat' => '3.5g',
                    'fiber' => '2g',
                ],
                'meta_title' => 'Makhana Wafer Biscuit - Superfood Snack',
                'meta_description' => 'Makhana Wafer Biscuit with Fox Nuts and Black Rice. High protein, low GI superfood snack.',
            ],
        ];

        foreach ($products as $productData) {
            Product::updateOrCreate(
                ['slug' => $productData['slug']],
                $productData
            );
        }
    }
}
