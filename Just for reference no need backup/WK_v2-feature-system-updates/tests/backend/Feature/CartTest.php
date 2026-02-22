<?php

namespace Tests\Feature;

use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Tests\TestCase;

/**
 * Cart Tests - Covers TC-CART-01 through TC-CART-07
 * Tests cart functionality including add, update, remove, persistence
 */
class CartTest extends TestCase
{
    use RefreshDatabase;

    protected Product $inStockProduct;
    protected Product $lowStockProduct;
    protected Product $outOfStockProduct;
    protected string $sessionId;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seedProducts();
        $this->sessionId = Str::uuid()->toString();
    }

    private function seedProducts(): void
    {
        $this->inStockProduct = Product::create([
            'name' => 'Wafer Classic',
            'slug' => 'wafer-classic',
            'price' => 199,
            'stock' => 100,
            'is_active' => true,
            'sku' => 'WAF-001',
            'description' => 'Classic wafer biscuits',
            'gst_rate' => 5.00,
        ]);

        $this->lowStockProduct = Product::create([
            'name' => 'Wafer Premium',
            'slug' => 'wafer-premium',
            'price' => 249,
            'stock' => 1,
            'is_active' => true,
            'sku' => 'WAF-002',
            'description' => 'Premium wafer biscuits',
            'gst_rate' => 5.00,
        ]);

        $this->outOfStockProduct = Product::create([
            'name' => 'Wafer Special Edition',
            'slug' => 'wafer-special',
            'price' => 299,
            'stock' => 0,
            'is_active' => true,
            'sku' => 'WAF-003',
            'description' => 'Special edition wafer',
            'gst_rate' => 5.00,
        ]);
    }

    /** @test TC-CART-01: Add item to cart */
    public function test_add_item_to_cart_success(): void
    {
        $response = $this->postJson('/api/cart/items', [
            'product_id' => $this->inStockProduct->id,
            'quantity' => 1,
        ], ['X-Cart-Session' => $this->sessionId]);

        $response->assertStatus(200)
            ->assertJsonPath('success', true);

        $this->assertDatabaseHas('cart_items', [
            'product_id' => $this->inStockProduct->id,
            'quantity' => 1,
        ]);
    }

    /** @test TC-CART-02: Update cart item quantity */
    public function test_update_cart_item_quantity(): void
    {
        $this->postJson('/api/cart/items', [
            'product_id' => $this->inStockProduct->id,
            'quantity' => 1,
        ], ['X-Cart-Session' => $this->sessionId]);

        $response = $this->patchJson("/api/cart/items/{$this->inStockProduct->id}", [
            'quantity' => 2,
        ], ['X-Cart-Session' => $this->sessionId]);

        $response->assertStatus(200)
            ->assertJsonPath('success', true);
    }

    /** @test TC-CART-03: Remove item from cart */
    public function test_remove_item_from_cart(): void
    {
        $this->postJson('/api/cart/items', [
            'product_id' => $this->inStockProduct->id,
            'quantity' => 1,
        ], ['X-Cart-Session' => $this->sessionId]);

        $response = $this->deleteJson("/api/cart/items/{$this->inStockProduct->id}", [], [
            'X-Cart-Session' => $this->sessionId
        ]);

        $response->assertStatus(200)
            ->assertJsonPath('success', true);
    }

    /** @test TC-CART-04: Add multiple products */
    public function test_add_multiple_products_to_cart(): void
    {
        $this->postJson('/api/cart/items', [
            'product_id' => $this->inStockProduct->id,
            'quantity' => 2,
        ], ['X-Cart-Session' => $this->sessionId]);

        $response = $this->postJson('/api/cart/items', [
            'product_id' => $this->lowStockProduct->id,
            'quantity' => 1,
        ], ['X-Cart-Session' => $this->sessionId]);

        $response->assertStatus(200);
        $items = $response->json('data.cart.items');
        $this->assertCount(2, $items);
    }

    /** @test TC-CART-05: Cart persistence */
    public function test_cart_persists_across_requests(): void
    {
        $this->postJson('/api/cart/items', [
            'product_id' => $this->inStockProduct->id,
            'quantity' => 2,
        ], ['X-Cart-Session' => $this->sessionId]);

        $response = $this->getJson('/api/cart', [
            'X-Cart-Session' => $this->sessionId
        ]);

        $response->assertStatus(200)
            ->assertJsonPath('data.cart.items.0.quantity', 2);
    }

    /** @test TC-CART-06: Cannot add out of stock product */
    public function test_cannot_add_out_of_stock_product(): void
    {
        $response = $this->postJson('/api/cart/items', [
            'product_id' => $this->outOfStockProduct->id,
            'quantity' => 1,
        ], ['X-Cart-Session' => $this->sessionId]);

        $response->assertStatus(422)
            ->assertJsonPath('success', false);
    }

    /** @test TC-CART-07: Cannot exceed stock */
    public function test_cannot_add_more_than_stock(): void
    {
        $response = $this->postJson('/api/cart/items', [
            'product_id' => $this->lowStockProduct->id,
            'quantity' => 5,
        ], ['X-Cart-Session' => $this->sessionId]);

        $response->assertStatus(422)
            ->assertJsonPath('success', false);
    }

    /** @test Clear entire cart */
    public function test_clear_cart(): void
    {
        $this->postJson('/api/cart/items', [
            'product_id' => $this->inStockProduct->id,
            'quantity' => 2,
        ], ['X-Cart-Session' => $this->sessionId]);

        $response = $this->deleteJson('/api/cart', [], [
            'X-Cart-Session' => $this->sessionId
        ]);

        $response->assertStatus(200);
    }

    /** @test Authenticated user cart */
    public function test_authenticated_user_cart(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->postJson('/api/cart/items', [
            'product_id' => $this->inStockProduct->id,
            'quantity' => 1,
        ]);

        $response->assertStatus(200);
        $this->assertDatabaseHas('carts', ['user_id' => $user->id]);
    }

    /** @test Invalid product_id validation */
    public function test_add_item_invalid_product_id(): void
    {
        $response = $this->postJson('/api/cart/items', [
            'product_id' => 99999,
            'quantity' => 1,
        ], ['X-Cart-Session' => $this->sessionId]);

        $response->assertStatus(422);
    }

    /** @test Max quantity limit */
    public function test_add_item_exceeds_max_quantity_limit(): void
    {
        $response = $this->postJson('/api/cart/items', [
            'product_id' => $this->inStockProduct->id,
            'quantity' => 11,
        ], ['X-Cart-Session' => $this->sessionId]);

        $response->assertStatus(422);
    }

    /** @test Negative quantity validation */
    public function test_add_item_negative_quantity(): void
    {
        $response = $this->postJson('/api/cart/items', [
            'product_id' => $this->inStockProduct->id,
            'quantity' => -1,
        ], ['X-Cart-Session' => $this->sessionId]);

        $response->assertStatus(422);
    }
}
