<?php

namespace App\Console\Commands;

use App\Services\PaymentRecoveryService;
use Illuminate\Console\Command;

class ProcessPaymentRecovery extends Command
{
    /**
     * The name and signature of the console command.
     */
    protected $signature = 'payments:process-recovery 
                            {--limit=50 : Maximum number of failed payments to process}
                            {--dry-run : Show what would be processed without sending emails}';

    /**
     * The console command description.
     */
    protected $description = 'Process failed payments and send recovery emails';

    public function __construct(
        private PaymentRecoveryService $recoveryService
    ) {
        parent::__construct();
    }

    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $limit = (int) $this->option('limit');
        $dryRun = $this->option('dry-run');

        $this->info('Processing payment recovery...');

        try {
            $processed = $this->recoveryService->processRecoveryEmails($limit, $dryRun);

            if ($dryRun) {
                $this->info("Dry run: Would send {$processed} recovery emails");
            } else {
                $this->info("Successfully sent {$processed} recovery emails");
            }

            return Command::SUCCESS;
        } catch (\Exception $e) {
            $this->error("Error processing recovery: {$e->getMessage()}");
            return Command::FAILURE;
        }
    }
}
