<?php

namespace App\Http\Controllers;

use App\Mail\OrderConfirmationMail;
use App\Models\Order;
use App\Models\Refund;
use App\Models\WebhookEvent;
use App\Services\RazorpayService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class WebhookController extends Controller
{
    public function __construct(
        protected RazorpayService $razorpayService,
        protected \App\Services\PaymentService $paymentService
    ) {
    }

    /**
     * Handle Razorpay webhooks.
     * 
     * Improvements:
     * - Stores all webhook events for audit trail
     * - Idempotent processing (won't reprocess same event)
     * - Safe status transitions using PaymentService
     * - Handles refund.processed event
     */
    public function razorpay(Request $request): JsonResponse
    {
        $payload = $request->getContent();
        $signature = $request->header('X-Razorpay-Signature');

        // Verify webhook signature
        if (!$this->razorpayService->verifyWebhookSignature($payload, $signature)) {
            Log::warning('Invalid Razorpay webhook signature');
            return response()->json(['status' => 'invalid signature'], 401);
        }

        $event = $request->input('event');
        $eventId = $request->input('payload.payment.entity.id') 
            ?? $request->input('payload.order.entity.id')
            ?? $request->input('payload.refund.entity.id')
            ?? uniqid('webhook_');

        // Create a unique event identifier
        $uniqueEventId = "{$event}_{$eventId}";

        // Record webhook event and check if already processed (idempotent)
        [$webhookEvent, $isNew] = WebhookEvent::recordEvent(
            $uniqueEventId,
            $event,
            $request->all(),
            $signature
        );

        if (!$isNew) {
            Log::info("Webhook event already processed, skipping", [
                'event' => $event,
                'event_id' => $uniqueEventId,
            ]);
            return response()->json(['status' => 'already_processed']);
        }

        Log::info('Razorpay webhook received', [
            'event' => $event,
            'event_id' => $uniqueEventId,
        ]);

        try {
            switch ($event) {
                case 'payment.captured':
                    $this->handlePaymentCaptured(
                        $request->input('payload.payment.entity'),
                        $webhookEvent
                    );
                    break;

                case 'payment.authorized':
                    $this->handlePaymentAuthorized(
                        $request->input('payload.payment.entity'),
                        $webhookEvent
                    );
                    break;

                case 'payment.failed':
                    $this->handlePaymentFailed(
                        $request->input('payload.payment.entity'),
                        $webhookEvent
                    );
                    break;

                case 'order.paid':
                    $this->handleOrderPaid(
                        $request->input('payload.order.entity'),
                        $webhookEvent
                    );
                    break;

                case 'refund.created':
                    $this->handleRefundCreated(
                        $request->input('payload.refund.entity'),
                        $webhookEvent
                    );
                    break;

                case 'refund.processed':
                    $this->handleRefundProcessed(
                        $request->input('payload.refund.entity'),
                        $webhookEvent
                    );
                    break;

                default:
                    Log::info('Unhandled webhook event: ' . $event);
            }

            // Mark webhook as processed
            $webhookEvent->update(['processed_at' => now()]);

        } catch (\Exception $e) {
            Log::error("Webhook processing failed: {$event}", [
                'error' => $e->getMessage(),
                'event_id' => $uniqueEventId,
            ]);

            // Update webhook with error
            $webhookEvent->update([
                'processed_at' => now(),
                'payload' => array_merge($webhookEvent->payload ?? [], [
                    '_processing_error' => $e->getMessage(),
                ]),
            ]);
        }

        return response()->json(['status' => 'ok']);
    }

    /**
     * Handle payment authorized event (before capture).
     */
    protected function handlePaymentAuthorized(array $payment, WebhookEvent $webhookEvent): void
    {
        $order = Order::where('razorpay_order_id', $payment['order_id'])->first();

        if (!$order) {
            Log::warning('Order not found for authorized payment', ['order_id' => $payment['order_id']]);
            return;
        }

        // Update webhook with order reference
        $webhookEvent->update(['order_id' => $order->id]);

        // Mark as processing (authorized)
        $this->paymentService->markAsProcessing($order, $payment['id']);

        Log::info('Payment authorized for order', [
            'order_id' => $order->order_id,
            'payment_id' => $payment['id'],
        ]);
    }

    /**
     * Handle payment captured event.
     */
    protected function handlePaymentCaptured(array $payment, WebhookEvent $webhookEvent): void
    {
        $order = Order::where('razorpay_order_id', $payment['order_id'])->first();

        if (!$order) {
            Log::error('Order not found for payment', ['order_id' => $payment['order_id']]);
            return;
        }

        // Update webhook with order reference
        $webhookEvent->update(['order_id' => $order->id]);

        try {
            $this->paymentService->markAsPaid(
                $order,
                $payment['id'],
                null, // Signature verified at webhook level
                $payment // Full gateway response for audit
            );
        } catch (\Exception $e) {
            Log::error('Webhook payment processing failed: ' . $e->getMessage(), [
                'order_id' => $order->order_id,
            ]);
            throw $e;
        }
    }

    /**
     * Handle payment failed event.
     * 
     * Uses safe transition - won't override PAID status if webhook arrives late.
     */
    protected function handlePaymentFailed(array $payment, WebhookEvent $webhookEvent): void
    {
        $order = Order::where('razorpay_order_id', $payment['order_id'])->first();

        if (!$order) {
            return;
        }

        // Update webhook with order reference
        $webhookEvent->update(['order_id' => $order->id]);

        // Use safe markAsFailed - won't override PAID status
        $marked = $this->paymentService->markAsFailed(
            $order,
            $payment['error_description'] ?? $payment['error_reason'] ?? 'Payment failed',
            $payment
        );

        if ($marked) {
            Log::info('Payment failed for order', [
                'order_id' => $order->order_id,
                'error' => $payment['error_description'] ?? 'Unknown',
            ]);
        } else {
            Log::info('Payment failed webhook ignored (order already in terminal state)', [
                'order_id' => $order->order_id,
                'current_status' => $order->payment_status,
            ]);
        }
    }

    /**
     * Handle order paid event.
     */
    protected function handleOrderPaid(array $orderEntity, WebhookEvent $webhookEvent): void
    {
        $order = Order::where('razorpay_order_id', $orderEntity['id'])->first();

        if (!$order) {
            return;
        }

        // Update webhook with order reference
        $webhookEvent->update(['order_id' => $order->id]);

        // order.paid is often redundant with payment.captured
        // Log for audit but don't duplicate processing
        Log::info('Order paid event received', [
            'order_id' => $order->order_id,
            'current_status' => $order->payment_status,
        ]);

        // If for some reason payment.captured didn't fire, we could handle it here
        // But typically this is redundant
    }

    /**
     * Handle refund created event.
     */
    protected function handleRefundCreated(array $refund, WebhookEvent $webhookEvent): void
    {
        $order = Order::where('razorpay_payment_id', $refund['payment_id'])->first();

        if (!$order) {
            Log::warning('Order not found for refund', ['payment_id' => $refund['payment_id']]);
            return;
        }

        // Update webhook with order reference
        $webhookEvent->update(['order_id' => $order->id]);

        // Record refund in database (idempotent - checks for existing)
        Refund::recordFromGateway($order, $refund, 'webhook', 'Refund created via Razorpay');

        Log::info('Refund created for order', [
            'order_id' => $order->order_id,
            'refund_id' => $refund['id'],
            'amount' => $refund['amount'] / 100,
        ]);
    }

    /**
     * Handle refund processed event (refund completed).
     */
    protected function handleRefundProcessed(array $refund, WebhookEvent $webhookEvent): void
    {
        $order = Order::where('razorpay_payment_id', $refund['payment_id'])->first();

        if (!$order) {
            Log::warning('Order not found for processed refund', ['payment_id' => $refund['payment_id']]);
            return;
        }

        // Update webhook with order reference
        $webhookEvent->update(['order_id' => $order->id]);

        // Update refund status in database
        $existingRefund = Refund::where('razorpay_refund_id', $refund['id'])->first();
        
        if ($existingRefund) {
            $existingRefund->update([
                'status' => Refund::mapGatewayStatus($refund['status']),
                'processed_at' => isset($refund['processed_at']) 
                    ? \Carbon\Carbon::createFromTimestamp($refund['processed_at']) 
                    : now(),
            ]);
        } else {
            // Refund wasn't in our system - record it now
            Refund::recordFromGateway($order, $refund, 'webhook', 'Refund processed via Razorpay');
        }

        // Update order refunded amount if not already updated
        $refundAmountINR = $refund['amount'] / 100;
        $totalRefunded = Refund::where('order_id', $order->id)
            ->where('status', Refund::STATUS_PROCESSED)
            ->sum('amount');

        $isFullRefund = $totalRefunded >= $order->total;

        $order->update([
            'refunded_amount' => $totalRefunded,
            'payment_status' => $isFullRefund ? Order::PAYMENT_REFUNDED : Order::PAYMENT_PARTIALLY_REFUNDED,
            'refunded_at' => $isFullRefund ? now() : $order->refunded_at,
            'status' => $isFullRefund ? Order::STATUS_REFUNDED : $order->status,
        ]);

        Log::info('Refund processed for order', [
            'order_id' => $order->order_id,
            'refund_id' => $refund['id'],
            'amount' => $refundAmountINR,
            'total_refunded' => $totalRefunded,
            'is_full_refund' => $isFullRefund,
        ]);
    }
}
