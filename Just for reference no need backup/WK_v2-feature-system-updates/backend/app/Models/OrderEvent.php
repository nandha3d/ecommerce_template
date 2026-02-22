<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Factories\HasFactory;

/**
 * OrderEvent Model
 * 
 * Tracks all events in an order's lifecycle, providing a complete audit trail
 * and timeline for customer-facing tracking and internal operations.
 */
class OrderEvent extends Model
{
    use HasFactory;

    // Event types
    const TYPE_STATUS_CHANGE = 'status_change';
    const TYPE_PAYMENT = 'payment';
    const TYPE_SHIPMENT = 'shipment';
    const TYPE_FULFILLMENT = 'fulfillment';
    const TYPE_NOTE = 'note';
    const TYPE_CUSTOMER = 'customer';
    const TYPE_SYSTEM = 'system';
    const TYPE_REFUND = 'refund';
    const TYPE_CANCELLATION = 'cancellation';

    // Event codes
    const CODE_ORDER_PLACED = 'ORDER_PLACED';
    const CODE_PAYMENT_PENDING = 'PAYMENT_PENDING';
    const CODE_PAYMENT_CONFIRMED = 'PAYMENT_CONFIRMED';
    const CODE_PAYMENT_FAILED = 'PAYMENT_FAILED';
    const CODE_ORDER_CONFIRMED = 'ORDER_CONFIRMED';
    const CODE_PROCESSING_STARTED = 'PROCESSING_STARTED';
    const CODE_PACKED = 'PACKED';
    const CODE_READY_TO_SHIP = 'READY_TO_SHIP';
    const CODE_SHIPPED = 'SHIPPED';
    const CODE_OUT_FOR_DELIVERY = 'OUT_FOR_DELIVERY';
    const CODE_DELIVERED = 'DELIVERED';
    const CODE_DELIVERY_ATTEMPTED = 'DELIVERY_ATTEMPTED';
    const CODE_DELIVERY_FAILED = 'DELIVERY_FAILED';
    const CODE_CANCELLED = 'CANCELLED';
    const CODE_REFUND_INITIATED = 'REFUND_INITIATED';
    const CODE_REFUND_COMPLETED = 'REFUND_COMPLETED';
    const CODE_RTO_INITIATED = 'RTO_INITIATED';
    const CODE_RTO_DELIVERED = 'RTO_DELIVERED';
    const CODE_NOTE_ADDED = 'NOTE_ADDED';
    const CODE_ADDRESS_UPDATED = 'ADDRESS_UPDATED';
    const CODE_SPLIT_ORDER = 'SPLIT_ORDER';
    const CODE_MERGE_ORDER = 'MERGE_ORDER';

    // User roles
    const ROLE_CUSTOMER = 'customer';
    const ROLE_ADMIN = 'admin';
    const ROLE_SYSTEM = 'system';
    const ROLE_COURIER = 'courier';
    const ROLE_WAREHOUSE = 'warehouse';

    // Sources
    const SOURCE_SYSTEM = 'system';
    const SOURCE_ADMIN = 'admin';
    const SOURCE_WEBHOOK = 'webhook';
    const SOURCE_API = 'api';
    const SOURCE_CUSTOMER = 'customer';

    protected $fillable = [
        'order_id',
        'event_type',
        'event_code',
        'title',
        'description',
        'metadata',
        'previous_status',
        'new_status',
        'location',
        'location_code',
        'user_id',
        'user_name',
        'user_role',
        'is_customer_visible',
        'is_internal',
        'source',
        'ip_address',
    ];

    protected function casts(): array
    {
        return [
            'metadata' => 'array',
            'is_customer_visible' => 'boolean',
            'is_internal' => 'boolean',
        ];
    }

    // Relationships
    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    // Scopes
    public function scopeCustomerVisible($query)
    {
        return $query->where('is_customer_visible', true)
                     ->where('is_internal', false);
    }

    public function scopeInternal($query)
    {
        return $query->where('is_internal', true);
    }

    public function scopeOfType($query, string $type)
    {
        return $query->where('event_type', $type);
    }

    public function scopeRecent($query, int $days = 30)
    {
        return $query->where('created_at', '>=', now()->subDays($days));
    }

