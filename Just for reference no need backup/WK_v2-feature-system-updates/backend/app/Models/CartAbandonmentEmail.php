<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Factories\HasFactory;

/**
 * CartAbandonmentEmail Model
 * 
 * Tracks abandoned cart recovery emails sent.
 */
class CartAbandonmentEmail extends Model
{
    use HasFactory;

    protected $fillable = [
        'cart_id',
        'template',
        'email',
        'sent_at',
        'opened_at',
        'clicked_at',
    ];

    protected function casts(): array
    {
        return [
            'sent_at' => 'datetime',
            'opened_at' => 'datetime',
            'clicked_at' => 'datetime',
        ];
    }

    /**
     * Get the cart
     */
    public function cart(): BelongsTo
    {
        return $this->belongsTo(Cart::class);
    }

    /**
     * Check if email was opened
     */
    public function wasOpened(): bool
    {
        return $this->opened_at !== null;
    }

    /**
     * Check if email was clicked
     */
    public function wasClicked(): bool
    {
        return $this->clicked_at !== null;
    }

    /**
     * Mark as opened
     */
    public function markAsOpened(): void
    {
        if (!$this->opened_at) {
            $this->update(['opened_at' => now()]);
        }
    }

    /**
     * Mark as clicked
     */
    public function markAsClicked(): void
    {
        if (!$this->clicked_at) {
            $this->update([
                'clicked_at' => now(),
                'opened_at' => $this->opened_at ?? now(),
            ]);
        }
    }
}
