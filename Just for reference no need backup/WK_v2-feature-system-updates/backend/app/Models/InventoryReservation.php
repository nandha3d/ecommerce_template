<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Factories\HasFactory;

/**
 * InventoryReservation Model
 * 
 * Handles inventory reservations during order processing.
 * Prevents overselling by temporarily reserving stock.
 */
class InventoryReservation extends Model
{
    use HasFactory;

    // Reservation statuses
    const STATUS_RESERVED = 'reserved';       // Stock temporarily reserved
    const STATUS_COMMITTED = 'committed';     // Order confirmed, ready to fulfill
    const STATUS_RELEASED = 'released';       // Reservation released (cancelled/expired)
    const STATUS_FULFILLED = 'fulfilled';     // Stock deducted, order shipped

    protected $fillable = [
        'order_id',
        'product_id',
        'quantity',
        'status',
        'reserved_at',
        'expires_at',
        'committed_at',
        'fulfilled_at',
    ];

    protected function casts(): array
    {
        return [
            'reserved_at' => 'datetime',
            'expires_at' => 'datetime',
            'committed_at' => 'datetime',
            'fulfilled_at' => 'datetime',
        ];
    }

    /**
     * Get the order
     */
    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    /**
     * Get the product
     */
    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    /**
     * Scope: Active reservations (reserved or committed)
     */
    public function scopeActive($query)
    {
        return $query->whereIn('status', [self::STATUS_RESERVED, self::STATUS_COMMITTED]);
    }

    /**
     * Scope: Expired reservations
     */
    public function scopeExpired($query)
    {
        return $query->where('status', self::STATUS_RESERVED)
            ->where('expires_at', '<', now());
    }

    /**
     * Check if reservation is active
     */
    public function isActive(): bool
    {
        return in_array($this->status, [self::STATUS_RESERVED, self::STATUS_COMMITTED]);
    }

    /**
     * Check if reservation has expired
     */
    public function hasExpired(): bool
    {
        return $this->status === self::STATUS_RESERVED && $this->expires_at < now();
    }

    /**
     * Commit the reservation (order confirmed)
     */
    public function commit(): void
    {
        $this->update([
            'status' => self::STATUS_COMMITTED,
            'committed_at' => now(),
        ]);
    }

    /**
     * Release the reservation
     */
    public function release(): void
    {
        if (!$this->isActive()) {
            return;
        }

        // Restore reserved quantity to product
        $this->product->decrement('reserved_quantity', $this->quantity);
        
        $this->update([
            'status' => self::STATUS_RELEASED,
        ]);
    }

    /**
     * Mark as fulfilled (stock shipped)
     */
    public function fulfill(): void
    {
        if ($this->status !== self::STATUS_COMMITTED) {
            return;
        }

        // Deduct from actual quantity
        $this->product->decrement('quantity', $this->quantity);
        $this->product->decrement('reserved_quantity', $this->quantity);
        
        $this->update([
            'status' => self::STATUS_FULFILLED,
            'fulfilled_at' => now(),
        ]);
    }
}
