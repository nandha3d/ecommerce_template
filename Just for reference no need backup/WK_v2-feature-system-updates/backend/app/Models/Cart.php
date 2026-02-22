<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class Cart extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'session_id',
        'expires_at',
        'applied_coupon_code',
        'discount_total',
        'shipping_total',
        'grand_total',
        'guest_email',
    ];

    protected function casts(): array
    {
        return [
            'expires_at' => 'datetime',
        ];
    }

    protected static function boot()
    {
        parent::boot();

        static::creating(function ($cart) {
            if (!$cart->session_id) {
                $cart->session_id = Str::uuid()->toString();
            }
            if (!$cart->expires_at) {
                $cart->expires_at = now()->addDays(30);
            }
        });
    }

    /**
     * Get the user that owns the cart.
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the cart items.
     */
    public function items()
    {
        return $this->hasMany(CartItem::class);
    }

    /**
     * Get the subtotal (before GST).
     * Uses stored CartItem.price to ensure consistency even if product prices change.
     */
    public function getSubtotalAttribute(): float
    {
        return $this->items->sum(function ($item) {
            return $item->line_total;
        });
    }

    /**
     * Get the total GST amount.
     * Uses stored CartItem.price and CartItem.gst_rate for consistency.
     */
    public function getTotalGstAttribute(): float
    {
        return $this->items->sum(function ($item) {
            return $item->line_gst_amount;
        });
    }

    /**
     * Get the total (including GST).
     */
    public function getTotalAttribute(): float
    {
        return $this->subtotal + $this->total_gst;
    }

    /**
     * Get total items count.
     */
    public function getTotalItemsAttribute(): int
    {
        return $this->items->sum('quantity');
    }

    /**
     * Check if cart is abandoned (no activity for 24 hours).
     */
    public function isAbandoned(): bool
    {
        return $this->updated_at->lt(now()->subHours(24)) && $this->items->count() > 0;
    }

    /**
     * Get abandonment emails sent for this cart.
     */
    public function abandonmentEmails()
    {
        return $this->hasMany(CartAbandonmentEmail::class);
    }

    /**
     * Get recovery tokens for this cart.
     */
    public function recoveryTokens()
    {
        return $this->hasMany(CartRecoveryToken::class);
    }
}
