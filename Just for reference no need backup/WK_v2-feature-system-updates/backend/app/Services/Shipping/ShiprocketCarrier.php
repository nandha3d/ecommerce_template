<?php

namespace App\Services\Shipping;

use App\Contracts\ShippingCarrierInterface;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

/**
 * Shiprocket Carrier Implementation
 * 
 * Integration with Shiprocket aggregator for multi-carrier shipping.
 * API Documentation: https://apidocs.shiprocket.in/
 */
class ShiprocketCarrier implements ShippingCarrierInterface
{
    private ?string $token = null;
    private string $baseUrl = 'https://apiv2.shiprocket.in/v1/external';

    public function __construct()
    {
        $this->authenticate();
    }

    public function getName(): string
    {
        return 'Shiprocket';
    }

    public function getCode(): string
    {
        return 'shiprocket';
    }

    /**
     * Authenticate with Shiprocket API
     */
    private function authenticate(): void
    {
        try {
            $email = config('services.shipping.shiprocket.email');
            $password = config('services.shipping.shiprocket.password');

            if (!$email || !$password) {
                Log::warning('Shiprocket credentials not configured');
                return;
            }

            $response = Http::post("{$this->baseUrl}/auth/login", [
                'email' => $email,
                'password' => $password,
            ]);

            if ($response->successful()) {
                $this->token = $response->json('token');
            } else {
                Log::error('Shiprocket authentication failed', [
                    'status' => $response->status(),
                    'body' => $response->body(),
                ]);
            }
        } catch (\Exception $e) {
            Log::error('Shiprocket authentication error', ['error' => $e->getMessage()]);
        }
    }

    public function getRate(array $params): array
    {
        if (!$this->token) {
            throw new \Exception('Shiprocket not authenticated');
        }

        try {
            $response = Http::withToken($this->token)
                ->get("{$this->baseUrl}/courier/serviceability/", [
                    'pickup_postcode' => $params['pickup_pincode'],
                    'delivery_postcode' => $params['delivery_pincode'],
                    'weight' => $params['weight'],
                    'cod' => ($params['payment_method'] ?? 'prepaid') === 'cod' ? 1 : 0,
                ]);

            if (!$response->successful()) {
                throw new \Exception('Failed to fetch Shiprocket rates: ' . $response->body());
            }

            $data = $response->json();
            $availableCouriers = $data['data']['available_courier_companies'] ?? [];

            if (empty($availableCouriers)) {
                throw new \Exception('No courier available for this route');
            }

            // Get the cheapest option
            $cheapest = collect($availableCouriers)->sortBy('rate')->first();

            return [
                'carrier' => $this->getCode(),
                'carrier_name' => $this->getName() . ' - ' . ($cheapest['courier_name'] ?? 'Standard'),
                'service_type' => 'standard',
                'rate' => (float) ($cheapest['rate'] ?? 0),
                'estimated_days' => (int) ($cheapest['etd'] ?? 5),
                'currency' => 'INR',
                'courier_company_id' => $cheapest['courier_company_id'] ?? null,
                'available_couriers' => array_map(function ($courier) {
                    return [
                        'id' => $courier['courier_company_id'],
                        'name' => $courier['courier_name'],
                        'rate' => $courier['rate'],
                        'etd' => $courier['etd'],
                    ];
                }, $availableCouriers),
            ];
        } catch (\Exception $e) {
            Log::error('Shiprocket rate calculation error', [
                'error' => $e->getMessage(),
                'params' => $params,
            ]);
            throw $e;
        }
    }

