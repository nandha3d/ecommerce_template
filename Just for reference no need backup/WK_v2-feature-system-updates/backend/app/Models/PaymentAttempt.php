<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PaymentAttempt extends Model
{
    use HasFactory;

    protected $fillable = [
        'order_id',
        'razorpay_payment_id',
        'razorpay_order_id',
        'status',
        'amount',
        'currency',
        'method',
        'bank',
        'wallet',
        'vpa',
        'error_code',
        'error_description',
        'error_source',
        'error_step',
        'error_reason',
        'gateway_response',
        'ip_address',
        'user_agent',
    ];

    protected function casts(): array
    {
        return [
            'amount' => 'decimal:2',
            'gateway_response' => 'array',
        ];
    }

    // Status constants
    const STATUS_INITIATED = 'initiated';
    const STATUS_AUTHORIZED = 'authorized';
    const STATUS_CAPTURED = 'captured';
    const STATUS_FAILED = 'failed';
    const STATUS_REFUNDED = 'refunded';

    /**
     * Get the order this payment attempt belongs to.
     */
    public function order()
    {
        return $this->belongsTo(Order::class);
    }

    /**
     * Record a payment attempt from gateway response.
     */
    public static function recordFromGateway(Order $order, array $paymentData, string $status, ?string $ip = null, ?string $userAgent = null): self
    {
        return self::updateOrCreate(
            ['razorpay_payment_id' => $paymentData['id'] ?? null],
            [
                'order_id' => $order->id,
                'razorpay_order_id' => $paymentData['order_id'] ?? $order->razorpay_order_id,
                'status' => $status,
                'amount' => ($paymentData['amount'] ?? 0) / 100, // Convert paise to rupees
                'currency' => $paymentData['currency'] ?? 'INR',
                'method' => $paymentData['method'] ?? null,
                'bank' => $paymentData['bank'] ?? null,
                'wallet' => $paymentData['wallet'] ?? null,
                'vpa' => $paymentData['vpa'] ?? null,
                'error_code' => $paymentData['error_code'] ?? null,
                'error_description' => $paymentData['error_description'] ?? null,
                'error_source' => $paymentData['error_source'] ?? null,
                'error_step' => $paymentData['error_step'] ?? null,
                'error_reason' => $paymentData['error_reason'] ?? null,
                'gateway_response' => $paymentData,
                'ip_address' => $ip,
                'user_agent' => $userAgent,
            ]
        );
    }
}
