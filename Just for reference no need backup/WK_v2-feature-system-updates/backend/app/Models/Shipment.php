<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Support\Str;

/**
 * Shipment Model
 * 
 * Manages shipment/fulfillment lifecycle.
 * Supports multiple shipments per order (split shipments).
 */
class Shipment extends Model
{
    use HasFactory, SoftDeletes;

    // Statuses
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

    // Courier codes (common Indian couriers)
    const COURIER_DELHIVERY = 'delhivery';
    const COURIER_BLUEDART = 'bluedart';
    const COURIER_DTDC = 'dtdc';
    const COURIER_ECOM_EXPRESS = 'ecom_express';
    const COURIER_XPRESSBEES = 'xpressbees';
    const COURIER_SHADOWFAX = 'shadowfax';
    const COURIER_SHIPROCKET = 'shiprocket';
    const COURIER_SELF = 'self'; // Self-delivery

    // Service types
    const SERVICE_STANDARD = 'standard';
    const SERVICE_EXPRESS = 'express';
    const SERVICE_SAME_DAY = 'same_day';
    const SERVICE_NEXT_DAY = 'next_day';
    const SERVICE_ECONOMY = 'economy';

    protected $fillable = [
        'order_id',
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
        'volumetric_weight_kg',
        'shipping_cost',
        'cod_amount',
        'is_cod',
        'pickup_address',
        'delivery_address',
        'manifested_at',
        'picked_up_at',
        'shipped_at',
        'out_for_delivery_at',
        'delivered_at',
        'rto_initiated_at',
        'rto_delivered_at',
        'delivery_eta',
        'delivery_attempts',
        'pod_image',
        'received_by',
        'label_url',
        'invoice_url',
        'manifest_url',
        'tracking_url',
        'courier_response',
        'rate_details',
        'notes',
        'customer_notes',
    ];

    protected function casts(): array
    {
        return [
            'pickup_address' => 'array',
            'delivery_address' => 'array',
            'courier_response' => 'array',
            'rate_details' => 'array',
            'is_cod' => 'boolean',
            'manifested_at' => 'datetime',
            'picked_up_at' => 'datetime',
            'shipped_at' => 'datetime',
            'out_for_delivery_at' => 'datetime',
            'delivered_at' => 'datetime',
            'rto_initiated_at' => 'datetime',
            'rto_delivered_at' => 'datetime',
            'weight_kg' => 'decimal:3',
            'length_cm' => 'decimal:2',
            'width_cm' => 'decimal:2',
            'height_cm' => 'decimal:2',
            'volumetric_weight_kg' => 'decimal:3',
            'shipping_cost' => 'decimal:2',
            'cod_amount' => 'decimal:2',
        ];
    }

    // Boot method for auto-generating shipment number
    protected static function boot()
    {
        parent::boot();

        static::creating(function ($shipment) {
            if (empty($shipment->shipment_number)) {
                $shipment->shipment_number = self::generateShipmentNumber();
            }
        });
    }

    /**
     * Generate unique shipment number
     */
    public static function generateShipmentNumber(): string
    {
        $prefix = 'SHP';
        $date = now()->format('ymd');
        $random = strtoupper(Str::random(4));
        $sequence = str_pad(self::whereDate('created_at', today())->count() + 1, 4, '0', STR_PAD_LEFT);
        
        return "{$prefix}{$date}{$sequence}{$random}";
    }

