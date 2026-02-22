<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Shipping Configuration
    |--------------------------------------------------------------------------
    */

    // Default carrier for new shipments
    'default_carrier' => env('SHIPPING_DEFAULT_CARRIER', 'delhivery'),

    // Available carriers
    'carriers' => [
        'delhivery' => [
            'enabled' => env('DELHIVERY_ENABLED', true),
            'api_key' => env('DELHIVERY_API_KEY'),
            'api_url' => env('DELHIVERY_API_URL', 'https://track.delhivery.com/api'),
            'webhook_token' => env('DELHIVERY_WEBHOOK_TOKEN'),
            'client_name' => env('DELHIVERY_CLIENT_NAME'),
            'warehouse_name' => env('DELHIVERY_WAREHOUSE_NAME'),
        ],
        'shiprocket' => [
            'enabled' => env('SHIPROCKET_ENABLED', true),
            'api_url' => env('SHIPROCKET_API_URL', 'https://apiv2.shiprocket.in/v1/external'),
            'email' => env('SHIPROCKET_EMAIL'),
            'password' => env('SHIPROCKET_PASSWORD'),
            'webhook_secret' => env('SHIPROCKET_WEBHOOK_SECRET'),
            'channel_id' => env('SHIPROCKET_CHANNEL_ID'),
        ],
    ],

    // Auto-create shipment when order is ready
    'auto_create_shipment' => env('SHIPPING_AUTO_CREATE', false),

    // Auto-select cheapest carrier
    'auto_select_carrier' => env('SHIPPING_AUTO_SELECT', true),

    // Default package dimensions (cm) when not specified
    'default_dimensions' => [
        'length' => 30,
        'width' => 20,
        'height' => 15,
    ],

    // Maximum weight per package (kg)
    'max_package_weight' => 25,

    // Free shipping threshold (in INR)
    'free_shipping_threshold' => env('FREE_SHIPPING_THRESHOLD', 500),

    // Flat shipping rate when below threshold
    'flat_rate' => env('SHIPPING_FLAT_RATE', 50),

    // COD charges
    'cod' => [
        'enabled' => env('COD_ENABLED', true),
        'charge' => env('COD_CHARGE', 40),
        'min_order' => env('COD_MIN_ORDER', 0),
        'max_order' => env('COD_MAX_ORDER', 10000),
    ],

    // Insurance
    'insurance' => [
        'enabled' => env('SHIPPING_INSURANCE_ENABLED', false),
        'percentage' => 1.5, // % of order value
        'min_charge' => 25,
    ],

    // Tracking
    'tracking' => [
        'cache_ttl' => 300, // 5 minutes
        'max_retries' => 3,
    ],

    // Serviceability caching
    'serviceability_cache_ttl' => 86400, // 24 hours

    // Label settings
    'label' => [
        'format' => 'pdf', // pdf, zpl
        'size' => 'A6',
    ],
];
