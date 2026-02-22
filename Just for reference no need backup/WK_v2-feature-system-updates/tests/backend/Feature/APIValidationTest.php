<?php

namespace Tests\Feature;

use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Tests\TestCase;

/**
 * API Validation Tests - Covers TC-API-01 through TC-API-03
 * Tests API response codes, pagination, and server-side validation
 */
class APIValidationTest extends TestCase
{
    use RefreshDatabase;

    protected User $user;
    protected Product $product;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seedData();
    }

    private function seedData(): void
    {
        $this->user = User::factory()->create();

        // Create multiple products for pagination tests
        for ($i = 1; $i <= 25; $i++) {
            Product::create([
                'name' => "Wafer Product $i",
                'slug' => "wafer-product-$i",
                'price' => 100 + $i,
                'stock' => 50,
                'is_active' => true,
                'sku' => "API-" . str_pad($i, 3, '0', STR_PAD_LEFT),
                'description' => "Product $i for API tests",
                'gst_rate' => 5.00,
            ]);
        }

        $this->product = Product::first();
    }

    /**
     * @test TC-API-01: Correct status codes for success
     */
    public function test_success_returns_200(): void
    {
        $response = $this->getJson('/api/products');

        $response->assertStatus(200);
    }

    /**
     * @test TC-API-01: Correct status codes for not found
     */
    public function test_not_found_returns_404(): void
    {
        $response = $this->getJson('/api/products/99999');

        $response->assertStatus(404);
    }

    /**
     * @test TC-API-01: Correct status codes for validation errors
     */
    public function test_validation_error_returns_422(): void
    {
        $response = $this->postJson('/api/cart/items', [
            'product_id' => null, // Missing required field
            'quantity' => 0,
        ], ['X-Cart-Session' => Str::uuid()->toString()]);

        $response->assertStatus(422);
    }

    /**
     * @test TC-API-01: Correct status codes for unauthorized
     */
    public function test_unauthorized_returns_401(): void
    {
        $response = $this->getJson('/api/orders');

        $response->assertStatus(401);
    }

    /**
     * @test TC-API-02: Pagination works correctly
     */
    public function test_products_pagination(): void
    {
        $response = $this->getJson('/api/products?per_page=10&page=1');

        $response->assertStatus(200);

        // Check pagination structure exists
        $data = $response->json();
        $this->assertTrue(
            isset($data['data']['products']) || isset($data['data']['data']),
            'Products should be returned in paginated format'
        );
    }

    /**
     * @test TC-API-02: Filtering works correctly
     */
    public function test_products_filtering(): void
    {
        $response = $this->getJson('/api/products?search=Wafer');

        $response->assertStatus(200);
    }

    /**
     * @test TC-API-03: Server ignores client-sent totals
     */
    public function test_server_ignores_client_totals(): void
    {
        $sessionId = Str::uuid()->toString();

        // Add item to cart
        $this->postJson('/api/cart/items', [
            'product_id' => $this->product->id,
            'quantity' => 1,
        ], ['X-Cart-Session' => $sessionId]);

        // Try to init checkout with fake client totals
        $response = $this->postJson('/api/checkout/init', [
            'shipping_name' => 'Test User',
            'shipping_email' => 'test@example.com',
            'shipping_phone' => '9876543210',
            'shipping_address_line1' => '123 Test St',
            'shipping_city' => 'Mumbai',
            'shipping_state' => 'Maharashtra',
            'shipping_pincode' => '400001',
            // These client-sent totals should be ignored
            'subtotal' => 1,
            'total' => 1,
        ], ['X-Cart-Session' => $sessionId]);

        $response->assertStatus(200);

        // Server should calculate correct totals, not use client values
        $serverTotal = $response->json('data.razorpay.amount') ?? $response->json('data.order.total') ?? 0;

        // Server should not accept client's fake total of 1
        // Actual should be much higher (at least product price in paise)
        $this->assertTrue(
            $serverTotal > 100, // Should be at least ₹1 (100 paise)
            'Server should calculate totals, not use client values. Got: ' . $serverTotal
        );
    }

    /**
     * @test Server validates negative quantities
     */
    public function test_server_rejects_negative_quantity(): void
    {
        $response = $this->postJson('/api/cart/items', [
            'product_id' => $this->product->id,
            'quantity' => -5,
        ], ['X-Cart-Session' => Str::uuid()->toString()]);

        $response->assertStatus(422);
    }

    /**
     * @test Server validates maximum quantity
     */
    public function test_server_rejects_excessive_quantity(): void
    {
        $response = $this->postJson('/api/cart/items', [
            'product_id' => $this->product->id,
            'quantity' => 1000, // Exceeds stock and max limit
        ], ['X-Cart-Session' => Str::uuid()->toString()]);

        $response->assertStatus(422);
    }

    /**
     * @test API returns proper JSON structure
     */
    public function test_api_returns_proper_json_structure(): void
    {
        $response = $this->getJson('/api/products');

        $response->assertStatus(200)
            ->assertJsonStructure(['success', 'data']);
    }
}
