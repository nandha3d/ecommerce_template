<?php

namespace Database\Factories;

use App\Models\Shipment;
use App\Models\Order;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

class ShipmentFactory extends Factory
{
    protected $model = Shipment::class;

    public function definition(): array
    {
        return [
            'order_id' => Order::factory(),
            'shipment_number' => 'SHP-' . strtoupper(Str::random(10)),
            'courier_name' => 'Delhivery',
            'awb_number' => strtoupper(Str::random(12)),
            'status' => 'pending',
            'warehouse_id' => 1,
        ];
    }
}
