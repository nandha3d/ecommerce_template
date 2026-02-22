<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Address;
use App\Services\ShippingService;
use App\Services\CheckoutService;
use Core\Cart\Services\CartService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use App\Enums\ApiErrorCode;
use Illuminate\Support\Facades\Log;

class CheckoutController extends Controller
{
    protected ShippingService $shippingService;
    protected CheckoutService $checkoutService;
    protected CartService $cartService;

    public function __construct(
        ShippingService $shippingService,
        CheckoutService $checkoutService,
        CartService $cartService
    ) {
        $this->shippingService = $shippingService;
        $this->checkoutService = $checkoutService;
        $this->cartService = $cartService;
    }

    /**
     * Get shipping rates for a cart and address
     */
    public function getShippingRates(Request $request, int $addressId): JsonResponse
    {
        $user = auth()->user();
        $address = Address::where('user_id', $user->id)->findOrFail($addressId);
        
        $sessionId = $request->header('X-Cart-Session');
        $cart = $this->cartService->getCart($user->id, $sessionId);

        if (!$cart || $cart->items->isEmpty()) {
            return $this->error('Cart is empty', ApiErrorCode::CART_EMPTY->value, 400);
        }

        try {
            // We create a temporary order object or pass a mock for rate calculation
            // For now, let's assume we can pass the cart and address to a revised ShippingService method
            // or we temporarily mock an Order.
            
            $mockOrder = new \App\Models\Order([
                'total' => $cart->total, // scaled integer
                'shipping_address_id' => $address->id,
            ]);
            $mockOrder->setRelation('items', $cart->items);
            $mockOrder->setRelation('shippingAddress', $address);

            $rates = $this->shippingService->calculateShippingRates($mockOrder);

            return $this->success($rates, 'Shipping rates calculated');
        } catch (\Exception $e) {
            Log::error('Shipping rate calculation failed', ['error' => $e->getMessage()]);
            return $this->error('Failed to calculate shipping rates', ApiErrorCode::SERVER_ERROR->value, 500);
        }
    }

    /**
     * Initiate checkout (Place pending order and prepare payment)
     */
    public function initiate(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'shipping_address_id' => 'required|exists:addresses,id',
            'billing_address_id' => 'nullable|exists:addresses,id',
            'shipping_carrier' => 'required|string',
            'payment_method' => 'required|string|in:razorpay,cod,stripe',
            'notes' => 'nullable|string',
        ]);

        $user = auth()->user();
        $sessionId = $request->header('X-Cart-Session');
        $cart = $this->cartService->getCart($user->id, $sessionId);

        if (!$cart || $cart->items->isEmpty()) {
            return $this->error('Cart is empty', ApiErrorCode::CART_EMPTY->value, 400);
        }

        try {
            $orderData = $validated;
            $orderData['shipping_method'] = $validated['shipping_carrier'];
            
            $result = $this->checkoutService->placeOrder($user, $cart, $orderData);

            return $this->success([
                'order' => $result['order'],
                'client_secret' => $result['client_secret'] ?? null,
                'razorpay_order_id' => $result['transaction_id'] ?? null,
                'checkout_id' => $result['checkout_id'] ?? null,
            ], 'Checkout initiated');
        } catch (\Exception $e) {
            Log::error('Checkout initiation failed', ['error' => $e->getMessage()]);
            return $this->error('Failed to initiate checkout: ' . $e->getMessage(), ApiErrorCode::INTERNAL_ERROR->value, 500);
        }
    }
}
