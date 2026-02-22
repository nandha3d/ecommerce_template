<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PaymentMethod extends Model
{
    use HasFactory;

    protected $fillable = [
        'code',
        'name',
        'description',
        'gateway_class',
        'config',
        'supported_currencies',
        'countries',
        'min_amount',
        'max_amount',
        'transaction_fee_type',
        'transaction_fee_value',
        'is_active',
        'sort_order',
    ];

    protected $casts = [
        'config' => 'encrypted', // Auto encrypt/decrypt
        'supported_currencies' => 'array',
        'countries' => 'array',
        'is_active' => 'boolean',
        'min_amount' => 'integer',
        'max_amount' => 'integer',
        'transaction_fee_value' => 'integer',
    ];

    public function getMinAmountAttribute($value)
    {
        return $value ? ($value / 100) : null;
    }

    public function setMinAmountAttribute($value)
    {
        $this->attributes['min_amount'] = $value ? (int) round($value * 100) : null;
    }

    public function getMaxAmountAttribute($value)
    {
        return $value ? ($value / 100) : null;
    }

    public function setMaxAmountAttribute($value)
    {
        $this->attributes['max_amount'] = $value ? (int) round($value * 100) : null;
    }

    public function getTransactionFeeValueAttribute($value)
    {
        // For fixed fees, it's in paise. For percentage, it's a raw value (e.g. 2.50)
        if ($this->transaction_fee_type === 'fixed') {
            return $value / 100;
        }
        return $value;
    }

    public function setTransactionFeeValueAttribute($value)
    {
        if ($this->transaction_fee_type === 'fixed') {
            $this->attributes['transaction_fee_value'] = (int) round($value * 100);
        } else {
            $this->attributes['transaction_fee_value'] = $value;
        }
    }
}