    // Static factory methods
    public static function createStatusChange(
        Order $order,
        string $previousStatus,
        string $newStatus,
        ?User $user = null,
        ?string $notes = null
    ): self {
        $eventCodeMap = [
            Order::STATUS_PENDING => self::CODE_ORDER_PLACED,
            Order::STATUS_CONFIRMED => self::CODE_ORDER_CONFIRMED,
            Order::STATUS_PROCESSING => self::CODE_PROCESSING_STARTED,
            Order::STATUS_SHIPPED => self::CODE_SHIPPED,
            Order::STATUS_DELIVERED => self::CODE_DELIVERED,
            Order::STATUS_CANCELLED => self::CODE_CANCELLED,
            Order::STATUS_REFUNDED => self::CODE_REFUND_COMPLETED,
        ];

        $titleMap = [
            Order::STATUS_PENDING => 'Order Placed',
            Order::STATUS_CONFIRMED => 'Order Confirmed',
            Order::STATUS_PROCESSING => 'Order Being Processed',
            Order::STATUS_SHIPPED => 'Order Shipped',
            Order::STATUS_DELIVERED => 'Order Delivered',
            Order::STATUS_CANCELLED => 'Order Cancelled',
            Order::STATUS_REFUNDED => 'Order Refunded',
        ];

        return self::create([
            'order_id' => $order->id,
            'event_type' => self::TYPE_STATUS_CHANGE,
            'event_code' => $eventCodeMap[$newStatus] ?? 'STATUS_CHANGED',
            'title' => $titleMap[$newStatus] ?? 'Status Updated',
            'description' => $notes ?? "Order status changed from {$previousStatus} to {$newStatus}",
            'metadata' => [
                'from_status' => $previousStatus,
                'to_status' => $newStatus,
            ],
            'previous_status' => $previousStatus,
            'new_status' => $newStatus,
            'user_id' => $user?->id,
            'user_name' => $user?->name ?? 'System',
            'user_role' => $user ? ($user->isAdmin() ? self::ROLE_ADMIN : self::ROLE_CUSTOMER) : self::ROLE_SYSTEM,
            'is_customer_visible' => true,
            'source' => $user ? self::SOURCE_ADMIN : self::SOURCE_SYSTEM,
            'ip_address' => request()?->ip(),
        ]);
    }

    public static function createPaymentEvent(
        Order $order,
        string $eventCode,
        string $title,
        array $metadata = [],
        bool $isCustomerVisible = true
    ): self {
        return self::create([
            'order_id' => $order->id,
            'event_type' => self::TYPE_PAYMENT,
            'event_code' => $eventCode,
            'title' => $title,
            'metadata' => $metadata,
            'is_customer_visible' => $isCustomerVisible,
            'user_role' => self::ROLE_SYSTEM,
            'source' => self::SOURCE_SYSTEM,
        ]);
    }

    public static function createShipmentEvent(
        Order $order,
        string $eventCode,
        string $title,
        ?string $location = null,
        ?string $locationCode = null,
        array $metadata = []
    ): self {
        return self::create([
            'order_id' => $order->id,
            'event_type' => self::TYPE_SHIPMENT,
            'event_code' => $eventCode,
            'title' => $title,
            'location' => $location,
            'location_code' => $locationCode,
            'metadata' => $metadata,
            'is_customer_visible' => true,
            'user_role' => self::ROLE_COURIER,
            'source' => self::SOURCE_WEBHOOK,
        ]);
    }

    public static function createNote(
        Order $order,
        string $note,
        User $user,
        bool $isInternal = false
    ): self {
        return self::create([
            'order_id' => $order->id,
            'event_type' => self::TYPE_NOTE,
            'event_code' => self::CODE_NOTE_ADDED,
            'title' => $isInternal ? 'Internal Note Added' : 'Note Added',
            'description' => $note,
            'user_id' => $user->id,
            'user_name' => $user->name,
            'user_role' => $user->isAdmin() ? self::ROLE_ADMIN : self::ROLE_CUSTOMER,
            'is_customer_visible' => !$isInternal,
            'is_internal' => $isInternal,
            'source' => self::SOURCE_ADMIN,
            'ip_address' => request()?->ip(),
        ]);
    }

    /**
     * Get events formatted for customer tracking display
     */
    public static function getTrackingTimeline(Order $order): array
    {
        return $order->events()
            ->customerVisible()
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($event) {
                return [
                    'code' => $event->event_code,
                    'title' => $event->title,
                    'description' => $event->description,
                    'location' => $event->location,
                    'timestamp' => $event->created_at->toIso8601String(),
                    'formatted_time' => $event->created_at->format('d M Y, h:i A'),
                ];
            })
            ->toArray();
    }
}
