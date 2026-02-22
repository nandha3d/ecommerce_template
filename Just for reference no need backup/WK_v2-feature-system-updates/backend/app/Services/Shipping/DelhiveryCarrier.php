<?php

namespace App\Services\Shipping;

use App\Contracts\ShippingCarrierInterface;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

/**
 * Delhivery Carrier Implementation
 * 
 * Integration with Delhivery courier services for shipping operations.
 * API Documentation: https://dlv-api.delhivery.com/documentation/
 */
class DelhiveryCarrier implements ShippingCarrierInterface
{
    private string $apiKey;
    private string $baseUrl;
    private bool $sandboxMode;

    public function __construct()
    {
        $this->apiKey = config('services.shipping.delhivery.api_key', '');
        $this->sandboxMode = config('services.shipping.delhivery.sandbox', true);
        $this->baseUrl = $this->sandboxMode 
            ? 'https://staging-express.delhivery.com'
            : 'https://track.delhivery.com';
    }

    public function getName(): string
    {
        return 'Delhivery';
    }

    public function getCode(): string
    {
        return 'delhivery';
    }

    public function getRate(array $params): array
    {
        try {
            $response = Http::withHeaders([
                'Authorization' => "Token {$this->apiKey}",
                'Content-Type' => 'application/json',
            ])->get("{$this->baseUrl}/api/kinko/v1/invoice/charges/.json", [
                'ss' => 'Delivered',
                'md' => ($params['payment_method'] ?? 'prepaid') === 'cod' ? 'E' : 'S', // E = Express/COD, S = Surface
                'cgm' => $params['weight'] * 1000, // Convert kg to grams
                'o_pin' => $params['pickup_pincode'],
                'd_pin' => $params['delivery_pincode'],
                'pt' => ($params['payment_method'] ?? 'prepaid') === 'cod' ? 'COD' : 'Pre-paid',
                'cod' => $params['cod_amount'] ?? 0,
            ]);

            if (!$response->successful()) {
                Log::error('Delhivery rate fetch failed', [
                    'status' => $response->status(),
                    'body' => $response->body(),
                ]);
                throw new \Exception('Failed to fetch Delhivery rates: ' . $response->body());
            }

            $data = $response->json();
            
            // Delhivery returns an array of rate options
            $rateData = is_array($data) && isset($data[0]) ? $data[0] : $data;

            return [
                'carrier' => $this->getCode(),
                'carrier_name' => $this->getName(),
                'service_type' => 'surface',
                'rate' => (float) ($rateData['total_amount'] ?? 0),
                'estimated_days' => $this->getEstimatedDays($params['delivery_pincode']),
                'currency' => 'INR',
                'breakdown' => [
                    'freight_charge' => $rateData['freight_charge'] ?? 0,
                    'cod_charge' => $rateData['cod_charge'] ?? 0,
                    'fuel_surcharge' => $rateData['fuel_surcharge'] ?? 0,
                    'handling_charge' => $rateData['handling_charge'] ?? 0,
                    'gst' => $rateData['gst'] ?? 0,
                ],
            ];
        } catch (\Exception $e) {
            Log::error('Delhivery rate calculation error', [
                'error' => $e->getMessage(),
                'params' => $params,
            ]);
            throw $e;
        }
    }

