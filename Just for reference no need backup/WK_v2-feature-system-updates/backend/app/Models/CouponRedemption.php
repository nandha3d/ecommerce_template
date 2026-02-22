<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CouponRedemption extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'coupon_id',
        'user_id',
        'order_id',
        'guest_email',
        'discount_amount',
        'cart_subtotal',
        'created_at',
    ];

    protected function casts(): array
    {
        return [
            'discount_amount' => 'decimal:2',
            'cart_subtotal' => 'decimal:2',
            'created_at' => 'datetime',
        ];
    }

    /**
     * Get the coupon that was redeemed.
     */
    public function coupon(): BelongsTo
    {
        return $this->belongsTo(Coupon::class);
    }

    /**
     * Get the user who redeemed the coupon.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the order this redemption was applied to.
     */
    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    /**
     * Record a coupon redemption.
     */
    public static function record(
        Coupon $coupon,
        float $discountAmount,
        float $cartSubtotal,
        ?int $userId = null,
        ?int $orderId = null,
        ?string $guestEmail = null
    ): self {
        $redemption = self::create([
            'coupon_id' => $coupon->id,
            'user_id' => $userId,
            'order_id' => $orderId,
            'guest_email' => $guestEmail,
            'discount_amount' => $discountAmount,
            'cart_subtotal' => $cartSubtotal,
            'created_at' => now(),
        ]);

        // Increment coupon usage count
        $coupon->incrementUsage();

        return $redemption;
    }
}
