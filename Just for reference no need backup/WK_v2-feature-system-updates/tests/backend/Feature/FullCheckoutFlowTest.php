<?php

namespace Tests\Feature;

use App\Models\Cart;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use App\Services\RazorpayService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Mockery;
use Tests\TestCase;

class FullCheckoutFlowTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        // Explicitly set hashing config to avoid "Could not verify..." error
        config(['hashing.driver' => 'bcrypt']);
        config(['hashing.bcrypt.rounds' => 4]);

        // Seed some basic data
        $this->seedDetails();
    }

    private function seedDetails()
    {
        Product::create([
            'name' => 'Wafer King Special',
            'slug' => 'wafer-king-special',
            'price' => 200,
            'stock' => 10,
            'is_active' => true,
            'sku' => 'WAF-001',
            'description' => 'Test',
            'nutrition_facts' => [],
            // gst_rate defaults to 5.00 in schema
        ]);

        Product::create([
            'name' => 'Low Stock Item',
            'slug' => 'low-stock',
            'price' => 500,
            'stock' => 1,
            'is_active' => true,
            'sku' => 'WAF-002',
            'description' => 'Test',
            'nutrition_facts' => [],
        ]);
    }

    // P0-E2E-01: Guest → Add to cart → Checkout → COD → Order placed
    public function test_guest_add_to_cart_and_verify_checkout_init()
    {
        $product = Product::first();
        $sessionId = Str::uuid()->toString();

        // 1. Add to Cart - Pass Session ID in Header
        $response = $this->postJson('/api/cart/items', [
            'product_id' => $product->id,
            'quantity' => 1,
        ], [
            'X-Cart-Session' => $sessionId
        ]);

        $response->assertStatus(200);
        $this->assertDatabaseHas('cart_items', [
            'product_id' => $product->id,
            'quantity' => 1,
        ]);

        // 2. Init Checkout - Pass Session ID in Header
        // Total = 200 (Price) + 10 (5% GST) + 50 (Shipping) = 260
        $this->mock(RazorpayService::class, function ($mock) {
            $mock->shouldReceive('createOrder')->once()->andReturn([
                'id' => 'order_test_123',
                'amount' => 26000,
                'currency' => 'INR',
            ]);
        });

        $checkoutResponse = $this->postJson('/api/checkout/init', [
            'shipping_name' => 'Guest User',
            'shipping_email' => 'guest@example.com',
            'shipping_phone' => '9876543210',
            'shipping_address_line1' => '123 Street',
            'shipping_city' => 'Mumbai',
            'shipping_state' => 'MH',
            'shipping_pincode' => '400001',
        ], [
            'X-Cart-Session' => $sessionId
        ]);

        $checkoutResponse->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.razorpay.order_id', 'order_test_123');

        $this->assertDatabaseHas('orders', [
            'shipping_email' => 'guest@example.com',
            'total' => 260,
            'status' => 'pending',
        ]);
    }

    // P0-E2E-02: Logged-in → Razorpay payment success → Order marked PAID
    public function test_logged_in_user_payment_success()
    {
        // Explicit user creation to avoid factory complexity if needed, but factories are preferred
        $user = User::factory()->create();

        $product = Product::first();

        // 1. Add to cart as User (Auth header handled by actingAs)
        $this->actingAs($user)->postJson('/api/cart/items', [
            'product_id' => $product->id,
            'quantity' => 2, // 400 INR
        ]);

        // 2. Init Checkout
        // Total = 400 (Price) + 20 (5% GST) + 50 (Shipping) = 470
        // Shipping is 50 because Subtotal 400 is < 500 threshold
        $razorpayOrderId = 'order_rzp_success_001';

        $this->mock(RazorpayService::class, function ($mock) use ($razorpayOrderId) {
            $mock->shouldReceive('createOrder')->andReturn([
                'id' => $razorpayOrderId,
                'amount' => 47000,
                'currency' => 'INR',
            ]);

            $mock->shouldReceive('verifySignature')->andReturn(true);
        });

        $init = $this->actingAs($user)->postJson('/api/checkout/init', [
            'shipping_name' => $user->name,
            'shipping_email' => $user->email,
            'shipping_phone' => '9999999999',
            'shipping_address_line1' => 'Test Address',
            'shipping_city' => 'Pune',
            'shipping_state' => 'MH',
            'shipping_pincode' => '411001',
        ]);

        $init->assertStatus(200);

        // 3. Verify Payment (Callback)
        $verify = $this->actingAs($user)->postJson('/api/checkout/verify', [
            'razorpay_order_id' => $razorpayOrderId,
            'razorpay_payment_id' => 'pay_test_xyz',
            'razorpay_signature' => 'valid_signature',
        ]);

        $verify->assertStatus(200)
            ->assertJsonPath('data.order.status', 'confirmed');

        $this->assertDatabaseHas('orders', [
            'user_id' => $user->id,
            'razorpay_order_id' => $razorpayOrderId,
            'payment_status' => 'paid',
        ]);
    }

    // P0-E2E-05: Low-stock race condition
    public function test_cannot_checkout_more_than_stock()
    {
        $lowStockProduct = Product::where('sku', 'WAF-002')->first(); // Stock 1
        $sessionId = Str::uuid()->toString();

        // Add 2 items (Stock is 1)
        // CartController checks stock on ADD, so this should fail immediately
        $response = $this->postJson('/api/cart/items', [
            'product_id' => $lowStockProduct->id,
            'quantity' => 2,
        ], [
            'X-Cart-Session' => $sessionId
        ]);

        $response->assertStatus(422)
            ->assertJsonPath('success', false);
    }
}
