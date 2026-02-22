<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class FraudCheck extends Model
{
    protected $fillable = [
        'order_id',
        'user_id',
        'session_id',
        'ip_address',
        'user_agent',
        'device_fingerprint',
        'country_code',
        'city',
        'email',
        'phone',
        'card_fingerprint',
        'amount',
        'fraud_score',
        'risk_factors',
        'decision',
        'decision_reason',
        'ip_tx_24h',
        'email_tx_24h',
        'card_tx_24h',
        'device_tx_24h',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'fraud_score' => 'integer',
        'risk_factors' => 'array',
        'ip_tx_24h' => 'integer',
        'email_tx_24h' => 'integer',
        'card_tx_24h' => 'integer',
        'device_tx_24h' => 'integer',
    ];

    // Decisions
    const DECISION_ALLOW = 'allow';
    const DECISION_REVIEW = 'review';
    const DECISION_BLOCK = 'block';

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Scope for blocked checks
     */
    public function scopeBlocked($query)
    {
        return $query->where('decision', self::DECISION_BLOCK);
    }

    /**
     * Scope for high-risk checks
     */
    public function scopeHighRisk($query, int $minScore = 50)
    {
        return $query->where('fraud_score', '>=', $minScore);
    }

    /**
     * Get fraud checks for an IP in the last 24 hours
     */
    public static function getRecentByIp(string $ip, int $hours = 24)
    {
        return static::where('ip_address', $ip)
            ->where('created_at', '>=', now()->subHours($hours))
            ->get();
    }
}
