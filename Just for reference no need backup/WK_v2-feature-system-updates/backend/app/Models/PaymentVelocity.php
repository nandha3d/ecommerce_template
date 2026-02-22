<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PaymentVelocity extends Model
{
    protected $table = 'payment_velocity';

    protected $fillable = [
        'entity_type',
        'entity_value',
        'total_amount_24h',
        'tx_count_24h',
        'failed_tx_24h',
        'first_tx_at',
        'last_tx_at',
    ];

    protected $casts = [
        'total_amount_24h' => 'decimal:2',
        'tx_count_24h' => 'integer',
        'failed_tx_24h' => 'integer',
        'first_tx_at' => 'datetime',
        'last_tx_at' => 'datetime',
    ];

    /**
     * Reset stale velocity records (older than 24 hours)
     * Should be run via scheduled job
     */
    public static function resetStaleRecords(): int
    {
        return static::where('last_tx_at', '<', now()->subHours(24))
            ->update([
                'tx_count_24h' => 0,
                'total_amount_24h' => 0,
                'failed_tx_24h' => 0,
            ]);
    }
}
