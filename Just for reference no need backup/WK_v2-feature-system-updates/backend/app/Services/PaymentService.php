<?php

namespace App\Services;

use App\Mail\OrderConfirmationMail;
use App\Models\Order;
use App\Models\PaymentAttempt;
use App\Models\Product;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class PaymentService
{
    /**
     * Mark an order as paid securely and idempotently.
     * 
     * Fixes implemented:
     * - Row locking to prevent race conditions between verify() and webhook
     * - Safe status transition using Order::transitionPaymentStatus()
     * - Atomic stock decrement with availability check to prevent overselling
     * - Email sent after transaction commit to prevent blocking/rollback issues
     * - Payment attempt recording for audit trail
     * 
     * @param Order $order The order instance (will be re-fetched with lock)
     * @param string $razorpayPaymentId
     * @param string|null $razorpaySignature
     * @param array $gatewayResponse Optional full gateway response for audit
     * @return bool True if payment was processed, False if already paid or transition not allowed.
     * @throws \Exception
     */
    public function markAsPaid(
        Order $order,
        string $razorpayPaymentId,
        ?string $razorpaySignature = null,
        array $gatewayResponse = []
    ): bool {
        $emailOrder = null; // Will hold order data for email after commit

        $result = DB::transaction(function () use ($order, $razorpayPaymentId, $razorpaySignature, $gatewayResponse, &$emailOrder) {
            // Lock the order row for update to prevent concurrent modifications
            // This is critical for preventing verify() and webhook race conditions
            $lockedOrder = Order::where('id', $order->id)->lockForUpdate()->first();

            if (!$lockedOrder) {
                throw new \Exception("Order not found during payment processing");
            }

            // Check if transition to PAID is allowed (idempotent - returns false if already paid)
            if (!$lockedOrder->canTransitionPaymentTo(Order::PAYMENT_PAID)) {
                Log::info("Payment processing skipped: Order #{$lockedOrder->order_id} cannot transition to PAID from {$lockedOrder->payment_status}.");
                return false;
            }

            // Record the payment attempt for audit trail
            PaymentAttempt::recordFromGateway(
                $lockedOrder,
                array_merge($gatewayResponse, ['id' => $razorpayPaymentId]),
                'captured'
            );

            // Reduce stock atomically with availability check to prevent overselling
            // This uses conditional UPDATE to ensure stock >= quantity before decrement
            foreach ($lockedOrder->items as $item) {
                if ($item->product) {
                    $updated = Product::where('id', $item->product_id)
                        ->where('stock', '>=', $item->quantity)
                        ->update(['stock' => DB::raw("stock - {$item->quantity}")]);

                    if ($updated === 0) {
                        // Stock became insufficient during checkout - this shouldn't happen
                        // with proper validation, but we handle it safely
                        Log::error("Stock insufficient for product #{$item->product_id} during payment for order #{$lockedOrder->order_id}");
                        throw new \Exception("Insufficient stock for {$item->product->name}. Please try again.");
                    }
                }
            }

            // Update payment details and status using safe transition
            $lockedOrder->transitionPaymentStatus(Order::PAYMENT_PAID);
            $lockedOrder->update([
                'razorpay_payment_id' => $razorpayPaymentId,
                'razorpay_signature' => $razorpaySignature,
                'status' => Order::STATUS_CONFIRMED,
                'paid_at' => now(),
            ]);

            Log::info("Order #{$lockedOrder->order_id} successfully marked as PAID.");

            // Store order data for email (will be sent after commit)
            $emailOrder = $lockedOrder->fresh(['items.product']);

            return true;
        });

        // Send confirmation email AFTER transaction commit
        // This prevents: 1) Email blocking transaction, 2) Email sent but transaction rolled back
        if ($result && $emailOrder) {
            DB::afterCommit(function () use ($emailOrder) {
                try {
                    Mail::to($emailOrder->shipping_email)->send(new OrderConfirmationMail($emailOrder));
                    Log::info("Order confirmation email sent for #{$emailOrder->order_id}");
                } catch (\Exception $e) {
                    Log::error("Failed to send order confirmation email for #{$emailOrder->order_id}: " . $e->getMessage());
                }
            });
        }

        return $result;
    }

    /**
     * Mark order payment as processing (authorized but not yet captured).
     */
    public function markAsProcessing(Order $order, string $razorpayPaymentId): bool
    {
        return DB::transaction(function () use ($order, $razorpayPaymentId) {
            $lockedOrder = Order::where('id', $order->id)->lockForUpdate()->first();

            if (!$lockedOrder) {
                return false;
            }

            if (!$lockedOrder->canTransitionPaymentTo(Order::PAYMENT_PROCESSING)) {
                return false;
            }

            $lockedOrder->transitionPaymentStatus(Order::PAYMENT_PROCESSING);
            $lockedOrder->update([
                'razorpay_payment_id' => $razorpayPaymentId,
            ]);

            return true;
        });
    }

    /**
     * Mark order as failed SAFELY.
     * 
     * CRITICAL FIX: Only transitions to FAILED if current status allows it.
     * Prevents late "failed" webhooks from overwriting a "paid" status.
     * 
     * @param Order $order
     * @param string|null $reason Optional failure reason
     * @param array $gatewayResponse Optional gateway response for audit
     * @return bool True if marked as failed, False if transition not allowed
     */
    public function markAsFailed(Order $order, ?string $reason = null, array $gatewayResponse = []): bool
    {
        return DB::transaction(function () use ($order, $reason, $gatewayResponse) {
            // Lock the order to check current status safely
            $lockedOrder = Order::where('id', $order->id)->lockForUpdate()->first();

            if (!$lockedOrder) {
                return false;
            }

            // CRITICAL: Only allow transition to FAILED from pending/processing states
            // This prevents a late "failed" webhook from overwriting a "paid" order
            if (!$lockedOrder->canTransitionPaymentTo(Order::PAYMENT_FAILED)) {
                Log::warning("markAsFailed rejected: Order #{$lockedOrder->order_id} cannot transition to FAILED from {$lockedOrder->payment_status}");
                return false;
            }

            // Record the failed payment attempt
            if (!empty($gatewayResponse)) {
                PaymentAttempt::recordFromGateway(
                    $lockedOrder,
                    $gatewayResponse,
                    'failed'
                );
            }

            $lockedOrder->transitionPaymentStatus(Order::PAYMENT_FAILED);
            $lockedOrder->update([
                'failed_at' => now(),
            ]);

            Log::info("Order #{$lockedOrder->order_id} marked as FAILED", [
                'reason' => $reason,
                'previous_status' => $order->payment_status,
            ]);

            return true;
        });
    }

    /**
     * Process a refund for an order.
     * 
     * @param Order $order
     * @param int $amountInPaise Amount to refund in paise (smallest currency unit)
     * @param string $reason Reason for refund
     * @param string $initiatedBy Who initiated the refund (admin email/id)
     * @return array Refund details from gateway
     * @throws \Exception
     */
    public function processRefund(
        Order $order,
        int $amountInPaise,
        string $reason,
        string $initiatedBy
    ): array {
        if (!$order->razorpay_payment_id) {
            throw new \Exception('Order has no payment ID for refund');
        }

        // Validate refund amount
        $maxRefundable = (int) (($order->total - ($order->refunded_amount ?? 0)) * 100);
        if ($amountInPaise > $maxRefundable) {
            throw new \Exception("Refund amount exceeds maximum refundable: ₹" . number_format($maxRefundable / 100, 2));
        }

        $razorpayService = app(RazorpayService::class);

        // Create refund in Razorpay
        $refundResponse = $razorpayService->createRefund(
            $order->razorpay_payment_id,
            $amountInPaise,
            [
                'order_id' => $order->id,
                'reason' => $reason,
                'initiated_by' => $initiatedBy,
            ]
        );

        // Record refund in our database
        \App\Models\Refund::recordFromGateway($order, $refundResponse, $initiatedBy, $reason);

        // Update order refunded amount
        $refundedAmountINR = $amountInPaise / 100;
        $newRefundedAmount = ($order->refunded_amount ?? 0) + $refundedAmountINR;

        // Determine new payment status
        $isFullRefund = $newRefundedAmount >= $order->total;
        $newStatus = $isFullRefund ? Order::PAYMENT_REFUNDED : Order::PAYMENT_PARTIALLY_REFUNDED;

        $order->update([
            'refunded_amount' => $newRefundedAmount,
            'payment_status' => $newStatus,
            'refunded_at' => $isFullRefund ? now() : $order->refunded_at,
            'status' => $isFullRefund ? Order::STATUS_REFUNDED : $order->status,
        ]);

        Log::info("Refund processed for Order #{$order->order_id}", [
            'amount' => $refundedAmountINR,
            'total_refunded' => $newRefundedAmount,
            'is_full_refund' => $isFullRefund,
            'razorpay_refund_id' => $refundResponse['id'] ?? null,
        ]);

        return $refundResponse;
    }

    /**
     * Cancel a pending order.
     */
    public function cancelOrder(Order $order, string $reason, string $cancelledBy): bool
    {
        return DB::transaction(function () use ($order, $reason, $cancelledBy) {
            $lockedOrder = Order::where('id', $order->id)->lockForUpdate()->first();

            if (!$lockedOrder) {
                return false;
            }

            // Can only cancel pending orders
            if (!in_array($lockedOrder->payment_status, [Order::PAYMENT_PENDING, Order::PAYMENT_PROCESSING])) {
                Log::warning("Cannot cancel Order #{$lockedOrder->order_id}: status is {$lockedOrder->payment_status}");
                return false;
            }

            $lockedOrder->update([
                'payment_status' => Order::PAYMENT_CANCELLED,
                'status' => Order::STATUS_CANCELLED,
                'cancelled_at' => now(),
                'notes' => trim(($lockedOrder->notes ?? '') . "\nCancelled by {$cancelledBy}: {$reason}"),
            ]);

            Log::info("Order #{$lockedOrder->order_id} cancelled", [
                'reason' => $reason,
                'cancelled_by' => $cancelledBy,
            ]);

            return true;
        });
    }
}
