<?php
declare(strict_types=1);

namespace App\Services\Shipping;

use App\Contracts\ShippingCarrierInterface;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Cache;

class ShiprocketCarrier implements ShippingCarrierInterface
{
    private $baseUrl;
    private $email;
    private $password;

    public function __construct()
    {
        $this->baseUrl = config('services.shiprocket.base_url', 'https://apiv2.shiprocket.in/v1/external');
        $this->email = config('services.shiprocket.email');
        $this->password = config('services.shiprocket.password');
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
     * Authenticate and get token
     */
    public function getToken()
    {
        return Cache::remember('shiprocket_token', 86400, function () {
            if (!$this->email || !$this->password) {
                Log::warning('Shiprocket credentials not configured.');
                return null;
            }

            $response = Http::post("{$this->baseUrl}/auth/login", [
                'email' => $this->email,
                'password' => $this->password,
            ]);

            if ($response->successful()) {
                return $response->json()['token'];
            }

            Log::error('Shiprocket Login Failed: ' . $response->body());
            return null;
        });
    }

    public function getRate(array $params): array
    {
        $token = $this->getToken();
        if (!$token) return [];

        try {
            $response = Http::withToken($token)->get("{$this->baseUrl}/courier/serviceability", [
                'pickup_postcode' => $params['pickup_pincode'],
                'delivery_postcode' => $params['delivery_pincode'],
                'weight' => $params['weight'],
                'cod' => ($params['payment_method'] === 'cod') ? 1 : 0,
            ]);

            if (!$response->successful()) {
                return [];
            }

            $data = $response->json();
            $recommendation = $data['data']['available_courier_companies'][0] ?? null;

            if (!$recommendation) return [];

            return [
                'carrier' => $this->getCode(),
                'carrier_name' => $this->getName(),
                'service_type' => $recommendation['courier_name'],
                'rate' => (int) ($recommendation['rate'] * 100),
                'estimated_days' => isset($recommendation['etd_hours']) ? (int) ($recommendation['etd_hours'] / 24) : null,
                'currency' => 'INR',
                'breakdown' => $recommendation
            ];
        } catch (\Exception $e) {
            Log::error('Shiprocket getRate Error: ' . $e->getMessage());
            return [];
        }
    }

    public function createShipment(array $params): array
    {
        $token = $this->getToken();
        if (!$token) return [];

        try {
            $response = Http::withToken($token)->post("{$this->baseUrl}/orders/create/adhoc", $params);

            if ($response->successful()) {
                $data = $response->json();
                return [
                    'awb' => $data['awb_code'] ?? '',
                    'tracking_url' => isset($data['awb_code']) ? "https://shiprocket.co/tracking/" . $data['awb_code'] : '',
                    'label_url' => $data['label_url'] ?? '',
                    'estimated_delivery_date' => $data['etd'] ?? null,
                    'status' => 'manifested',
                    'raw_response' => $data
                ];
            }

            Log::error('Shiprocket Create Order Failed: ' . $response->body());
            return [];
        } catch (\Exception $e) {
            Log::error('Shiprocket createShipment Error: ' . $e->getMessage());
            return [];
        }
    }

    public function track(string $awbNumber): array
    {
        $token = $this->getToken();
        if (!$token) return [];

        try {
            $response = Http::withToken($token)->get("{$this->baseUrl}/courier/track/awb/{$awbNumber}");

            if ($response->successful()) {
                $data = $response->json();
                $tracking = $data['tracking_data'] ?? [];
                return [
                    'awb' => $awbNumber,
                    'status' => $tracking['shipment_status'] ?? 'unknown',
                    'location' => $tracking['last_location'] ?? null,
                    'timestamp' => $tracking['updated_at'] ?? null,
                    'scan_history' => $tracking['scans'] ?? []
                ];
            }

            return [];
        } catch (\Exception $e) {
            Log::error('Shiprocket track Error: ' . $e->getMessage());
            return [];
        }
    }

    public function parseWebhook(array $payload): array
    {
        return [
            'awb' => $payload['awb'] ?? ($payload['awb_code'] ?? ''),
            'status' => $payload['current_status'] ?? ($payload['status'] ?? ''),
            'location' => $payload['location'] ?? null,
            'timestamp' => $payload['timestamp'] ?? null,
            'scan_history' => $payload['scans'] ?? []
        ];
    }

    public function cancelShipment(string $awbNumber): bool
    {
        $token = $this->getToken();
        if (!$token) return false;

        try {
            $response = Http::withToken($token)->post("{$this->baseUrl}/orders/cancel/adhoc", [
                'awbs' => [$awbNumber]
            ]);

            return $response->successful();
        } catch (\Exception $e) {
            Log::error('Shiprocket cancelShipment Error: ' . $e->getMessage());
            return false;
        }
    }

    public function checkServiceability(string $pincode): array
    {
        $token = $this->getToken();
        if (!$token) return ['serviceable' => false];

        try {
            $response = Http::withToken($token)->get("{$this->baseUrl}/courier/serviceability", [
                'pickup_postcode' => config('services.shiprocket.default_pickup_pincode', '110001'),
                'delivery_postcode' => $pincode,
                'weight' => 0.5,
                'cod' => 1,
            ]);

            if ($response->successful()) {
                $data = $response->json();
                $available = !empty($data['data']['available_courier_companies']);
                return [
                    'serviceable' => $available,
                    'cod_available' => $available,
                    'prepaid_available' => $available,
                    'estimated_days' => 5
                ];
            }

            return ['serviceable' => false, 'cod_available' => false, 'prepaid_available' => false];
        } catch (\Exception $e) {
            Log::error('Shiprocket checkServiceability Error: ' . $e->getMessage());
            return ['serviceable' => false];
        }
    }

    /**
     * Backward compatibility for legacy controllers
     */
    public function validateCredentials(string $email, string $password): bool
    {
        $response = Http::post("{$this->baseUrl}/auth/login", [
            'email' => $email,
            'password' => $password,
        ]);

        return $response->successful();
    }
}
