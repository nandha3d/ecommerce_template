<?php

namespace App\Services;

use App\Contracts\ShippingCarrierInterface;
use App\Models\Order;
use App\Models\Shipment;
use App\Models\Warehouse;
use App\Services\Shipping\DelhiveryCarrier;
use App\Services\Shipping\ShiprocketCarrier;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use App\Mail\OrderShippedMail;
use App\Mail\ShipmentStatusMail;

/**
 * ShippingService
 * 
 * Main service for handling all shipping operations.
 * Supports multiple carriers and provides unified interface for:
 * - Rate calculation
 * - Shipment creation
 * - Tracking
 * - Webhook handling
 */
class ShippingService
{
    /**
     * Available carrier implementations
     */
    private array $carriers = [
        'delhivery' => DelhiveryCarrier::class,
        'shiprocket' => ShiprocketCarrier::class,
    ];

    /**
     * Get carrier instance by code
     */
    public function getCarrier(string $code): ShippingCarrierInterface
    {
        if (!isset($this->carriers[$code])) {
            throw new \Exception("Unknown carrier: {$code}");
        }

        return app($this->carriers[$code]);
    }

    /**
     * Get all available carriers
     */
    public function getAvailableCarriers(): array
    {
        $available = [];
        
        foreach ($this->carriers as $code => $class) {
            try {
                $carrier = app($class);
                $available[$code] = [
                    'code' => $carrier->getCode(),
                    'name' => $carrier->getName(),
                ];
            } catch (\Exception $e) {
                Log::warning("Carrier {$code} not available: " . $e->getMessage());
            }
        }

        return $available;
    }

    /**
     * Calculate shipping rates from all carriers
     */
    public function calculateShippingRates(Order $order): array
    {
        $rates = [];
        $warehouse = $this->getNearestWarehouse($order);
        
        if (!$warehouse) {
            Log::warning('No warehouse available for shipping calculation', ['order_id' => $order->id]);
            return $this->getFallbackRates();
        }

        $params = [
            'weight' => $this->calculateWeight($order),
            'dimensions' => $this->calculateDimensions($order),
            'pickup_pincode' => $warehouse->pincode,
            'delivery_pincode' => $order->shipping_pincode,
            'payment_method' => $order->payment_method === 'cod' ? 'cod' : 'prepaid',
            'cod_amount' => $order->payment_method === 'cod' ? $order->total : 0,
        ];

        foreach ($this->carriers as $code => $class) {
            try {
                $carrier = app($class);
                $rate = $carrier->getRate($params);
                
                $rates[] = [
                    'carrier' => $rate['carrier'],
                    'carrier_name' => $rate['carrier_name'],
                    'service_type' => $rate['service_type'],
                    'rate' => $rate['rate'],
                    'estimated_days' => $rate['estimated_days'],
                    'currency' => $rate['currency'],
                    'breakdown' => $rate['breakdown'] ?? null,
                ];
            } catch (\Exception $e) {
                Log::error("Shipping rate fetch failed for {$code}", [
                    'error' => $e->getMessage(),
                    'order_id' => $order->id,
                ]);
            }
        }

        // Sort by rate (cheapest first)
        usort($rates, fn($a, $b) => $a['rate'] <=> $b['rate']);

        // If no rates available, return fallback
        if (empty($rates)) {
            return $this->getFallbackRates();
        }

        return $rates;
    }

    /**
     * Get the best (cheapest) shipping rate
     */
    public function getBestRate(Order $order): ?array
    {
        $rates = $this->calculateShippingRates($order);
        return $rates[0] ?? null;
    }

