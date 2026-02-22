<?php

namespace App\Console\Commands;

use App\Models\Cart;
use App\Models\InventoryReservation;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;

class CleanupExpiredCarts extends Command
{
    protected $signature = 'carts:cleanup 
                            {--hours=72 : Hours after which to consider carts expired}
                            {--dry-run : Show what would be deleted without actually deleting}';

    protected $description = 'Clean up expired carts, their items, and release inventory reservations';

    public function handle(): int
    {
        $hours = (int) $this->option('hours');
        $dryRun = $this->option('dry-run');

        $this->info("Starting cart cleanup (carts inactive for {$hours}+ hours)...");

        $expiredCarts = Cart::where('updated_at', '<', now()->subHours($hours))
            ->whereHas('items')
            ->with('items')
            ->get();

        $count = $expiredCarts->count();

        if ($dryRun) {
            $this->info("Dry run: Would delete {$count} expired cart(s).");
            foreach ($expiredCarts as $cart) {
                $this->line("  Cart #{$cart->id} | Items: {$cart->items->count()} | Last active: {$cart->updated_at}");
            }
            return Command::SUCCESS;
        }

        $deletedItems = 0;
        $releasedReservations = 0;

        foreach ($expiredCarts as $cart) {
            // Release any inventory reservations
            $reservations = InventoryReservation::where('cart_id', $cart->id)
                ->where('status', 'reserved')
                ->get();

            foreach ($reservations as $reservation) {
                $reservation->update(['status' => 'released', 'released_at' => now()]);
                $releasedReservations++;
            }

            $deletedItems += $cart->items->count();
            $cart->items()->delete();
            $cart->delete();
        }

        $this->info("Cleanup complete:");
        $this->table(
            ['Metric', 'Value'],
            [
                ['Carts deleted', $count],
                ['Items removed', $deletedItems],
                ['Reservations released', $releasedReservations],
            ]
        );

        Log::info('Cart cleanup completed', compact('count', 'deletedItems', 'releasedReservations'));

        return Command::SUCCESS;
    }
}
