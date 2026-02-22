<?php

namespace App\Contracts;

interface ShippingCarrierInterface
{
    /**
     * Get the carrier display name.
     */
    public function getName(): string;

    /**
     * Get the internal carrier code.
     */
    public function getCode(): string;

    /**
     * Get shipping rates based on weight, dimensions, and pincodes.
     * 
     * @param array $params [weight, dimensions, pickup_pincode, delivery_pincode, payment_method, cod_amount]
     * @return array [carrier, carrier_name, service_type, rate, estimated_days, currency, breakdown]
     */
    public function getRate(array $params): array;

    /**
     * Create a shipment in the carrier system.
     * 
     * @param array $params [order_id, pickup_location, delivery_address, items, payment_method, weight, dimensions, cod_amount]
     * @return array [awb, tracking_url, label_url, estimated_delivery_date, status, raw_response]
     */
    public function createShipment(array $params): array;

    /**
     * Track a shipment using AWB number.
     * 
     * @return array [awb, status, location, timestamp, scan_history]
     */
    public function track(string $awbNumber): array;

    /**
     * Normalize carrier webhook payload into standard format.
     */
    public function parseWebhook(array $payload): array;

    /**
     * Cancel an existing shipment.
     */
    public function cancelShipment(string $awbNumber): bool;

    /**
     * Check if a pincode is serviceable by the carrier.
     * 
     * @return array [serviceable, cod_available, prepaid_available, estimated_days]
     */
    public function checkServiceability(string $pincode): array;
}
