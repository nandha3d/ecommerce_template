<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class Shipment extends Model
{
    use HasFactory, SoftDeletes;

    const STATUS_PENDING = 'pending';
    const STATUS_MANIFESTED = 'manifested';
    const STATUS_PICKED_UP = 'picked_up';
    const STATUS_IN_TRANSIT = 'in_transit';
    const STATUS_OUT_FOR_DELIVERY = 'out_for_delivery';
    const STATUS_DELIVERED = 'delivered';
    const STATUS_RTO_INITIATED = 'rto_initiated';
    const STATUS_RTO_IN_TRANSIT = 'rto_in_transit';
    const STATUS_RTO_DELIVERED = 'rto_delivered';
    const STATUS_CANCELLED = 'cancelled';
    const STATUS_LOST = 'lost';

    const COURIER_DELHIVERY = 'delhivery';
    const COURIER_SHIPROCKET = 'shiprocket';

    protected $fillable = [
        'order_id',
        'warehouse_id',
        'shipment_number',
        'awb_number',
        'courier_code',
        'courier_name',
        'service_type',
        'status',
        'weight_kg',
        'length_cm',
        'width_cm',
        'height_cm',
        'shipping_charge',
        'cod_charge',
        'tracking_url',
        'label_url',
        'estimated_delivery_date',
        'actual_delivery_date',
        'shipped_at',
        'delivered_at',
        'carrier_order_id',
        'carrier_shipment_id',
        'raw_response',
        'notes',
    ];

    protected $casts = [
        'shipped_at' => 'datetime',
        'delivered_at' => 'datetime',
        'estimated_delivery_date' => 'date',
        'actual_delivery_date' => 'date',
        'raw_response' => 'array',
        'shipping_charge' => 'integer',
        'cod_charge' => 'integer',
    ];

    protected static function boot()
    {
        parent::boot();
        static::creating(function ($shipment) {
            if (!$shipment->shipment_number) {
                $shipment->shipment_number = 'SHP-' . time() . '-' . strtoupper(Str::random(5));
            }
        });
    }

    public function order()
    {
        return $this->belongsTo(Order::class);
    }

    public function warehouse()
    {
        return $this->belongsTo(Warehouse::class);
    }

    public function items()
    {
        return $this->hasMany(ShipmentItem::class);
    }

    public function events()
    {
        return $this->hasMany(ShipmentEvent::class);
    }
}
