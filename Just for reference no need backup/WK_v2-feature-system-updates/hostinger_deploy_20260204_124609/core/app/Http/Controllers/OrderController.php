<?php

namespace App\Http\Controllers;

use App\Models\Order;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class OrderController extends Controller
{
    /**
     * Get authenticated user's orders.
     */
    public function index(Request $request): JsonResponse
    {
        $user = auth()->user();

        $orders = $user->orders()
            ->with('items.product')
            ->orderBy('created_at', 'desc')
            ->paginate($request->get('per_page', 10));

        return response()->json([
            'success' => true,
            'data' => [
                'orders' => $orders->items(),
                'pagination' => [
                    'current_page' => $orders->currentPage(),
                    'last_page' => $orders->lastPage(),
                    'per_page' => $orders->perPage(),
                    'total' => $orders->total(),
                ],
            ],
        ]);
    }

    /**
     * Get a specific order.
     */
    public function show(Order $order): JsonResponse
    {
        // Ensure user owns the order
        if ($order->user_id !== auth()->id()) {
            return response()->json([
                'success' => false,
                'message' => 'Order not found',
            ], 404);
        }

        $order->load('items.product');

        return response()->json([
            'success' => true,
            'data' => [
                'order' => $order,
            ],
        ]);
    }

    /**
     * Track order by order ID (public).
     * Note: PII is masked for security - shows only first name initial and city
     */
    public function track(string $orderId): JsonResponse
    {
        $order = Order::where('order_id', $orderId)
            ->with('items.product')
            ->first();

        if (!$order) {
            return response()->json([
                'success' => false,
                'message' => 'Order not found',
            ], 404);
        }

        // Mask customer name (show only first initial + last name initial if present)
        $maskedName = $this->maskName($order->shipping_name);

        return response()->json([
            'success' => true,
            'data' => [
                'order' => [
                    'order_id' => $order->order_id,
                    'status' => $order->status,
                    'status_label' => $order->status_label,
                    'payment_status' => $order->payment_status,
                    'total' => $order->total,
                    'items' => $order->items->map(function ($item) {
                        return [
                            'product_name' => $item->product_name,
                            'quantity' => $item->quantity,
                            'price' => $item->price,
                            'total' => $item->total,
                        ];
                    }),
                    'shipping' => [
                        'name' => $maskedName, // Masked for privacy
                        'city' => $order->shipping_city,
                        'state' => $order->shipping_state,
                        // Removed: full address, phone, email for privacy
                    ],
                    'created_at' => $order->created_at,
                    'shipped_at' => $order->shipped_at,
                    'delivered_at' => $order->delivered_at,
                ],
            ],
        ]);
    }

    /**
     * Mask a name for privacy (e.g., "John Doe" -> "J*** D***")
     */
    private function maskName(?string $name): string
    {
        if (!$name) {
            return '***';
        }

        $parts = explode(' ', $name);
        $masked = [];

        foreach ($parts as $part) {
            if (strlen($part) > 0) {
                $masked[] = strtoupper($part[0]) . str_repeat('*', max(0, strlen($part) - 1));
            }
        }

        return implode(' ', $masked) ?: '***';
    }
}
