<?php

namespace App\Services;

use Razorpay\Api\Api;
use Illuminate\Support\Facades\Log;

class RazorpayService
{
    protected Api $api;

    public function __construct()
    {
        $this->api = new Api(
            config('razorpay.key_id'),
            config('razorpay.key_secret')
        );
    }

    /**
     * Create a Razorpay order.
     */
    public function createOrder(array $data): array
    {
        try {
            $order = $this->api->order->create([
                'amount' => $data['amount'],
                'currency' => $data['currency'] ?? 'INR',
                'receipt' => $data['receipt'],
                'notes' => $data['notes'] ?? [],
            ]);

            return $order->toArray();
        } catch (\Exception $e) {
            Log::error('Razorpay order creation failed: ' . $e->getMessage());
            throw $e;
        }
    }

    /**
     * Verify payment signature.
     */
    public function verifySignature(string $orderId, string $paymentId, string $signature): bool
    {
        try {
            $expectedSignature = hash_hmac(
                'sha256',
                $orderId . '|' . $paymentId,
                config('razorpay.key_secret')
            );

            return hash_equals($expectedSignature, $signature);
        } catch (\Exception $e) {
            Log::error('Razorpay signature verification failed: ' . $e->getMessage());
            return false;
        }
    }

    /**
     * Verify webhook signature.
     */
    public function verifyWebhookSignature(string $payload, ?string $signature): bool
    {
        if (!$signature) {
            return false;
        }

        try {
            $webhookSecret = config('razorpay.webhook_secret');
            $expectedSignature = hash_hmac('sha256', $payload, $webhookSecret);

            return hash_equals($expectedSignature, $signature);
        } catch (\Exception $e) {
            Log::error('Razorpay webhook signature verification failed: ' . $e->getMessage());
            return false;
        }
    }

    /**
     * Fetch payment details.
     */
    public function fetchPayment(string $paymentId): array
    {
        try {
            $payment = $this->api->payment->fetch($paymentId);
            return $payment->toArray();
        } catch (\Exception $e) {
            Log::error('Razorpay fetch payment failed: ' . $e->getMessage());
            throw $e;
        }
    }

    /**
     * Create a refund.
     */
    public function createRefund(string $paymentId, int $amount, array $notes = []): array
    {
        try {
            $refund = $this->api->refund->create([
                'payment_id' => $paymentId,
                'amount' => $amount,
                'notes' => $notes,
            ]);

            return $refund->toArray();
        } catch (\Exception $e) {
            Log::error('Razorpay refund creation failed: ' . $e->getMessage());
            throw $e;
        }
    }
}
