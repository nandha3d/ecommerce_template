<?php

namespace App\Console;

use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Foundation\Console\Kernel as ConsoleKernel;

class Kernel extends ConsoleKernel
{
    /**
     * Define the application's command schedule.
     */
    protected function schedule(Schedule $schedule): void
    {
        // Inventory
        $schedule->command('inventory:cleanup-reservations')->everyFiveMinutes();

        // Orders
        $schedule->command('orders:check-pending --hours=2')->everyThirtyMinutes();

        // Cart recovery
        $schedule->command('carts:process-abandoned')->hourly();
        $schedule->command('cart:remind-abandoned --hours=24')->dailyAt('10:00');
        $schedule->command('carts:cleanup --hours=72')->daily()->at('02:00');

        // Payment recovery
        $schedule->command('payments:process-recovery --limit=50')->everyFourHours();
        $schedule->command('payments:cleanup --velocity-hours=24 --fraud-days=90')->daily()->at('03:00');

        // Maintenance
        $schedule->command('jwt:clear-blacklist')->weekly()->sundays()->at('04:00');
        $schedule->command('log:clear --days=14')->weekly()->sundays()->at('04:30');
        $schedule->command('sitemap:generate')->weekly()->sundays()->at('03:00');
    }

    /**
     * Register the commands for the application.
     */
    protected function commands(): void
    {
        $this->load(__DIR__.'/Commands');
    }
}