    public function createShipment(array $params): array
    {
        if (!$this->token) {
            throw new \Exception('Shiprocket not authenticated');
        }

        $pickupLocation = $params['pickup_location'];
        $deliveryAddress = $params['delivery_address'];
        $items = $params['items'] ?? [];

        // First, create an order in Shiprocket
        $orderData = [
            'order_id' => $params['order_id'],
            'order_date' => now()->format('Y-m-d H:i:s'),
            'pickup_location' => $pickupLocation->name,
            'billing_customer_name' => $deliveryAddress['name'],
            'billing_last_name' => '',
            'billing_address' => $deliveryAddress['address_line1'],
            'billing_address_2' => $deliveryAddress['address_line2'] ?? '',
            'billing_city' => $deliveryAddress['city'],
            'billing_pincode' => $deliveryAddress['pincode'],
            'billing_state' => $deliveryAddress['state'],
            'billing_country' => 'India',
            'billing_email' => $deliveryAddress['email'] ?? '',
            'billing_phone' => $deliveryAddress['phone'],
            'shipping_is_billing' => true,
            'order_items' => $this->formatOrderItems($items),
            'payment_method' => $params['payment_method'] === 'cod' ? 'COD' : 'Prepaid',
            'sub_total' => $params['total_amount'] ?? 0,
            'length' => $params['dimensions']['length'] ?? 30,
            'breadth' => $params['dimensions']['width'] ?? 20,
            'height' => $params['dimensions']['height'] ?? 15,
            'weight' => $params['weight'] ?? 0.5,
        ];

        try {
            // Create order
            $orderResponse = Http::withToken($this->token)
                ->post("{$this->baseUrl}/orders/create/adhoc", $orderData);

            if (!$orderResponse->successful()) {
                throw new \Exception('Failed to create Shiprocket order: ' . $orderResponse->body());
            }

            $orderResult = $orderResponse->json();
            $shipmentId = $orderResult['shipment_id'] ?? null;

            if (!$shipmentId) {
                throw new \Exception('No shipment ID returned from Shiprocket');
            }

            // Generate AWB
            $awbResponse = Http::withToken($this->token)
                ->post("{$this->baseUrl}/courier/assign/awb", [
                    'shipment_id' => $shipmentId,
                    'courier_id' => $params['courier_company_id'] ?? null,
                ]);

            if (!$awbResponse->successful()) {
                throw new \Exception('Failed to generate Shiprocket AWB: ' . $awbResponse->body());
            }

            $awbResult = $awbResponse->json();
            $awb = $awbResult['response']['data']['awb_code'] ?? null;

            return [
                'awb' => $awb,
                'tracking_url' => "https://shiprocket.co/tracking/{$awb}",
                'label_url' => $awbResult['response']['data']['label_url'] ?? null,
                'estimated_delivery_date' => now()->addDays($params['estimated_days'] ?? 5)->format('Y-m-d'),
                'status' => 'pending',
                'shipment_id' => $shipmentId,
                'raw_response' => [
                    'order' => $orderResult,
                    'awb' => $awbResult,
                ],
            ];
        } catch (\Exception $e) {
            Log::error('Shiprocket shipment creation error', [
                'error' => $e->getMessage(),
                'order_id' => $params['order_id'],
            ]);
            throw $e;
        }
    }

    public function track(string $awbNumber): array
    {
        if (!$this->token) {
            throw new \Exception('Shiprocket not authenticated');
        }

        try {
            $response = Http::withToken($this->token)
                ->get("{$this->baseUrl}/courier/track/awb/{$awbNumber}");

            if (!$response->successful()) {
                throw new \Exception('Failed to track Shiprocket shipment: ' . $response->body());
            }

            $data = $response->json();
            $tracking = $data['tracking_data'] ?? [];
            $currentStatus = $tracking['shipment_track'][0] ?? [];
            $activities = $tracking['shipment_track_activities'] ?? [];

            return [
                'awb' => $awbNumber,
                'status' => $this->mapStatus($currentStatus['current_status'] ?? ''),
                'status_description' => $currentStatus['current_status'] ?? 'Pending',
                'location' => $currentStatus['current_status_location'] ?? null,
                'timestamp' => $currentStatus['date'] ?? null,
                'expected_delivery' => $tracking['etd'] ?? null,
                'scan_history' => array_map(function ($activity) {
                    return [
                        'status' => $activity['activity'] ?? '',
                        'location' => $activity['location'] ?? '',
                        'timestamp' => $activity['date'] ?? '',
                    ];
                }, $activities),
            ];
        } catch (\Exception $e) {
            Log::error('Shiprocket tracking error', [
                'error' => $e->getMessage(),
                'awb' => $awbNumber,
            ]);
            throw $e;
        }
    }

