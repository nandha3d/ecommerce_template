<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class ReturnRequest extends Model
{
    use HasFactory;

    const STATUS_PENDING = 'pending';
    const STATUS_APPROVED = 'approved';
    const STATUS_REJECTED = 'rejected';
    const STATUS_RECEIVED = 'received';
    const STATUS_INSPECTED = 'inspected';
    const STATUS_REFUNDED = 'refunded';
    const STATUS_COMPLETED = 'completed';

    protected $fillable = [
        'order_id',
        'user_id',
        'return_number',
        'status',
        'reason',
        'reason_details',
        'resolution_type',
        'refund_amount',
        'refund_method',
        'images',
        'approved_at',
        'rejected_at',
        'received_at',
        'refunded_at',
        'admin_notes',
    ];

    protected $casts = [
        'images' => 'array',
        'approved_at' => 'datetime',
        'rejected_at' => 'datetime',
        'received_at' => 'datetime',
        'refunded_at' => 'datetime',
        'refund_amount' => 'integer',
    ];

    protected static function boot()
    {
        parent::boot();
        static::creating(function ($return) {
            if (!$return->return_number) {
                $return->return_number = 'RET-' . time() . '-' . strtoupper(Str::random(5));
            }
        });
    }

    public function order()
    {
        return $this->belongsTo(Order::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function items()
    {
        return $this->hasMany(ReturnRequestItem::class);
    }

    public function events()
    {
        return $this->hasMany(ReturnEvent::class);
    }

    public function getRefundAmountAttribute($value)
    {
        return $value / 100;
    }

    public function setRefundAmountAttribute($value)
    {
        $this->attributes['refund_amount'] = (int) round($value * 100);
    }
}
