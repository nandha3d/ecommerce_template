<?php

namespace App\Services;

use App\Models\Order;
use App\Models\OrderEvent;
use App\Models\InventoryReservation;
use App\Models\Product;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use App\Mail\OrderStatusMail;

/**
 * OrderManagementService
 * 
 * Handles order lifecycle, automation, bulk operations, and SLA tracking.
 */
class OrderManagementService
{
    /**
     * SLA configuration (hours)
     */
    private array $slaConfig = [
        'confirmation' => 1,      // Confirm within 1 hour
        'processing' => 4,        // Start processing within 4 hours
        'packing' => 12,          // Pack within 12 hours
        'shipping' => 24,         // Ship within 24 hours
        'delivery_standard' => 168, // Deliver within 7 days
        'delivery_express' => 48,   // Express delivery within 2 days
    ];

    public function __construct()
    {
        // Load SLA config from env/config if available
        $this->slaConfig = array_merge($this->slaConfig, config('oms.sla', []));
    }

    /**
     * Process a new order (after payment confirmation)
     */
    public function processOrder(Order $order): void
    {
        DB::transaction(function () use ($order) {
            // 1. Reserve inventory
            $this->reserveInventory($order);

            // 2. Update order status
            $order->update([
                'status' => Order::STATUS_CONFIRMED,
            ]);

            // 3. Create event
            $this->createEvent($order, 'order_confirmed', 'Order confirmed and inventory reserved');

            // 4. Calculate priority
            $this->calculatePriority($order);

            // 5. Send confirmation email
            $this->sendStatusNotification($order, 'confirmed');
        });
    }

    /**
     * Reserve inventory for an order
     */
    public function reserveInventory(Order $order): void
    {
        foreach ($order->items as $item) {
            $product = Product::find($item->product_id);
            
            if (!$product) {
                throw new \Exception("Product not found: {$item->product_id}");
            }

            $availableQty = $product->quantity - $product->reserved_quantity;
            
            if ($availableQty < $item->quantity) {
                throw new \Exception("Insufficient stock for {$product->name}. Available: {$availableQty}, Required: {$item->quantity}");
            }

            // Create reservation
            InventoryReservation::create([
                'order_id' => $order->id,
                'product_id' => $product->id,
                'quantity' => $item->quantity,
                'status' => InventoryReservation::STATUS_RESERVED,
                'reserved_at' => now(),
                'expires_at' => now()->addHours(config('oms.reservation_expiry_hours', 24)),
            ]);

            // Increment reserved quantity
            $product->increment('reserved_quantity', $item->quantity);
        }
    }

    /**
     * Commit inventory reservations (order is being processed)
     */
    public function commitInventory(Order $order): void
    {
        $order->inventoryReservations()->update([
            'status' => InventoryReservation::STATUS_COMMITTED,
            'committed_at' => now(),
        ]);
    }

    /**
     * Fulfill inventory (deduct stock after shipping)
     */
    public function fulfillInventory(Order $order): void
    {
        foreach ($order->inventoryReservations as $reservation) {
            $reservation->fulfill();
        }
    }

    /**
     * Release inventory reservations (order cancelled)
     */
    public function releaseInventory(Order $order): void
    {
        foreach ($order->inventoryReservations()->active()->get() as $reservation) {
            $reservation->release();
        }
    }

    /**
     * Mark order as processing
     */
    public function startProcessing(Order $order): void
    {
        if (!$order->canTransitionTo(Order::STATUS_PROCESSING)) {
            throw new \Exception("Cannot transition order to processing from {$order->status}");
        }

        $order->update([
            'status' => Order::STATUS_PROCESSING,
        ]);

        $this->commitInventory($order);
        $this->createEvent($order, 'order_processing', 'Order processing started');
        $this->sendStatusNotification($order, 'processing');
    }

    /**
     * Mark order as packed
     */
    public function markAsPacked(Order $order): void
    {
        if (!$order->canTransitionTo(Order::STATUS_PACKED)) {
            throw new \Exception("Cannot transition order to packed from {$order->status}");
        }

        $order->update([
            'status' => Order::STATUS_PACKED,
            'packed_at' => now(),
        ]);

        $this->createEvent($order, 'order_packed', 'Order packed and ready for shipment');
    }

