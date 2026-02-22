<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Cache;

class ClearJwtBlacklist extends Command
{
    protected $signature = 'jwt:clear-blacklist';

    protected $description = 'Clear expired tokens from JWT blacklist cache';

    public function handle(): int
    {
        $this->info('Clearing JWT blacklist cache...');

        $cacheDriver = config('cache.default');

        if ($cacheDriver === 'file') {
            $this->info('Using file cache driver - tokens auto-expire based on JWT TTL.');
        }

        try {
            // Only clear JWT-specific cache tags if using a tag-aware driver
            if (in_array($cacheDriver, ['redis', 'memcached'])) {
                Cache::tags(['jwt_blacklist'])->flush();
                $this->info('JWT blacklist cache tags cleared successfully.');
            } else {
                // For file/database cache, tokens expire naturally via TTL
                $this->info('Cache driver does not support tags. JWT tokens expire naturally via TTL.');
                $this->info('To force-clear, run: php artisan cache:clear');
            }
        } catch (\Exception $e) {
            $this->warn('Could not clear cache: ' . $e->getMessage());
        }

        return Command::SUCCESS;
    }
}
