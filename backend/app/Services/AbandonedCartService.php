<?php
declare(strict_types=1);

namespace App\Services;

use App\Mail\AbandonedCartMail;
use App\Models\AbandonedCart;
use App\Enums\AbandonedCartStatus;
use App\Models\Cart;
use App\Services\CartStateMachine;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Carbon\Carbon;
use Illuminate\Support\Facades\Log;

class AbandonedCartService
{
    /**
     * Scan carts abandoned for more than X minutes (default 60)
     */
    public function scanAndCapture(int $minutes = 60): int
    {
        $cutoff = Carbon::now()->subMinutes($minutes);
        
        // Find carts that are 'active' but haven't been updated for 60 mins
        // and don't have an associated AbandonedCart record yet
        $carts = Cart::where('status', CartStateMachine::STATE_ACTIVE)
            ->where('updated_at', '<', $cutoff)
            ->whereDoesntHave('abandonedCart')
            ->where(function($query) {
                // Must have either user_id or email in metadata/user
                $query->whereNotNull('user_id')
                      ->orWhereRaw("json_extract(metadata, '$.email') IS NOT NULL");
            })
            ->get();

        $count = 0;
        foreach ($carts as $cart) {
            $email = $cart->user?->email ?? $cart->metadata['email'] ?? null;
            if (!$email) continue;

            AbandonedCart::create([
                'cart_id' => $cart->id,
                'user_id' => $cart->user_id,
                'email' => $email,
                'phone' => $cart->user?->phone ?? $cart->metadata['phone'] ?? null,
                'cart_value' => $cart->total, // total exists due to previous migrations
                'items_count' => $cart->items()->count(),
                'recovery_status' => AbandonedCartStatus::PENDING->value,
                'recovery_token' => Str::random(40),
                'abandoned_at' => $cart->updated_at,
            ]);
            
            $count++;
        }

        return $count;
    }

    /**
     * Send first reminders (e.g. after 1 hour of abandonment)
     */
    public function sendFirstReminders(): int
    {
        $reminders = AbandonedCart::where('recovery_status', AbandonedCartStatus::PENDING->value)
            ->whereNull('first_reminder_sent_at')
            ->where('abandoned_at', '<=', Carbon::now()->subHours(1))
            ->get();

        $count = 0;
        foreach ($reminders as $reminder) {
            try {
                Mail::to($reminder->email)->send(new AbandonedCartMail(
                    $reminder->cart, 
                    'first_reminder', 
                    $reminder->recovery_token
                ));
                
                $reminder->update([
                    'recovery_status' => AbandonedCartStatus::EMAIL_SENT->value,
                    'first_reminder_sent_at' => Carbon::now()
                ]);
                $count++;
            } catch (\Exception $e) {
                Log::error("Failed to send first reminder to {$reminder->email}: " . $e->getMessage());
            }
        }

        return $count;
    }

    /**
     * Send second reminders with discount (e.g. after 24 hours)
     */
    public function sendSecondReminders(): int
    {
        $reminders = AbandonedCart::where('recovery_status', AbandonedCartStatus::EMAIL_SENT->value)
            ->whereNotNull('first_reminder_sent_at')
            ->whereNull('second_reminder_sent_at')
            ->where('abandoned_at', '<=', Carbon::now()->subHours(24))
            ->get();

        $count = 0;
        foreach ($reminders as $reminder) {
            try {
                Mail::to($reminder->email)->send(new AbandonedCartMail(
                    $reminder->cart, 
                    'final_offer', 
                    $reminder->recovery_token,
                    10.0 // 10% discount
                ));
                
                $reminder->update([
                    'second_reminder_sent_at' => Carbon::now()
                ]);
                $count++;
            } catch (\Exception $e) {
                Log::error("Failed to send second reminder to {$reminder->email}: " . $e->getMessage());
            }
        }

        return $count;
    }

    /**
     * Recover a cart using a token
     */
    public function recoverByToken(string $token): ?Cart
    {
        $abandoned = AbandonedCart::where('recovery_token', $token)
            ->where('recovery_status', '!=', AbandonedCartStatus::RECOVERED->value)
            ->first();

        if (!$abandoned) return null;

        $abandoned->update([
            'recovery_status' => AbandonedCartStatus::RECOVERED->value,
            'recovered_at' => Carbon::now()
        ]);

        return $abandoned->cart;
    }
}
