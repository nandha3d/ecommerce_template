<?php

namespace App\Services;

use App\Models\Cart;
use App\Models\CartAbandonmentEmail;
use App\Models\CartRecoveryToken;
use App\Mail\AbandonedCartMail;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;

/**
 * AbandonedCartService
 * 
 * Handles abandoned cart detection and recovery email sequences.
 */
class AbandonedCartService
{
    /**
     * Email sequence configuration
     * [hours_after_abandonment => template_name]
     */
    private array $emailSequence = [
        1 => 'first_reminder',    // 1 hour after abandonment
        6 => 'second_reminder',   // 6 hours after
        24 => 'final_offer',      // 24 hours - include discount
    ];

    /**
     * Discount amount for final reminder
     */
    private float $finalOfferDiscount = 50.00;

    public function __construct()
    {
        $this->emailSequence = config('cart.abandonment_sequence', $this->emailSequence);
        $this->finalOfferDiscount = config('cart.final_offer_discount', 50.00);
    }

    /**
     * Process all abandoned carts and send appropriate emails
     */
    public function processAbandonedCarts(): array
    {
        $results = [
            'total_processed' => 0,
            'emails_sent' => 0,
            'skipped' => 0,
            'errors' => [],
        ];

        foreach ($this->emailSequence as $hoursAfter => $template) {
            $carts = $this->getCartsForSequence($hoursAfter, $template);
            
            foreach ($carts as $cart) {
                try {
                    $this->sendRecoveryEmail($cart, $template, $hoursAfter);
                    $results['emails_sent']++;
                } catch (\Exception $e) {
                    $results['errors'][] = [
                        'cart_id' => $cart->id,
                        'error' => $e->getMessage(),
                    ];
                    Log::error('Failed to send abandoned cart email', [
                        'cart_id' => $cart->id,
                        'template' => $template,
                        'error' => $e->getMessage(),
                    ]);
                }
                $results['total_processed']++;
            }
        }

        return $results;
    }

    /**
     * Get carts that need a specific email in the sequence
     */
    public function getCartsForSequence(int $hoursAfter, string $template): Collection
    {
        // Get carts that:
        // 1. Have items
        // 2. Were updated in the right time window (between hoursAfter and hoursAfter+1)
        // 3. Haven't received this template yet
        // 4. Have a valid email
        // 5. Haven't been recovered

        $startWindow = now()->subHours($hoursAfter + 1);
        $endWindow = now()->subHours($hoursAfter);

        return Cart::query()
            ->whereHas('items')
            ->whereBetween('updated_at', [$startWindow, $endWindow])
            ->whereNull('recovered_at')
            ->where(function ($query) {
                // Has user with email OR has guest_email
                $query->whereHas('user')
                    ->orWhereNotNull('guest_email');
            })
            ->whereDoesntHave('abandonmentEmails', function ($query) use ($template) {
                $query->where('template', $template);
            })
            ->with(['user', 'items.product'])
            ->get();
    }

    /**
     * Send recovery email for a cart
     */
    public function sendRecoveryEmail(Cart $cart, string $template, int $hoursAfter = null): void
    {
        $email = $cart->user?->email ?? $cart->guest_email;
        
        if (!$email) {
            Log::warning('No email for abandoned cart', ['cart_id' => $cart->id]);
            return;
        }

        // Generate recovery token
        $token = $this->createRecoveryToken($cart, $template);

        // Check if this is the final offer and add discount
        $discountAmount = null;
        if ($template === 'final_offer') {
            $discountAmount = $this->finalOfferDiscount;
            $token->update(['discount_amount' => $discountAmount]);
        }

        // Record the email being sent
        CartAbandonmentEmail::create([
            'cart_id' => $cart->id,
            'template' => $template,
            'email' => $email,
            'sent_at' => now(),
        ]);

        // Mark cart as abandoned if first email
        if ($template === 'first_reminder' && !$cart->abandoned_at) {
            $cart->update(['abandoned_at' => now()]);
        }

        // Send the email
        Mail::to($email)->queue(new AbandonedCartMail($cart, $token, $template));

        Log::info('Abandoned cart email sent', [
            'cart_id' => $cart->id,
            'email' => $email,
            'template' => $template,
        ]);
    }

