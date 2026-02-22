<?php

namespace App\Console\Commands;

use App\Models\ModuleLicense;
use App\Services\AbandonedCartService;
use Illuminate\Console\Command;

class ProcessAbandonedCarts extends Command
{
    /**
     * The name and signature of the console command.
     */
    protected $signature = 'carts:process-abandoned 
                            {--dry-run : Preview without sending emails}';

    /**
     * The console command description.
     */
    protected $description = 'Process abandoned carts and send recovery email sequences';

    /**
     * Execute the console command.
     */
    public function handle(AbandonedCartService $service): int
    {
        // Check if module is licensed
        if (!ModuleLicense::isModuleActive('abandoned_checkout')) {
            $this->warn('Abandoned Checkout module is not licensed. Skipping.');
            return Command::SUCCESS;
        }

        $this->info('Processing abandoned carts...');

        if ($this->option('dry-run')) {
            $this->warn('DRY RUN - No emails will be sent');
            return $this->dryRun($service);
        }

        $results = $service->processAbandonedCarts();

        $this->table(
            ['Metric', 'Value'],
            [
                ['Total Processed', $results['total_processed']],
                ['Emails Sent', $results['emails_sent']],
                ['Skipped', $results['skipped']],
                ['Errors', count($results['errors'])],
            ]
        );

        if (!empty($results['errors'])) {
            $this->error('Errors occurred:');
            foreach ($results['errors'] as $error) {
                $this->line("  Cart #{$error['cart_id']}: {$error['error']}");
            }
        }

        $this->info('Abandoned cart processing complete.');

        return Command::SUCCESS;
    }

    /**
     * Dry run - show what would be sent
     */
    private function dryRun(AbandonedCartService $service): int
    {
        $sequences = [
            1 => 'first_reminder',
            6 => 'second_reminder',
            24 => 'final_offer',
        ];

        foreach ($sequences as $hours => $template) {
            $carts = $service->getCartsForSequence($hours, $template);

            $this->info("\n{$template} ({$hours}h): {$carts->count()} carts");

            foreach ($carts as $cart) {
                $email = $cart->user?->email ?? $cart->guest_email;
                $itemCount = $cart->items->count();
                $total = number_format($cart->total, 2);

                $this->line("  Cart #{$cart->id} | {$email} | {$itemCount} items | ₹{$total}");
            }
        }

        return Command::SUCCESS;
    }
}
