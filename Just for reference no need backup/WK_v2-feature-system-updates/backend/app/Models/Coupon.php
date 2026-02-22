<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Coupon extends Model
{
    use HasFactory, SoftDeletes;

    // Discount types
    public const TYPE_PERCENT = 'percent';
    public const TYPE_FIXED_CART = 'fixed_cart';
    public const TYPE_FREE_SHIPPING = 'free_shipping';

    protected $fillable = [
        'code',
        'description',
        'discount_type',
        'amount',
        'min_subtotal',
        'max_discount',
        'starts_at',
        'ends_at',
        'usage_limit_total',
        'usage_limit_per_user',
        'usage_count',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'amount' => 'decimal:2',
            'min_subtotal' => 'decimal:2',
            'max_discount' => 'decimal:2',
            'starts_at' => 'datetime',
            'ends_at' => 'datetime',
            'is_active' => 'boolean',
        ];
    }

    /**
     * Boot method to uppercase code on save.
     */
    protected static function boot()
    {
        parent::boot();

        static::saving(function ($coupon) {
            $coupon->code = strtoupper(trim($coupon->code));
        });
    }

    /**
     * Get all redemptions for this coupon.
     */
    public function redemptions(): HasMany
    {
        return $this->hasMany(CouponRedemption::class);
    }

    /**
     * Check if coupon is currently valid (active + within date range).
     */
    public function isValid(): bool
    {
        if (!$this->is_active) {
            return false;
        }

        $now = now();

        if ($this->starts_at && $now->lt($this->starts_at)) {
            return false;
        }

        if ($this->ends_at && $now->gt($this->ends_at)) {
            return false;
        }

        return true;
    }

    /**
     * Check if coupon has reached its total usage limit.
     */
    public function hasReachedTotalLimit(): bool
    {
        if ($this->usage_limit_total === null) {
            return false;
        }

        return $this->usage_count >= $this->usage_limit_total;
    }

    /**
     * Check if coupon has reached per-user limit for given user/email.
     */
    public function hasReachedUserLimit(?int $userId, ?string $email = null): bool
    {
        if ($this->usage_limit_per_user === null) {
            return false;
        }

        $query = $this->redemptions();

        if ($userId) {
            $query->where('user_id', $userId);
        } elseif ($email) {
            $query->where('guest_email', $email);
        } else {
            return false; // No identifier, can't check
        }

        return $query->count() >= $this->usage_limit_per_user;
    }

    /**
     * Check if cart meets minimum subtotal requirement.
     */
    public function meetsMinSubtotal(float $subtotal): bool
    {
        if ($this->min_subtotal === null) {
            return true;
        }

        return $subtotal >= $this->min_subtotal;
    }

    /**
     * Calculate the discount amount for a given subtotal.
     */
    public function calculateDiscount(float $subtotal): float
    {
        switch ($this->discount_type) {
            case self::TYPE_PERCENT:
                $discount = $subtotal * ($this->amount / 100);
                // Apply max discount cap if set
                if ($this->max_discount !== null && $discount > $this->max_discount) {
                    $discount = $this->max_discount;
                }
                return round($discount, 2);

            case self::TYPE_FIXED_CART:
                // Don't allow discount greater than subtotal
                return min($this->amount, $subtotal);

            case self::TYPE_FREE_SHIPPING:
                // Returns 0 as cart discount; shipping is handled separately
                return 0;

            default:
                return 0;
        }
    }

    /**
     * Check if this coupon provides free shipping.
     */
    public function providesFreeShipping(): bool
    {
        return $this->discount_type === self::TYPE_FREE_SHIPPING;
    }

    /**
     * Increment usage count.
     */
    public function incrementUsage(): void
    {
        $this->increment('usage_count');
    }

    /**
     * Find a valid coupon by code.
     */
    public static function findByCode(string $code): ?self
    {
        return self::where('code', strtoupper(trim($code)))
            ->where('is_active', true)
            ->first();
    }
}
