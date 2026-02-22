<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class FailedPayment extends Model
{
    protected $fillable = [
        'order_id',
        'user_id',
        'razorpay_payment_id',
        'failure_reason',
        'failure_code',
        'amount',
        'retry_count',
        'last_retry_at',
        'next_retry_at',
        'recovery_email_sent',
        'recovery_email_sent_at',
        'is_recovered',
        'recovered_at',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'retry_count' => 'integer',
        'last_retry_at' => 'datetime',
        'next_retry_at' => 'datetime',
        'recovery_email_sent' => 'boolean',
        'recovery_email_sent_at' => 'datetime',
        'is_recovered' => 'boolean',
        'recovered_at' => 'datetime',
    ];

    // Retry schedule (in hours)
    const RETRY_SCHEDULE = [1, 4, 24, 72]; // 1hr, 4hr, 1 day, 3 days

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get next retry time based on retry count
     */
    public function getNextRetryTime(): ?\DateTime
    {
        if ($this->retry_count >= count(self::RETRY_SCHEDULE)) {
            return null; // Max retries reached
        }

        $hoursUntilRetry = self::RETRY_SCHEDULE[$this->retry_count];
        return now()->addHours($hoursUntilRetry);
    }

    /**
     * Mark as recovered
     */
    public function markRecovered(): void
    {
        $this->update([
            'is_recovered' => true,
            'recovered_at' => now(),
        ]);
    }

    /**
     * Increment retry count and set next retry time
     */
    public function recordRetryAttempt(): void
    {
        $this->increment('retry_count');
        $this->update([
            'last_retry_at' => now(),
            'next_retry_at' => $this->getNextRetryTime(),
        ]);
    }

    /**
     * Scope for recoverable payments
     */
    public function scopeRecoverable($query)
    {
        return $query->where('is_recovered', false)
            ->where('retry_count', '<', count(self::RETRY_SCHEDULE))
            ->whereNotNull('next_retry_at')
            ->where('next_retry_at', '<=', now());
    }

    /**
     * Scope for needing recovery email
     */
    public function scopeNeedsRecoveryEmail($query)
    {
        return $query->where('is_recovered', false)
            ->where('recovery_email_sent', false)
            ->where('created_at', '>=', now()->subDays(3)); // Only last 3 days
    }
}