    /**
     * Mark order as ready to ship
     */
    public function markReadyToShip(Order $order): void
    {
        $order->update([
            'status' => Order::STATUS_PACKED,
            'packed_at' => now(),
            'ready_to_ship_at' => now(),
        ]);

        $this->createEvent($order, 'order_ready_to_ship', 'Order is ready for shipment');

        // Auto-create shipment if enabled
        if (config('features.auto_create_shipment', false)) {
            app(ShippingService::class)->createShipment($order);
        }
    }

    /**
     * Cancel an order
     */
    public function cancelOrder(Order $order, string $reason, ?int $cancelledBy = null): void
    {
        if (!$order->canTransitionTo(Order::STATUS_CANCELLED)) {
            throw new \Exception("Cannot cancel order in status: {$order->status}");
        }

        DB::transaction(function () use ($order, $reason, $cancelledBy) {
            // Release inventory
            $this->releaseInventory($order);

            // Update order
            $order->update([
                'status' => Order::STATUS_CANCELLED,
                'cancelled_at' => now(),
                'cancellation_reason' => $reason,
                'cancelled_by' => $cancelledBy,
            ]);

            // Create event
            $this->createEvent($order, 'order_cancelled', "Order cancelled: {$reason}", [
                'reason' => $reason,
                'cancelled_by' => $cancelledBy,
            ]);

            // Send notification
            $this->sendStatusNotification($order, 'cancelled');

            // TODO: Initiate refund if paid
            if ($order->payment_status === Order::PAYMENT_PAID) {
                // app(RefundService::class)->initiateRefund($order);
            }
        });
    }

    /**
     * Bulk update order status
     */
    public function bulkUpdateStatus(array $orderIds, string $status, ?string $note = null): array
    {
        $results = ['success' => [], 'failed' => []];

        foreach ($orderIds as $orderId) {
            try {
                $order = Order::findOrFail($orderId);
                
                if (!$order->canTransitionTo($status)) {
                    $results['failed'][] = [
                        'order_id' => $orderId,
                        'error' => "Cannot transition from {$order->status} to {$status}",
                    ];
                    continue;
                }

                // Handle specific transitions
                switch ($status) {
                    case Order::STATUS_PROCESSING:
                        $this->startProcessing($order);
                        break;
                    case Order::STATUS_PACKED:
                        $this->markAsPacked($order);
                        break;
                    default:
                        $order->update(['status' => $status]);
                        $this->createEvent($order, 'status_changed', "Status changed to {$status}");
                }

                if ($note) {
                    $this->addNote($order, $note, 'internal');
                }

                $results['success'][] = $orderId;
            } catch (\Exception $e) {
                $results['failed'][] = [
                    'order_id' => $orderId,
                    'error' => $e->getMessage(),
                ];
            }
        }

        return $results;
    }

    /**
     * Add a note to an order
     */
    public function addNote(Order $order, string $note, string $type = 'internal'): void
    {
        if ($type === 'internal') {
            $order->update([
                'internal_notes' => ($order->internal_notes ? $order->internal_notes . "\n" : '') . 
                    "[" . now()->format('Y-m-d H:i') . "] " . $note,
            ]);
        } else {
            $order->update([
                'notes' => ($order->notes ? $order->notes . "\n" : '') . 
                    "[" . now()->format('Y-m-d H:i') . "] " . $note,
            ]);
        }

        $this->createEvent($order, 'note_added', "Note added: {$note}", ['type' => $type]);
    }

    /**
     * Calculate and set order priority
     */
    public function calculatePriority(Order $order): void
    {
        $priority = Order::PRIORITY_NORMAL;

        // High priority for express orders
        if ($order->is_express ?? false) {
            $priority = Order::PRIORITY_HIGH;
        }

        // High priority for high-value orders (>₹5,000)
        if ($order->total > 5000) {
            $priority = Order::PRIORITY_HIGH;
        }

        // Urgent if order is exceeding SLA
        if ($this->isExceedingSLA($order)) {
            $priority = Order::PRIORITY_URGENT;
        }

        $order->update(['priority' => $priority]);
    }