    /**
     * Create a shipment for an order
     */
    public function createShipment(Order $order, string $carrierCode = null): Shipment
    {
        $warehouse = $this->getNearestWarehouse($order);
        
        if (!$warehouse) {
            throw new \Exception('No warehouse available for shipping');
        }

        // Auto-select cheapest carrier if not specified
        if (!$carrierCode) {
            $bestRate = $this->getBestRate($order);
            $carrierCode = $bestRate['carrier'] ?? config('services.shipping.default_carrier', 'delhivery');
        }

        $carrier = $this->getCarrier($carrierCode);

        $params = [
            'order_id' => $order->order_id,
            'pickup_location' => $warehouse,
            'delivery_address' => [
                'name' => $order->shipping_name,
                'address_line1' => $order->shipping_address_line1,
                'address_line2' => $order->shipping_address_line2,
                'city' => $order->shipping_city,
                'state' => $order->shipping_state,
                'pincode' => $order->shipping_pincode,
                'phone' => $order->shipping_phone,
                'email' => $order->shipping_email,
            ],
            'items' => $order->items->map(fn($item) => [
                'name' => $item->product_name,
                'sku' => $item->product_sku ?? $item->product_id,
                'quantity' => $item->quantity,
                'price' => $item->price,
                'product_id' => $item->product_id,
            ])->toArray(),
            'payment_method' => $order->payment_method === 'cod' ? 'cod' : 'prepaid',
            'total_amount' => $order->total,
            'cod_amount' => $order->payment_method === 'cod' ? $order->total : 0,
            'weight' => $this->calculateWeight($order),
            'dimensions' => $this->calculateDimensions($order),
        ];

        // Create shipment with carrier
        $result = $carrier->createShipment($params);

        // Save shipment to database
        $shipment = DB::transaction(function () use ($order, $warehouse, $carrier, $result, $params) {
            $shipment = Shipment::create([
                'order_id' => $order->id,
                'warehouse_id' => $warehouse->id,
                'shipment_number' => 'SHP-' . strtoupper(uniqid()),
                'courier_code' => $carrier->getCode(),
                'courier_name' => $carrier->getName(),
                'service_type' => 'standard',
                'awb_number' => $result['awb'],
                'tracking_url' => $result['tracking_url'],
                'label_url' => $result['label_url'] ?? null,
                'status' => Shipment::STATUS_MANIFESTED,
                'weight_kg' => $params['weight'],
                'length_cm' => $params['dimensions']['length'],
                'width_cm' => $params['dimensions']['width'],
                'height_cm' => $params['dimensions']['height'],
                'shipping_cost' => $order->shipping_amount,
                'is_cod' => $order->payment_method === 'cod',
                'cod_amount' => $params['cod_amount'],
                'pickup_address' => [
                    'name' => $warehouse->name,
                    'address' => $warehouse->address,
                    'city' => $warehouse->city,
                    'state' => $warehouse->state,
                    'pincode' => $warehouse->pincode,
                    'phone' => $warehouse->phone,
                ],
                'delivery_address' => $params['delivery_address'],
                'delivery_eta' => $result['estimated_delivery_date'],
                'courier_response' => $result['raw_response'] ?? null,
                'manifested_at' => now(),
            ]);

            // Add shipment items
            foreach ($order->items as $item) {
                $shipment->items()->create([
                    'order_item_id' => $item->id,
                    'quantity' => $item->quantity,
                ]);
            }

            // Update order status
            $order->update([
                'status' => Order::STATUS_SHIPPED,
                'fulfillment_status' => Order::FULFILLMENT_FULFILLED,
                'shipped_at' => now(),
                'expected_delivery_date' => $result['estimated_delivery_date'],
            ]);

            // Create order event
            $order->events()->create([
                'event_type' => 'order_shipped',
                'description' => "Shipment created with {$carrier->getName()}. AWB: {$result['awb']}",
                'metadata' => [
                    'shipment_id' => $shipment->id,
                    'awb' => $result['awb'],
                    'carrier' => $carrier->getCode(),
                ],
            ]);

            return $shipment;
        });

        // Send notification to customer
        try {
            if ($order->shipping_email) {
                Mail::to($order->shipping_email)->queue(new OrderShippedMail($order, $shipment));
            }
        } catch (\Exception $e) {
            Log::error('Failed to send shipping notification', [
                'error' => $e->getMessage(),
                'order_id' => $order->id,
            ]);
        }

        return $shipment;
    }

    /**
     * Track a shipment
     */
    public function trackShipment(Shipment $shipment): array
    {
        $carrier = $this->getCarrier($shipment->courier_code);
        return $carrier->track($shipment->awb_number);
    }

