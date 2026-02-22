<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote')->hourly();

// =====================================================
// SCHEDULED TASKS
// =====================================================
// These run via: php artisan schedule:run (called by cron every minute)

// Abandoned cart reminders - runs every hour
Schedule::command('cart:remind-abandoned')
    ->hourly()
    ->withoutOverlapping()
    ->runInBackground()
    ->appendOutputTo(storage_path('logs/scheduler.log'));

// Process abandoned carts with recovery emails (new enhanced version)
Schedule::command('carts:process-abandoned')
    ->hourly()
    ->withoutOverlapping()
    ->runInBackground()
    ->appendOutputTo(storage_path('logs/scheduler.log'));

// Clean up expired carts - runs daily at 3 AM IST
Schedule::command('carts:cleanup')
    ->dailyAt('03:00')
    ->timezone('Asia/Kolkata')
    ->withoutOverlapping()
    ->appendOutputTo(storage_path('logs/scheduler.log'));

// Process queue jobs - runs every minute (for shared hosting without persistent workers)
Schedule::command('queue:work --stop-when-empty --max-time=50')
    ->everyMinute()
    ->withoutOverlapping()
    ->runInBackground();

// Check pending orders - runs every 5 minutes
Schedule::command('orders:check-pending')
    ->everyFiveMinutes()
    ->withoutOverlapping()
    ->appendOutputTo(storage_path('logs/scheduler.log'));

// Clear old log files - runs weekly
Schedule::command('log:clear')
    ->weekly()
    ->sundays()
    ->at('04:00')
    ->timezone('Asia/Kolkata');

// Prune old telescope entries (if using telescope in dev)
// Schedule::command('telescope:prune --hours=48')->daily();

// =====================================================
// PAYMENT SECURITY SCHEDULED TASKS
// =====================================================

// Process payment recovery emails - runs every 4 hours
Schedule::command('payments:process-recovery --limit=50')
    ->everyFourHours()
    ->withoutOverlapping()
    ->runInBackground()
    ->appendOutputTo(storage_path('logs/payment-recovery.log'));

// Cleanup old payment data - runs daily at 4 AM IST
Schedule::command('payments:cleanup --velocity-hours=24 --fraud-days=90')
    ->dailyAt('04:00')
    ->timezone('Asia/Kolkata')
    ->withoutOverlapping()
    ->appendOutputTo(storage_path('logs/payment-cleanup.log'));

