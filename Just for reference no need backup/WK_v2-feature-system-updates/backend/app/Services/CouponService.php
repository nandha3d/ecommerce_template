<?php

namespace App\Services;

use App\Models\Cart;
use App\Models\Coupon;
use App\Models\CouponRedemption;
use App\Models\Order;
use Illuminate\Support\Facades\Log;

/**
 * CouponService
 * 
 * Handles coupon validation, application, and cart total calculations.
 */
class CouponService
{
    // Shipping threshold
    private const FREE_SHIPPING_THRESHOLD = 500.00;
    private const SHIPPING_COST = 50.00;

    /**
     * Validate a coupon code for a cart.
     * Returns [valid, message, coupon]
     */
    public function validateCoupon(
        string $code,
        Cart $cart,
        ?int $userId = null,
        ?string $guestEmail = null
    ): array {
        $coupon = Coupon::findByCode($code);

        if (!$coupon) {
            return [false, 'Invalid coupon code', null];
        }

        if (!$coupon->isValid()) {
            return [false, 'This coupon has expired or is not active', null];
        }

        if ($coupon->hasReachedTotalLimit()) {
            return [false, 'This coupon has reached its usage limit', null];
        }

        if ($coupon->hasReachedUserLimit($userId, $guestEmail)) {
            return [false, 'You have already used this coupon', null];
        }

        $subtotal = $cart->subtotal;
        if (!$coupon->meetsMinSubtotal($subtotal)) {
            $min = number_format($coupon->min_subtotal, 2);
            return [false, "Minimum order amount of ₹{$min} required", null];
        }

        return [true, 'Coupon is valid', $coupon];
    }

    /**
     * Apply a coupon to a cart.
     */
    public function applyCoupon(
        Cart $cart,
        string $code,
        ?int $userId = null,
        ?string $guestEmail = null
    ): array {
        [$isValid, $message, $coupon] = $this->validateCoupon($code, $cart, $userId, $guestEmail);

        if (!$isValid) {
            return ['success' => false, 'message' => $message];
        }

        // Calculate discount
        $subtotal = $cart->subtotal;
        $discountAmount = $coupon->calculateDiscount($subtotal);

        // Update cart with coupon
        $cart->applied_coupon_code = $coupon->code;
        $cart->discount_total = $discountAmount;

        // Recalculate totals
        $this->recalculateCartTotals($cart, $coupon);
        $cart->save();

        Log::info('Coupon applied to cart', [
            'cart_id' => $cart->id,
            'coupon' => $coupon->code,
            'discount' => $discountAmount,
        ]);

        return [
            'success' => true,
            'message' => 'Coupon applied successfully',
            'coupon' => [
                'code' => $coupon->code,
                'discount_type' => $coupon->discount_type,
                'discount_amount' => $discountAmount,
            ],
            'totals' => $this->getCartTotals($cart),
        ];
    }

    /**
     * Remove coupon from cart.
     */
    public function removeCoupon(Cart $cart): array
    {
        if (!$cart->applied_coupon_code) {
            return ['success' => false, 'message' => 'No coupon applied'];
        }

        $cart->applied_coupon_code = null;
        $cart->discount_total = 0;

        $this->recalculateCartTotals($cart);
        $cart->save();

        return [
            'success' => true,
            'message' => 'Coupon removed',
            'totals' => $this->getCartTotals($cart),
        ];
    }

    /**
     * Recalculate cart totals with coupon and shipping.
     */
    public function recalculateCartTotals(Cart $cart, ?Coupon $coupon = null): void
    {
        $subtotal = $cart->subtotal;
        $gst = $cart->total_gst;
        $discount = $cart->discount_total;

        // Subtotal after discount (for shipping threshold)
        $subtotalAfterDiscount = max(0, $subtotal - $discount);

        // Calculate shipping
        $shipping = self::SHIPPING_COST;

        // Free shipping conditions
        if ($subtotalAfterDiscount >= self::FREE_SHIPPING_THRESHOLD) {
            $shipping = 0;
        }

        // Free shipping coupon overrides
        if ($coupon && $coupon->providesFreeShipping()) {
            $shipping = 0;
        } elseif ($cart->applied_coupon_code) {
            // Check if applied coupon provides free shipping
            $appliedCoupon = Coupon::findByCode($cart->applied_coupon_code);
            if ($appliedCoupon && $appliedCoupon->providesFreeShipping()) {
                $shipping = 0;
            }
        }

        $cart->shipping_total = $shipping;
        $cart->grand_total = $subtotal + $gst - $discount + $shipping;
    }

    /**
     * Get cart totals breakdown.
     */
    public function getCartTotals(Cart $cart): array
    {
        return [
            'subtotal' => round($cart->subtotal, 2),
            'gst' => round($cart->total_gst, 2),
            'discount' => round($cart->discount_total, 2),
            'shipping' => round($cart->shipping_total, 2),
            'grand_total' => round($cart->grand_total, 2),
            'coupon_code' => $cart->applied_coupon_code,
        ];
    }

    /**
     * Record coupon redemption when order is placed.
     */
    public function recordRedemption(
        Order $order,
        ?int $userId = null,
        ?string $guestEmail = null
    ): ?CouponRedemption {
        $couponCode = $order->coupon_code ?? null;

        if (!$couponCode) {
            return null;
        }

        $coupon = Coupon::findByCode($couponCode);
        if (!$coupon) {
            return null;
        }

        return CouponRedemption::record(
            $coupon,
            $order->discount_total ?? 0,
            $order->subtotal,
            $userId,
            $order->id,
            $guestEmail
        );
    }

    /**
     * Calculate checkout totals (called during checkout init).
     */
    public function calculateCheckoutTotals(Cart $cart): array
    {
        // Ensure totals are up to date
        $this->recalculateCartTotals($cart);

        return $this->getCartTotals($cart);
    }
}
