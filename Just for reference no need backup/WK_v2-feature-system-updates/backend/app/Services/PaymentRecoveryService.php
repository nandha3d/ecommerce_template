<?php

namespace App\Services;

use App\Mail\PaymentRecoveryMail;
use App\Models\FailedPayment;
use App\Models\Order;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

/**
 * Payment Recovery Service
 * 
 * Handles failed payment tracking and recovery:
 * 1. Track failed payments
 * 2. Send recovery emails
 * 3. Generate retry links
 */
class PaymentRecoveryService
{
    /**
     * Record a failed payment
     */
    public function recordFailedPayment(
        Order $order,
        ?string $razorpayPaymentId,
        ?string $failureReason,
        ?string $failureCode
    ): FailedPayment {
        $failedPayment = FailedPayment::updateOrCreate(
            ['order_id' => $order->id],
            [
                'user_id' => $order->user_id,
                'razorpay_payment_id' => $razorpayPaymentId,
                'failure_reason' => $failureReason,
                'failure_code' => $failureCode,
                'amount' => $order->total,
                'next_retry_at' => now()->addHour(), // First retry in 1 hour
            ]
        );

        Log::info('Failed payment recorded', [
            'order_id' => $order->order_id,
            'reason' => $failureReason,
        ]);

        return $failedPayment;
    }

    /**
     * Send recovery email for a failed payment
     */
    public function sendRecoveryEmail(FailedPayment $failedPayment): bool
    {
        if ($failedPayment->recovery_email_sent || $failedPayment->is_recovered) {
            return false;
        }

        $order = $failedPayment->order;
        if (!$order || !$order->shipping_email) {
            return false;
        }

        try {
            $recoveryUrl = $this->generateRecoveryUrl($order);

            Mail::to($order->shipping_email)->send(
                new PaymentRecoveryMail($order, $recoveryUrl)
            );

            $failedPayment->update([
                'recovery_email_sent' => true,
                'recovery_email_sent_at' => now(),
            ]);

            Log::info('Recovery email sent', [
                'order_id' => $order->order_id,
                'email' => $order->shipping_email,
            ]);

            return true;
        } catch (\Exception $e) {
            Log::error('Failed to send recovery email', [
                'order_id' => $order->order_id,
                'error' => $e->getMessage(),
            ]);
            return false;
        }
    }

    /**
     * Generate a secure recovery URL
     */
    public function generateRecoveryUrl(Order $order): string
    {
        $token = hash_hmac('sha256', $order->id . $order->created_at, config('app.key'));
        $shortToken = substr($token, 0, 32);
        
        return config('app.frontend_url') . "/checkout/recover/{$order->order_id}?token={$shortToken}";
    }

    /**
     * Verify recovery token
     */
    public function verifyRecoveryToken(Order $order, string $token): bool
    {
        $expectedToken = hash_hmac('sha256', $order->id . $order->created_at, config('app.key'));
        return hash_equals(substr($expectedToken, 0, 32), $token);
    }

    /**
     * Process pending recovery emails (called by scheduler)
     */
    public function processPendingRecoveryEmails(): int
    {
        $count = 0;
        $failedPayments = FailedPayment::needsRecoveryEmail()
            ->with('order')
            ->limit(50)
            ->get();

        foreach ($failedPayments as $failedPayment) {
            if ($this->sendRecoveryEmail($failedPayment)) {
                $count++;
            }
        }

        return $count;
    }

    /**
     * Process recovery emails with limit and dry-run support
     * Called by the scheduled command
     */
    public function processRecoveryEmails(int $limit = 50, bool $dryRun = false): int
    {
        $count = 0;
        
        // Get failed payments eligible for recovery
        $failedPayments = FailedPayment::where('is_recovered', false)
            ->where('recovery_email_sent', false)
            ->whereHas('order', function ($q) {
                $q->whereNotNull('shipping_email');
            })
            ->where('created_at', '>=', now()->subDays(7)) // Only process recent failures
            ->with('order')
            ->limit($limit)
            ->get();

        foreach ($failedPayments as $failedPayment) {
            if ($dryRun) {
                // Just count without sending
                $count++;
                continue;
            }

            if ($this->sendRecoveryEmail($failedPayment)) {
                $count++;
                
                // Small delay between emails to avoid rate limits
                usleep(100000); // 100ms
            }
        }

        return $count;
    }

    /**
     * Mark payment as recovered
     */
    public function markAsRecovered(Order $order): void
    {
        FailedPayment::where('order_id', $order->id)
            ->where('is_recovered', false)
            ->update([
                'is_recovered' => true,
                'recovered_at' => now(),
            ]);
    }

    /**
     * Get recovery statistics
     */
    public function getStats(\DateTime $from = null, \DateTime $to = null): array
    {
        $from = $from ?? now()->subDays(30);
        $to = $to ?? now();

        $query = FailedPayment::whereBetween('created_at', [$from, $to]);

        return [
            'total_failed' => (clone $query)->count(),
            'total_amount' => (clone $query)->sum('amount'),
            'recovered_count' => (clone $query)->where('is_recovered', true)->count(),
            'recovered_amount' => (clone $query)->where('is_recovered', true)->sum('amount'),
            'recovery_rate' => $this->calculateRecoveryRate($from, $to),
            'emails_sent' => (clone $query)->where('recovery_email_sent', true)->count(),
            'pending_recovery' => FailedPayment::where('is_recovered', false)
                ->where('created_at', '>=', now()->subDays(7))
                ->count(),
        ];
    }

    /**
     * Calculate recovery rate
     */
    protected function calculateRecoveryRate(\DateTime $from, \DateTime $to): float
    {
        $total = FailedPayment::whereBetween('created_at', [$from, $to])->count();
        if ($total === 0) return 0;

        $recovered = FailedPayment::whereBetween('created_at', [$from, $to])
            ->where('is_recovered', true)
            ->count();

        return round(($recovered / $total) * 100, 2);
    }
}
