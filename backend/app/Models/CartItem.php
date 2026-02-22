<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class CartItem extends Model
{
    use HasFactory;

    protected $fillable = [
        'cart_id',
        'product_id',
        'variant_id',
        'quantity',
        'unit_price',
    ];

    protected $casts = [
        'unit_price' => 'integer',
        'sale_price' => 'integer',
        'tax_amount' => 'integer',
        'discount_amount' => 'integer',
        'subtotal' => 'integer',
        'total' => 'integer',
        'quantity' => 'integer',
    ];

    public function getUnitPriceAttribute($value)
    {
        return $value / 100;
    }

    public function setUnitPriceAttribute($value)
    {
        $this->attributes['unit_price'] = (int) round($value * 100);
    }

    public function getSalePriceAttribute($value)
    {
        return $value ? ($value / 100) : null;
    }

    public function setSalePriceAttribute($value)
    {
        $this->attributes['sale_price'] = $value ? (int) round($value * 100) : null;
    }

    public function getTaxAmountAttribute($value)
    {
        return $value / 100;
    }

    public function setTaxAmountAttribute($value)
    {
        $this->attributes['tax_amount'] = (int) round($value * 100);
    }

    public function getDiscountAmountAttribute($value)
    {
        return $value / 100;
    }

    public function setDiscountAmountAttribute($value)
    {
        $this->attributes['discount_amount'] = (int) round($value * 100);
    }

    public function getSubtotalAttribute($value)
    {
        return $value / 100;
    }

    public function setSubtotalAttribute($value)
    {
        $this->attributes['subtotal'] = (int) round($value * 100);
    }

    public function getTotalAttribute($value)
    {
        return $value / 100;
    }

    public function setTotalAttribute($value)
    {
        $this->attributes['total'] = (int) round($value * 100);
    }

    /**
     * Get the cart that owns the item.
     */
    public function cart()
    {
        return $this->belongsTo(Cart::class);
    }

    /**
     * Get the product for this cart item.
     */
    public function product()
    {
        return $this->belongsTo(\Core\Product\Models\Product::class);
    }

    /**
     * Get computed total price (alias for subtotal).
     */
    public function getTotalPriceAttribute()
    {
        return $this->subtotal;
    }

    /**
     * Get the variant for this cart item.
     */
    public function variant()
    {
        return $this->belongsTo(\App\Models\ProductVariant::class);
    }
}
