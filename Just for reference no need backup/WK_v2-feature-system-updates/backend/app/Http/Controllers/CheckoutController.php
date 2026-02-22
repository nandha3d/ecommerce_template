<?php

namespace App\Http\Controllers;

use App\Http\Requests\CheckoutRequest;
use App\Mail\OrderConfirmationMail;
use App\Models\Cart;
use App\Models\Order;
use App\Models\OrderItem;
use App\Services\CartService;
use App\Services\FraudDetectionService;
use App\Services\RazorpayService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;

class CheckoutController extends Controller
{
    public function __construct(
        protected CartService $cartService,
        protected RazorpayService $razorpayService,
        protected \App\Services\PaymentService $paymentService,
        protected FraudDetectionService $fraudService
    ) {
    }

    /**
     * Initialize checkout and create Razorpay order.
     * 
     * Supports X-Idempotency-Key header to prevent duplicate orders on retries.
     * If the same idempotency key is used, returns the existing pending order.
     * Includes fraud detection and velocity checks.
     */
    public function init(CheckoutRequest $request): JsonResponse
    {
        // Get or generate idempotency key
        $idempotencyKey = $request->header('X-Idempotency-Key');

        // If idempotency key provided, check for existing order
        if ($idempotencyKey) {
            $existingOrder = Order::where('idempotency_key', $idempotencyKey)
                ->where('payment_status', Order::PAYMENT_PENDING)
                ->where('created_at', '>=', now()->subHours(24)) // Only within 24 hours
                ->first();

            if ($existingOrder) {
                Log::info("Returning existing order for idempotency key", [
                    'order_id' => $existingOrder->order_id,
                    'idempotency_key' => $idempotencyKey,
                ]);

                return response()->json([
                    'success' => true,
                    'message' => 'Checkout initialized (existing order)',
                    'data' => [
                        'order' => [
                            'id' => $existingOrder->id,
                            'order_id' => $existingOrder->order_id,
                            'total' => $existingOrder->total,
                        ],
                        'razorpay' => [
                            'order_id' => $existingOrder->razorpay_order_id,
                            'amount' => (int) ($existingOrder->total * 100),
                            'currency' => $existingOrder->currency,
                            'key_id' => config('razorpay.key_id'),
                        ],
                        'customer' => [
                            'name' => $existingOrder->shipping_name,
                            'email' => $existingOrder->shipping_email,
                            'phone' => $existingOrder->shipping_phone,
                        ],
                    ],
                ]);
            }
        }

        $cart = $this->cartService->getOrCreateCart($request);
        $cart->load('items.product');

        if ($cart->items->isEmpty()) {
            return response()->json([
                'success' => false,
                'message' => 'Cart is empty',
            ], 422);
        }

        // Validate stock availability
        foreach ($cart->items as $item) {
            if (!$item->product->isInStock()) {
                return response()->json([
                    'success' => false,
                    'message' => "{$item->product->name} is out of stock",
                ], 422);
            }

            if ($item->quantity > $item->product->stock) {
                return response()->json([
                    'success' => false,
                    'message' => "Only {$item->product->stock} units of {$item->product->name} available",
                ], 422);
            }
        }

        // Calculate totals for fraud check
        $subtotal = $cart->subtotal;
        $gstAmount = $cart->total_gst;
        $shippingAmount = $this->calculateShipping($subtotal);
        $total = $subtotal + $gstAmount + $shippingAmount;

        // FRAUD DETECTION CHECK
        $fraudCheck = $this->fraudService->check($request, [
            'shipping_email' => $request->shipping_email,
            'shipping_phone' => $request->shipping_phone,
            'total' => $total,
            'card_fingerprint' => $request->header('X-Card-Fingerprint'),
        ], auth()->id());

        if ($fraudCheck->isBlocked()) {
            Log::warning('Checkout blocked by fraud detection', [
                'email' => $request->shipping_email,
                'score' => $fraudCheck->score,
                'reason' => $fraudCheck->reason,
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Unable to process this order. Please contact support.',
                'error_code' => 'FRAUD_BLOCKED',
            ], 403);
        }

        try {
            DB::beginTransaction();

            // Create order with idempotency key and fraud/security metadata
            $order = Order::create([
                'user_id' => auth()->id(),
                'idempotency_key' => $idempotencyKey,
                'status' => Order::STATUS_PENDING,
                'subtotal' => $subtotal,
                'gst_amount' => $gstAmount,
                'shipping_amount' => $shippingAmount,
                'total' => $total,
                'currency' => 'INR',
                'payment_status' => Order::PAYMENT_PENDING,
                'payment_method' => 'razorpay',
                'shipping_name' => $request->shipping_name,
                'shipping_email' => $request->shipping_email,
                'shipping_phone' => $request->shipping_phone,
                // Security metadata
                'ip_address' => $request->ip(),
                'user_agent' => $request->userAgent(),
                'device_fingerprint' => $request->header('X-Device-Fingerprint'),
                'shipping_address_line1' => $request->shipping_address_line1,
                'shipping_address_line2' => $request->shipping_address_line2,
                'shipping_city' => $request->shipping_city,
                'shipping_state' => $request->shipping_state,
                'shipping_pincode' => $request->shipping_pincode,
                'shipping_country' => $request->shipping_country ?? 'India',
                'notes' => $request->notes,
            ]);

            // Create order items using stored CartItem values
            foreach ($cart->items as $item) {
                OrderItem::create([
                    'order_id' => $order->id,
                    'product_id' => $item->product_id,
                    'product_name' => $item->product->name,
                    'product_sku' => $item->product->sku,
                    'quantity' => $item->quantity,
                    'price' => $item->price,
                    'gst_rate' => $item->gst_rate,
                    'gst_amount' => $item->line_gst_amount,
                    'total' => $item->line_total_with_gst,
                ]);
            }

            // Create Razorpay order
            $razorpayOrder = $this->razorpayService->createOrder([
                'amount' => (int) ($total * 100), // Amount in paise
                'currency' => 'INR',
                'receipt' => $order->order_id,
                'notes' => [
                    'order_id' => $order->id,
                    'customer_email' => $request->shipping_email,
                ],
            ]);

            // Update order with Razorpay order ID
            $order->update([
                'razorpay_order_id' => $razorpayOrder['id'],
            ]);

            DB::commit();

            // Generate access token for guest orders
            $guestAccessToken = null;
            if (!auth()->id()) {
                $guestAccessToken = $order->generateAccessToken();
            }

            return response()->json([
                'success' => true,
                'message' => 'Checkout initialized',
                'data' => [
                    'order' => [
                        'id' => $order->id,
                        'order_id' => $order->order_id,
                        'total' => $order->total,
                    ],
                    'razorpay' => [
                        'order_id' => $razorpayOrder['id'],
                        'amount' => $razorpayOrder['amount'],
                        'currency' => $razorpayOrder['currency'],
                        'key_id' => config('razorpay.key_id'),
                    ],
                    'customer' => [
                        'name' => $request->shipping_name,
                        'email' => $request->shipping_email,
                        'phone' => $request->shipping_phone,
                    ],
                    'guest_access_token' => $guestAccessToken,
                    'tracking_url' => $guestAccessToken
                        ? config('app.frontend_url') . '/track/' . $order->order_id . '?token=' . $guestAccessToken
                        : config('app.frontend_url') . '/track/' . $order->order_id,
                ],
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Checkout init failed: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'Failed to initialize checkout',
            ], 500);
        }
    }

