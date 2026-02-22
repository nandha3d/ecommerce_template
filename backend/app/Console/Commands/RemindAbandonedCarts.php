<?php

namespace App\Console\Commands;

use App\Services\AbandonedCartService;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;

class RemindAbandonedCarts extends Command
{
    protected $signature = 'cart:remind-abandoned';

    protected $description = 'Dispatch reminder emails for captured abandoned carts';

    public function handle(AbandonedCartService $service): int
    {
        $this->info("Sending first reminders (1h+ window)...");
        $first = $service->sendFirstReminders();
        $this->info("Sent {$first} first reminders.");

        $this->info("Sending second reminders (24h+ window)...");
        $second = $service->sendSecondReminders();
        $this->info("Sent {$second} second reminders.");

        return Command::SUCCESS;
    }
}
