<?php

namespace App\Console\Commands;

use App\Models\Order;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;

class CheckPendingOrders extends Command
{
    /**
     * The name and signature of the console command.
     */
    protected $signature = 'orders:check-pending 
                            {--hours=1 : Hours after which to flag pending orders}';

    /**
     * The console command description.
     */
    protected $description = 'Check for stuck pending orders and log warnings';

    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $hours = (int) $this->option('hours');

        $this->info("Checking for pending orders older than {$hours} hour(s)...");

        $pendingOrders = Order::where('payment_status', Order::PAYMENT_PENDING)
            ->where('created_at', '<', now()->subHours($hours))
            ->get();

        $count = $pendingOrders->count();

        if ($count === 0) {
            $this->info('No stuck pending orders found.');
            return Command::SUCCESS;
        }

        $this->warn("Found {$count} pending order(s) older than {$hours} hour(s):");

        foreach ($pendingOrders as $order) {
            $this->line("  - Order #{$order->order_id} (Created: {$order->created_at})");
            
            Log::warning('Stuck pending order detected', [
                'order_id' => $order->order_id,
                'created_at' => $order->created_at,
                'razorpay_order_id' => $order->razorpay_order_id,
                'total' => $order->total,
            ]);
        }

        return Command::SUCCESS;
    }
}
