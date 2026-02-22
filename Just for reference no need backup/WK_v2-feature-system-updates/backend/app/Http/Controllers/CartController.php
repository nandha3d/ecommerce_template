<?php

namespace App\Http\Controllers;

use App\Models\Cart;
use App\Models\Product;
use App\Services\CartService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CartController extends Controller
{
    public function __construct(
        protected CartService $cartService
    ) {
    }

    /**
     * Get current cart.
     */
    public function index(Request $request): JsonResponse
    {
        $cart = $this->cartService->getOrCreateCart($request);
        $cart->load('items.product');

        return $this->respondWithCart($cart);
    }

    /**
     * Add item to cart.
     * Uses transactional logic to handle concurrent requests safely.
     */
    public function addItem(Request $request): JsonResponse
    {
        $request->validate([
            'product_id' => 'required|exists:products,id',
            'quantity' => 'required|integer|min:1|max:10',
        ]);

        $product = Product::findOrFail($request->product_id);

        if (!$product->isInStock()) {
            return response()->json([
                'success' => false,
                'message' => 'Product is out of stock',
            ], 422);
        }

        $cart = $this->cartService->getOrCreateCart($request);

        // Check current quantity in cart + requested
        $existingItem = $cart->items()->where('product_id', $product->id)->first();
        $currentQty = $existingItem ? $existingItem->quantity : 0;
        $newTotalQty = $currentQty + $request->quantity;

        if ($newTotalQty > $product->stock) {
            return response()->json([
                'success' => false,
                'message' => "Cannot add more. Only {$product->stock} items available" . 
                    ($currentQty > 0 ? " ({$currentQty} already in cart)" : ''),
            ], 422);
        }

        // Use service method with proper transaction handling
        $this->cartService->addOrUpdateItem(
            $cart,
            $product->id,
            $request->quantity,
            $product->price,
            $product->gst_rate,
            true // add to existing quantity
        );

        $cart->touch();
        $cart->load('items.product');

        return $this->respondWithCart($cart, 'Item added to cart');
    }

    /**
     * Update cart item quantity.
     * Uses transactional logic to handle concurrent requests safely.
     */
    public function updateItem(Request $request, int $productId): JsonResponse
    {
        $request->validate([
            'quantity' => 'required|integer|min:0|max:10',
        ]);

        $cart = $this->cartService->getOrCreateCart($request);

        if ($request->quantity === 0) {
            $removed = $this->cartService->removeItem($cart, $productId);
            if (!$removed) {
                return response()->json([
                    'success' => false,
                    'message' => 'Item not found in cart',
                ], 404);
            }
        } else {
            $product = Product::find($productId);
            if (!$product) {
                return response()->json([
                    'success' => false,
                    'message' => 'Product not found',
                ], 404);
            }

            if ($request->quantity > $product->stock) {
                return response()->json([
                    'success' => false,
                    'message' => "Only {$product->stock} items available in stock",
                ], 422);
            }

            $item = $this->cartService->updateItemQuantity($cart, $productId, $request->quantity);
            if (!$item) {
                return response()->json([
                    'success' => false,
                    'message' => 'Item not found in cart',
                ], 404);
            }
        }

        $cart->touch();
        $cart->load('items.product');

        return $this->respondWithCart($cart, 'Cart updated');
    }

    /**
     * Remove item from cart.
     */
    public function removeItem(Request $request, int $productId): JsonResponse
    {
        $cart = $this->cartService->getOrCreateCart($request);
        
        $removed = $this->cartService->removeItem($cart, $productId);
        if (!$removed) {
            return response()->json([
                'success' => false,
                'message' => 'Item not found in cart',
            ], 404);
        }

        $cart->touch();
        $cart->load('items.product');

        return $this->respondWithCart($cart, 'Item removed from cart');
    }

    /**
     * Clear entire cart.
     */
    public function clear(Request $request): JsonResponse
    {
        $cart = $this->cartService->getOrCreateCart($request);
        $this->cartService->clearCart($cart);

        return $this->respondWithCart($cart, 'Cart cleared');
    }

    /**
     * Merge guest cart with user cart after login.
     * Uses dedicated merge method to avoid race conditions.
     */
    public function merge(Request $request): JsonResponse
    {
        $request->validate([
            'session_id' => 'required|string',
        ]);

        $user = auth()->user();
        
        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'Authentication required',
            ], 401);
        }

        $cart = $this->cartService->mergeGuestCart($user->id, $request->session_id);

        return $this->respondWithCart($cart, 'Cart merged successfully');
    }

    /**
     * Validate cart for checkout.
     * Checks stock availability, price changes, and returns updated totals.
     */
    public function validateForCheckout(Request $request): JsonResponse
    {
        $cart = $this->cartService->getOrCreateCart($request);
        
        if ($cart->items()->count() === 0) {
            return response()->json([
                'success' => false,
                'message' => 'Cart is empty',
            ], 422);
        }

        $validation = $this->cartService->validateForCheckout($cart);

        return response()->json([
            'success' => true,
            'data' => [
                'valid' => $validation['valid'],
                'errors' => $validation['errors'],
                'items_updated' => $validation['items_updated'],
                'items' => $validation['items'],
                'totals' => $validation['totals'],
                'cart' => $validation['items_updated'] ? $this->formatCart($cart->fresh('items.product')) : null,
            ],
        ])->withCookie($this->cartService->getCartSessionCookie($cart));
    }

    /**
     * Respond with cart data and cookie.
     */
    protected function respondWithCart(Cart $cart, ?string $message = null): JsonResponse
    {
        $response = [
            'success' => true,
            'data' => [
                'cart' => $this->formatCart($cart),
            ],
        ];

        if ($message) {
            $response['message'] = $message;
        }

        return response()->json($response)
            ->withCookie($this->cartService->getCartSessionCookie($cart));
    }

    /**
     * Format cart for response.
     */
    protected function formatCart(Cart $cart): array
    {
        return [
            'id' => $cart->id,
            'session_id' => $cart->session_id,
            'items' => $cart->items->map(function ($item) {
                return [
                    'id' => $item->id,
                    'product_id' => $item->product_id,
                    'product' => $item->product,
                    'quantity' => $item->quantity,
                    'price' => $item->price,
                    'gst_rate' => $item->gst_rate,
                    'line_total' => $item->line_total,
                    'line_gst_amount' => $item->line_gst_amount,
                    'line_total_with_gst' => $item->line_total_with_gst,
                ];
            }),
            'subtotal' => $cart->subtotal,
            'total_gst' => $cart->total_gst,
            'total' => $cart->total,
            'total_items' => $cart->total_items,
        ];
    }
}
