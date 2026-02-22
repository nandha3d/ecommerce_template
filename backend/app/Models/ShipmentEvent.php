<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ShipmentEvent extends Model
{
    protected $fillable = [
        'shipment_id',
        'status',
        'location',
        'description',
        'carrier_timestamp',
        'raw_data'
    ];

    protected $casts = [
        'raw_data' => 'array',
        'carrier_timestamp' => 'datetime'
    ];

    public function shipment()
    {
        return $this->belongsTo(Shipment::class);
    }
}