    /**
     * Handle tracking webhook from carrier
     */
    public function handleTrackingWebhook(array $payload, string $carrierCode): void
    {
        $carrier = $this->getCarrier($carrierCode);
        $tracking = $carrier->parseWebhook($payload);

        if (!$tracking['awb']) {
            Log::warning('No AWB in webhook payload', ['carrier' => $carrierCode, 'payload' => $payload]);
            return;
        }

        $shipment = Shipment::where('awb_number', $tracking['awb'])->first();

        if (!$shipment) {
            Log::warning('Shipment not found for webhook', ['awb' => $tracking['awb']]);
            return;
        }

        $oldStatus = $shipment->status;
        $newStatus = $this->mapToShipmentStatus($tracking['status']);

        // Update shipment
        $updateData = [
            'status' => $newStatus,
        ];

        // Update specific timestamps based on status
        switch ($newStatus) {
            case Shipment::STATUS_PICKED_UP:
                $updateData['picked_up_at'] = $tracking['timestamp'] ?? now();
                break;
            case Shipment::STATUS_OUT_FOR_DELIVERY:
                $updateData['out_for_delivery_at'] = $tracking['timestamp'] ?? now();
                break;
            case Shipment::STATUS_DELIVERED:
                $updateData['delivered_at'] = $tracking['timestamp'] ?? now();
                $updateData['received_by'] = $tracking['received_by'] ?? null;
                break;
            case Shipment::STATUS_RTO_INITIATED:
                $updateData['rto_initiated_at'] = $tracking['timestamp'] ?? now();
                break;
            case Shipment::STATUS_RTO_DELIVERED:
                $updateData['rto_delivered_at'] = $tracking['timestamp'] ?? now();
                break;
        }

        $shipment->update($updateData);

        // Update order status if delivered
        if ($newStatus === Shipment::STATUS_DELIVERED) {
            $shipment->order->update([
                'status' => Order::STATUS_DELIVERED,
                'delivered_at' => $tracking['timestamp'] ?? now(),
            ]);

            $shipment->order->events()->create([
                'event_type' => 'order_delivered',
                'description' => 'Order delivered successfully',
                'metadata' => [
                    'shipment_id' => $shipment->id,
                    'received_by' => $tracking['received_by'] ?? null,
                    'location' => $tracking['location'] ?? null,
                ],
            ]);
        }

        // Log status change event
        if ($oldStatus !== $newStatus) {
            $shipment->order->events()->create([
                'event_type' => 'shipment_status_updated',
                'description' => "Shipment status changed from {$oldStatus} to {$newStatus}",
                'metadata' => [
                    'shipment_id' => $shipment->id,
                    'old_status' => $oldStatus,
                    'new_status' => $newStatus,
                    'location' => $tracking['location'] ?? null,
                    'raw_status' => $tracking['status_description'] ?? null,
                ],
            ]);

            // Notify customer for important status changes
            if (in_array($newStatus, [
                Shipment::STATUS_OUT_FOR_DELIVERY,
                Shipment::STATUS_DELIVERED,
                Shipment::STATUS_RTO_INITIATED,
            ])) {
                $this->notifyCustomer($shipment, $tracking);
            }
        }
    }

    /**
     * Cancel a shipment
     */
    public function cancelShipment(Shipment $shipment): bool
    {
        if (!in_array($shipment->status, [Shipment::STATUS_PENDING, Shipment::STATUS_MANIFESTED])) {
            throw new \Exception('Cannot cancel shipment in current status: ' . $shipment->status);
        }

        $carrier = $this->getCarrier($shipment->courier_code);
        $success = $carrier->cancelShipment($shipment->awb_number);

        if ($success) {
            $shipment->update(['status' => Shipment::STATUS_CANCELLED]);
            
            $shipment->order->events()->create([
                'event_type' => 'shipment_cancelled',
                'description' => 'Shipment cancelled',
                'metadata' => ['shipment_id' => $shipment->id],
            ]);
        }

        return $success;
    }

