<?php

namespace App\Services;

use Razorpay\Api\Api;
use Illuminate\Support\Facades\Log;

class RazorpayService
{
    protected Api $api;

    public function __construct()
    {
        $keyId = config('razorpay.key_id');
        $keySecret = config('razorpay.key_secret');

        if (empty($keyId) || empty($keySecret)) {
            Log::error('Razorpay credentials missing. key_id: ' . ($keyId ? 'set' : 'EMPTY') . ', key_secret: ' . ($keySecret ? 'set' : 'EMPTY') . '. Check your .env file and run php artisan config:clear if config is cached.');
            throw new \RuntimeException('Razorpay API credentials are not configured. Check RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in your .env file, then run: php artisan config:clear');
        }

        $this->api = new Api(
            trim($keyId),
            trim($keySecret)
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
                'payment_capture' => 1, // Auto-capture payments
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
