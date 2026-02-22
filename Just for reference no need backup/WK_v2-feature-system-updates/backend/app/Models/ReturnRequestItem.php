<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Factories\HasFactory;

/**
 * ReturnRequestItem Model
 * 
 * Individual items in a return request.
 */
class ReturnRequestItem extends Model
{
    use HasFactory;

    // Item conditions
    const CONDITION_UNOPENED = 'unopened';
    const CONDITION_OPENED = 'opened';
    const CONDITION_USED = 'used';
    const CONDITION_DAMAGED = 'damaged';

    // QC statuses
    const QC_PENDING = 'pending';
    const QC_APPROVED = 'approved';
    const QC_REJECTED = 'rejected';

    protected $fillable = [
        'return_request_id',
        'order_item_id',
        'quantity',
        'condition',
        'customer_notes',
        'qc_status',
        'qc_notes',
        'approved_refund_amount',
        'images',
    ];

    protected function casts(): array
    {
        return [
            'approved_refund_amount' => 'decimal:2',
            'images' => 'array',
        ];
    }

    // Relationships

    public function returnRequest(): BelongsTo
    {
        return $this->belongsTo(ReturnRequest::class);
    }

    public function orderItem(): BelongsTo
    {
        return $this->belongsTo(OrderItem::class);
    }

    /**
     * Get the product through order item
     */
    public function getProductAttribute()
    {
        return $this->orderItem?->product;
    }

    /**
     * Get line value (original price * quantity)
     */
    public function getLineValueAttribute(): float
    {
        return ($this->orderItem?->price ?? 0) * $this->quantity;
    }

    /**
     * Check if QC approved
     */
    public function isQcApproved(): bool
    {
        return $this->qc_status === self::QC_APPROVED;
    }

    /**
     * Check if QC rejected
     */
    public function isQcRejected(): bool
    {
        return $this->qc_status === self::QC_REJECTED;
    }
}
