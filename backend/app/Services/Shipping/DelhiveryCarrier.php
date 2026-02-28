<?php
declare(strict_types=1);

namespace App\Services\Shipping;

use App\Contracts\ShippingCarrierInterface;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class DelhiveryCarrier implements ShippingCarrierInterface
{
    private $apiKey;
    private $baseUrl;
    private $sandbox;

    public function __construct()
    {
        $this->apiKey = config('services.shipping.delhivery.api_key', '');
        $this->sandbox = config('services.shipping.delhivery.sandbox', true);
        $this->baseUrl = $this->sandbox 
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
        $weightInGrams = ($params['weight'] ?? 0.5) * 1000;
        $mode = ($params['payment_method'] ?? 'prepaid' === 'cod') ? 'E' : 'S';

        try {
            $response = Http::withHeaders([
                'Authorization' => "Token {$this->apiKey}"
            ])->get("{$this->baseUrl}/api/kinko/v1/invoice/charges/.json", [
                'ss' => 'Delivered',
                'md' => $mode,
                'cgm' => $weightInGrams,
                'o_pin' => $params['pickup_pincode'] ?? config('services.shipping.delhivery.default_pickup_pincode'),
                'd_pin' => $params['delivery_pincode'],
                'pt' => strtoupper($params['payment_method'] ?? 'PRE-PAID'),
                'cod' => $params['cod_amount'] ?? 0
            ]);

            if ($response->successful()) {
                $data = $response->json();
                $charge = $data[0]['total_amount'] ?? 0;
                return [
                    'carrier' => $this->getCode(),
                    'carrier_name' => $this->getName(),
                    'service_type' => 'Express',
                    'rate' => (int) ($charge * 100),
                    'estimated_days' => 4,
                    'currency' => 'INR',
                    'breakdown' => $data[0] ?? []
                ];
            }
        } catch (\Exception $e) {
            Log::error('Delhivery getRate Error: ' . $e->getMessage());
        }

        return [];
    }

    public function createShipment(array $params): array
    {
        try {
            $response = Http::withHeaders([
                'Authorization' => "Token {$this->apiKey}"
            ])->post("{$this->baseUrl}/api/cmu/create.json", [
                'format' => 'json',
                'data' => json_encode([
                    'shipments' => [
                        [
                            'order' => $params['order_id'],
                            'add' => $params['delivery_address']['address'] ?? '',
                            'city' => $params['delivery_address']['city'] ?? '',
                            'state' => $params['delivery_address']['state'] ?? '',
                            'pin' => $params['delivery_address']['pincode'] ?? '',
                            'phone' => $params['delivery_address']['phone'] ?? '',
                            'name' => $params['delivery_address']['name'] ?? '',
                            'payment_mode' => strtoupper($params['payment_method']),
                            'total_amount' => $params['cod_amount'] ?? 0,
                            'weight' => ($params['weight'] ?? 0.5) * 1000,
                        ]
                    ],
                    'pickup_location' => [
                        'name' => $params['pickup_location']['name'] ?? 'Primary'
                    ]
                ])
            ]);

            if ($response->successful()) {
                $data = $response->json();
                if ($data['success'] ?? false) {
                    $pkg = $data['packages'][0] ?? [];
                    return [
                        'awb' => $pkg['waybill'] ?? '',
                        'tracking_url' => "https://www.delhivery.com/track/package/" . ($pkg['waybill'] ?? ''),
                        'label_url' => '',
                        'estimated_delivery_date' => null,
                        'status' => 'manifested',
                        'raw_response' => $data
                    ];
                }
            }
            Log::error('Delhivery Create Shipment Failed: ' . $response->body());
        } catch (\Exception $e) {
            Log::error('Delhivery createShipment Error: ' . $e->getMessage());
        }

        return [];
    }

    public function track(string $awbNumber): array
    {
        try {
            $response = Http::withHeaders([
                'Authorization' => "Token {$this->apiKey}"
            ])->get("{$this->baseUrl}/api/v1/packages/json/", [
                'waybill' => $awbNumber
            ]);

            if ($response->successful()) {
                $data = $response->json();
                $pkg = $data['ShipmentData'][0]['Shipment'] ?? [];
                return [
                    'awb' => $awbNumber,
                    'status' => $pkg['Status']['Status'] ?? 'unknown',
                    'location' => $pkg['Status']['StatusLocation'] ?? null,
                    'timestamp' => $pkg['Status']['StatusDateTime'] ?? null,
                    'scan_history' => $pkg['Scans'] ?? []
                ];
            }
        } catch (\Exception $e) {
            Log::error('Delhivery track Error: ' . $e->getMessage());
        }

        return [];
    }

    public function parseWebhook(array $payload): array
    {
        return [
            'awb' => $payload['waybill'] ?? '',
            'status' => $payload['status'] ?? '',
            'location' => $payload['location'] ?? null,
            'timestamp' => $payload['datetime'] ?? null,
            'scan_history' => []
        ];
    }

    public function cancelShipment(string $awbNumber): bool
    {
        try {
            $response = Http::withHeaders([
                'Authorization' => "Token {$this->apiKey}"
            ])->post("{$this->baseUrl}/api/p/edit", [
                'waybill' => $awbNumber,
                'cancellation' => 'true'
            ]);

            return $response->successful();
        } catch (\Exception $e) {
            Log::error('Delhivery cancelShipment Error: ' . $e->getMessage());
            return false;
        }
    }

    public function checkServiceability(string $pincode): array
    {
        try {
            $response = Http::withHeaders([
                'Authorization' => "Token {$this->apiKey}"
            ])->get("{$this->baseUrl}/c/api/pin-codes/json/", [
                'filter_codes' => $pincode
            ]);

            if ($response->successful()) {
                $data = $response->json();
                $deliveryCodes = $data['delivery_codes'] ?? [];
                $info = $deliveryCodes[0]['postal_code'] ?? null;
                $serviceable = ($info !== null);
                return [
                    'serviceable' => $serviceable,
                    'cod_available' => $serviceable && ($deliveryCodes[0]['is_cod'] ?? '' === 'Y'),
                    'prepaid_available' => $serviceable,
                    'estimated_days' => 5
                ];
            }
        } catch (\Exception $e) {
            Log::error('Delhivery checkServiceability Error: ' . $e->getMessage());
        }

        return ['serviceable' => false];
    }
}
