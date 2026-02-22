<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Factories\HasFactory;

/**
 * Warehouse Model
 * 
 * Represents a warehouse/pickup location for shipping.
 */
class Warehouse extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'code',
        'address',
        'city',
        'state',
        'pincode',
        'phone',
        'email',
        'contact_person',
        'is_primary',
        'is_active',
        'serviceable_pincodes',
        'latitude',
        'longitude',
    ];

    protected function casts(): array
    {
        return [
            'is_primary' => 'boolean',
            'is_active' => 'boolean',
            'serviceable_pincodes' => 'array',
            'latitude' => 'decimal:8',
            'longitude' => 'decimal:8',
        ];
    }

    /**
     * Get shipments from this warehouse
     */
    public function shipments(): HasMany
    {
        return $this->hasMany(Shipment::class);
    }

    /**
     * Scope: Active warehouses only
     */
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    /**
     * Scope: Primary warehouse
     */
    public function scopePrimary($query)
    {
        return $query->where('is_primary', true);
    }

    /**
     * Check if pincode is serviceable from this warehouse
     */
    public function canServicePincode(string $pincode): bool
    {
        if (empty($this->serviceable_pincodes)) {
            return true; // If no restriction, can service all
        }

        return in_array($pincode, $this->serviceable_pincodes);
    }

    /**
     * Get full address
     */
    public function getFullAddressAttribute(): string
    {
        return "{$this->address}, {$this->city}, {$this->state} - {$this->pincode}";
    }
}