    // Relationships
    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(ShipmentItem::class);
    }

    public function events(): HasMany
    {
        return $this->hasMany(ShipmentEvent::class)->orderBy('occurred_at', 'desc');
    }

    public function warehouse(): BelongsTo
    {
        return $this->belongsTo(Warehouse::class);
    }

    // Status helpers
    public function isPending(): bool
    {
        return $this->status === self::STATUS_PENDING;
    }

    public function isShipped(): bool
    {
        return in_array($this->status, [
            self::STATUS_MANIFESTED,
            self::STATUS_PICKED_UP,
            self::STATUS_IN_TRANSIT,
            self::STATUS_OUT_FOR_DELIVERY,
        ]);
    }

    public function isDelivered(): bool
    {
        return $this->status === self::STATUS_DELIVERED;
    }

    public function isRTO(): bool
    {
        return in_array($this->status, [
            self::STATUS_RTO_INITIATED,
            self::STATUS_RTO_IN_TRANSIT,
            self::STATUS_RTO_DELIVERED,
        ]);
    }

    public function isCancelled(): bool
    {
        return $this->status === self::STATUS_CANCELLED;
    }

    /**
     * Calculate volumetric weight (standard formula)
     * Volumetric Weight = (L × W × H) / 5000 (in kg when dimensions are in cm)
     */
    public function calculateVolumetricWeight(): float
    {
        if (!$this->length_cm || !$this->width_cm || !$this->height_cm) {
            return 0;
        }

        return round(($this->length_cm * $this->width_cm * $this->height_cm) / 5000, 3);
    }

    /**
     * Get chargeable weight (higher of actual and volumetric)
     */
    public function getChargeableWeight(): float
    {
        $volumetric = $this->volumetric_weight_kg ?? $this->calculateVolumetricWeight();
        return max($this->weight_kg ?? 0, $volumetric);
    }

    /**
     * Update status and record timestamp
     */
    public function updateStatus(string $newStatus, ?string $location = null): self
    {
        $this->status = $newStatus;

        // Update relevant timestamps
        switch ($newStatus) {
            case self::STATUS_MANIFESTED:
                $this->manifested_at = $this->manifested_at ?? now();
                break;
            case self::STATUS_PICKED_UP:
                $this->picked_up_at = $this->picked_up_at ?? now();
                break;
            case self::STATUS_IN_TRANSIT:
                $this->shipped_at = $this->shipped_at ?? now();
                break;
            case self::STATUS_OUT_FOR_DELIVERY:
                $this->out_for_delivery_at = $this->out_for_delivery_at ?? now();
                break;
            case self::STATUS_DELIVERED:
                $this->delivered_at = $this->delivered_at ?? now();
                break;
            case self::STATUS_RTO_INITIATED:
                $this->rto_initiated_at = $this->rto_initiated_at ?? now();
                break;
            case self::STATUS_RTO_DELIVERED:
                $this->rto_delivered_at = $this->rto_delivered_at ?? now();
                break;
        }

        $this->save();

        // Create order event
        OrderEvent::createShipmentEvent(
            $this->order,
            'SHIPMENT_' . strtoupper($newStatus),
            $this->getStatusDisplayName($newStatus),
            $location
        );

        return $this;
    }

    /**
     * Get display name for status
     */
    public function getStatusDisplayName(?string $status = null): string
    {
        $status = $status ?? $this->status;
        
        $names = [
            self::STATUS_PENDING => 'Shipment Created',
            self::STATUS_MANIFESTED => 'Shipment Manifested',
            self::STATUS_PICKED_UP => 'Picked Up by Courier',
            self::STATUS_IN_TRANSIT => 'In Transit',
            self::STATUS_OUT_FOR_DELIVERY => 'Out for Delivery',
            self::STATUS_DELIVERED => 'Delivered',
            self::STATUS_RTO_INITIATED => 'Return Initiated',
            self::STATUS_RTO_IN_TRANSIT => 'Return in Transit',
            self::STATUS_RTO_DELIVERED => 'Returned to Origin',
            self::STATUS_CANCELLED => 'Cancelled',
            self::STATUS_LOST => 'Lost in Transit',
        ];

        return $names[$status] ?? ucfirst(str_replace('_', ' ', $status));
    }

    /**
     * Generate tracking URL based on courier
     */
    public function generateTrackingUrl(): ?string
    {
        if (!$this->awb_number) {
            return null;
        }

        $urls = [
            self::COURIER_DELHIVERY => "https://www.delhivery.com/track/package/{$this->awb_number}",
            self::COURIER_BLUEDART => "https://www.bluedart.com/tracking/{$this->awb_number}",
            self::COURIER_DTDC => "https://www.dtdc.in/tracking/shipment-tracking.asp?strCnno={$this->awb_number}",
            self::COURIER_ECOM_EXPRESS => "https://ecomexpress.in/tracking/?awb_field={$this->awb_number}",
            self::COURIER_XPRESSBEES => "https://www.xpressbees.com/shipment/tracking?awb={$this->awb_number}",
        ];

        return $urls[$this->courier_code] ?? null;
    }

    /**
     * Get supported couriers list
     */
    public static function getSupportedCouriers(): array
    {
        return [
            self::COURIER_DELHIVERY => 'Delhivery',
            self::COURIER_BLUEDART => 'Blue Dart',
            self::COURIER_DTDC => 'DTDC',
            self::COURIER_ECOM_EXPRESS => 'Ecom Express',
            self::COURIER_XPRESSBEES => 'XpressBees',
            self::COURIER_SHADOWFAX => 'Shadowfax',
            self::COURIER_SHIPROCKET => 'Shiprocket',
            self::COURIER_SELF => 'Self Delivery',
        ];
    }

    /**
     * Get service types list
     */
    public static function getServiceTypes(): array
    {
        return [
            self::SERVICE_STANDARD => 'Standard (3-5 days)',
            self::SERVICE_EXPRESS => 'Express (1-2 days)',
            self::SERVICE_SAME_DAY => 'Same Day',
            self::SERVICE_NEXT_DAY => 'Next Day',
            self::SERVICE_ECONOMY => 'Economy (5-7 days)',
        ];
    }

    /**
     * Check if shipment can be cancelled
     */
    public function canCancel(): bool
    {
        return in_array($this->status, [
            self::STATUS_PENDING,
            self::STATUS_MANIFESTED,
        ]);
    }

    /**
     * Get shipment tracking info formatted for display
     */
    public function getTrackingInfo(): array
    {
        return [
            'shipment_number' => $this->shipment_number,
            'awb_number' => $this->awb_number,
            'courier' => [
                'code' => $this->courier_code,
                'name' => $this->courier_name ?? self::getSupportedCouriers()[$this->courier_code] ?? $this->courier_code,
            ],
            'status' => [
                'code' => $this->status,
                'name' => $this->getStatusDisplayName(),
            ],
            'delivery_eta' => $this->delivery_eta,
            'tracking_url' => $this->tracking_url ?? $this->generateTrackingUrl(),
            'timestamps' => [
                'created' => $this->created_at?->toIso8601String(),
                'manifested' => $this->manifested_at?->toIso8601String(),
                'picked_up' => $this->picked_up_at?->toIso8601String(),
                'shipped' => $this->shipped_at?->toIso8601String(),
                'out_for_delivery' => $this->out_for_delivery_at?->toIso8601String(),
                'delivered' => $this->delivered_at?->toIso8601String(),
            ],
            'delivery_attempts' => $this->delivery_attempts,
            'received_by' => $this->received_by,
        ];
    }
}
