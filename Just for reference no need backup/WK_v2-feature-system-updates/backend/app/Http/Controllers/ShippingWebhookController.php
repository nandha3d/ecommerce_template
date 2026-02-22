<?php

namespace App\Http\Controllers;

use App\Models\Shipment;
use App\Models\Order;
use App\Mail\ShipmentStatusMail;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class ShippingWebhookController extends Controller
{
    /**
     * Handle Delhivery webhook
     * POST /api/webhook/shipping/delhivery
     */
    public function delhivery(Request $request): JsonResponse
    {
        Log::info('Delhivery webhook received', $request->all());

        try {
            $payload = $request->all();

            // Validate webhook (Delhivery sends a token in headers)
            $token = $request->header('X-Delhivery-Token');
            if ($token && $token !== config('services.delhivery.webhook_token')) {
                Log::warning('Invalid Delhivery webhook token');
                return response()->json(['error' => 'Invalid token'], 401);
            }

            $awbNumber = $payload['waybill'] ?? $payload['Waybill'] ?? null;
            $status = $payload['Status'] ?? $payload['status'] ?? null;
            $location = $payload['Location'] ?? $payload['location'] ?? null;
            $timestamp = $payload['StatusDateTime'] ?? $payload['timestamp'] ?? now();

            if (!$awbNumber || !$status) {
                return response()->json(['error' => 'Missing required fields'], 400);
            }

            $shipment = Shipment::where('tracking_number', $awbNumber)
                ->where('carrier', 'delhivery')
                ->first();

            if (!$shipment) {
                Log::warning('Shipment not found for Delhivery webhook', ['awb' => $awbNumber]);
                return response()->json(['error' => 'Shipment not found'], 404);
            }

            $mappedStatus = $this->mapDelhiveryStatus($status);

            $this->updateShipmentStatus($shipment, $mappedStatus, $location, $timestamp, $payload);

            return response()->json(['success' => true]);
        } catch (\Exception $e) {
            Log::error('Delhivery webhook error', [
                'error' => $e->getMessage(),
                'payload' => $request->all(),
            ]);

            return response()->json(['error' => 'Processing failed'], 500);
        }
    }

    /**
     * Handle Shiprocket webhook
     * POST /api/webhook/shipping/shiprocket
     */
    public function shiprocket(Request $request): JsonResponse
    {
        Log::info('Shiprocket webhook received', $request->all());

        try {
            $payload = $request->all();

            // Validate webhook signature
            $signature = $request->header('X-Shiprocket-Signature');
            if ($signature) {
                $expectedSignature = hash_hmac('sha256', $request->getContent(), config('services.shiprocket.webhook_secret'));
                if (!hash_equals($expectedSignature, $signature)) {
                    Log::warning('Invalid Shiprocket webhook signature');
                    return response()->json(['error' => 'Invalid signature'], 401);
                }
            }

            $awbNumber = $payload['awb_code'] ?? $payload['awb'] ?? null;
            $status = $payload['current_status'] ?? $payload['status'] ?? null;
            $location = $payload['current_location'] ?? null;
            $timestamp = $payload['status_date'] ?? $payload['timestamp'] ?? now();

            if (!$awbNumber || !$status) {
                return response()->json(['error' => 'Missing required fields'], 400);
            }

            $shipment = Shipment::where('tracking_number', $awbNumber)
                ->where('carrier', 'shiprocket')
                ->first();

            if (!$shipment) {
                Log::warning('Shipment not found for Shiprocket webhook', ['awb' => $awbNumber]);
                return response()->json(['error' => 'Shipment not found'], 404);
            }

            $mappedStatus = $this->mapShiprocketStatus($status);

            $this->updateShipmentStatus($shipment, $mappedStatus, $location, $timestamp, $payload);

            return response()->json(['success' => true]);
        } catch (\Exception $e) {
            Log::error('Shiprocket webhook error', [
                'error' => $e->getMessage(),
                'payload' => $request->all(),
            ]);

            return response()->json(['error' => 'Processing failed'], 500);
        }
    }

    /**
     * Update shipment status and trigger notifications
     */
    private function updateShipmentStatus(
        Shipment $shipment,
        string $status,
        ?string $location,
        $timestamp,
        array $metadata
    ): void {
        $oldStatus = $shipment->status;

        // Update shipment
        $shipment->update([
            'status' => $status,
            'current_location' => $location,
            'delivered_at' => $status === 'delivered' ? $timestamp : $shipment->delivered_at,
            'picked_up_at' => $status === 'picked_up' && !$shipment->picked_up_at ? $timestamp : $shipment->picked_up_at,
        ]);

        // Create shipment event
        $shipment->events()->create([
            'status' => $status,
            'location' => $location,
            'description' => $this->getStatusDescription($status),
            'metadata' => $metadata,
            'occurred_at' => $timestamp,
        ]);

        // Update order status if needed
        $order = $shipment->order;
        
        if ($status === 'delivered' && $order->status !== 'delivered') {
            $order->update([
                'status' => 'delivered',
                'delivered_at' => $timestamp,
            ]);

            $order->events()->create([
                'event_type' => 'order_delivered',
                'description' => 'Order has been delivered',
                'metadata' => ['shipment_id' => $shipment->id],
            ]);
        } elseif ($status === 'out_for_delivery' && $order->status === 'shipped') {
            $order->events()->create([
                'event_type' => 'shipment_out_for_delivery',
                'description' => 'Package is out for delivery',
                'metadata' => ['shipment_id' => $shipment->id],
            ]);
        }

        // Send notification email for important status changes
        if ($this->shouldNotifyCustomer($status, $oldStatus)) {
            try {
                Mail::to($order->user->email)->queue(
                    new ShipmentStatusMail($order, $shipment)
                );
            } catch (\Exception $e) {
                Log::error('Failed to send shipment status email', [
                    'order_id' => $order->id,
                    'error' => $e->getMessage(),
                ]);
            }
        }
    }

    /**
     * Map Delhivery status to internal status
     */
    private function mapDelhiveryStatus(string $status): string
    {
        $status = strtolower($status);

        return match (true) {
            str_contains($status, 'picked') => 'picked_up',
            str_contains($status, 'manifested') => 'picked_up',
            str_contains($status, 'in transit') => 'in_transit',
            str_contains($status, 'reached') => 'in_transit',
            str_contains($status, 'out for delivery') => 'out_for_delivery',
            str_contains($status, 'delivered') => 'delivered',
            str_contains($status, 'undelivered') => 'failed_delivery',
            str_contains($status, 'rto') => 'returned',
            str_contains($status, 'returned') => 'returned',
            str_contains($status, 'cancelled') => 'cancelled',
            default => 'in_transit',
        };
    }

    /**
     * Map Shiprocket status to internal status
     */
    private function mapShiprocketStatus(string $status): string
    {
        $statusMap = [
            'AWB Assigned' => 'pending_pickup',
            'Pickup Scheduled' => 'pending_pickup',
            'Pickup Queued' => 'pending_pickup',
            'Picked Up' => 'picked_up',
            'In Transit' => 'in_transit',
            'Out For Delivery' => 'out_for_delivery',
            'Delivered' => 'delivered',
            'Undelivered' => 'failed_delivery',
            'RTO Initiated' => 'returned',
            'RTO Delivered' => 'returned',
            'Cancelled' => 'cancelled',
        ];

        return $statusMap[$status] ?? 'in_transit';
    }

    /**
     * Get human-readable status description
     */
    private function getStatusDescription(string $status): string
    {
        return match ($status) {
            'pending_pickup' => 'Shipment is awaiting pickup',
            'picked_up' => 'Package has been picked up by courier',
            'in_transit' => 'Package is in transit',
            'out_for_delivery' => 'Package is out for delivery',
            'delivered' => 'Package has been delivered',
            'failed_delivery' => 'Delivery attempt failed',
            'returned' => 'Package is being returned to sender',
            'cancelled' => 'Shipment has been cancelled',
            default => 'Status updated',
        };
    }

    /**
     * Determine if customer should be notified
     */
    private function shouldNotifyCustomer(string $newStatus, string $oldStatus): bool
    {
        // Always notify for these status changes
        $notifyStatuses = ['picked_up', 'out_for_delivery', 'delivered', 'failed_delivery'];

        return in_array($newStatus, $notifyStatuses) && $newStatus !== $oldStatus;
    }
}
