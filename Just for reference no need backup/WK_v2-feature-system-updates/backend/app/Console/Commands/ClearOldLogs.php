<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\File;

class ClearOldLogs extends Command
{
    /**
     * The name and signature of the console command.
     */
    protected $signature = 'log:clear 
                            {--days=7 : Keep logs from last N days}
                            {--dry-run : Preview without deleting}';

    /**
     * The console command description.
     */
    protected $description = 'Clear log files older than specified days';

    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $days = (int) $this->option('days');
        $dryRun = $this->option('dry-run');
        $logsPath = storage_path('logs');

        $this->info("Clearing log files older than {$days} days...");

        if (!File::isDirectory($logsPath)) {
            $this->warn('Logs directory does not exist.');
            return Command::SUCCESS;
        }

        $files = File::files($logsPath);
        $cutoffTime = now()->subDays($days)->timestamp;
        $deleted = 0;
        $freed = 0;

        foreach ($files as $file) {
            // Skip .gitkeep and other non-log files
            if (!str_ends_with($file->getFilename(), '.log')) {
                continue;
            }

            if ($file->getMTime() < $cutoffTime) {
                $size = $file->getSize();
                
                if ($dryRun) {
                    $this->line("  [DRY RUN] Would delete: {$file->getFilename()} (" . $this->formatBytes($size) . ")");
                } else {
                    File::delete($file->getPathname());
                    $this->line("  Deleted: {$file->getFilename()} (" . $this->formatBytes($size) . ")");
                }
                
                $deleted++;
                $freed += $size;
            }
        }

        // Also truncate the main laravel.log if it's too large (> 50MB)
        $mainLog = $logsPath . '/laravel.log';
        if (File::exists($mainLog) && File::size($mainLog) > 50 * 1024 * 1024) {
            if (!$dryRun) {
                // Keep last 10000 lines
                $content = File::get($mainLog);
                $lines = explode("\n", $content);
                $lines = array_slice($lines, -10000);
                File::put($mainLog, implode("\n", $lines));
                $this->line("  Truncated laravel.log to last 10000 lines");
            } else {
                $this->line("  [DRY RUN] Would truncate laravel.log");
            }
        }

        $this->info("Deleted {$deleted} file(s), freed " . $this->formatBytes($freed));

        return Command::SUCCESS;
    }

    /**
     * Format bytes to human readable size.
     */
    private function formatBytes(int $bytes): string
    {
        $units = ['B', 'KB', 'MB', 'GB'];
        $factor = floor((strlen((string) $bytes) - 1) / 3);
        return sprintf("%.2f %s", $bytes / pow(1024, $factor), $units[$factor]);
    }
}