    public function parseWebhook(array $payload): array
    {
        return [
            'awb' => $payload['awb'] ?? null,
            'status' => $this->mapStatus($payload['current_status'] ?? ''),
            'status_description' => $payload['current_status'] ?? '',
            'location' => $payload['scans'][0]['location'] ?? null,
            'timestamp' => $payload['scans'][0]['date'] ?? now()->toIso8601String(),
            'raw_payload' => $payload,
        ];
    }

    public function cancelShipment(string $awbNumber): bool
    {
        if (!$this->token) {
            return false;
        }

        try {
            $response = Http::withToken($this->token)
                ->post("{$this->baseUrl}/orders/cancel", [
                    'awbs' => [$awbNumber],
                ]);

            return $response->successful();
        } catch (\Exception $e) {
            Log::error('Shiprocket cancellation error', [
                'error' => $e->getMessage(),
                'awb' => $awbNumber,
            ]);
            return false;
        }
    }

    public function checkServiceability(string $pincode): array
    {
        if (!$this->token) {
            return [
                'serviceable' => false,
                'cod_available' => false,
                'prepaid_available' => false,
                'estimated_days' => null,
            ];
        }

        try {
            // Use a default pickup pincode for serviceability check
            $pickupPincode = config('services.shipping.default_pickup_pincode', '110001');
            
            $response = Http::withToken($this->token)
                ->get("{$this->baseUrl}/courier/serviceability/", [
                    'pickup_postcode' => $pickupPincode,
                    'delivery_postcode' => $pincode,
                    'weight' => 0.5,
                    'cod' => 0,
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
            $couriers = $data['data']['available_courier_companies'] ?? [];
            $hasCod = collect($couriers)->where('cod', 1)->isNotEmpty();

            return [
                'serviceable' => !empty($couriers),
                'cod_available' => $hasCod,
                'prepaid_available' => !empty($couriers),
                'estimated_days' => !empty($couriers) ? (int) ($couriers[0]['etd'] ?? 5) : null,
            ];
        } catch (\Exception $e) {
            Log::error('Shiprocket serviceability check error', [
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

    private function mapStatus(string $status): string
    {
        $statusMap = [
            'awb assigned' => 'manifested',
            'pickup scheduled' => 'manifested',
            'picked up' => 'picked_up',
            'in transit' => 'in_transit',
            'out for delivery' => 'out_for_delivery',
            'delivered' => 'delivered',
            'rto initiated' => 'rto_initiated',
            'rto in transit' => 'rto_in_transit',
            'rto delivered' => 'rto_delivered',
            'cancelled' => 'cancelled',
        ];

        $normalizedStatus = strtolower(trim($status));
        
        foreach ($statusMap as $key => $value) {
            if (stripos($normalizedStatus, $key) !== false) {
                return $value;
            }
        }

        return 'pending';
    }

    private function formatOrderItems(array $items): array
    {
        if (empty($items)) {
            return [[
                'name' => 'Wafer Product',
                'sku' => 'WK-DEFAULT',
                'units' => 1,
                'selling_price' => 100,
            ]];
        }

        return array_map(function ($item) {
            return [
                'name' => $item['name'] ?? 'Product',
                'sku' => $item['sku'] ?? 'WK-' . ($item['product_id'] ?? 'DEFAULT'),
                'units' => $item['quantity'] ?? 1,
                'selling_price' => $item['price'] ?? 100,
            ];
        }, $items);
    }
}
