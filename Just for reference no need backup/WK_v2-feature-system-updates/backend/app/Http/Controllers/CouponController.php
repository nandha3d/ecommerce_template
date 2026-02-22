<?php

namespace App\Http\Controllers;

use App\Services\CouponService;
use App\Models\Cart;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CouponController extends Controller
{
    public function __construct(
        private CouponService $couponService
    ) {
    }

    /**
     * Apply a coupon to the current cart.
     * 
     * POST /api/cart/coupon
     */
    public function apply(Request $request): JsonResponse
    {
        $request->validate([
            'code' => 'required|string|max:50',
        ]);

        $cart = $this->getCart($request);

        if (!$cart || $cart->items->isEmpty()) {
            return response()->json([
                'success' => false,
                'message' => 'Cart is empty',
            ], 400);
        }

        $userId = auth()->id();
        $guestEmail = $cart->guest_email;

        $result = $this->couponService->applyCoupon(
            $cart,
            $request->code,
            $userId,
            $guestEmail
        );

        return response()->json($result, $result['success'] ? 200 : 400);
    }

    /**
     * Remove coupon from the current cart.
     * 
     * DELETE /api/cart/coupon
     */
    public function remove(Request $request): JsonResponse
    {
        $cart = $this->getCart($request);

        if (!$cart) {
            return response()->json([
                'success' => false,
                'message' => 'Cart not found',
            ], 404);
        }

        $result = $this->couponService->removeCoupon($cart);

        return response()->json($result);
    }

    /**
     * Get the current cart for the request.
     */
    private function getCart(Request $request): ?Cart
    {
        $sessionId = $request->header('X-Session-ID') ?? $request->cookie('cart_session_id');
        $userId = auth()->id();

        $query = Cart::with('items.product');

        if ($userId) {
            $query->where('user_id', $userId);
        } elseif ($sessionId) {
            $query->where('session_id', $sessionId)->whereNull('user_id');
        } else {
            return null;
        }

        return $query->first();
    }
}
