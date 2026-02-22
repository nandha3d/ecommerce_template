<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\AbandonedCart;
use App\Models\Cart;
use App\Models\CartItem;
use App\Models\FailedPayment;
use App\Models\Order;
use Core\Product\Models\Product;
use App\Models\ProductVariant;
use App\Services\AbandonedCartService;
use App\Services\PaymentRecoveryService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Foundation\Testing\WithFaker;
use Tests\TestCase;

class RecoveryTest extends TestCase
{
    use RefreshDatabase, WithFaker;

    protected function setUp(): void
    {
        parent::setUp();
        \Log::info("RecoveryTest Setup");
        
        \App\Models\Currency::create([
            'code' => 'INR',
            'name' => 'Indian Rupee',
            'symbol' => '₹',
            'is_base' => true,
            'decimal_places' => 2
        ]);

        \App\Models\Timezone::create([
            'identifier' => 'Asia/Kolkata',
            'label' => '(GMT+05:30) India Standard Time',
            'offset' => '+05:30',
            'is_active' => true,
            'is_default' => true
        ]);
    }

    public function test_admin_can_list_abandoned_carts()
    {
        $admin = User::factory()->admin()->create();
        AbandonedCart::factory()->count(3)->create();

        $response = $this->actingAs($admin, 'api')->getJson('/api/v1/modules/abandoned-carts');

        $response->assertStatus(200)
            ->assertJsonCount(3, 'data.data');
    }

    public function test_admin_can_list_failed_payments()
    {
        $admin = User::factory()->admin()->create();
        FailedPayment::factory()->count(3)->create();

        $response = $this->actingAs($admin, 'api')->getJson('/api/v1/admin/fraud/failed-payments');

        $response->assertStatus(200)
            ->assertJsonCount(3, 'data.data');
    }

    public function test_abandoned_cart_scanning_logic()
    {
        $user = User::factory()->create();
        $cart = Cart::factory()->create([
            'user_id' => $user->id,
            'status' => 'active',
            'updated_at' => now()->subHours(2)
        ]);
        
        $product = Product::factory()->create();
        $variant = ProductVariant::factory()->create(['product_id' => $product->id]);
        
        CartItem::create([
            'cart_id' => $cart->id,
            'product_id' => $product->id,
            'variant_id' => $variant->id,
            'quantity' => 1,
            'unit_price' => 1000
        ]);

        $service = new AbandonedCartService();
        $count = $service->scanAndCapture(60);

        $this->assertEquals(1, $count);

        $abandonedRecord = AbandonedCart::where('cart_id', $cart->id)->first();
        $response = $this->getJson("/api/v1/cart/recover?token={$abandonedRecord->recovery_token}");

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'message' => 'Cart recovered successfully.'
            ]);
        
        $this->assertDatabaseHas('abandoned_carts', [
            'cart_id' => $cart->id,
            'email' => $user->email
        ]);
    }

    public function test_cart_recovery_via_token()
    {
        $abandoned = AbandonedCart::factory()->create(['recovery_status' => 'pending']);
        
        $service = new AbandonedCartService();
        $recoveredCart = $service->recoverByToken($abandoned->recovery_token);

        $this->assertNotNull($recoveredCart);
        $this->assertEquals('recovered', $abandoned->refresh()->recovery_status);
    }
}
