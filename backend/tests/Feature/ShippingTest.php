<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Order;
use App\Models\Address;
use App\Models\Shipment;
use App\Models\Warehouse;
use App\Services\ShippingService;
use App\Contracts\ShippingCarrierInterface;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Foundation\Testing\WithFaker;
use Tests\TestCase;
use Mockery;

class ShippingTest extends TestCase
{
    use RefreshDatabase, WithFaker;

    protected function setUp(): void
    {
        parent::setUp();
        \App\Models\Currency::create([
            'code' => 'INR',
            'symbol' => '₹',
            'is_base' => true,
            'decimal_places' => 2
        ]);
    }

    public function test_admin_can_list_warehouses()
    {
        $admin = User::factory()->admin()->create();
        Warehouse::factory()->count(3)->create();

        $response = $this->actingAs($admin, 'api')->getJson('/api/v1/modules/shipping/warehouses');

        $response->assertStatus(200)
            ->assertJsonStructure(['data', 'total']);
    }

    public function test_admin_can_create_warehouse()
    {
        $admin = User::factory()->admin()->create();
        $warehouseData = [
            'name' => 'Main Hub',
            'code' => 'HUB-001',
            'address' => '123 Logistics St',
            'city' => 'Delhi',
            'state' => 'Delhi',
            'pincode' => '110001',
            'is_primary' => true
        ];

        $response = $this->actingAs($admin, 'api')->postJson('/api/v1/modules/shipping/warehouses', $warehouseData);

        $response->assertStatus(201);
        $this->assertDatabaseHas('warehouses', ['code' => 'HUB-001']);
    }

    public function test_admin_can_calculate_shipping_rates()
    {
        $admin = User::factory()->admin()->create();
        $order = Order::factory()->create();
        Warehouse::factory()->primary()->create();

        $mockShipping = Mockery::mock(ShippingService::class);
        $mockShipping->shouldReceive('calculateShippingRates')
            ->once()
            ->andReturn([
                ['carrier' => 'delhivery', 'rate' => 45.0]
            ]);

        $this->app->instance(ShippingService::class, $mockShipping);

        $response = $this->actingAs($admin, 'api')->postJson('/api/v1/modules/shipping/rates', [
            'order_id' => $order->id
        ]);

        $response->assertStatus(200)
            ->assertJsonPath('0.carrier', 'delhivery');
    }

    public function test_admin_can_create_shipment()
    {
        $admin = User::factory()->admin()->create();
        $order = Order::factory()->create();
        Warehouse::factory()->primary()->create();

        $mockShipping = Mockery::mock(ShippingService::class);
        $mockShipping->shouldReceive('createShipment')
            ->once()
            ->andReturn(new Shipment([
                'id' => 1,
                'order_id' => $order->id,
                'awb_number' => 'AWB123',
                'courier_name' => 'Delhivery',
                'status' => 'manifested'
            ]));

        $this->app->instance(ShippingService::class, $mockShipping);

        $response = $this->actingAs($admin, 'api')->postJson('/api/v1/modules/shipping/shipments', [
            'order_id' => $order->id,
            'carrier_code' => 'delhivery'
        ]);

        $response->assertStatus(201)
            ->assertJsonPath('awb_number', 'AWB123');
    }
}
