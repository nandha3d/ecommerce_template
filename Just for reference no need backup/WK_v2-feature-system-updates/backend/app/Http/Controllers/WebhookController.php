<?php

namespace App\Http\Controllers;

use App\Mail\OrderConfirmationMail;
use App\Models\Order;
use App\Models\Refund;
use App\Models\Shipment;
use App\Models\ShipmentEvent;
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
            $event,
            $request->all(),
            null, // order_id - will be set later when we find the order
            $eventId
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

    // ==================== Courier Webhooks ====================

    /**
     * Handle courier webhooks for automatic shipment status updates.
     * 
     * Supports: Shiprocket, Delhivery, and generic courier webhooks.
     * 
     * POST /api/webhook/courier/{provider}
     */
    public function courier(Request $request, string $provider): JsonResponse
    {
        Log::info("Courier webhook received", [
            'provider' => $provider,
            'payload' => $request->all(),
        ]);

        try {
            switch (strtolower($provider)) {
                case 'shiprocket':
                    return $this->handleShiprocketWebhook($request);
                case 'delhivery':
                    return $this->handleDelhiveryWebhook($request);
                default:
                    return $this->handleGenericCourierWebhook($request, $provider);
            }
        } catch (\Exception $e) {
            Log::error("Courier webhook failed", [
                'provider' => $provider,
                'error' => $e->getMessage(),
            ]);
            return response()->json(['status' => 'error', 'message' => $e->getMessage()], 500);
        }
    }

    /**
     * Handle Shiprocket webhooks.
     */
    protected function handleShiprocketWebhook(Request $request): JsonResponse
    {
        $awb = $request->input('awb') ?? $request->input('awb_code');
        $status = $request->input('current_status') ?? $request->input('status');
        $statusCode = $request->input('current_status_id') ?? $request->input('status_code');

        if (!$awb) {
            return response()->json(['status' => 'error', 'message' => 'AWB not provided'], 400);
        }

        $shipment = Shipment::where('awb_number', $awb)->first();
        if (!$shipment) {
            Log::warning("Shiprocket webhook: Shipment not found", ['awb' => $awb]);
            return response()->json(['status' => 'not_found'], 404);
        }

        // Map Shiprocket status to our status
        $mappedStatus = $this->mapShiprocketStatus($statusCode, $status);

        $this->updateShipmentFromWebhook($shipment, $mappedStatus, $request->all(), 'shiprocket');

        return response()->json(['status' => 'ok']);
    }

    /**
     * Handle Delhivery webhooks.
     */
    protected function handleDelhiveryWebhook(Request $request): JsonResponse
    {
        $awb = $request->input('Waybill') ?? $request->input('awb');
        $status = $request->input('Status.Status') ?? $request->input('Status');

        if (!$awb) {
            return response()->json(['status' => 'error', 'message' => 'AWB not provided'], 400);
        }

        $shipment = Shipment::where('awb_number', $awb)->first();
        if (!$shipment) {
            Log::warning("Delhivery webhook: Shipment not found", ['awb' => $awb]);
            return response()->json(['status' => 'not_found'], 404);
        }

        $mappedStatus = $this->mapDelhiveryStatus($status);

        $this->updateShipmentFromWebhook($shipment, $mappedStatus, $request->all(), 'delhivery');

        return response()->json(['status' => 'ok']);
    }

    /**
     * Handle generic courier webhooks.
     * Expects: awb_number, status, location (optional)
     */
    protected function handleGenericCourierWebhook(Request $request, string $provider): JsonResponse
    {
        $awb = $request->input('awb_number') ?? $request->input('awb') ?? $request->input('tracking_number');
        $status = $request->input('status');
        $location = $request->input('location');

        if (!$awb) {
            return response()->json(['status' => 'error', 'message' => 'AWB not provided'], 400);
        }

        $shipment = Shipment::where('awb_number', $awb)->first();
        if (!$shipment) {
            return response()->json(['status' => 'not_found'], 404);
        }

        // For generic, expect status to already match our format
        $mappedStatus = $this->mapGenericStatus($status);

        $this->updateShipmentFromWebhook($shipment, $mappedStatus, $request->all(), $provider, $location);

        return response()->json(['status' => 'ok']);
    }

    /**
     * Update shipment from webhook data.
     */
    protected function updateShipmentFromWebhook(
        Shipment $shipment,
        string $status,
        array $payload,
        string $provider,
        ?string $location = null
    ): void {
        $oldStatus = $shipment->status;

        // Update shipment status
        $shipment->updateStatus($status, $location);

        // Store courier response
        $shipment->courier_response = array_merge(
            $shipment->courier_response ?? [],
            ['last_webhook' => $payload, 'provider' => $provider]
        );
        $shipment->save();

        // Create shipment event for timeline
        ShipmentEvent::create([
            'shipment_id' => $shipment->id,
            'event_type' => 'status_update',
            'event_code' => strtoupper($status),
            'status' => $status,
            'location' => $location,
            'description' => "Status updated to {$status} via {$provider} webhook",
            'raw_data' => $payload,
            'source' => 'webhook',
        ]);

        // Update order if delivered
        if ($status === Shipment::STATUS_DELIVERED) {
            $order = $shipment->order;
            $order->updateFulfillmentStatus();

            if ($order->fulfillment_status === Order::FULFILLMENT_FULFILLED) {
                $order->transitionTo(Order::STATUS_DELIVERED, null, "Delivered via {$provider} webhook");
            }
        }

        Log::info("Shipment status updated via webhook", [
            'awb' => $shipment->awb_number,
            'old_status' => $oldStatus,
            'new_status' => $status,
            'provider' => $provider,
        ]);
    }

    /**
     * Map Shiprocket status codes to our status.
     */
    protected function mapShiprocketStatus(int|string|null $code, ?string $status): string
    {
        // Shiprocket status codes
        return match ((int) $code) {
            6 => Shipment::STATUS_PENDING,        // Pickup scheduled
            7 => Shipment::STATUS_MANIFESTED,     // Pickup queued
            8 => Shipment::STATUS_PICKED_UP,      // Pickup completed
            17, 18, 38 => Shipment::STATUS_IN_TRANSIT, // In transit
            41 => Shipment::STATUS_OUT_FOR_DELIVERY,   // Out for delivery
            42 => Shipment::STATUS_DELIVERED,     // Delivered
            9, 10 => Shipment::STATUS_RTO_INITIATED,   // RTO initiated
            14, 15 => Shipment::STATUS_RTO_DELIVERED,  // RTO delivered
            19 => Shipment::STATUS_CANCELLED,     // Cancelled
            default => $this->inferStatusFromText($status) ?? Shipment::STATUS_IN_TRANSIT,
        };
    }

    /**
     * Map Delhivery status to our status.
     */
    protected function mapDelhiveryStatus(?string $status): string
    {
        $status = strtoupper($status ?? '');

        return match (true) {
            str_contains($status, 'MANIFESTED') => Shipment::STATUS_MANIFESTED,
            str_contains($status, 'PICKED') => Shipment::STATUS_PICKED_UP,
            str_contains($status, 'IN TRANSIT'), str_contains($status, 'IN-TRANSIT') => Shipment::STATUS_IN_TRANSIT,
            str_contains($status, 'OUT FOR DELIVERY') => Shipment::STATUS_OUT_FOR_DELIVERY,
            str_contains($status, 'DELIVERED') => Shipment::STATUS_DELIVERED,
            str_contains($status, 'RTO') && str_contains($status, 'INITIATED') => Shipment::STATUS_RTO_INITIATED,
            str_contains($status, 'RTO') && str_contains($status, 'DELIVERED') => Shipment::STATUS_RTO_DELIVERED,
            str_contains($status, 'CANCELLED') => Shipment::STATUS_CANCELLED,
            default => Shipment::STATUS_IN_TRANSIT,
        };
    }

    /**
     * Map generic status string to our status.
     */
    protected function mapGenericStatus(?string $status): string
    {
        return $this->inferStatusFromText($status) ?? Shipment::STATUS_IN_TRANSIT;
    }

    /**
     * Infer status from text description.
     */
    protected function inferStatusFromText(?string $text): ?string
    {
        if (!$text)
            return null;

        $text = strtoupper($text);

        return match (true) {
            str_contains($text, 'DELIVERED') => Shipment::STATUS_DELIVERED,
            str_contains($text, 'OUT FOR DELIVERY') => Shipment::STATUS_OUT_FOR_DELIVERY,
            str_contains($text, 'IN TRANSIT') || str_contains($text, 'INTRANSIT') => Shipment::STATUS_IN_TRANSIT,
            str_contains($text, 'PICKED') => Shipment::STATUS_PICKED_UP,
            str_contains($text, 'MANIFEST') => Shipment::STATUS_MANIFESTED,
            str_contains($text, 'RTO') => Shipment::STATUS_RTO_INITIATED,
            str_contains($text, 'CANCEL') => Shipment::STATUS_CANCELLED,
            default => null,
        };
    }
}