    /**
     * Create a recovery token for cart
     */
    public function createRecoveryToken(Cart $cart, string $template): CartRecoveryToken
    {
        $rawToken = Str::random(64);
        
        return CartRecoveryToken::create([
            'cart_id' => $cart->id,
            'token' => hash('sha256', $rawToken),
            'discount_code' => $template === 'final_offer' ? 'COMEBACK-' . strtoupper(Str::random(6)) : null,
            'expires_at' => now()->addDays(7),
        ]);
    }

    /**
     * Recover a cart using token
     */
    public function recoverCart(string $rawToken): ?Cart
    {
        $hashedToken = hash('sha256', $rawToken);
        
        $recoveryToken = CartRecoveryToken::query()
            ->where('token', $hashedToken)
            ->valid()
            ->with('cart.items.product')
            ->first();

        if (!$recoveryToken) {
            return null;
        }

        // Mark as recovered
        $recoveryToken->markAsRecovered();

        // Update any email tracking
        $this->trackEmailClick($recoveryToken->cart);

        return $recoveryToken->cart;
    }

    /**
     * Track email click
     */
    public function trackEmailClick(Cart $cart): void
    {
        $cart->abandonmentEmails()
            ->whereNull('clicked_at')
            ->latest()
            ->first()
            ?->markAsClicked();
    }

    /**
     * Track email open (called via tracking pixel)
     */
    public function trackEmailOpen(int $emailId): void
    {
        CartAbandonmentEmail::find($emailId)?->markAsOpened();
    }

    /**
     * Get recovery statistics
     */
    public function getStats(string $period = 'month'): array
    {
        $startDate = match ($period) {
            'week' => now()->subWeek(),
            'month' => now()->subMonth(),
            'quarter' => now()->subQuarter(),
            default => now()->subMonth(),
        };

        $abandonedCarts = Cart::whereNotNull('abandoned_at')
            ->where('abandoned_at', '>=', $startDate)
            ->count();

        $recoveredCarts = Cart::whereNotNull('recovered_at')
            ->where('recovered_at', '>=', $startDate)
            ->count();

        $emailsSent = CartAbandonmentEmail::where('sent_at', '>=', $startDate)->count();
        $emailsOpened = CartAbandonmentEmail::where('sent_at', '>=', $startDate)
            ->whereNotNull('opened_at')
            ->count();
        $emailsClicked = CartAbandonmentEmail::where('sent_at', '>=', $startDate)
            ->whereNotNull('clicked_at')
            ->count();

        // Calculate recovered revenue
        $recoveredRevenue = Cart::whereNotNull('recovered_at')
            ->where('recovered_at', '>=', $startDate)
            ->get()
            ->sum('total');

        return [
            'abandoned_carts' => $abandonedCarts,
            'recovered_carts' => $recoveredCarts,
            'recovery_rate' => $abandonedCarts > 0 
                ? round(($recoveredCarts / $abandonedCarts) * 100, 1) 
                : 0,
            'emails_sent' => $emailsSent,
            'open_rate' => $emailsSent > 0 
                ? round(($emailsOpened / $emailsSent) * 100, 1) 
                : 0,
            'click_rate' => $emailsSent > 0 
                ? round(($emailsClicked / $emailsSent) * 100, 1) 
                : 0,
            'recovered_revenue' => $recoveredRevenue,
            'by_template' => $this->getStatsByTemplate($startDate),
        ];
    }

    /**
     * Get stats broken down by template
     */
    private function getStatsByTemplate(\DateTime $startDate): array
    {
        return CartAbandonmentEmail::query()
            ->where('sent_at', '>=', $startDate)
            ->selectRaw('template, COUNT(*) as sent, SUM(CASE WHEN opened_at IS NOT NULL THEN 1 ELSE 0 END) as opened, SUM(CASE WHEN clicked_at IS NOT NULL THEN 1 ELSE 0 END) as clicked')
            ->groupBy('template')
            ->get()
            ->keyBy('template')
            ->toArray();
    }
}
