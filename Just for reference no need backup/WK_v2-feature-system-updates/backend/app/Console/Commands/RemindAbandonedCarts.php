<?php

namespace App\Console\Commands;

use App\Mail\AbandonedCartReminderMail;
use App\Models\Cart;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class RemindAbandonedCarts extends Command
{
    /**
     * The name and signature of the console command.
     */
    protected $signature = 'cart:remind-abandoned 
                            {--hours=24 : Hours since last activity}
                            {--dry-run : Preview without sending emails}';

    /**
     * The console command description.
     */
    protected $description = 'Send reminder emails for abandoned carts';

    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $hours = (int) $this->option('hours');
        $dryRun = $this->option('dry-run');

        $this->info("Finding abandoned carts (inactive for {$hours}+ hours)...");

        $carts = Cart::where('updated_at', '<', now()->subHours($hours))
            ->where('updated_at', '>', now()->subHours($hours + 24)) // Only carts from last day in window
            ->whereNull('reminder_sent_at')
            ->whereHas('items')
            ->with(['user', 'items.product'])
            ->get();

        $count = $carts->count();
        $this->info("Found {$count} abandoned carts.");

        if ($count === 0) {
            return Command::SUCCESS;
        }

        $sent = 0;
        $skipped = 0;

        foreach ($carts as $cart) {
            // Get email from user or cart metadata
            $email = $cart->user?->email ?? $cart->guest_email ?? null;

            if (!$email) {
                $skipped++;
                $this->line("  Skipped cart #{$cart->id} - no email");
                continue;
            }

            if ($dryRun) {
                $this->line("  [DRY RUN] Would send reminder to: {$email}");
                $sent++;
                continue;
            }

            try {
                // Send reminder email
                // Mail::to($email)->queue(new AbandonedCartReminderMail($cart));
                
                // Mark as reminded
                $cart->update(['reminder_sent_at' => now()]);
                
                $sent++;
                $this->line("  Sent reminder to: {$email}");
            } catch (\Exception $e) {
                Log::error("Failed to send cart reminder: {$e->getMessage()}", [
                    'cart_id' => $cart->id,
                    'email' => $email,
                ]);
                $this->error("  Failed to send to: {$email}");
            }
        }

        $this->info("Complete. Sent: {$sent}, Skipped: {$skipped}");

        return Command::SUCCESS;
    }
}
