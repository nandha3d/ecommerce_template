<?php

namespace App\Services;

use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class CartService
{
    /**
     * Get or create a cart for the current request.
     * Does NOT auto-merge guest carts - use mergeGuestCart() explicitly after login.
     */
    public function getOrCreateCart(Request $request, bool $forUser = true): Cart
    {
        $user = $forUser ? auth()->user() : null;
        $sessionId = $request->cookie('cart_session_id') ?? $request->header('X-Cart-Session');

        // If user is authenticated, get/create their cart by user_id ONLY
        if ($user) {
            return $this->getOrCreateUserCart($user->id);
        }

        // Guest cart - find by session_id or create new
        return $this->getOrCreateGuestCart($sessionId);
    }

    /**
     * Get or create a cart for an authenticated user.
     * Only looks up by user_id, never by session_id.
     */
    public function getOrCreateUserCart(int $userId): Cart
    {
        return DB::transaction(function () use ($userId) {
            // Use lockForUpdate to prevent race conditions
            $cart = Cart::where('user_id', $userId)
                ->lockForUpdate()
                ->first();

            if ($cart) {
                // Refresh expiry on access
                $cart->update(['expires_at' => now()->addDays(30)]);
                return $cart;
            }

            // Create new cart for user
            return Cart::create([
                'user_id' => $userId,
                'expires_at' => now()->addDays(30),
            ]);
        });
    }

    /**
     * Get or create a guest cart by session ID.
     */
    public function getOrCreateGuestCart(?string $sessionId): Cart
    {
        if ($sessionId) {
            // First, just check if ANY cart exists with this ID to avoid Unique Constraint Violation
            $existingCart = Cart::where('session_id', $sessionId)->first();

            if ($existingCart) {
                // If the cart belongs to a registered user, we (guest) cannot use it.
                // We must generate a completely new session ID.
                if ($existingCart->user_id) {
                    // Passing null will trigger the model to generate a fresh UUID
                    return Cart::create([
                        'session_id' => null,
                        'expires_at' => now()->addDays(30),
                    ]);
                }

                // If it's a guest cart (even if expired), we revive/reuse it.
                $existingCart->update(['expires_at' => now()->addDays(30)]);
                return $existingCart;
            }
        }

        // Create new guest cart (session_id auto-generated in model boot)
        return Cart::create([
            'session_id' => $sessionId,
            'expires_at' => now()->addDays(30),
        ]);
    }

    /**
     * Merge guest cart into user cart.
     * This is the SAFE merge - finds carts independently then merges.
     *
     * @param int $userId The authenticated user's ID
     * @param string $guestSessionId The guest cart's session ID
     * @return Cart The user's cart after merge
     */
    public function mergeGuestCart(int $userId, string $guestSessionId): Cart
    {
        return DB::transaction(function () use ($userId, $guestSessionId) {
            // Get user cart (create if needed) with lock
            $userCart = Cart::where('user_id', $userId)
                ->lockForUpdate()
                ->first();

            if (!$userCart) {
                $userCart = Cart::create([
                    'user_id' => $userId,
                    'expires_at' => now()->addDays(30),
                ]);
            }

            // Find guest cart with lock - MUST be null user_id
            $guestCart = Cart::where('session_id', $guestSessionId)
                ->whereNull('user_id')
                ->lockForUpdate()
                ->first();

            // If no guest cart or it's the same cart, nothing to merge
            if (!$guestCart || $guestCart->id === $userCart->id) {
                return $userCart->load('items.product');
            }

            // Merge items from guest cart to user cart
            foreach ($guestCart->items as $guestItem) {
                $this->addOrUpdateItem(
                    $userCart,
                    $guestItem->product_id,
                    $guestItem->quantity,
                    $guestItem->price,
                    $guestItem->gst_rate,
                    true // merge mode - add to existing quantity
                );
            }

            // Delete guest cart and its items
            $guestCart->items()->delete();
            $guestCart->delete();

            return $userCart->fresh('items.product');
        });
    }

    /**
     * Add or update an item in the cart with proper concurrency handling.
     *
     * @param Cart $cart
     * @param int $productId
     * @param int $quantity
     * @param float|null $price If null, fetches from product
     * @param float|null $gstRate If null, fetches from product
     * @param bool $addToExisting If true, adds to existing quantity; if false, replaces
     * @return CartItem
     */
    public function addOrUpdateItem(
        Cart $cart,
        int $productId,
        int $quantity,
        ?float $price = null,
        ?float $gstRate = null,
        bool $addToExisting = false
    ): CartItem {
        return DB::transaction(function () use ($cart, $productId, $quantity, $price, $gstRate, $addToExisting) {
            // Get product for price/gst if not provided
            if ($price === null || $gstRate === null) {
                $product = Product::findOrFail($productId);
                $price = $price ?? $product->price;
                $gstRate = $gstRate ?? $product->gst_rate;
            }

            // Try to find existing item with lock
            $existingItem = CartItem::where('cart_id', $cart->id)
                ->where('product_id', $productId)
                ->lockForUpdate()
                ->first();

            if ($existingItem) {
                $newQuantity = $addToExisting
                    ? min($existingItem->quantity + $quantity, 10)
                    : $quantity;

                $existingItem->update([
                    'quantity' => $newQuantity,
                    'price' => $price,
                    'gst_rate' => $gstRate,
                ]);

                return $existingItem;
            }

            // Create new item - use firstOrCreate with retry for race condition
            try {
                return CartItem::create([
                    'cart_id' => $cart->id,
                    'product_id' => $productId,
                    'quantity' => min($quantity, 10),
                    'price' => $price,
                    'gst_rate' => $gstRate,
                ]);
            } catch (\Illuminate\Database\QueryException $e) {
                // Duplicate key - another request created it, update instead
                if ($e->errorInfo[1] == 1062 || str_contains($e->getMessage(), 'UNIQUE constraint')) {
                    $item = CartItem::where('cart_id', $cart->id)
                        ->where('product_id', $productId)
                        ->lockForUpdate()
                        ->firstOrFail();

                    $newQuantity = $addToExisting
                        ? min($item->quantity + $quantity, 10)
                        : $quantity;

                    $item->update([
                        'quantity' => $newQuantity,
                        'price' => $price,
                        'gst_rate' => $gstRate,
                    ]);

                    return $item;
                }
                throw $e;
            }
        });
    }

    /**
     * Update item quantity (set to specific value).
     *
     * @param Cart $cart
     * @param int $productId
     * @param int $quantity
     * @return CartItem|null Returns null if quantity is 0 (item deleted)
     */
    public function updateItemQuantity(Cart $cart, int $productId, int $quantity): ?CartItem
    {
        return DB::transaction(function () use ($cart, $productId, $quantity) {
            $item = CartItem::where('cart_id', $cart->id)
                ->where('product_id', $productId)
                ->lockForUpdate()
                ->first();

            if (!$item) {
                return null;
            }

            if ($quantity <= 0) {
                $item->delete();
                return null;
            }

            $item->update(['quantity' => min($quantity, 10)]);
            return $item;
        });
    }

    /**
     * Remove an item from the cart.
     */
    public function removeItem(Cart $cart, int $productId): bool
    {
        return DB::transaction(function () use ($cart, $productId) {
            $item = CartItem::where('cart_id', $cart->id)
                ->where('product_id', $productId)
                ->lockForUpdate()
                ->first();

            if (!$item) {
                return false;
            }

            $item->delete();
            return true;
        });
    }

    /**
     * Clear all items from the cart.
     */
    public function clearCart(Cart $cart): void
    {
        DB::transaction(function () use ($cart) {
            $cart->items()->delete();
            $cart->touch();
        });
    }

    /**
     * Validate cart for checkout - checks stock, prices, and calculates totals.
     *
     * @param Cart $cart
     * @return array{valid: bool, errors: array, items: array, totals: array}
     */
    public function validateForCheckout(Cart $cart): array
    {
        $cart->load('items.product');

        $errors = [];
        $validItems = [];
        $subtotal = 0;
        $totalGst = 0;
        $itemsUpdated = false;

        foreach ($cart->items as $item) {
            $product = $item->product;

            // Check if product exists and is active
            if (!$product || !$product->is_active) {
                $errors[] = [
                    'product_id' => $item->product_id,
                    'type' => 'unavailable',
                    'message' => "Product '{$item->product_id}' is no longer available",
                ];
                continue;
            }

            // Check stock
            if ($product->stock <= 0) {
                $errors[] = [
                    'product_id' => $product->id,
                    'type' => 'out_of_stock',
                    'message' => "{$product->name} is out of stock",
                ];
                continue;
            }

            // Check if quantity exceeds stock
            $adjustedQuantity = $item->quantity;
            if ($item->quantity > $product->stock) {
                $adjustedQuantity = $product->stock;
                $errors[] = [
                    'product_id' => $product->id,
                    'type' => 'quantity_adjusted',
                    'message' => "{$product->name} quantity adjusted to {$product->stock} (maximum available)",
                    'original_quantity' => $item->quantity,
                    'adjusted_quantity' => $adjustedQuantity,
                ];
            }

            // Check if price changed
            $priceChanged = abs($item->price - $product->price) > 0.01;
            $gstChanged = abs($item->gst_rate - $product->gst_rate) > 0.01;

            if ($priceChanged || $gstChanged) {
                $errors[] = [
                    'product_id' => $product->id,
                    'type' => 'price_changed',
                    'message' => "{$product->name} price has been updated",
                    'old_price' => $item->price,
                    'new_price' => $product->price,
                ];
            }

            // Calculate line totals using CURRENT product price
            $lineTotal = $product->price * $adjustedQuantity;
            $lineGst = $lineTotal * ($product->gst_rate / 100);

            $subtotal += $lineTotal;
            $totalGst += $lineGst;

            $validItems[] = [
                'product_id' => $product->id,
                'product_name' => $product->name,
                'quantity' => $adjustedQuantity,
                'price' => $product->price,
                'gst_rate' => $product->gst_rate,
                'line_total' => round($lineTotal, 2),
                'line_gst' => round($lineGst, 2),
                'line_total_with_gst' => round($lineTotal + $lineGst, 2),
            ];

            // Update cart item if needed
            if ($priceChanged || $gstChanged || $adjustedQuantity !== $item->quantity) {
                $item->update([
                    'quantity' => $adjustedQuantity,
                    'price' => $product->price,
                    'gst_rate' => $product->gst_rate,
                ]);
                $itemsUpdated = true;
            }
        }

        $hasBlockingErrors = collect($errors)->contains(function ($error) {
            return in_array($error['type'], ['unavailable', 'out_of_stock']);
        });

        return [
            'valid' => !$hasBlockingErrors && count($validItems) > 0,
            'errors' => $errors,
            'items_updated' => $itemsUpdated,
            'items' => $validItems,
            'totals' => [
                'subtotal' => round($subtotal, 2),
                'gst' => round($totalGst, 2),
                'total' => round($subtotal + $totalGst, 2),
                'item_count' => array_sum(array_column($validItems, 'quantity')),
            ],
        ];
    }

    /**
     * Get cart session ID for response cookie.
     */
    public function getCartSessionCookie(Cart $cart): \Symfony\Component\HttpFoundation\Cookie
    {
        return cookie(
            'cart_session_id',
            $cart->session_id,
            60 * 24 * 30, // 30 days
            '/',
            null,
            config('app.env') === 'production', // secure in production
            true, // httpOnly
            false,
            'Lax'
        );
    }

    /**
     * Clean up expired carts.
     *
     * @return int Number of carts deleted
     */
    public function cleanupExpiredCarts(): int
    {
        return DB::transaction(function () {
            // Delete cart items for expired carts first
            $expiredCartIds = Cart::where('expires_at', '<', now())
                ->pluck('id');

            CartItem::whereIn('cart_id', $expiredCartIds)->delete();

            // Delete the expired carts
            return Cart::where('expires_at', '<', now())->delete();
        });
    }
}
