<?php

namespace App\Console\Commands;

use App\Mail\PaymentRecoveryMail;
use App\Models\FailedPayment;
use App\Models\Order;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class ProcessPaymentRecovery extends Command
{
    protected $signature = 'payments:process-recovery 
                            {--limit=50 : Maximum number of failed payments to process}
                            {--dry-run : Show what would be processed without sending emails}';

    protected $description = 'Process failed payments and send recovery emails';

    public function handle(App\Services\PaymentRecoveryService $service): int
    {
        $limit = (int) $this->option('limit');
        $this->info("Processing payment recovery (limit: {$limit})...");

        $count = $service->processRecovery($limit);

        $this->info("Successfully processed {$count} payment recovery emails.");

        return Command::SUCCESS;
    }
}
