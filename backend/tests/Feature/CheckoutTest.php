<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Address;
use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Order;
use Core\Product\Models\Product;
use App\Models\ProductVariant;
use App\Services\ShippingService;
use App\Services\CheckoutService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Foundation\Testing\WithFaker;
use Tests\TestCase;
use Mockery;

class CheckoutTest extends TestCase
{
    use RefreshDatabase, WithFaker;

    private string $guestSessionId = 'guest_123456789012345678901234567890';

    protected function setUp(): void
    {
        parent::setUp();
        // Ensure some basic data exists
        \App\Models\Currency::create([
            'code' => 'INR',
            'name' => 'Indian Rupee',
            'symbol' => '₹',
            'is_base' => true,
            'decimal_places' => 2
        ]);
    }

    public function test_user_can_get_shipping_rates()
    {
        $user = User::factory()->create();
        $address = Address::factory()->create(['user_id' => $user->id]);
        $cart = Cart::factory()->create(['user_id' => $user->id]);
        
        $product = Product::factory()->create();
        $variant = ProductVariant::factory()->create(['product_id' => $product->id]);
        
        CartItem::create([
            'cart_id' => $cart->id,
            'product_id' => $product->id,
            'variant_id' => $variant->id,
            'quantity' => 1,
            'price' => 1000
        ]);

        $mockShipping = Mockery::mock(ShippingService::class);
        $mockShipping->shouldReceive('calculateShippingRates')
            ->once()
            ->andReturn([
                [
                    'carrier' => 'delhivery',
                    'carrier_name' => 'Delhivery',
                    'service_type' => 'Express',
                    'rate' => 50.0,
                    'estimated_days' => 2,
                    'currency' => 'INR'
                ]
            ]);

        $this->app->instance(ShippingService::class, $mockShipping);

        $response = $this->actingAs($user, 'api')
            ->getJson("/api/v1/checkout/shipping-rates/{$address->id}");

        $response->assertStatus(200)
            ->assertJsonPath('data.0.carrier', 'delhivery');
    }

    public function test_user_can_initiate_checkout()
    {
        $user = User::factory()->create();
        $address = Address::factory()->create(['user_id' => $user->id]);
        $cart = Cart::factory()->create(['user_id' => $user->id]);
        
        $product = Product::factory()->create();
        $variant = ProductVariant::factory()->create(['product_id' => $product->id]);
        
        CartItem::create([
            'cart_id' => $cart->id,
            'product_id' => $product->id,
            'variant_id' => $variant->id,
            'quantity' => 1,
            'price' => 1000
        ]);

        $mockCheckout = Mockery::mock(CheckoutService::class);
        $mockCheckout->shouldReceive('placeOrder')
            ->once()
            ->andReturn([
                'order' => new Order(['id' => 1, 'order_number' => 'ORD-123']),
                'transaction_id' => 'razorpay_order_123',
                'checkout_id' => 'session_123'
            ]);

        $this->app->instance(CheckoutService::class, $mockCheckout);

        $response = $this->actingAs($user, 'api')
            ->postJson('/api/v1/checkout/initiate', [
                'shipping_address_id' => $address->id,
                'shipping_carrier' => 'delhivery',
                'payment_method' => 'razorpay'
            ]);

        $response->assertStatus(200)
            ->assertJsonPath('data.razorpay_order_id', 'razorpay_order_123');
    }

    public function test_checkout_initiation_fails_if_cart_is_empty()
    {
        $user = User::factory()->create();
        $address = Address::factory()->create(['user_id' => $user->id]);
        $cart = Cart::factory()->create(['user_id' => $user->id]); // Empty cart

        $response = $this->actingAs($user, 'api')
            ->postJson('/api/v1/checkout/initiate', [
                'shipping_address_id' => $address->id,
                'shipping_carrier' => 'delhivery',
                'payment_method' => 'cod'
            ]);

        $response->assertStatus(400);
    }
}