    public function createShipment(array $params): array
    {
        $pickupLocation = $params['pickup_location'];
        $deliveryAddress = $params['delivery_address'];

        $shipmentData = [
            'shipments' => [[
                'name' => $deliveryAddress['name'],
                'add' => $deliveryAddress['address_line1'] . ' ' . ($deliveryAddress['address_line2'] ?? ''),
                'pin' => $deliveryAddress['pincode'],
                'city' => $deliveryAddress['city'],
                'state' => $deliveryAddress['state'],
                'country' => 'India',
                'phone' => $deliveryAddress['phone'],
                'order' => $params['order_id'],
                'payment_mode' => $params['payment_method'] === 'cod' ? 'COD' : 'Prepaid',
                'total_amount' => $params['total_amount'] ?? 0,
                'cod_amount' => $params['cod_amount'] ?? 0,
                'weight' => ($params['weight'] ?? 0.5) * 1000, // Convert to grams
                'shipment_width' => $params['dimensions']['width'] ?? 20,
                'shipment_height' => $params['dimensions']['height'] ?? 15,
                'shipment_length' => $params['dimensions']['length'] ?? 30,
                'seller_name' => config('app.name', 'WaferKings'),
                'seller_add' => $pickupLocation->address,
                'seller_pin' => $pickupLocation->pincode,
                'seller_phone' => $pickupLocation->phone,
                'products_desc' => $this->formatProductsDescription($params['items'] ?? []),
                'return_name' => $pickupLocation->contact_person ?? config('app.name'),
                'return_add' => $pickupLocation->address,
                'return_pin' => $pickupLocation->pincode,
                'return_phone' => $pickupLocation->phone,
                'return_city' => $pickupLocation->city,
                'return_state' => $pickupLocation->state,
                'return_country' => 'India',
            ]],
            'pickup_location' => [
                'name' => $pickupLocation->code,
                'add' => $pickupLocation->address,
                'city' => $pickupLocation->city,
                'pin_code' => $pickupLocation->pincode,
                'country' => 'India',
                'phone' => $pickupLocation->phone,
            ],
        ];

        try {
            $response = Http::withHeaders([
                'Authorization' => "Token {$this->apiKey}",
                'Content-Type' => 'application/json',
            ])->post("{$this->baseUrl}/api/cmu/create.json", [
                'format' => 'json',
                'data' => json_encode($shipmentData),
            ]);

            if (!$response->successful()) {
                Log::error('Delhivery shipment creation failed', [
                    'status' => $response->status(),
                    'body' => $response->body(),
                    'request' => $shipmentData,
                ]);
                throw new \Exception('Failed to create Delhivery shipment: ' . $response->body());
            }

            $data = $response->json();
            
            // Check for errors in response
            if (isset($data['rmk']) && stripos($data['rmk'], 'error') !== false) {
                throw new \Exception('Delhivery API error: ' . $data['rmk']);
            }

            $awb = $data['packages'][0]['waybill'] ?? null;
            
            if (!$awb) {
                throw new \Exception('No AWB number returned from Delhivery');
            }

            return [
                'awb' => $awb,
                'tracking_url' => "https://www.delhivery.com/track/package/{$awb}",
                'label_url' => "{$this->baseUrl}/api/p/packing_slip?wbns={$awb}",
                'estimated_delivery_date' => now()->addDays($this->getEstimatedDays($deliveryAddress['pincode']))->format('Y-m-d'),
                'status' => 'pending',
                'raw_response' => $data,
            ];
        } catch (\Exception $e) {
            Log::error('Delhivery shipment creation error', [
                'error' => $e->getMessage(),
                'order_id' => $params['order_id'],
            ]);
            throw $e;
        }
    }

    public function track(string $awbNumber): array
    {
        try {
            $response = Http::withHeaders([
                'Authorization' => "Token {$this->apiKey}",
            ])->get("{$this->baseUrl}/api/v1/packages/json/", [
                'waybill' => $awbNumber,
            ]);

            if (!$response->successful()) {
                throw new \Exception('Failed to track Delhivery shipment: ' . $response->body());
            }

            $data = $response->json();
            $shipment = $data['ShipmentData'][0] ?? null;

            if (!$shipment) {
                throw new \Exception('Shipment not found in Delhivery');
            }

            $status = $shipment['Shipment']['Status'] ?? [];
            $scans = $shipment['Shipment']['Scans'] ?? [];

            return [
                'awb' => $awbNumber,
                'status' => $this->mapStatus($status['Status'] ?? 'Pending'),
                'status_description' => $status['Status'] ?? 'Pending',
                'location' => $status['StatusLocation'] ?? null,
                'timestamp' => $status['StatusDateTime'] ?? null,
                'expected_delivery' => $shipment['Shipment']['DestRecieveDate'] ?? null,
                'scan_history' => array_map(function ($scan) {
                    return [
                        'status' => $scan['ScanDetail']['Scan'] ?? '',
                        'location' => $scan['ScanDetail']['ScannedLocation'] ?? '',
                        'timestamp' => $scan['ScanDetail']['ScanDateTime'] ?? '',
                        'instructions' => $scan['ScanDetail']['Instructions'] ?? '',
                    ];
                }, $scans),
            ];
        } catch (\Exception $e) {
            Log::error('Delhivery tracking error', [
                'error' => $e->getMessage(),
                'awb' => $awbNumber,
            ]);
            throw $e;
        }
    }

    public function parseWebhook(array $payload): array
    {
        return [
            'awb' => $payload['waybill'] ?? $payload['Waybill'] ?? null,
            'status' => $this->mapStatus($payload['status'] ?? $payload['Status'] ?? ''),
            'status_description' => $payload['status'] ?? $payload['Status'] ?? '',
            'location' => $payload['location'] ?? $payload['Location'] ?? null,
            'timestamp' => $payload['timestamp'] ?? $payload['StatusDateTime'] ?? now()->toIso8601String(),
            'received_by' => $payload['received_by'] ?? null,
            'raw_payload' => $payload,
        ];
    }

