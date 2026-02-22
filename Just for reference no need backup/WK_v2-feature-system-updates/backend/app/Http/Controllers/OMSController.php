<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\OrderEvent;
use App\Models\Shipment;
use App\Models\ShipmentItem;
use App\Models\AuditLog;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class OMSController extends Controller
{
    /**
     * Get OMS dashboard stats
     */
    public function dashboard(): JsonResponse
    {
        $stats = [
            'orders' => [
                'pending' => Order::byStatus(Order::STATUS_PENDING)->count(),
                'confirmed' => Order::byStatus(Order::STATUS_CONFIRMED)->count(),
                'processing' => Order::byStatus(Order::STATUS_PROCESSING)->count(),
                'packed' => Order::byStatus(Order::STATUS_PACKED)->count(),
                'shipped' => Order::byStatus(Order::STATUS_SHIPPED)->count(),
                'delivered' => Order::byStatus(Order::STATUS_DELIVERED)->count(),
            ],
            'fulfillment' => [
                'unfulfilled' => Order::byFulfillmentStatus(Order::FULFILLMENT_UNFULFILLED)
                    ->where('payment_status', Order::PAYMENT_PAID)
                    ->count(),
                'needs_attention' => Order::where('priority', Order::PRIORITY_URGENT)
                    ->whereNotIn('status', [Order::STATUS_DELIVERED, Order::STATUS_CANCELLED, Order::STATUS_REFUNDED])
                    ->count(),
            ],
            'shipments' => [
                'pending' => Shipment::where('status', Shipment::STATUS_PENDING)->count(),
                'in_transit' => Shipment::where('status', Shipment::STATUS_IN_TRANSIT)->count(),
                'out_for_delivery' => Shipment::where('status', Shipment::STATUS_OUT_FOR_DELIVERY)->count(),
                'rto' => Shipment::whereIn('status', [
                    Shipment::STATUS_RTO_INITIATED,
                    Shipment::STATUS_RTO_IN_TRANSIT,
                ])->count(),
            ],
            'today' => [
                'orders_placed' => Order::whereDate('created_at', today())->count(),
                'orders_delivered' => Order::whereDate('delivered_at', today())->count(),
                'revenue' => Order::where('payment_status', Order::PAYMENT_PAID)
                    ->whereDate('paid_at', today())
                    ->sum('total'),
            ],
        ];

        return response()->json([
            'success' => true,
            'data' => $stats,
        ]);
    }

    /**
     * Get orders with filters for OMS
     */
    public function orders(Request $request): JsonResponse
    {
        $query = Order::with(['items.product', 'user', 'shipments'])
            ->orderBy('created_at', 'desc');

        // Apply filters
        if ($request->status) {
            $query->where('status', $request->status);
        }
        if ($request->fulfillment_status) {
            $query->where('fulfillment_status', $request->fulfillment_status);
        }
        if ($request->payment_status) {
            $query->where('payment_status', $request->payment_status);
        }
        if ($request->priority) {
            $query->where('priority', $request->priority);
        }
        if ($request->needs_fulfillment) {
            $query->needsFulfillment();
        }
        if ($request->search) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('order_id', 'like', "%{$search}%")
                    ->orWhere('shipping_name', 'like', "%{$search}%")
                    ->orWhere('shipping_email', 'like', "%{$search}%")
                    ->orWhere('shipping_phone', 'like', "%{$search}%");
            });
        }

        $orders = $query->paginate($request->per_page ?? 20);

        return response()->json([
            'success' => true,
            'data' => [
                'orders' => $orders->items(),
                'pagination' => [
                    'total' => $orders->total(),
                    'per_page' => $orders->perPage(),
                    'current_page' => $orders->currentPage(),
                    'last_page' => $orders->lastPage(),
                ],
            ],
        ]);
    }

    /**
     * Update order status
     */
    public function updateStatus(Request $request, Order $order): JsonResponse
    {
        $request->validate([
            'status' => 'required|string|in:' . implode(',', [
                Order::STATUS_CONFIRMED,
                Order::STATUS_PROCESSING,
                Order::STATUS_PACKED,
                Order::STATUS_SHIPPED,
                Order::STATUS_DELIVERED,
                Order::STATUS_CANCELLED,
            ]),
            'notes' => 'nullable|string|max:500',
        ]);

        $newStatus = $request->status;

        if (!$order->canTransitionTo($newStatus)) {
            return response()->json([
                'success' => false,
                'message' => "Cannot transition from {$order->status} to {$newStatus}",
            ], 422);
        }

        $order->transitionTo($newStatus, auth()->user(), $request->notes);

        // Log audit
        AuditLog::logOrderStatusChange($order, $order->getOriginal('status'), $newStatus);

        return response()->json([
            'success' => true,
            'message' => 'Order status updated successfully',
            'data' => [
                'order' => $order->fresh(['items', 'shipments', 'events']),
            ],
        ]);
    }

    /**
     * Create shipment for order
     */
    public function createShipment(Request $request, Order $order): JsonResponse
    {
        $request->validate([
            'courier_code' => 'required|string',
            'service_type' => 'nullable|string',
            'awb_number' => 'nullable|string|unique:shipments,awb_number',
            'weight_kg' => 'nullable|numeric|min:0',
            'items' => 'required|array|min:1',
            'items.*.order_item_id' => 'required|exists:order_items,id',
            'items.*.quantity' => 'required|integer|min:1',
            'delivery_eta' => 'nullable|string',
            'customer_notes' => 'nullable|string|max:500',
        ]);

        if (!$order->canBeShipped()) {
            return response()->json([
                'success' => false,
                'message' => 'Order cannot be shipped in its current state',
            ], 422);
        }

        DB::beginTransaction();
        try {
            // Create shipment
            $shipment = Shipment::create([
                'order_id' => $order->id,
                'courier_code' => $request->courier_code,
                'courier_name' => Shipment::getSupportedCouriers()[$request->courier_code] ?? $request->courier_code,
                'service_type' => $request->service_type ?? Shipment::SERVICE_STANDARD,
                'awb_number' => $request->awb_number,
                'weight_kg' => $request->weight_kg,
                'delivery_eta' => $request->delivery_eta,
                'customer_notes' => $request->customer_notes,
                'delivery_address' => [
                    'name' => $order->shipping_name,
                    'email' => $order->shipping_email,
                    'phone' => $order->shipping_phone,
                    'address_line1' => $order->shipping_address_line1,
                    'address_line2' => $order->shipping_address_line2,
                    'city' => $order->shipping_city,
                    'state' => $order->shipping_state,
                    'pincode' => $order->shipping_pincode,
                    'country' => $order->shipping_country,
                ],
            ]);

            // Add shipment items
            foreach ($request->items as $item) {
                $remaining = ShipmentItem::getRemainingQuantity($item['order_item_id']);
                if ($item['quantity'] > $remaining) {
                    throw new \Exception("Requested quantity exceeds remaining quantity for item");
                }

                ShipmentItem::create([
                    'shipment_id' => $shipment->id,
                    'order_item_id' => $item['order_item_id'],
                    'quantity' => $item['quantity'],
                ]);
            }

            // Update fulfillment status
            $order->updateFulfillmentStatus();

            // Create order event
            OrderEvent::create([
                'order_id' => $order->id,
                'event_type' => OrderEvent::TYPE_SHIPMENT,
                'event_code' => 'SHIPMENT_CREATED',
                'title' => 'Shipment Created',
                'description' => "Shipment {$shipment->shipment_number} created with {$request->courier_code}",
                'metadata' => [
                    'shipment_id' => $shipment->id,
                    'shipment_number' => $shipment->shipment_number,
                    'courier' => $request->courier_code,
                ],
                'user_id' => auth()->id(),
                'user_name' => auth()->user()->name,
                'user_role' => OrderEvent::ROLE_ADMIN,
                'is_customer_visible' => true,
                'source' => OrderEvent::SOURCE_ADMIN,
                'ip_address' => $request->ip(),
            ]);

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Shipment created successfully',
                'data' => [
                    'shipment' => $shipment->load('items.orderItem'),
                ],
            ], 201);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 422);
        }
    }

    /**
     * Update shipment status
     */
    public function updateShipmentStatus(Request $request, Shipment $shipment): JsonResponse
    {
        $request->validate([
            'status' => 'required|string',
            'location' => 'nullable|string',
            'awb_number' => 'nullable|string',
            'tracking_url' => 'nullable|url',
        ]);

        $shipment->updateStatus($request->status, $request->location);

        if ($request->awb_number) {
            $shipment->awb_number = $request->awb_number;
        }
        if ($request->tracking_url) {
            $shipment->tracking_url = $request->tracking_url;
        }
        $shipment->save();

        // If delivered, update order
        if ($shipment->isDelivered()) {
            $order = $shipment->order;
            $order->updateFulfillmentStatus();
            
            if ($order->fulfillment_status === Order::FULFILLMENT_FULFILLED) {
                $order->transitionTo(Order::STATUS_DELIVERED, auth()->user());
            }
        }

        return response()->json([
            'success' => true,
            'message' => 'Shipment status updated',
            'data' => [
                'shipment' => $shipment->fresh(),
            ],
        ]);
    }

    /**
     * Get order timeline/events
     */
    public function timeline(Order $order): JsonResponse
    {
        $events = $order->events()
            ->with('user:id,name')
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'success' => true,
            'data' => [
                'events' => $events,
            ],
        ]);
    }

    /**
     * Add internal note to order
     */
    public function addNote(Request $request, Order $order): JsonResponse
    {
        $request->validate([
            'note' => 'required|string|max:1000',
            'is_internal' => 'boolean',
        ]);

        $event = OrderEvent::createNote(
            $order,
            $request->note,
            auth()->user(),
            $request->is_internal ?? false
        );

        // Also update order's internal notes field
        if ($request->is_internal ?? false) {
            $existingNotes = $order->internal_notes ?? '';
            $newNote = "[" . now()->format('Y-m-d H:i') . " - " . auth()->user()->name . "]\n" . $request->note;
            $order->internal_notes = $existingNotes ? $existingNotes . "\n\n" . $newNote : $newNote;
            $order->save();
        }

        return response()->json([
            'success' => true,
            'message' => 'Note added successfully',
            'data' => [
                'event' => $event,
            ],
        ]);
    }

    /**
     * Update order priority
     */
    public function updatePriority(Request $request, Order $order): JsonResponse
    {
        $request->validate([
            'priority' => 'required|in:normal,high,urgent',
        ]);

        $oldPriority = $order->priority;
        $order->priority = $request->priority;
        $order->save();

        // Create event
        OrderEvent::create([
            'order_id' => $order->id,
            'event_type' => OrderEvent::TYPE_SYSTEM,
            'event_code' => 'PRIORITY_CHANGED',
            'title' => 'Priority Updated',
            'description' => "Priority changed from {$oldPriority} to {$request->priority}",
            'user_id' => auth()->id(),
            'user_name' => auth()->user()->name,
            'user_role' => OrderEvent::ROLE_ADMIN,
            'is_customer_visible' => false,
            'is_internal' => true,
            'source' => OrderEvent::SOURCE_ADMIN,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Priority updated successfully',
        ]);
    }

    /**
     * Cancel order
     */
    public function cancelOrder(Request $request, Order $order): JsonResponse
    {
        $request->validate([
            'reason' => 'required|string|max:255',
            'notes' => 'nullable|string|max:1000',
        ]);

        if (!$order->canBeCancelled()) {
            return response()->json([
                'success' => false,
                'message' => 'Order cannot be cancelled in its current state',
            ], 422);
        }

        $order->cancellation_reason = $request->reason;
        $order->cancellation_notes = $request->notes;
        $order->save();

        $order->transitionTo(Order::STATUS_CANCELLED, auth()->user(), $request->notes);

        // Cancel any pending shipments
        $order->shipments()
            ->whereIn('status', [Shipment::STATUS_PENDING, Shipment::STATUS_MANIFESTED])
            ->update(['status' => Shipment::STATUS_CANCELLED]);

        return response()->json([
            'success' => true,
            'message' => 'Order cancelled successfully',
            'data' => [
                'order' => $order->fresh(),
            ],
        ]);
    }

    /**
     * Get supported couriers
     */
    public function couriers(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => [
                'couriers' => collect(Shipment::getSupportedCouriers())
                    ->map(fn($name, $code) => ['code' => $code, 'name' => $name])
                    ->values(),
                'service_types' => collect(Shipment::getServiceTypes())
                    ->map(fn($name, $code) => ['code' => $code, 'name' => $name])
                    ->values(),
            ],
        ]);
    }

    /**
     * Get unfulfilled items for an order (for creating shipments)
     */
    public function unfulfilledItems(Order $order): JsonResponse
    {
        $items = $order->getUnfulfilledItems();

        return response()->json([
            'success' => true,
            'data' => [
                'items' => $items,
                'can_ship' => $order->canBeShipped(),
            ],
        ]);
    }
}
