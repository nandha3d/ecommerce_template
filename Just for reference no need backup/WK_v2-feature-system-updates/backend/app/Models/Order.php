<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class Order extends Model
{
    use HasFactory;

    protected $fillable = [
        'order_id',
        'user_id',
        'guest_access_token',
        'idempotency_key',
        'status',
        'fulfillment_status',
        'subtotal',
        'gst_amount',
        'shipping_amount',
        'discount_amount',
        'total',
        'currency',
        'payment_status',
        'payment_method',
        'razorpay_order_id',
        'razorpay_payment_id',
        'razorpay_signature',
        'shipping_name',
        'shipping_email',
        'shipping_phone',
        'shipping_address_line1',
        'shipping_address_line2',
        'shipping_city',
        'shipping_state',
        'shipping_pincode',
        'shipping_country',
        'notes',
        'internal_notes',
        'paid_at',
        'failed_at',
        'refunded_at',
        'cancelled_at',
        'refunded_amount',
        'shipped_at',
        'packed_at',
        'delivered_at',
        'expected_delivery_date',
        'promised_delivery_date',
        'cancellation_reason',
        'cancellation_notes',
        'cancelled_by',
        'priority',
        'order_source',
        'tags',
        'parent_order_id',
        'is_split_order',
        'is_pickup',
        'pickup_location',
        'ready_for_pickup_at',
        'picked_up_at',
    ];

    protected function casts(): array
    {
        return [
            'subtotal' => 'decimal:2',
            'gst_amount' => 'decimal:2',
            'shipping_amount' => 'decimal:2',
            'discount_amount' => 'decimal:2',
            'total' => 'decimal:2',
            'refunded_amount' => 'decimal:2',
            'paid_at' => 'datetime',
            'failed_at' => 'datetime',
            'refunded_at' => 'datetime',
            'cancelled_at' => 'datetime',
            'shipped_at' => 'datetime',
            'packed_at' => 'datetime',
            'delivered_at' => 'datetime',
            'ready_for_pickup_at' => 'datetime',
            'picked_up_at' => 'datetime',
            'expected_delivery_date' => 'date',
            'promised_delivery_date' => 'date',
            'tags' => 'array',
            'is_split_order' => 'boolean',
            'is_pickup' => 'boolean',
        ];
    }

    // Order status constants
    const STATUS_PENDING = 'pending';
    const STATUS_CONFIRMED = 'confirmed';
    const STATUS_PROCESSING = 'processing';
    const STATUS_PACKED = 'packed'; // NEW: Added packed status
    const STATUS_SHIPPED = 'shipped';
    const STATUS_DELIVERED = 'delivered';
    const STATUS_CANCELLED = 'cancelled';
    const STATUS_REFUNDED = 'refunded';

    // Fulfillment status constants
    const FULFILLMENT_UNFULFILLED = 'unfulfilled';
    const FULFILLMENT_PARTIALLY_FULFILLED = 'partially_fulfilled';
    const FULFILLMENT_FULFILLED = 'fulfilled';
    const FULFILLMENT_RETURNED = 'returned';
    const FULFILLMENT_PARTIALLY_RETURNED = 'partially_returned';

    // Priority constants
    const PRIORITY_NORMAL = 'normal';
    const PRIORITY_HIGH = 'high';
    const PRIORITY_URGENT = 'urgent';

    // Order source constants
    const SOURCE_WEBSITE = 'website';
    const SOURCE_MOBILE_APP = 'mobile_app';
    const SOURCE_PHONE = 'phone';
    const SOURCE_ADMIN = 'admin';

    // Extended payment status constants
    const PAYMENT_PENDING = 'pending';
    const PAYMENT_PROCESSING = 'processing';
    const PAYMENT_AUTHORIZED = 'authorized';
    const PAYMENT_PAID = 'paid';
    const PAYMENT_FAILED = 'failed';
    const PAYMENT_CANCELLED = 'cancelled';
    const PAYMENT_REFUNDED = 'refunded';
    const PAYMENT_PARTIALLY_REFUNDED = 'partially_refunded';

    // Payment status transition rules
    const PAYMENT_TRANSITIONS = [
        self::PAYMENT_PENDING => [self::PAYMENT_PROCESSING, self::PAYMENT_AUTHORIZED, self::PAYMENT_PAID, self::PAYMENT_FAILED, self::PAYMENT_CANCELLED],
        self::PAYMENT_PROCESSING => [self::PAYMENT_AUTHORIZED, self::PAYMENT_PAID, self::PAYMENT_FAILED],
        self::PAYMENT_AUTHORIZED => [self::PAYMENT_PAID, self::PAYMENT_FAILED, self::PAYMENT_CANCELLED],
        self::PAYMENT_PAID => [self::PAYMENT_PARTIALLY_REFUNDED, self::PAYMENT_REFUNDED],
        self::PAYMENT_PARTIALLY_REFUNDED => [self::PAYMENT_REFUNDED],
        self::PAYMENT_FAILED => [],
        self::PAYMENT_CANCELLED => [],
        self::PAYMENT_REFUNDED => [],
    ];

    // Order status transition rules
    const STATUS_TRANSITIONS = [
        self::STATUS_PENDING => [self::STATUS_CONFIRMED, self::STATUS_CANCELLED],
        self::STATUS_CONFIRMED => [self::STATUS_PROCESSING, self::STATUS_CANCELLED],
        self::STATUS_PROCESSING => [self::STATUS_PACKED, self::STATUS_SHIPPED, self::STATUS_CANCELLED],
        self::STATUS_PACKED => [self::STATUS_SHIPPED, self::STATUS_CANCELLED],
        self::STATUS_SHIPPED => [self::STATUS_DELIVERED, self::STATUS_CANCELLED],
        self::STATUS_DELIVERED => [self::STATUS_REFUNDED],
        self::STATUS_CANCELLED => [self::STATUS_REFUNDED],
        self::STATUS_REFUNDED => [],
    ];

    protected static function boot()
    {
        parent::boot();

        static::creating(function ($order) {
            if (!$order->order_id) {
                $order->order_id = 'WK-' . strtoupper(Str::random(8));
            }
            if (!$order->fulfillment_status) {
                $order->fulfillment_status = self::FULFILLMENT_UNFULFILLED;
            }
        });
    }

    // ==================== Guest Order Support ====================

    /**
     * Check if this is a guest order (no user attached).
     */
    public function isGuestOrder(): bool
    {
        return $this->user_id === null;
    }

    /**
     * Generate an access token for guest order tracking.
     * Returns the raw token (to send to customer).
     * Stores the SHA256 hash in the database.
     */
    public function generateAccessToken(): string
    {
        $rawToken = bin2hex(random_bytes(32)); // 64 character hex string
        $this->guest_access_token = hash('sha256', $rawToken);
        $this->save();
        return $rawToken;
    }

    /**
     * Verify an access token against the stored hash.
     */
    public function verifyAccessToken(string $token): bool
    {
        if (!$this->guest_access_token) {
            return false;
        }
        return hash_equals($this->guest_access_token, hash('sha256', $token));
    }

    // ==================== Relationships ====================

    /**
     * Get the user that owns the order.
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the order items.
     */
    public function items()
    {
        return $this->hasMany(OrderItem::class);
    }

    /**
     * Get all payment attempts for this order.
     */
    public function paymentAttempts()
    {
        return $this->hasMany(PaymentAttempt::class);
    }

    /**
     * Get all refunds for this order.
     */
    public function refunds()
    {
        return $this->hasMany(Refund::class);
    }

    /**
     * Get all webhook events for this order.
     */
    public function webhookEvents()
    {
        return $this->hasMany(WebhookEvent::class);
    }

    /**
     * Get all order events (timeline).
     */
    public function events()
    {
        return $this->hasMany(OrderEvent::class)->orderBy('created_at', 'desc');
    }

    /**
     * Get all shipments for this order.
     */
    public function shipments()
    {
        return $this->hasMany(Shipment::class);
    }

    /**
     * Get active shipment (latest non-cancelled).
     */
    public function activeShipment()
    {
        return $this->hasOne(Shipment::class)
            ->whereNotIn('status', [Shipment::STATUS_CANCELLED])
            ->latest();
    }

    /**
     * Get inventory reservations for this order.
     */
    public function inventoryReservations()
    {
        return $this->hasMany(InventoryReservation::class);
    }

    /**
     * Get return requests for this order.
     */
    public function returns()
    {
        return $this->hasMany(ReturnRequest::class);
    }

    /**
     * Get parent order (if this is a split order).
     */
    public function parentOrder()
    {
        return $this->belongsTo(Order::class, 'parent_order_id');
    }

    /**
     * Get child orders (split orders).
     */
    public function splitOrders()
    {
        return $this->hasMany(Order::class, 'parent_order_id');
    }

    /**
     * Get the user who cancelled this order.
     */
    public function cancelledByUser()
    {
        return $this->belongsTo(User::class, 'cancelled_by');
    }

    // ==================== Status Management ====================

    /**
     * Check if status can transition to the given status.
     */
    public function canTransitionTo(string $newStatus): bool
    {
        $currentStatus = $this->status;
        $allowedTransitions = self::STATUS_TRANSITIONS[$currentStatus] ?? [];
        return in_array($newStatus, $allowedTransitions, true);
    }

    /**
     * Transition order status with event logging.
     */
    public function transitionTo(string $newStatus, ?User $user = null, ?string $notes = null): bool
    {
        if (!$this->canTransitionTo($newStatus)) {
            return false;
        }

        $previousStatus = $this->status;

        $updateData = ['status' => $newStatus];

        // Set appropriate timestamps
        switch ($newStatus) {
            case self::STATUS_PACKED:
                $updateData['packed_at'] = now();
                break;
            case self::STATUS_SHIPPED:
                $updateData['shipped_at'] = now();
                break;
            case self::STATUS_DELIVERED:
                $updateData['delivered_at'] = now();
                $updateData['fulfillment_status'] = self::FULFILLMENT_FULFILLED;
                break;
            case self::STATUS_CANCELLED:
                $updateData['cancelled_at'] = now();
                $updateData['cancelled_by'] = $user?->id;
                break;
        }

        $this->update($updateData);

        // Create order event
        OrderEvent::createStatusChange($this, $previousStatus, $newStatus, $user, $notes);

        return true;
    }

    /**
     * Check if payment status can transition to the given status.
     */
    public function canTransitionPaymentTo(string $newStatus): bool
    {
        $currentStatus = $this->payment_status;
        $allowedTransitions = self::PAYMENT_TRANSITIONS[$currentStatus] ?? [];
        return in_array($newStatus, $allowedTransitions, true);
    }

    /**
     * Safely transition payment status with validation.
     */
    public function transitionPaymentStatus(string $newStatus, array $additionalData = []): bool
    {
        if (!$this->canTransitionPaymentTo($newStatus)) {
            return false;
        }

        $updateData = array_merge(['payment_status' => $newStatus], $additionalData);

        switch ($newStatus) {
            case self::PAYMENT_PAID:
                $updateData['paid_at'] = $updateData['paid_at'] ?? now();
                OrderEvent::createPaymentEvent($this, OrderEvent::CODE_PAYMENT_CONFIRMED, 'Payment Confirmed');
                break;
            case self::PAYMENT_FAILED:
                $updateData['failed_at'] = $updateData['failed_at'] ?? now();
                OrderEvent::createPaymentEvent($this, OrderEvent::CODE_PAYMENT_FAILED, 'Payment Failed', [], false);
                break;
            case self::PAYMENT_REFUNDED:
            case self::PAYMENT_PARTIALLY_REFUNDED:
                $updateData['refunded_at'] = $updateData['refunded_at'] ?? now();
                break;
            case self::PAYMENT_CANCELLED:
                $updateData['cancelled_at'] = $updateData['cancelled_at'] ?? now();
                break;
        }

        $this->update($updateData);
        return true;
    }

    // ==================== Fulfillment ====================

    /**
     * Update fulfillment status based on shipments.
     */
    public function updateFulfillmentStatus(): self
    {
        $totalItems = $this->items->sum('quantity');
        $shippedItems = 0;
        $returnedItems = 0;

        foreach ($this->shipments as $shipment) {
            if ($shipment->isDelivered()) {
                $shippedItems += $shipment->items->sum('quantity');
            } elseif ($shipment->isRTO()) {
                $returnedItems += $shipment->items->sum('quantity');
            } elseif ($shipment->isShipped()) {
                $shippedItems += $shipment->items->sum('quantity');
            }
        }

        if ($returnedItems >= $totalItems) {
            $this->fulfillment_status = self::FULFILLMENT_RETURNED;
        } elseif ($returnedItems > 0) {
            $this->fulfillment_status = self::FULFILLMENT_PARTIALLY_RETURNED;
        } elseif ($shippedItems >= $totalItems) {
            $this->fulfillment_status = self::FULFILLMENT_FULFILLED;
        } elseif ($shippedItems > 0) {
            $this->fulfillment_status = self::FULFILLMENT_PARTIALLY_FULFILLED;
        } else {
            $this->fulfillment_status = self::FULFILLMENT_UNFULFILLED;
        }

        $this->save();
        return $this;
    }

    /**
     * Get unfulfilled items (not yet in any shipment).
     */
    public function getUnfulfilledItems(): array
    {
        $result = [];

        foreach ($this->items as $item) {
            $shippedQty = ShipmentItem::where('order_item_id', $item->id)
                ->whereHas('shipment', function ($q) {
                    $q->whereNotIn('status', [Shipment::STATUS_CANCELLED]);
                })
                ->sum('quantity');

            $remaining = $item->quantity - $shippedQty;
            if ($remaining > 0) {
                $result[] = [
                    'order_item_id' => $item->id,
                    'product_id' => $item->product_id,
                    'product_name' => $item->product_name,
                    'ordered_quantity' => $item->quantity,
                    'shipped_quantity' => $shippedQty,
                    'remaining_quantity' => $remaining,
                ];
            }
        }

        return $result;
    }

    // ==================== Attributes ====================

    /**
     * Check if order is fully refunded.
     */
    public function isFullyRefunded(): bool
    {
        return $this->refunded_amount >= $this->total;
    }

    /**
     * Get remaining refundable amount.
     */
    public function getRefundableAmountAttribute(): float
    {
        return max(0, $this->total - $this->refunded_amount);
    }

    /**
     * Get status label.
     */
    public function getStatusLabelAttribute(): string
    {
        return match ($this->status) {
            self::STATUS_PENDING => 'Pending',
            self::STATUS_CONFIRMED => 'Confirmed',
            self::STATUS_PROCESSING => 'Processing',
            self::STATUS_PACKED => 'Packed',
            self::STATUS_SHIPPED => 'Shipped',
            self::STATUS_DELIVERED => 'Delivered',
            self::STATUS_CANCELLED => 'Cancelled',
            self::STATUS_REFUNDED => 'Refunded',
            default => 'Unknown',
        };
    }

    /**
     * Get fulfillment status label.
     */
    public function getFulfillmentStatusLabelAttribute(): string
    {
        return match ($this->fulfillment_status) {
            self::FULFILLMENT_UNFULFILLED => 'Unfulfilled',
            self::FULFILLMENT_PARTIALLY_FULFILLED => 'Partially Fulfilled',
            self::FULFILLMENT_FULFILLED => 'Fulfilled',
            self::FULFILLMENT_RETURNED => 'Returned',
            self::FULFILLMENT_PARTIALLY_RETURNED => 'Partially Returned',
            default => 'Unknown',
        };
    }

    /**
     * Get payment status label.
     */
    public function getPaymentStatusLabelAttribute(): string
    {
        return match ($this->payment_status) {
            self::PAYMENT_PENDING => 'Pending',
            self::PAYMENT_PROCESSING => 'Processing',
            self::PAYMENT_AUTHORIZED => 'Authorized',
            self::PAYMENT_PAID => 'Paid',
            self::PAYMENT_FAILED => 'Failed',
            self::PAYMENT_CANCELLED => 'Cancelled',
            self::PAYMENT_REFUNDED => 'Refunded',
            self::PAYMENT_PARTIALLY_REFUNDED => 'Partially Refunded',
            default => 'Unknown',
        };
    }

    /**
     * Check if order can be cancelled.
     */
    public function canBeCancelled(): bool
    {
        return in_array($this->status, [self::STATUS_PENDING, self::STATUS_CONFIRMED, self::STATUS_PROCESSING]);
    }

    /**
     * Check if order can be refunded.
     */
    public function canBeRefunded(): bool
    {
        return $this->payment_status === self::PAYMENT_PAID
            || $this->payment_status === self::PAYMENT_PARTIALLY_REFUNDED;
    }

    /**
     * Check if order can be shipped.
     */
    public function canBeShipped(): bool
    {
        return in_array($this->status, [self::STATUS_PROCESSING, self::STATUS_PACKED])
            && $this->payment_status === self::PAYMENT_PAID
            && $this->fulfillment_status !== self::FULFILLMENT_FULFILLED;
    }

    // ==================== Scopes ====================

    public function scopeByStatus($query, string $status)
    {
        return $query->where('status', $status);
    }

    public function scopeByPaymentStatus($query, string $status)
    {
        return $query->where('payment_status', $status);
    }

    public function scopeByFulfillmentStatus($query, string $status)
    {
        return $query->where('fulfillment_status', $status);
    }

    public function scopeByPriority($query, string $priority)
    {
        return $query->where('priority', $priority);
    }

    public function scopePendingExpired($query, int $minutesOld = 30)
    {
        return $query->where('payment_status', self::PAYMENT_PENDING)
            ->where('created_at', '<', now()->subMinutes($minutesOld));
    }

    public function scopeNeedsFulfillment($query)
    {
        return $query->where('payment_status', self::PAYMENT_PAID)
            ->where('fulfillment_status', self::FULFILLMENT_UNFULFILLED)
            ->whereNotIn('status', [self::STATUS_CANCELLED, self::STATUS_REFUNDED]);
    }

    public function scopeUrgent($query)
    {
        return $query->where('priority', self::PRIORITY_URGENT);
    }

    // ==================== Tracking ====================

    /**
     * Get order tracking information.
     */
    public function getTrackingInfo(): array
    {
        $timeline = OrderEvent::getTrackingTimeline($this);
        $shipment = $this->activeShipment;

        return [
            'order_id' => $this->order_id,
            'status' => [
                'code' => $this->status,
                'label' => $this->status_label,
            ],
            'fulfillment' => [
                'code' => $this->fulfillment_status,
                'label' => $this->fulfillment_status_label,
            ],
            'shipment' => $shipment ? $shipment->getTrackingInfo() : null,
            'expected_delivery' => $this->expected_delivery_date?->format('Y-m-d'),
            'promised_delivery' => $this->promised_delivery_date?->format('Y-m-d'),
            'timeline' => $timeline,
            'timestamps' => [
                'placed' => $this->created_at?->toIso8601String(),
                'confirmed' => $this->payment_status === self::PAYMENT_PAID ? $this->paid_at?->toIso8601String() : null,
                'packed' => $this->packed_at?->toIso8601String(),
                'shipped' => $this->shipped_at?->toIso8601String(),
                'delivered' => $this->delivered_at?->toIso8601String(),
            ],
        ];
    }
}