    /**
     * Check serviceability for a pincode
     */
    public function checkServiceability(string $pincode, string $carrierCode = null): array
    {
        if ($carrierCode) {
            $carrier = $this->getCarrier($carrierCode);
            return $carrier->checkServiceability($pincode);
        }

        // Check all carriers
        $results = [];
        foreach ($this->carriers as $code => $class) {
            try {
                $carrier = app($class);
                $results[$code] = $carrier->checkServiceability($pincode);
            } catch (\Exception $e) {
                $results[$code] = [
                    'serviceable' => false,
                    'error' => $e->getMessage(),
                ];
            }
        }

        return [
            'serviceable' => collect($results)->where('serviceable', true)->isNotEmpty(),
            'carriers' => $results,
        ];
    }

    /**
     * Get nearest warehouse for an order
     */
    public function getNearestWarehouse(Order $order): ?Warehouse
    {
        // First try to find warehouse with matching serviceable pincodes
        $warehouse = Warehouse::where('is_active', true)
            ->whereJsonContains('serviceable_pincodes', $order->shipping_pincode)
            ->first();

        // If not found, return primary warehouse
        if (!$warehouse) {
            $warehouse = Warehouse::where('is_active', true)
                ->where('is_primary', true)
                ->first();
        }

        // If still not found, return any active warehouse
        if (!$warehouse) {
            $warehouse = Warehouse::where('is_active', true)->first();
        }

        return $warehouse;
    }

    /**
     * Calculate total weight of order items
     */
    public function calculateWeight(Order $order): float
    {
        $totalWeight = $order->items->sum(function ($item) {
            // Get weight from product or use default
            $productWeight = $item->product?->weight ?? 100; // Default 100 grams
            return $productWeight * $item->quantity;
        });

        // Convert grams to kg
        return max(0.5, $totalWeight / 1000); // Minimum 0.5 kg
    }

    /**
     * Calculate dimensions for shipping
     */
    public function calculateDimensions(Order $order): array
    {
        // Simplified: Use standard box dimensions
        // In production, implement bin packing algorithm
        $totalItems = $order->items->sum('quantity');

        if ($totalItems <= 2) {
            return ['length' => 20, 'width' => 15, 'height' => 10];
        } elseif ($totalItems <= 5) {
            return ['length' => 30, 'width' => 20, 'height' => 15];
        } else {
            return ['length' => 40, 'width' => 30, 'height' => 20];
        }
    }

    /**
     * Get fallback shipping rates when carrier APIs fail
     */
    private function getFallbackRates(): array
    {
        return [
            [
                'carrier' => 'standard',
                'carrier_name' => 'Standard Shipping',
                'service_type' => 'standard',
                'rate' => 50.00, // Fallback flat rate
                'estimated_days' => 5,
                'currency' => 'INR',
                'is_fallback' => true,
            ],
        ];
    }

    /**
     * Map carrier status to shipment status
     */
    private function mapToShipmentStatus(string $status): string
    {
        $map = [
            'manifested' => Shipment::STATUS_MANIFESTED,
            'picked_up' => Shipment::STATUS_PICKED_UP,
            'in_transit' => Shipment::STATUS_IN_TRANSIT,
            'out_for_delivery' => Shipment::STATUS_OUT_FOR_DELIVERY,
            'delivered' => Shipment::STATUS_DELIVERED,
            'rto_initiated' => Shipment::STATUS_RTO_INITIATED,
            'rto_in_transit' => Shipment::STATUS_RTO_IN_TRANSIT,
            'rto_delivered' => Shipment::STATUS_RTO_DELIVERED,
            'cancelled' => Shipment::STATUS_CANCELLED,
            'pending' => Shipment::STATUS_PENDING,
        ];

        return $map[$status] ?? Shipment::STATUS_PENDING;
    }

    /**
     * Notify customer about shipment status
     */
    private function notifyCustomer(Shipment $shipment, array $tracking): void
    {
        try {
            $order = $shipment->order;
            if ($order->shipping_email) {
                Mail::to($order->shipping_email)->queue(new ShipmentStatusMail($order, $shipment, $tracking));
            }
        } catch (\Exception $e) {
            Log::error('Failed to send shipment status notification', [
                'error' => $e->getMessage(),
                'shipment_id' => $shipment->id,
            ]);
        }
    }
}
