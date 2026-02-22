<?php

namespace App\Contracts;

/**
 * Shipping Carrier Interface
 * 
 * Defines the contract that all shipping carriers must implement.
 * This allows for easy swapping between carriers (Delhivery, Shiprocket, BlueDart, etc.)
 */
interface ShippingCarrierInterface
{
    /**
     * Get shipping rate for given parameters
     *
     * @param array $params [
     *   'weight' => float (kg),
     *   'dimensions' => ['length' => int, 'width' => int, 'height' => int] (cm),
     *   'pickup_pincode' => string,
     *   'delivery_pincode' => string,
     *   'payment_method' => string ('prepaid' or 'cod'),
     *   'cod_amount' => float (if COD),
     * ]
     * @return array [
     *   'carrier' => string,
     *   'service_type' => string,
     *   'rate' => float,
     *   'estimated_days' => int,
     *   'currency' => string,
     * ]
     * @throws \Exception
     */
    public function getRate(array $params): array;

    /**
     * Create a shipment/consignment
     *
     * @param array $params [
     *   'order_id' => string,
     *   'pickup_location' => Warehouse model,
     *   'delivery_address' => array,
     *   'items' => array,
     *   'payment_method' => string,
     *   'weight' => float,
     *   'dimensions' => array,
     *   'cod_amount' => float,
     * ]
     * @return array [
     *   'awb' => string,
     *   'tracking_url' => string,
     *   'label_url' => string,
     *   'estimated_delivery_date' => string,
     *   'status' => string,
     *   'raw_response' => array,
     * ]
     * @throws \Exception
     */
    public function createShipment(array $params): array;

    /**
     * Track a shipment by AWB number
     *
     * @param string $awbNumber
     * @return array [
     *   'awb' => string,
     *   'status' => string,
     *   'location' => string|null,
     *   'timestamp' => string|null,
     *   'scan_history' => array,
     * ]
     * @throws \Exception
     */
    public function track(string $awbNumber): array;

    /**
     * Parse webhook payload from carrier
     *
     * @param array $payload Raw webhook payload
     * @return array Normalized tracking data
     */
    public function parseWebhook(array $payload): array;

    /**
     * Cancel a shipment
     *
     * @param string $awbNumber
     * @return bool
     * @throws \Exception
     */
    public function cancelShipment(string $awbNumber): bool;

    /**
     * Check serviceability for a pincode
     *
     * @param string $pincode
     * @return array [
     *   'serviceable' => bool,
     *   'cod_available' => bool,
     *   'prepaid_available' => bool,
     *   'estimated_days' => int|null,
     * ]
     */
    public function checkServiceability(string $pincode): array;

    /**
     * Get carrier name
     *
     * @return string
     */
    public function getName(): string;

    /**
     * Get carrier code
     *
     * @return string
     */
    public function getCode(): string;
}
