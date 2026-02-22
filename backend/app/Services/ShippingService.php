<?php

namespace App\Services;

use App\Contracts\ShippingCarrierInterface;
use App\Models\Order;
use App\Models\Shipment;
use App\Models\ShipmentEvent;
use App\Models\Warehouse;
use App\Models\ShipmentItem;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class ShippingService
{
    protected array $carriers = [];

    public function __construct()
    {
        $this->loadCarriers();
    }

    protected function loadCarriers(): void
    {
        $config = config('services.shipping.carriers', [
            'shiprocket' => \App\Services\Shipping\ShiprocketCarrier::class,
            'delhivery' => \App\Services\Shipping\DelhiveryCarrier::class,
        ]);

        foreach ($config as $code => $class) {
            try {
                $instance = app($class);
                if ($instance instanceof ShippingCarrierInterface) {
                    $this->carriers[$code] = $instance;
                }
            } catch (\Exception $e) {
                Log::warning("Failed to load shipping carrier {$code}: " . $e->getMessage());
            }
        }
    }

    public function getCarrier(string $code): ShippingCarrierInterface
    {
        if (!isset($this->carriers[$code])) {
            throw new \Exception("Unknown shipping carrier: {$code}");
        }
        return $this->carriers[$code];
    }

    public function getAvailableCarriers(): array
    {
        return array_map(fn($c) => [
            'code' => $c->getCode(),
            'name' => $c->getName()
        ], array_values($this->carriers));
    }

    public function calculateShippingRates(Order $order): array
    {
        $rates = [];
        $params = $this->prepareShippingParams($order);
        
        foreach ($this->carriers as $carrier) {
            try {
                $carrierRates = $carrier->getRate($params);
                if (!empty($carrierRates)) {
                    $rates[] = $carrierRates;
                }
            } catch (\Exception $e) {
                Log::error("Error calculating rate for carrier {$carrier->getCode()}: " . $e->getMessage());
            }
        }

        if (empty($rates)) {
            $rates[] = $this->getFallbackRates($order);
        }

        return $rates;
    }

    protected function prepareShippingParams(Order $order): array
    {
        $warehouse = $this->getNearestWarehouse($order);
        
        return [
            'weight' => $this->calculateWeight($order),
            'dimensions' => $this->calculateDimensions($order),
            'pickup_pincode' => $warehouse ? $warehouse->pincode : config('services.shipping.fallback_pickup_pincode', '110001'),
            'delivery_pincode' => $order->shippingAddress->pincode ?? '',
            'payment_method' => $order->payment_method === 'cod' ? 'cod' : 'prepaid',
            'cod_amount' => $order->payment_method === 'cod' ? $order->total : 0,
        ];
    }

    public function createShipment(Order $order, string $carrierCode, array $options = []): Shipment
    {
        $carrier = $this->getCarrier($carrierCode);
        $params = $this->prepareShippingParams($order);
        $params['order_id'] = $order->order_number;
        $params['pickup_location'] = $this->getNearestWarehouse($order);
        $params['delivery_address'] = [
            'name' => $order->shippingAddress->name ?? ($order->user->name ?? 'Customer'),
            'address' => $order->shippingAddress->address ?? '',
            'city' => $order->shippingAddress->city ?? '',
            'state' => $order->shippingAddress->state ?? '',
            'pincode' => $order->shippingAddress->pincode ?? '',
            'phone' => $order->shippingAddress->phone ?? ($order->user->phone ?? ''),
        ];
        $params['items'] = $order->items->map(fn($i) => [
            'name' => $i->product_name ?? 'Product',
            'sku' => $i->product_sku ?? '',
            'quantity' => $i->quantity,
            'price' => $i->price
        ])->toArray();

        return DB::transaction(function () use ($order, $carrier, $params, $options) {
            $carrierResponse = $carrier->createShipment($params);
            
            if (empty($carrierResponse['awb'])) {
                throw new \Exception("Failed to create shipment with carrier {$carrier->getCode()}");
            }

            $shipment = Shipment::create([
                'order_id' => $order->id,
                'warehouse_id' => $params['pickup_location']?->id,
                'awb_number' => $carrierResponse['awb'],
                'courier_code' => $carrier->getCode(),
                'courier_name' => $carrier->getName(),
                'status' => Shipment::STATUS_MANIFESTED,
                'weight_kg' => $params['weight'],
                'length_cm' => $params['dimensions']['length'],
                'width_cm' => $params['dimensions']['width'],
                'height_cm' => $params['dimensions']['height'],
                'tracking_url' => $carrierResponse['tracking_url'] ?? null,
                'label_url' => $carrierResponse['label_url'] ?? null,
                'estimated_delivery_date' => $carrierResponse['estimated_delivery_date'] ?? null,
                'raw_response' => $carrierResponse['raw_response'] ?? null,
            ]);

            foreach ($order->items as $item) {
                ShipmentItem::create([
                    'shipment_id' => $shipment->id,
                    'order_item_id' => $item->id,
                    'quantity' => $item->quantity,
                ]);
            }

            ShipmentEvent::create([
                'shipment_id' => $shipment->id,
                'status' => Shipment::STATUS_MANIFESTED,
                'description' => "Shipment labels generated via {$carrier->getName()}",
            ]);

            return $shipment;
        });
    }

    public function calculateWeight(Order $order): float
    {
        $weight = 0;
        foreach ($order->items as $item) {
            // Accessors handled scaling, so these should be decimals here
            $productWeight = $item->variant?->weight ?? ($item->product?->weight ?? 0.5);
            $weight += $productWeight * $item->quantity;
        }
        return $weight ?: 0.5;
    }

    public function calculateDimensions(Order $order): array
    {
        return [
            'length' => 20.0,
            'width' => 15.0,
            'height' => 10.0
        ];
    }

    public function getNearestWarehouse(Order $order): ?Warehouse
    {
        $pincode = $order->shippingAddress->pincode ?? null;
        if (!$pincode) return Warehouse::primary()->first();

        $warehouses = Warehouse::active()->get();
        foreach ($warehouses as $warehouse) {
            if (in_array($pincode, $warehouse->serviceable_pincodes ?? [])) {
                return $warehouse;
            }
        }

        return Warehouse::primary()->first() ?: $warehouses->first();
    }

    protected function getFallbackRates(Order $order): array
    {
        $rate = config('services.shipping.fallback_rate', 50);
        $threshold = config('services.shipping.free_threshold', 500);

        if ($order->total >= $threshold) {
            $rate = 0;
        }

        return [
            'carrier' => 'standard',
            'carrier_name' => 'Standard Shipping',
            'service_type' => 'Ground',
            'rate' => (float) $rate,
            'estimated_days' => 5,
            'currency' => 'INR',
            'breakdown' => []
        ];
    }
}
