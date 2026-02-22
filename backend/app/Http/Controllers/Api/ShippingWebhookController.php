<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\ShippingService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class ShippingWebhookController extends Controller
{
    protected ShippingService $shippingService;

    public function __construct(ShippingService $shippingService)
    {
        $this->shippingService = $shippingService;
    }

    public function delhivery(Request $request): JsonResponse
    {
        $secret = config('services.shipping.delhivery.webhook_secret');
        if ($secret && $request->header('X-Delhivery-Signature') !== $secret) {
            Log::warning('Delhivery Webhook Signature Mismatch');
        }

        try {
            $this->processWebhook('delhivery', $request->all());
        } catch (\Exception $e) {
            Log::error('Delhivery Webhook Processing Error: ' . $e->getMessage());
        }

        return response()->json(['status' => 'ok']);
    }

    public function shiprocket(Request $request): JsonResponse
    {
        $secret = config('services.shipping.shiprocket.webhook_secret');
        if ($secret && $request->header('X-Shiprocket-Signature') !== $secret) {
            Log::warning('Shiprocket Webhook Signature Mismatch');
        }

        try {
            $this->processWebhook('shiprocket', $request->all());
        } catch (\Exception $e) {
            Log::error('Shiprocket Webhook Processing Error: ' . $e->getMessage());
        }

        return response()->json(['status' => 'ok']);
    }

    protected function processWebhook(string $carrierCode, array $payload): void
    {
        $carrier = $this->shippingService->getCarrier($carrierCode);
        $normalized = $carrier->parseWebhook($payload);
        
        if (empty($normalized['awb'])) return;

        $shipment = \App\Models\Shipment::where('awb_number', $normalized['awb'])->first();
        if (!$shipment) {
            Log::info("Shipment not found for AWB: {$normalized['awb']}");
            return;
        }

        \App\Models\ShipmentEvent::create([
            'shipment_id' => $shipment->id,
            'status' => $normalized['status'],
            'location' => $normalized['location'],
            'carrier_timestamp' => $normalized['timestamp'],
            'raw_data' => $payload,
        ]);

        if (!empty($normalized['status'])) {
            $shipment->update(['status' => $normalized['status']]);
        }
    }
}
