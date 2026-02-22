<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class BlockedEntity extends Model
{
    protected $fillable = [
        'entity_type',
        'entity_value',
        'reason',
        'blocked_by',
        'blocked_until',
        'is_active',
    ];

    protected $casts = [
        'blocked_until' => 'datetime',
        'is_active' => 'boolean',
    ];

    // Entity types
    const TYPE_EMAIL = 'email';
    const TYPE_IP = 'ip';
    const TYPE_PHONE = 'phone';
    const TYPE_DEVICE = 'device_id';
    const TYPE_CARD = 'card_fingerprint';

    /**
     * Scope for active blocks
     */
    public function scopeActive($query)
    {
        return $query->where('is_active', true)
            ->where(function ($q) {
                $q->whereNull('blocked_until')
                  ->orWhere('blocked_until', '>', now());
            });
    }

    /**
     * Check if an entity is blocked
     */
    public static function isBlocked(string $type, string $value): bool
    {
        return static::where('entity_type', $type)
            ->where('entity_value', $value)
            ->active()
            ->exists();
    }

    /**
     * Unblock an entity
     */
    public function unblock(): void
    {
        $this->update(['is_active' => false]);
    }
}
