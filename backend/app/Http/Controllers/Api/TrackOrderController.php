<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Shipment;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use App\Enums\ApiErrorCode;

class TrackOrderController extends Controller
{
    /**
     * Track an order by order number (Public)
     */
    public function track(string $orderNumber): JsonResponse
    {
        $order = Order::where('order_number', $orderNumber)
            ->with([
                'shipments.events' => function($q) {
                    $q->orderBy('created_at', 'desc');
                }
            ])
            ->first();

        if (!$order) {
            return $this->error('Order not found', ApiErrorCode::ORDER_NOT_FOUND->value, 404);
        }

        // Prepare response data
        $shipment = $order->shipments->first(); // For now, track the primary shipment
        
        $data = [
            'id' => $order->id,
            'order_number' => $order->order_number,
            'status' => $order->status,
            'placed_at' => $order->created_at->toIso8601String(),
            'total' => $order->total,
            'tracking' => $shipment ? [
                'carrier' => $shipment->courier_name,
                'awb' => $shipment->awb_number,
                'status' => $shipment->status,
                'tracking_url' => $shipment->tracking_url,
                'estimated_delivery' => $shipment->estimated_delivery_date ? $shipment->estimated_delivery_date->toIso8601String() : null,
                'events' => $shipment->events->map(fn($e) => [
                    'status' => $e->status,
                    'description' => $e->description,
                    'location' => $e->location,
                    'date' => $e->created_at->toIso8601String(),
                ]),
            ] : null,
        ];

        return $this->success($data, 'Tracking data retrieved');
    }
}
