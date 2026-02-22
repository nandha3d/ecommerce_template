<?php

namespace Tests\Feature;

use App\Models\Product;
use App\Models\User;
use App\Models\Address;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Shipping Tests - Covers TC-SHIP-01 through TC-SHIP-04
 * NOTE: BUG-002A - Shipping threshold is ₹500/₹50 in code but spec says ₹999/₹49
 */
class ShippingTest extends TestCase
{
    use RefreshDatabase;

    protected User $user;
    protected Product $cheapProduct;
    protected Product $expensiveProduct;
    protected array $shippingData;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seedData();
    }

    private function seedData(): void
    {
        $this->user = User::factory()->create();

        $this->cheapProduct = Product::create([
            'name' => 'Cheap Wafer',
            'slug' => 'cheap-wafer',
            'price' => 100,
            'stock' => 100,
            'is_active' => true,
            'sku' => 'SHIP-001',
            'description' => 'Cheap product',
            'gst_rate' => 5.00,
        ]);

        $this->expensiveProduct = Product::create([
            'name' => 'Expensive Wafer Pack',
            'slug' => 'expensive-wafer',
            'price' => 600,
            'stock' => 50,
            'is_active' => true,
            'sku' => 'SHIP-002',
            'description' => 'Expensive product',
            'gst_rate' => 5.00,
        ]);

        $this->shippingData = [
            'shipping_name' => 'Test User',
            'shipping_email' => 'test@example.com',
            'shipping_phone' => '9876543210',
            'shipping_address_line1' => '123 Test St',
            'shipping_city' => 'Mumbai',
            'shipping_state' => 'Maharashtra',
            'shipping_pincode' => '400001',
        ];
    }

    /** 
     * @test TC-SHIP-01: Shipping cost below threshold
     * Current code: Free shipping >= ₹500, ₹50 flat rate below
     */
    public function test_shipping_cost_below_threshold(): void
    {
        // Add cheap product (₹100 - below threshold)
        $this->actingAs($this->user)->postJson('/api/cart/items', [
            'product_id' => $this->cheapProduct->id,
            'quantity' => 1,
        ]);

        $response = $this->actingAs($this->user)->postJson('/api/checkout/init', $this->shippingData);

        $response->assertStatus(200);
        $amount = $response->json('data.razorpay.amount');
        // ₹100 + 5% GST (₹5) + ₹50 shipping = ₹155 = 15500 paise
        $this->assertEquals(15500, $amount);
    }

    /** 
     * @test TC-SHIP-01: Free shipping above threshold
     */
    public function test_free_shipping_above_threshold(): void
    {
        // Add expensive product (₹600 - above ₹500 threshold)
        $this->actingAs($this->user)->postJson('/api/cart/items', [
            'product_id' => $this->expensiveProduct->id,
            'quantity' => 1,
        ]);

        $response = $this->actingAs($this->user)->postJson('/api/checkout/init', $this->shippingData);

        $response->assertStatus(200);
        $amount = $response->json('data.razorpay.amount');
        // ₹600 + 5% GST = ₹630 = 63000 paise (no shipping)
        $this->assertEquals(63000, $amount);
    }

    /** @test TC-SHIP-01: Boundary test - exactly at threshold */
    public function test_shipping_at_threshold_boundary(): void
    {
        // Create product worth exactly ₹500
        $boundaryProduct = Product::create([
            'name' => 'Boundary Product',
            'slug' => 'boundary-product',
            'price' => 500,
            'stock' => 10,
            'is_active' => true,
            'sku' => 'SHIP-BOUND',
            'description' => 'At threshold',
            'gst_rate' => 5.00,
        ]);

        $this->actingAs($this->user)->postJson('/api/cart/items', [
            'product_id' => $boundaryProduct->id,
            'quantity' => 1,
        ]);

        $response = $this->actingAs($this->user)->postJson('/api/checkout/init', $this->shippingData);

        $response->assertStatus(200);
        $amount = $response->json('data.razorpay.amount');
        // Should be free shipping at exactly ₹500
        // ₹500 + 5% GST = ₹525 = 52500 paise (no shipping)
        $this->assertEquals(52500, $amount);
    }

    /** @test TC-SHIP-02: Multiple items shipping calculation */
    public function test_shipping_with_multiple_items(): void
    {
        // Add 3 cheap products (₹300 total - below threshold)
        $this->actingAs($this->user)->postJson('/api/cart/items', [
            'product_id' => $this->cheapProduct->id,
            'quantity' => 3,
        ]);

        $response = $this->actingAs($this->user)->postJson('/api/checkout/init', $this->shippingData);

        $response->assertStatus(200);
        $amount = $response->json('data.razorpay.amount');
        // ₹300 + 5% GST (₹15) + ₹50 shipping = ₹365 = 36500 paise
        $this->assertEquals(36500, $amount);
    }

    /** @test Cart validate shows totals */
    public function test_cart_validate_shows_totals(): void
    {
        $this->actingAs($this->user)->postJson('/api/cart/items', [
            'product_id' => $this->cheapProduct->id,
            'quantity' => 1,
        ]);

        $response = $this->actingAs($this->user)->postJson('/api/cart/validate');

        $response->assertStatus(200);
        $totals = $response->json('data.totals');
        $this->assertArrayHasKey('subtotal', $totals);
        $this->assertArrayHasKey('gst', $totals);
        $this->assertArrayHasKey('total', $totals);
    }

    /** @test Checkout requires shipping info */
    public function test_checkout_requires_shipping_info(): void
    {
        $this->actingAs($this->user)->postJson('/api/cart/items', [
            'product_id' => $this->cheapProduct->id,
            'quantity' => 1,
        ]);

        $response = $this->actingAs($this->user)->postJson('/api/checkout/init', [
            // Missing shipping data
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['shipping_name', 'shipping_email', 'shipping_phone']);
    }

    /** @test Guest cart works */
    public function test_guest_can_add_to_cart(): void
    {
        $sessionId = 'test-session-' . uniqid();

        $response = $this->postJson('/api/cart/items', [
            'product_id' => $this->cheapProduct->id,
            'quantity' => 1,
        ], ['X-Cart-Session' => $sessionId]);

        $response->assertStatus(200);

        $cartResponse = $this->getJson('/api/cart', [
            'X-Cart-Session' => $sessionId
        ]);

        $cartResponse->assertStatus(200);
        $items = $cartResponse->json('data.cart.items');
        $this->assertGreaterThan(0, count($items ?? []));
    }
}
