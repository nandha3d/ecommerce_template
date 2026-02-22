<?php

namespace App\Console\Commands;

use App\Mail\AbandonedCartMail;
use App\Models\AbandonedCart;
use App\Models\Cart;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class ProcessAbandonedCarts extends Command
{
    protected $signature = 'carts:process-abandoned 
                            {--dry-run : Preview without sending emails}';

    protected $description = 'Process abandoned carts and send recovery email sequences';

    public function handle(App\Services\AbandonedCartService $service): int
    {
        $this->info('Scanning and capturing abandoned carts...');
        
        $count = $service->scanAndCapture(60); // 60 minutes cutoff

        $this->info("Successfully captured {$count} new abandoned carts.");

        return Command::SUCCESS;
    }
}
