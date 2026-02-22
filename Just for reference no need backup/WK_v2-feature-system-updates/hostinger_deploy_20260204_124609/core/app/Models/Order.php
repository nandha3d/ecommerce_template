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
        'idempotency_key',
        'status',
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
        'paid_at',
        'failed_at',
        'refunded_at',
        'cancelled_at',
        'refunded_amount',
        'shipped_at',
        'delivered_at',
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
            'delivered_at' => 'datetime',
        ];
    }

    // Order status constants
    const STATUS_PENDING = 'pending';
    const STATUS_CONFIRMED = 'confirmed';
    const STATUS_PROCESSING = 'processing';
    const STATUS_SHIPPED = 'shipped';
    const STATUS_DELIVERED = 'delivered';
    const STATUS_CANCELLED = 'cancelled';
    const STATUS_REFUNDED = 'refunded';

    // Extended payment status constants
    const PAYMENT_PENDING = 'pending';
    const PAYMENT_PROCESSING = 'processing';
    const PAYMENT_AUTHORIZED = 'authorized';
    const PAYMENT_PAID = 'paid';  // captured
    const PAYMENT_FAILED = 'failed';
    const PAYMENT_CANCELLED = 'cancelled';
    const PAYMENT_REFUNDED = 'refunded';
    const PAYMENT_PARTIALLY_REFUNDED = 'partially_refunded';

    // Payment status transition rules (what can transition to what)
    const PAYMENT_TRANSITIONS = [
        self::PAYMENT_PENDING => [self::PAYMENT_PROCESSING, self::PAYMENT_AUTHORIZED, self::PAYMENT_PAID, self::PAYMENT_FAILED, self::PAYMENT_CANCELLED],
        self::PAYMENT_PROCESSING => [self::PAYMENT_AUTHORIZED, self::PAYMENT_PAID, self::PAYMENT_FAILED],
        self::PAYMENT_AUTHORIZED => [self::PAYMENT_PAID, self::PAYMENT_FAILED, self::PAYMENT_CANCELLED],
        self::PAYMENT_PAID => [self::PAYMENT_PARTIALLY_REFUNDED, self::PAYMENT_REFUNDED],
        self::PAYMENT_PARTIALLY_REFUNDED => [self::PAYMENT_REFUNDED],
        self::PAYMENT_FAILED => [], // Terminal state
        self::PAYMENT_CANCELLED => [], // Terminal state
        self::PAYMENT_REFUNDED => [], // Terminal state
    ];

    protected static function boot()
    {
        parent::boot();

        static::creating(function ($order) {
            if (!$order->order_id) {
                $order->order_id = 'WK-' . strtoupper(Str::random(8));
            }
        });
    }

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
     * Returns true if transition was made, false if blocked.
     */
    public function transitionPaymentStatus(string $newStatus, array $additionalData = []): bool
    {
        if (!$this->canTransitionPaymentTo($newStatus)) {
            return false;
        }

        $updateData = array_merge(['payment_status' => $newStatus], $additionalData);

        // Set appropriate timestamps
        switch ($newStatus) {
            case self::PAYMENT_PAID:
                $updateData['paid_at'] = $updateData['paid_at'] ?? now();
                break;
            case self::PAYMENT_FAILED:
                $updateData['failed_at'] = $updateData['failed_at'] ?? now();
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
        return match($this->status) {
            self::STATUS_PENDING => 'Pending',
            self::STATUS_CONFIRMED => 'Confirmed',
            self::STATUS_PROCESSING => 'Processing',
            self::STATUS_SHIPPED => 'Shipped',
            self::STATUS_DELIVERED => 'Delivered',
            self::STATUS_CANCELLED => 'Cancelled',
            self::STATUS_REFUNDED => 'Refunded',
            default => 'Unknown',
        };
    }

    /**
     * Get payment status label.
     */
    public function getPaymentStatusLabelAttribute(): string
    {
        return match($this->payment_status) {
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
        return in_array($this->status, [self::STATUS_PENDING, self::STATUS_CONFIRMED]);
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
     * Scope for orders by status.
     */
    public function scopeByStatus($query, string $status)
    {
        return $query->where('status', $status);
    }

    /**
     * Scope for orders by payment status.
     */
    public function scopeByPaymentStatus($query, string $status)
    {
        return $query->where('payment_status', $status);
    }

    /**
     * Scope for pending orders that may need cleanup.
     */
    public function scopePendingExpired($query, int $minutesOld = 30)
    {
        return $query->where('payment_status', self::PAYMENT_PENDING)
            ->where('created_at', '<', now()->subMinutes($minutesOld));
    }
}