    /**
     * Check if order is exceeding SLA
     */
    public function isExceedingSLA(Order $order): bool
    {
        $slaHours = $this->slaConfig['shipping'] ?? 24;
        
        return $order->status === Order::STATUS_CONFIRMED &&
            $order->created_at->lt(now()->subHours($slaHours));
    }

    /**
     * Get orders exceeding SLA
     */
    public function getOrdersExceedingSLA(): Collection
    {
        $slaHours = $this->slaConfig['shipping'] ?? 24;

        return Order::whereIn('status', [
            Order::STATUS_CONFIRMED,
            Order::STATUS_PROCESSING,
            Order::STATUS_PACKED,
        ])
        ->where('created_at', '<', now()->subHours($slaHours))
        ->orderBy('created_at', 'asc')
        ->get();
    }

    /**
     * Auto-prioritize pending orders
     */
    public function autoPrioritizeOrders(): int
    {
        $updated = 0;

        Order::whereIn('status', [Order::STATUS_CONFIRMED, Order::STATUS_PROCESSING])
            ->chunk(100, function ($orders) use (&$updated) {
                foreach ($orders as $order) {
                    $this->calculatePriority($order);
                    $updated++;
                }
            });

        return $updated;
    }

    /**
     * Get SLA metrics
     */
    public function getSLAMetrics(string $period = 'today'): array
    {
        $startDate = match ($period) {
            'today' => now()->startOfDay(),
            'week' => now()->startOfWeek(),
            'month' => now()->startOfMonth(),
            default => now()->startOfDay(),
        };

        $orders = Order::where('created_at', '>=', $startDate)->get();
        
        $total = $orders->count();
        $exceeding = $orders->filter(fn($o) => $this->isExceedingSLA($o))->count();
        $shippedOnTime = $orders->where('status', Order::STATUS_SHIPPED)
            ->filter(function ($order) {
                $slaHours = $this->slaConfig['shipping'];
                return $order->shipped_at && 
                    $order->created_at->diffInHours($order->shipped_at) <= $slaHours;
            })->count();

        return [
            'total_orders' => $total,
            'exceeding_sla' => $exceeding,
            'on_time_percentage' => $total > 0 ? round(($total - $exceeding) / $total * 100, 1) : 100,
            'shipped_on_time' => $shippedOnTime,
            'average_processing_time' => $this->calculateAverageProcessingTime($orders),
        ];
    }

    /**
     * Calculate average processing time (confirmed to shipped)
     */
    private function calculateAverageProcessingTime(Collection $orders): ?float
    {
        $shippedOrders = $orders->whereNotNull('shipped_at');
        
        if ($shippedOrders->isEmpty()) {
            return null;
        }

        $totalHours = $shippedOrders->sum(function ($order) {
            return $order->created_at->diffInHours($order->shipped_at);
        });

        return round($totalHours / $shippedOrders->count(), 1);
    }

    /**
     * Create order event
     */
    private function createEvent(Order $order, string $type, string $description, array $metadata = []): void
    {
        $order->events()->create([
            'event_type' => $type,
            'description' => $description,
            'metadata' => $metadata,
        ]);
    }

    /**
     * Send status notification to customer
     */
    private function sendStatusNotification(Order $order, string $status): void
    {
        try {
            if ($order->shipping_email) {
                Mail::to($order->shipping_email)->queue(new OrderStatusMail($order, $status));
            }
        } catch (\Exception $e) {
            Log::error('Failed to send order status notification', [
                'error' => $e->getMessage(),
                'order_id' => $order->id,
                'status' => $status,
            ]);
        }
    }

    /**
     * Release expired inventory reservations
     */
    public function releaseExpiredReservations(): int
    {
        $released = 0;

        InventoryReservation::expired()
            ->chunk(100, function ($reservations) use (&$released) {
                foreach ($reservations as $reservation) {
                    $reservation->release();
                    
                    // Log event on order
                    $reservation->order->events()->create([
                        'event_type' => 'inventory_released',
                        'description' => 'Inventory reservation expired and released',
                        'metadata' => [
                            'product_id' => $reservation->product_id,
                            'quantity' => $reservation->quantity,
                        ],
                    ]);
                    
                    $released++;
                }
            });

        return $released;
    }
}
