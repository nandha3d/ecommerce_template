<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class CartItem extends Model
{
    use HasFactory;

    protected $fillable = [
        'cart_id',
        'product_id',
        'quantity',
        'price',
        'gst_rate',
    ];

    protected function casts(): array
    {
        return [
            'price' => 'decimal:2',
            'gst_rate' => 'decimal:2',
        ];
    }

    /**
     * Get the cart that owns the item.
     */
    public function cart()
    {
        return $this->belongsTo(Cart::class);
    }

    /**
     * Get the product.
     */
    public function product()
    {
        return $this->belongsTo(Product::class);
    }

    /**
     * Get the line total (price * quantity, before GST).
     */
    public function getLineTotalAttribute(): float
    {
        return $this->price * $this->quantity;
    }

    /**
     * Get the GST amount for this line item.
     */
    public function getLineGstAmountAttribute(): float
    {
        return $this->line_total * ($this->gst_rate / 100);
    }

    /**
     * Get the line total with GST included.
     */
    public function getLineTotalWithGstAttribute(): float
    {
        return $this->line_total + $this->line_gst_amount;
    }
}
