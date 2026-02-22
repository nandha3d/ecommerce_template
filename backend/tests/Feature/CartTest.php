<?php

namespace Tests\Feature;

use App\Models\User;
use Core\Product\Models\Product;
use App\Models\ProductVariant;
use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Coupon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Foundation\Testing\WithFaker;
use Tests\TestCase;

class CartTest extends TestCase
{
    use RefreshDatabase, WithFaker;

    private string $guestSessionId = 'guest_123456789012345678901234567890';

    public function test_guest_can_get_cart()
    {
        $response = $this->withHeaders(['X-Cart-Session' => $this->guestSessionId])
            ->getJson('/api/v1/cart');

        $response->assertStatus(200)
            ->assertJsonStructure(['success', 'data', 'message']);
    }

    public function test_user_can_add_item_to_cart()
    {
        $user = User::factory()->create();
        $product = Product::factory()->create();
        $variant = ProductVariant::factory()->create(['product_id' => $product->id]);

        $response = $this->actingAs($user, 'api')
            ->postJson('/api/v1/cart/items', [
                'product_id' => $product->id,
                'variant_id' => $variant->id,
                'quantity' => 2
            ]);

        $response->assertStatus(200);
        $this->assertDatabaseHas('cart_items', [
            'variant_id' => $variant->id,
            'quantity' => 2
        ]);
    }

    public function test_user_can_update_item_quantity()
    {
        $user = User::factory()->create();
        $cart = Cart::factory()->create(['user_id' => $user->id]);
        $item = CartItem::create([
            'cart_id' => $cart->id,
            'product_id' => Product::factory()->create()->id,
            'variant_id' => ProductVariant::factory()->create()->id,
            'quantity' => 1,
            'unit_price' => 1000
        ]);

        $response = $this->actingAs($user, 'api')
            ->putJson("/api/v1/cart/items/{$item->id}", [
                'quantity' => 5
            ]);

        $response->assertStatus(200);
        $this->assertEquals(5, $item->refresh()->quantity);
    }

    public function test_user_can_remove_item_from_cart()
    {
        $user = User::factory()->create();
        $cart = Cart::factory()->create(['user_id' => $user->id]);
        $item = CartItem::create([
            'cart_id' => $cart->id,
            'product_id' => Product::factory()->create()->id,
            'variant_id' => ProductVariant::factory()->create()->id,
            'quantity' => 1,
            'unit_price' => 1000
        ]);

        $response = $this->actingAs($user, 'api')
            ->deleteJson("/api/v1/cart/items/{$item->id}");

        $response->assertStatus(200);
        $this->assertDatabaseMissing('cart_items', ['id' => $item->id]);
    }

    public function test_user_can_apply_coupon()
    {
        $user = User::factory()->create();
        $cart = Cart::factory()->create(['user_id' => $user->id, 'total' => 500000]); // 5000 in primary unit
        $coupon = Coupon::create([
            'code' => 'SAVE10',
            'type' => 'percentage',
            'value' => 10,
            'is_active' => true,
            'starts_at' => now()->subDay(),
            'ends_at' => now()->addDay(),
            'usage_limit' => 100
        ]);

        $response = $this->actingAs($user, 'api')
            ->postJson('/api/v1/cart/coupon', ['code' => 'SAVE10']);

        $response->assertStatus(200);
        $this->assertEquals($coupon->id, $cart->refresh()->coupon_id);
    }

    public function test_guest_cart_can_be_merged_on_login()
    {
        $user = User::factory()->create();
        $product = Product::factory()->create();
        $variant = ProductVariant::factory()->create(['product_id' => $product->id]);

        // Add item to guest cart
        $this->withHeaders(['X-Cart-Session' => $this->guestSessionId])
            ->postJson('/api/v1/cart/items', [
                'product_id' => $product->id,
                'variant_id' => $variant->id,
                'quantity' => 1
            ]);

        $response = $this->actingAs($user, 'api')
            ->postJson('/api/v1/cart/merge', [
                'guest_cart_id' => $this->guestSessionId
            ]);

        $response->assertStatus(200);
        $this->assertDatabaseHas('cart_items', [
            'cart_id' => $user->cart->id,
            'variant_id' => $variant->id
        ]);
    }
}
