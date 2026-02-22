<?php

namespace App\Console\Commands;

use App\Models\BlockedEntity;
use App\Models\FraudCheck;
use App\Models\PaymentVelocity;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class CleanupPaymentData extends Command
{
    /**
     * The name and signature of the console command.
     */
    protected $signature = 'payments:cleanup 
                            {--velocity-hours=24 : Hours after which velocity records are reset}
                            {--fraud-days=90 : Days after which old fraud checks are archived}
                            {--dry-run : Show what would be cleaned without actually deleting}';

    /**
     * The console command description.
     */
    protected $description = 'Cleanup old payment velocity records and expired blocked entities';

    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $velocityHours = (int) $this->option('velocity-hours');
        $fraudDays = (int) $this->option('fraud-days');
        $dryRun = $this->option('dry-run');

        $this->info('Starting payment data cleanup...');

        // 1. Reset velocity counters older than specified hours
        $velocityCutoff = now()->subHours($velocityHours);
        $velocityQuery = PaymentVelocity::where('window_start', '<', $velocityCutoff);
        $velocityCount = $velocityQuery->count();

        if ($dryRun) {
            $this->info("Would delete {$velocityCount} velocity records older than {$velocityHours} hours");
        } else {
            $velocityQuery->delete();
            $this->info("Deleted {$velocityCount} velocity records");
        }

        // 2. Deactivate expired blocked entities
        $expiredQuery = BlockedEntity::where('is_active', true)
            ->whereNotNull('expires_at')
            ->where('expires_at', '<', now());
        $expiredCount = $expiredQuery->count();

        if ($dryRun) {
            $this->info("Would deactivate {$expiredCount} expired blocked entities");
        } else {
            $expiredQuery->update(['is_active' => false]);
            $this->info("Deactivated {$expiredCount} expired blocked entities");
        }

        // 3. Archive old fraud checks (keep essential data, remove details)
        $fraudCutoff = now()->subDays($fraudDays);
        $oldFraudQuery = FraudCheck::where('created_at', '<', $fraudCutoff)
            ->whereNotNull('risk_factors');
        $oldFraudCount = $oldFraudQuery->count();

        if ($dryRun) {
            $this->info("Would archive {$oldFraudCount} fraud checks older than {$fraudDays} days");
        } else {
            // Clear detailed risk factors but keep the score and action
            $oldFraudQuery->update(['risk_factors' => null]);
            $this->info("Archived {$oldFraudCount} old fraud checks");
        }

        // 4. Summary statistics
        $this->newLine();
        $this->table(
            ['Metric', 'Value'],
            [
                ['Active blocked entities', BlockedEntity::where('is_active', true)->count()],
                ['Total fraud checks', FraudCheck::count()],
                ['Blocked transactions (30 days)', FraudCheck::where('action', 'block')
                    ->where('created_at', '>', now()->subDays(30))->count()],
                ['Review required (30 days)', FraudCheck::where('action', 'review')
                    ->where('created_at', '>', now()->subDays(30))->count()],
            ]
        );

        return Command::SUCCESS;
    }
}