    /**
     * Verify payment after Razorpay callback.
     */
    public function verify(Request $request): JsonResponse
    {
        $request->validate([
            'razorpay_order_id' => 'required|string',
            'razorpay_payment_id' => 'required|string',
            'razorpay_signature' => 'required|string',
        ]);

        $order = Order::where('razorpay_order_id', $request->razorpay_order_id)->first();

        if (!$order) {
            return response()->json([
                'success' => false,
                'message' => 'Order not found',
            ], 404);
        }

        // Verify signature locally first
        $isValid = $this->razorpayService->verifySignature(
            $request->razorpay_order_id,
            $request->razorpay_payment_id,
            $request->razorpay_signature
        );

        if (!$isValid) {
            $this->paymentService->markAsFailed($order, 'Invalid payment signature');

            return response()->json([
                'success' => false,
                'message' => 'Payment verification failed. Invalid signature.',
            ], 422);
        }

        try {
            // Use PaymentService for idempotent processing
            $this->paymentService->markAsPaid(
                $order,
                $request->razorpay_payment_id,
                $request->razorpay_signature
            );

            // Clear cart
            $cart = $this->cartService->getOrCreateCart($request);
            $cart->items()->delete();

            return response()->json([
                'success' => true,
                'message' => 'Payment verified successfully',
                'data' => [
                    'order' => [
                        'id' => $order->id,
                        'order_id' => $order->order_id,
                        'status' => Order::STATUS_CONFIRMED, // Optimistic status for UI
                        'total' => $order->total,
                    ],
                ],
            ]);
        } catch (\Exception $e) {
            Log::error('Payment verification failed in controller: ' . $e->getMessage());

            // Return user-friendly message
            $userMessage = str_contains($e->getMessage(), 'Insufficient stock')
                ? $e->getMessage()
                : 'Failed to process payment. Please contact support if money was deducted.';

            return response()->json([
                'success' => false,
                'message' => $userMessage,
            ], 500);
        }
    }

    /**
     * Calculate shipping cost.
     */
    protected function calculateShipping(float $subtotal): float
    {
        // Free shipping for orders above ₹500
        if ($subtotal >= 500) {
            return 0;
        }

        return 50; // Flat rate shipping
    }
}
