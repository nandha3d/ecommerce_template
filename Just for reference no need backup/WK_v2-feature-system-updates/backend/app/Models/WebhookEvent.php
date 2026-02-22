<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class WebhookEvent extends Model
{
    use HasFactory;

    protected $fillable = [
        'event_id',
        'event_type',
        'order_id',
        'razorpay_payment_id',
        'payload',
        'payload_hash',
        'status',
        'processed_at',
        'processing_error',
    ];

    protected function casts(): array
    {
        return [
            'payload' => 'array',
            'processed_at' => 'datetime',
        ];
    }

    // Status constants
    const STATUS_RECEIVED = 'received';
    const STATUS_PROCESSING = 'processing';
    const STATUS_PROCESSED = 'processed';
    const STATUS_FAILED = 'failed';
    const STATUS_DUPLICATE = 'duplicate';

    /**
     * Get the order associated with this webhook event.
     */
    public function order()
    {
        return $this->belongsTo(Order::class);
    }

    /**
     * Create or find an existing webhook event.
     * Returns [WebhookEvent, bool $isNew]
     */
    public static function recordEvent(string $eventType, array $payload, ?int $orderId = null, ?string $paymentId = null): array
    {
        $payloadHash = hash('sha256', json_encode($payload));
        
        // Generate event_id from payload or use Razorpay's event_id if available
        $eventId = $payload['event_id'] ?? $payload['id'] ?? $payloadHash;

        // Check if we already processed this exact event
        $existing = self::where('event_id', $eventId)->first();
        if ($existing) {
            return [$existing, false];
        }

        // Also check by payload hash to catch duplicates without event_id
        $existingByHash = self::where('payload_hash', $payloadHash)->first();
        if ($existingByHash) {
            return [$existingByHash, false];
        }

        $event = self::create([
            'event_id' => $eventId,
            'event_type' => $eventType,
            'order_id' => $orderId,
            'razorpay_payment_id' => $paymentId,
            'payload' => $payload,
            'payload_hash' => $payloadHash,
            'status' => self::STATUS_RECEIVED,
        ]);

        return [$event, true];
    }

    /**
     * Mark the event as processing.
     */
    public function markProcessing(): void
    {
        $this->update(['status' => self::STATUS_PROCESSING]);
    }

    /**
     * Mark the event as successfully processed.
     */
    public function markProcessed(): void
    {
        $this->update([
            'status' => self::STATUS_PROCESSED,
            'processed_at' => now(),
        ]);
    }

    /**
     * Mark the event as failed.
     */
    public function markFailed(string $error): void
    {
        $this->update([
            'status' => self::STATUS_FAILED,
            'processing_error' => $error,
        ]);
    }

    /**
     * Mark the event as duplicate (already processed).
     */
    public function markDuplicate(): void
    {
        $this->update(['status' => self::STATUS_DUPLICATE]);
    }
}
