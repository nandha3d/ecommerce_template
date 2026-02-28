<?php
declare(strict_types=1);

namespace App\Services;

use App\Models\FailedPayment;
use App\Models\Order;
use App\Mail\PaymentRecoveryMail;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class PaymentRecoveryService
{
    /**
     * Process recoverable failed payments
     */
    public function processRecovery(int $limit = 50): int
    {
        $failedPayments = FailedPayment::whereIn('recovery_status', ['pending', 'email_sent'])
            ->where('recovery_attempts', '<', 3)
            ->where('created_at', '>', now()->subDays(3))
            ->where(function ($q) {
                $q->whereNull('last_recovery_email_at')
                  ->orWhere('last_recovery_email_at', '<', now()->subHours(24));
            })
            ->with('order.user')
            ->limit($limit)
            ->get();

        $count = 0;
        foreach ($failedPayments as $payment) {
            if (!$payment->order || !$payment->order->user) continue;

            try {
                // Ensure recovery token exists
                if (!$payment->recovery_token) {
                    $payment->recovery_token = Str::random(64);
                    $payment->recovery_token_expires_at = now()->addDays(7);
                }

                $recoveryUrl = config('app.frontend_url') . "/checkout/retry/" . $payment->recovery_token;
                
                Mail::to($payment->order->user->email)->send(new PaymentRecoveryMail($payment->order, $recoveryUrl));

                $payment->increment('recovery_attempts');
                $payment->update([
                    'recovery_status' => 'email_sent',
                    'last_recovery_email_at' => now(),
                ]);
                
                $count++;
            } catch (\Exception $e) {
                Log::error("Failed to process payment recovery for Order #{$payment->order->order_number}: " . $e->getMessage());
            }
        }

        return $count;
    }

    /**
     * Mark a payment as recovered
     */
    public function markAsRecovered(string $token): bool
    {
        $payment = FailedPayment::where('recovery_token', $token)->first();
        if (!$payment) return false;

        $payment->update([
            'recovery_status' => 'recovered',
            'recovered_at' => now(),
        ]);

        return true;
    }
}
