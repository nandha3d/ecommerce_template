<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Factories\HasFactory;

/**
 * CartRecoveryToken Model
 * 
 * Secure tokens for one-click cart recovery.
 */
class CartRecoveryToken extends Model
{
    use HasFactory;

    protected $fillable = [
        'cart_id',
        'token',
        'discount_code',
        'discount_amount',
        'expires_at',
        'recovered_at',
    ];

    protected function casts(): array
    {
        return [
            'discount_amount' => 'decimal:2',
            'expires_at' => 'datetime',
            'recovered_at' => 'datetime',
        ];
    }

    /**
     * Get the cart
     */
    public function cart(): BelongsTo
    {
        return $this->belongsTo(Cart::class);
    }

    /**
     * Check if token is valid
     */
    public function isValid(): bool
    {
        return $this->expires_at > now() && $this->recovered_at === null;
    }

    /**
     * Check if token was used
     */
    public function wasUsed(): bool
    {
        return $this->recovered_at !== null;
    }

    /**
     * Mark as recovered
     */
    public function markAsRecovered(): void
    {
        $this->update(['recovered_at' => now()]);
        
        // Also update the cart
        $this->cart->update(['recovered_at' => now()]);
    }

    /**
     * Scope: Valid tokens
     */
    public function scopeValid($query)
    {
        return $query->where('expires_at', '>', now())
            ->whereNull('recovered_at');
    }
}
