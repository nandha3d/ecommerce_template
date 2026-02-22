<?php

namespace App\Console\Commands;

use App\Services\CartService;
use Illuminate\Console\Command;

class CleanupExpiredCarts extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'carts:cleanup 
                            {--dry-run : Show what would be deleted without actually deleting}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Clean up expired carts and their items';

    public function __construct(
        protected CartService $cartService
    ) {
        parent::__construct();
    }

    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $this->info('Starting cart cleanup...');

        if ($this->option('dry-run')) {
            $count = \App\Models\Cart::where('expires_at', '<', now())->count();
            $this->info("Dry run: Would delete {$count} expired cart(s).");
            return Command::SUCCESS;
        }

        $deletedCount = $this->cartService->cleanupExpiredCarts();

        $this->info("Successfully deleted {$deletedCount} expired cart(s).");

        return Command::SUCCESS;
    }
}
