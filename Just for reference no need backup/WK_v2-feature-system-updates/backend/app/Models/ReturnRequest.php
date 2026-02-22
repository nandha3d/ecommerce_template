<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Support\Str;

/**
 * ReturnRequest Model
 * 
 * Handles customer return/refund requests.
 */
class ReturnRequest extends Model
{
    use HasFactory, SoftDeletes;

    // Return types
    const TYPE_RETURN = 'return';
    const TYPE_EXCHANGE = 'exchange';
    const TYPE_REFUND = 'refund';

    // Return reasons
    const REASON_DEFECTIVE = 'defective';
    const REASON_WRONG_ITEM = 'wrong_item';
    const REASON_NOT_AS_DESCRIBED = 'not_as_described';
    const REASON_CHANGED_MIND = 'changed_mind';
    const REASON_SIZE_ISSUE = 'size_issue';
    const REASON_QUALITY_ISSUE = 'quality_issue';
    const REASON_DAMAGED_IN_TRANSIT = 'damaged_in_transit';
    const REASON_OTHER = 'other';

    // Status workflow
    const STATUS_PENDING = 'pending';
    const STATUS_APPROVED = 'approved';
    const STATUS_REJECTED = 'rejected';
    const STATUS_PICKUP_SCHEDULED = 'pickup_scheduled';
    const STATUS_PICKED_UP = 'picked_up';
    const STATUS_RECEIVED = 'received';
    const STATUS_INSPECTED = 'inspected';
    const STATUS_REFUND_INITIATED = 'refund_initiated';
    const STATUS_COMPLETED = 'completed';
    const STATUS_CANCELLED = 'cancelled';

    // QC statuses
    const QC_PENDING = 'pending';
    const QC_PASSED = 'passed';
    const QC_FAILED = 'failed';
    const QC_PARTIAL = 'partial';

    // Refund methods
    const REFUND_ORIGINAL = 'original';
    const REFUND_STORE_CREDIT = 'store_credit';
    const REFUND_BANK_TRANSFER = 'bank_transfer';

    protected $fillable = [
        'return_number',
        'order_id',
        'user_id',
        'type',
        'reason',
        'reason_details',
        'status',
        'refund_amount',
        'refund_method',
        'refund_transaction_id',
        'return_awb',
        'return_courier',
        'return_tracking_url',
        'pickup_address',
        'approved_by',
        'admin_notes',
        'rejection_reason',
        'qc_notes',
        'qc_status',
        'approved_at',
        'rejected_at',
        'pickup_scheduled_at',
        'picked_up_at',
        'received_at',
        'inspected_at',
        'refund_initiated_at',
        'completed_at',
    ];

    protected function casts(): array
    {
        return [
            'refund_amount' => 'decimal:2',
            'pickup_address' => 'array',
            'approved_at' => 'datetime',
            'rejected_at' => 'datetime',
            'pickup_scheduled_at' => 'datetime',
            'picked_up_at' => 'datetime',
            'received_at' => 'datetime',
            'inspected_at' => 'datetime',
            'refund_initiated_at' => 'datetime',
            'completed_at' => 'datetime',
        ];
    }

    protected static function boot()
    {
        parent::boot();

        static::creating(function ($return) {
            if (!$return->return_number) {
                $return->return_number = 'RET-' . strtoupper(Str::random(8));
            }
        });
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

    public function approver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approved_by');
    }

    public function items(): HasMany
    {
        return $this->hasMany(ReturnRequestItem::class);
    }

    public function events(): HasMany
    {
        return $this->hasMany(ReturnEvent::class)->orderBy('created_at', 'desc');
    }

    // Status helpers

    public function isPending(): bool
    {
        return $this->status === self::STATUS_PENDING;
    }

    public function isApproved(): bool
    {
        return $this->status === self::STATUS_APPROVED;
    }

    public function isCompleted(): bool
    {
        return $this->status === self::STATUS_COMPLETED;
    }

    public function canBeCancelled(): bool
    {
        return in_array($this->status, [
            self::STATUS_PENDING,
            self::STATUS_APPROVED,
            self::STATUS_PICKUP_SCHEDULED,
        ]);
    }

    /**
     * Get human-readable reason
     */
    public function getReasonTextAttribute(): string
    {
        $reasons = [
            self::REASON_DEFECTIVE => 'Product is defective',
            self::REASON_WRONG_ITEM => 'Received wrong item',
            self::REASON_NOT_AS_DESCRIBED => 'Not as described',
            self::REASON_CHANGED_MIND => 'Changed my mind',
            self::REASON_SIZE_ISSUE => 'Size/fit issue',
            self::REASON_QUALITY_ISSUE => 'Quality not as expected',
            self::REASON_DAMAGED_IN_TRANSIT => 'Damaged during shipping',
            self::REASON_OTHER => 'Other reason',
        ];

        return $reasons[$this->reason] ?? $this->reason;
    }

    /**
     * Get total items quantity in return
     */
    public function getTotalQuantityAttribute(): int
    {
        return $this->items->sum('quantity');
    }

    /**
     * Scope: By status
     */
    public function scopeByStatus($query, string $status)
    {
        return $query->where('status', $status);
    }

    /**
     * Scope: Pending approval
     */
    public function scopePendingApproval($query)
    {
        return $query->where('status', self::STATUS_PENDING);
    }

    /**
     * Scope: In progress (not completed/cancelled)
     */
    public function scopeInProgress($query)
    {
        return $query->whereNotIn('status', [
            self::STATUS_COMPLETED,
            self::STATUS_CANCELLED,
            self::STATUS_REJECTED,
        ]);
    }
}
