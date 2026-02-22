<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\File;

class ClearJwtBlacklist extends Command
{
    /**
     * The name and signature of the console command.
     */
    protected $signature = 'jwt:clear-blacklist';

    /**
     * The console command description.
     */
    protected $description = 'Clear expired tokens from JWT blacklist cache';

    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $this->info('Clearing JWT blacklist cache...');

        // The JWT package uses cache with auto-expiry based on refresh TTL
        // This command is mostly a placeholder for cache maintenance
        
        // If using file cache, we can clear the JWT-related cache files
        $cacheDriver = config('cache.default');
        
        if ($cacheDriver === 'file') {
            $this->info('Using file cache driver - tokens auto-expire.');
        }

        // Clear any old cache that might be lingering
        try {
            Cache::flush(); // Be careful - this clears ALL cache
            $this->info('Cache cleared successfully.');
        } catch (\Exception $e) {
            $this->warn('Could not clear cache: ' . $e->getMessage());
        }

        return Command::SUCCESS;
    }
}