    public function cancelShipment(string $awbNumber): bool
    {
        try {
            $response = Http::withHeaders([
                'Authorization' => "Token {$this->apiKey}",
                'Content-Type' => 'application/json',
            ])->post("{$this->baseUrl}/api/p/edit", [
                'waybill' => $awbNumber,
                'cancellation' => 'true',
            ]);

            if (!$response->successful()) {
                Log::error('Delhivery cancellation failed', [
                    'status' => $response->status(),
                    'body' => $response->body(),
                    'awb' => $awbNumber,
                ]);
                return false;
            }

            return true;
        } catch (\Exception $e) {
            Log::error('Delhivery cancellation error', [
                'error' => $e->getMessage(),
                'awb' => $awbNumber,
            ]);
            return false;
        }
    }

    public function checkServiceability(string $pincode): array
    {
        try {
            $response = Http::withHeaders([
                'Authorization' => "Token {$this->apiKey}",
            ])->get("{$this->baseUrl}/c/api/pin-codes/json/", [
                'filter_codes' => $pincode,
            ]);

            if (!$response->successful()) {
                return [
                    'serviceable' => false,
                    'cod_available' => false,
                    'prepaid_available' => false,
                    'estimated_days' => null,
                ];
            }

            $data = $response->json();
            $deliveryCode = $data['delivery_codes'][0] ?? null;

            if (!$deliveryCode) {
                return [
                    'serviceable' => false,
                    'cod_available' => false,
                    'prepaid_available' => false,
                    'estimated_days' => null,
                ];
            }

            $postalCode = $deliveryCode['postal_code'] ?? [];

            return [
                'serviceable' => ($postalCode['pre_paid'] ?? 'N') === 'Y',
                'cod_available' => ($postalCode['cod'] ?? 'N') === 'Y',
                'prepaid_available' => ($postalCode['pre_paid'] ?? 'N') === 'Y',
                'estimated_days' => $this->getEstimatedDays($pincode),
                'district' => $postalCode['district'] ?? null,
                'state' => $postalCode['state_code'] ?? null,
            ];
        } catch (\Exception $e) {
            Log::error('Delhivery serviceability check error', [
                'error' => $e->getMessage(),
                'pincode' => $pincode,
            ]);
            return [
                'serviceable' => false,
                'cod_available' => false,
                'prepaid_available' => false,
                'estimated_days' => null,
            ];
        }
    }

    /**
     * Map Delhivery status to normalized status
     */
    private function mapStatus(string $status): string
    {
        $statusMap = [
            'manifested' => 'manifested',
            'dispatched' => 'picked_up',
            'in transit' => 'in_transit',
            'reached at destination' => 'in_transit',
            'out for delivery' => 'out_for_delivery',
            'delivered' => 'delivered',
            'rto initiated' => 'rto_initiated',
            'rto in transit' => 'rto_in_transit',
            'rto delivered' => 'rto_delivered',
            'cancelled' => 'cancelled',
            'pending' => 'pending',
            'picked up' => 'picked_up',
        ];

        $normalizedStatus = strtolower(trim($status));
        
        foreach ($statusMap as $key => $value) {
            if (stripos($normalizedStatus, $key) !== false) {
                return $value;
            }
        }

        return 'pending';
    }

    /**
     * Get estimated delivery days based on zone
     */
    private function getEstimatedDays(string $pincode): int
    {
        // Zone-based estimation (simplified)
        // In production, use actual zone mapping from carrier
        $firstDigit = substr($pincode, 0, 1);
        
        // Metro cities typically have faster delivery
        $metroPincodes = ['11', '40', '56', '60', '70', '50']; // Delhi, Mumbai, Bangalore, Chennai, Kolkata, Hyderabad
        $pinPrefix = substr($pincode, 0, 2);
        
        if (in_array($pinPrefix, $metroPincodes)) {
            return 3; // 3 days for metros
        }
        
        // Tier 2 cities
        if (in_array($firstDigit, ['1', '2', '3', '4', '5', '6'])) {
            return 5; // 5 days for tier 2
        }
        
        // Remote areas
        return 7; // 7 days for remote
    }

    /**
     * Format products description for shipping label
     */
    private function formatProductsDescription(array $items): string
    {
        if (empty($items)) {
            return 'Wafer products';
        }

        $descriptions = array_map(function ($item) {
            return ($item['name'] ?? 'Product') . ' x' . ($item['quantity'] ?? 1);
        }, $items);

        return implode(', ', $descriptions);
    }
}
