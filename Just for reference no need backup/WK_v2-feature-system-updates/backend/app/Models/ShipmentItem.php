<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * ShipmentItem Model
 * 
 * Tracks which items from an order are included in each shipment.
 * Supports partial fulfillment and split shipments.
 */
class ShipmentItem extends Model
{
    protected $fillable = [
        'shipment_id',
        'order_item_id',
        'quantity',
    ];

    protected function casts(): array
    {
        return [
            'quantity' => 'integer',
        ];
    }

    // Relationships
    public function shipment(): BelongsTo
    {
        return $this->belongsTo(Shipment::class);
    }

    public function orderItem(): BelongsTo
    {
        return $this->belongsTo(OrderItem::class);
    }

    /**
     * Get remaining quantity to fulfill for this order item
     */
    public static function getRemainingQuantity(int $orderItemId): int
    {
        $orderItem = OrderItem::find($orderItemId);
        if (!$orderItem) {
            return 0;
        }

        $shippedQuantity = self::where('order_item_id', $orderItemId)
            ->whereHas('shipment', function ($query) {
                $query->whereNotIn('status', [Shipment::STATUS_CANCELLED]);
            })
            ->sum('quantity');

        return max(0, $orderItem->quantity - $shippedQuantity);
    }
}
