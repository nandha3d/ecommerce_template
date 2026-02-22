<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Refund extends Model
{
    use HasFactory;

    protected $fillable = [
        'order_id',
        'initiated_by',
        'razorpay_refund_id',
        'razorpay_payment_id',
        'amount',
        'currency',
        'status',
        'speed',
        'reason',
        'notes',
        'gateway_response',
        'processed_at',
    ];

    protected function casts(): array
    {
        return [
            'amount' => 'decimal:2',
            'gateway_response' => 'array',
            'processed_at' => 'datetime',
        ];
    }

    // Status constants
    const STATUS_PENDING = 'pending';
    const STATUS_PROCESSING = 'processing';
    const STATUS_PROCESSED = 'processed';
    const STATUS_FAILED = 'failed';

    /**
     * Get the order this refund belongs to.
     */
    public function order()
    {
        return $this->belongsTo(Order::class);
    }

    /**
     * Get the user who initiated this refund.
     */
    public function initiator()
    {
        return $this->belongsTo(User::class, 'initiated_by');
    }

    /**
     * Create a refund record from gateway response.
     */
    public static function recordFromGateway(Order $order, array $refundData, ?int $initiatedBy = null): self
    {
        return self::updateOrCreate(
            ['razorpay_refund_id' => $refundData['id']],
            [
                'order_id' => $order->id,
                'initiated_by' => $initiatedBy,
                'razorpay_payment_id' => $refundData['payment_id'],
                'amount' => ($refundData['amount'] ?? 0) / 100, // Convert paise to rupees
                'currency' => $refundData['currency'] ?? 'INR',
                'status' => self::mapGatewayStatus($refundData['status'] ?? 'pending'),
                'speed' => $refundData['speed_requested'] ?? null,
                'notes' => isset($refundData['notes']) ? json_encode($refundData['notes']) : null,
                'gateway_response' => $refundData,
                'processed_at' => ($refundData['status'] ?? '') === 'processed' ? now() : null,
            ]
        );
    }

    /**
     * Map Razorpay refund status to our status.
     */
    public static function mapGatewayStatus(string $gatewayStatus): string
    {
        return match ($gatewayStatus) {
            'pending' => self::STATUS_PENDING,
            'processing' => self::STATUS_PROCESSING,
            'processed' => self::STATUS_PROCESSED,
            'failed' => self::STATUS_FAILED,
            default => self::STATUS_PENDING,
        };
    }

    /**
     * Check if refund is complete.
     */
    public function isProcessed(): bool
    {
        return $this->status === self::STATUS_PROCESSED;
    }
}
