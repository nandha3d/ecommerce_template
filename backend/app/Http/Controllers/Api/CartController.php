<?php
declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\CartResource;
use App\Http\Requests\UpdateCartItemRequest;
use App\Http\Requests\ApplyCouponRequest;
use App\Http\Requests\MergeCartRequest;
use App\Http\Requests\CartItemRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Core\Cart\Services\CartService;
use Illuminate\Support\Facades\Log;
use App\Enums\ApiErrorCode;
use App\Traits\StandardizesApiResponse;

class CartController extends Controller
{
    use StandardizesApiResponse;

    private CartService $cartService;

    public function __construct(CartService $cartService)
    {
        $this->cartService = $cartService;
    }

    /**
     * Get current cart.
     */
    public function index(Request $request): JsonResponse
    {
        $cart = $this->getOrCreateCart($request);
        $cart->load(['items.product.images', 'items.variant', 'coupon']);

        return $this->success(new CartResource($cart), 'Cart retrieved', 200, ['X-Cart-Session' => $cart->session_id]);
    }

    /**
     * Add item to cart.
     */
    public function addItem(CartItemRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $cart = $this->getOrCreateCart($request);
        
        try {
            $this->cartService->addItem(
                $cart,
                $validated['product_id'],
                $validated['quantity'] ?? 1,
                $validated['variant_id']
            );

            $cart->load(['items.product.images', 'items.variant', 'coupon']);

            return $this->success(new CartResource($cart), 'Item added to cart', 200, ['X-Cart-Session' => $cart->session_id]);
        } catch (\Exception $e) {
            return $this->error($e->getMessage(), ApiErrorCode::CART_EMPTY->value, 400);
        }
    }

    /**
     * Update cart item quantity.
     */
    public function updateItem(UpdateCartItemRequest $request, int $itemId): JsonResponse
    {
        $cart = $this->getOrCreateCart($request);
        $item = $cart->items()->findOrFail($itemId);
        
        try {
            $this->cartService->updateItem($item, $request->input('quantity'));

            $cart->load(['items.product.images', 'items.variant', 'coupon']);

            return $this->success(new CartResource($cart), 'Cart updated', 200, ['X-Cart-Session' => $cart->session_id]);
        } catch (\Exception $e) {
            return $this->error($e->getMessage(), ApiErrorCode::VALIDATION_ERROR->value, 400);
        }
    }

    /**
     * Remove item from cart.
     */
    public function removeItem(Request $request, int $itemId): JsonResponse
    {
        $cart = $this->getOrCreateCart($request);
        $item = $cart->items()->where('id', $itemId)->firstOrFail();
        
        try {
            $this->cartService->removeItem($item);

            $cart->load(['items.product.images', 'items.variant', 'coupon']);

            return $this->success(new CartResource($cart), 'Item removed from cart', 200, ['X-Cart-Session' => $cart->session_id]);
        } catch (\Exception $e) {
            return $this->error($e->getMessage(), ApiErrorCode::INTERNAL_ERROR->value, 400);
        }
    }

    /**
     * Clear cart.
     */
    public function clear(Request $request): JsonResponse
    {
        $cart = $this->getOrCreateCart($request);
        $this->cartService->clear($cart);

        return $this->success(null, 'Cart cleared');
    }

    /**
     * Apply coupon.
     */
    public function applyCoupon(ApplyCouponRequest $request): JsonResponse
    {
        $cart = $this->getOrCreateCart($request);

        try {
            $this->cartService->applyCoupon($cart, $request->input('code'));
            $cart->load(['items.product.images', 'items.variant', 'coupon']);

            return $this->success(new CartResource($cart), 'Coupon applied successfully', 200, ['X-Cart-Session' => $cart->session_id]);
        } catch (\InvalidArgumentException $e) {
            return $this->error($e->getMessage(), ApiErrorCode::INVALID_COUPON->value, 400);
        } catch (\Exception $e) {
            Log::error('Coupon application failed', ['error' => $e->getMessage(), 'cart_id' => $cart->id]);
            return $this->error('Failed to apply coupon', ApiErrorCode::SERVER_ERROR->value, 500);
        }
    }

    /**
     * Remove coupon.
     */
    public function removeCoupon(Request $request): JsonResponse
    {
        $cart = $this->getOrCreateCart($request);
        
        try {
            $this->cartService->removeCoupon($cart);
            $cart->load(['items.product.images', 'items.variant', 'coupon']);

            return $this->success(new CartResource($cart), 'Coupon removed', 200, ['X-Cart-Session' => $cart->session_id]);
        } catch (\Exception $e) {
            return $this->error($e->getMessage(), ApiErrorCode::INTERNAL_ERROR->value, 400);
        }
    }

    /**
     * Merge guest cart with user cart.
     */
    public function merge(MergeCartRequest $request): JsonResponse
    {
        if (!auth()->check()) {
            return $this->error('Authentication required', ApiErrorCode::UNAUTHORIZED->value, 401);
        }

        $guestCart = $this->cartService->findBySessionId($request->input('guest_cart_id'));
        
        if (!$guestCart) {
            return $this->error('Guest cart not found', ApiErrorCode::CART_NOT_FOUND->value, 404);
        }

        $userCart = $this->cartService->getOrCreateByUser((int)auth()->id());
        
        try {
            $this->cartService->merge($userCart, $guestCart);

            $userCart->load(['items.product.images', 'items.variant', 'coupon']);

            return $this->success(new CartResource($userCart), 'Carts merged successfully', 200, ['X-Cart-Session' => $userCart->session_id]);
        } catch (\Exception $e) {
            return $this->error($e->getMessage(), ApiErrorCode::INTERNAL_ERROR->value, 400);
        }
    }

    /**
     * Get or create cart for current user/session.
     */
    private function getOrCreateCart(Request $request): \App\Models\Cart
    {
        $userId = auth('api')->id();
        $sessionId = $request->header('X-Cart-Session') ?? $request->input('session_id');

        if (!$userId && !$sessionId) {
            $sessionId = 'guest_' . bin2hex(random_bytes(16));
            
            Log::warning('Cart request without X-Cart-Session header', [
                'ip' => $request->ip(),
                'user_agent' => $request->userAgent(),
            ]);
        }

        if ($sessionId && !preg_match('/^(cart_|guest_)[a-zA-Z0-9]{20,64}$/', $sessionId)) {
            $sessionId = 'guest_' . bin2hex(random_bytes(16));
        }

        $cart = $this->cartService->getCart($userId ? (int)$userId : null, $sessionId);

        $this->authorize('view', $cart);

        if (!$userId && $cart->session_id && $cart->session_id !== $sessionId) {
             Log::warning('Cart session mismatch', [
                'cart_id' => $cart->id,
                'cart_session' => $cart->session_id,
                'request_session' => $sessionId,
                'ip' => $request->ip(),
            ]);
             abort(403, 'Access denied');
        }
        
        return $cart;
    }
}
