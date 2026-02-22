<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Order;
use App\Models\OrderItem;
use Core\Product\Models\Product;
use App\Models\ProductVariant;
use App\Models\ReturnRequest;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Foundation\Testing\WithFaker;
use Tests\TestCase;

class ReturnTest extends TestCase
{
    use RefreshDatabase, WithFaker;

    protected function setUp(): void
    {
        parent::setUp();
        \App\Models\Currency::create([
            'code' => 'INR',
            'name' => 'Indian Rupee',
            'symbol' => '₹',
            'is_base' => true,
            'decimal_places' => 2
        ]);
    }

    public function test_customer_can_request_return()
    {
        $user = User::factory()->create();
        $order = Order::factory()->create(['user_id' => $user->id, 'status' => 'delivered']);
        $product = Product::factory()->create();
        $variant = ProductVariant::factory()->create(['product_id' => $product->id]);
        $item = OrderItem::create([
            'order_id' => $order->id,
            'product_id' => $product->id,
            'variant_id' => $variant->id,
            'quantity' => 2,
            'price' => 1000,
            'product_name' => $product->name,
            'product_sku' => $variant->sku
        ]);

        $response = $this->actingAs($user, 'api')->postJson("/api/v1/orders/{$order->id}/returns", [
            'order_id' => $order->id,
            'reason' => 'Damaged',
            'reason_details' => 'The product arrived broken.',
            'resolution_type' => 'refund',
            'items' => [
                [
                    'order_item_id' => $item->id,
                    'quantity' => 1,
                    'condition' => 'damaged'
                ]
            ]
        ]);

        $response->assertStatus(201);
        $this->assertDatabaseHas('return_requests', [
            'order_id' => $order->id,
            'user_id' => $user->id,
            'status' => 'pending'
        ]);
    }

    public function test_admin_can_list_all_returns()
    {
        $admin = User::factory()->admin()->create();
        ReturnRequest::factory()->count(5)->create();

        $response = $this->actingAs($admin, 'api')->getJson('/api/v1/modules/returns');

        $response->assertStatus(200);
        // The controller returns a paginated response directly
        $response->assertJsonStructure(['data', 'current_page', 'total']);
    }

    public function test_admin_can_update_return_status()
    {
        $admin = User::factory()->admin()->create();
        $return = ReturnRequest::factory()->create(['status' => 'pending']);

        $response = $this->actingAs($admin, 'api')->postJson("/api/v1/modules/returns/{$return->id}/status", [
            'status' => 'approved',
            'admin_notes' => 'Looking good, send it back.'
        ]);

        $response->assertStatus(200);
        $this->assertEquals('approved', $return->refresh()->status);
    }

    public function test_admin_can_process_refund()
    {
        $admin = User::factory()->admin()->create();
        $return = ReturnRequest::factory()->create(['status' => 'received']);

        $response = $this->actingAs($admin, 'api')->postJson("/api/v1/modules/returns/{$return->id}/refund", [
            'amount' => 50.0 // 50.0 in primary unit -> 5000 in paise
        ]);

        $response->assertStatus(200);
        // Verify return status or refund record if implemented
    }
}
