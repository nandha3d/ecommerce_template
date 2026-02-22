<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Factories\HasFactory;

/**
 * ReturnEvent Model
 * 
 * Timeline events for return requests.
 */
class ReturnEvent extends Model
{
    use HasFactory;

    protected $fillable = [
        'return_request_id',
        'event_type',
        'description',
        'metadata',
        'user_id',
        'is_customer_visible',
    ];

    protected function casts(): array
    {
        return [
            'metadata' => 'array',
            'is_customer_visible' => 'boolean',
        ];
    }

    // Relationships

    public function returnRequest(): BelongsTo
    {
        return $this->belongsTo(ReturnRequest::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Scope: Customer visible events
     */
    public function scopeCustomerVisible($query)
    {
        return $query->where('is_customer_visible', true);
    }
}
