<?php

namespace App\Console\Commands;

use App\Models\Order;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;

class CheckPendingOrders extends Command
{
    protected $signature = 'orders:check-pending 
                            {--hours=1 : Hours after which to flag pending orders}
                            {--auto-cancel : Auto-cancel orders past the threshold}';

    protected $description = 'Check for stuck pending orders and optionally auto-cancel them';

    public function handle(): int
    {
        $hours = (int) $this->option('hours');
        $autoCancel = $this->option('auto-cancel');

        $this->info("Checking for pending orders older than {$hours} hour(s)...");

        $pendingOrders = Order::where('status', 'pending')
            ->where('created_at', '<', now()->subHours($hours))
            ->get();

        $count = $pendingOrders->count();

        if ($count === 0) {
            $this->info('No stuck pending orders found.');
            return Command::SUCCESS;
        }

        $this->warn("Found {$count} pending order(s) older than {$hours} hour(s):");

        foreach ($pendingOrders as $order) {
            $this->line("  - Order #{$order->order_number} (Created: {$order->created_at})");

            Log::warning('Stuck pending order detected', [
                'order_id' => $order->id,
                'order_number' => $order->order_number,
                'created_at' => $order->created_at,
                'total' => $order->total,
            ]);

            if ($autoCancel) {
                $order->update([
                    'status' => 'cancelled',
                    'cancelled_at' => now(),
                    'cancellation_reason' => 'Auto-cancelled: payment not completed within time limit',
                ]);
                $this->line("    → Auto-cancelled");
            }
        }

        if ($autoCancel) {
            $this->info("Auto-cancelled {$count} stale order(s).");
        }

        return Command::SUCCESS;
    }
}
