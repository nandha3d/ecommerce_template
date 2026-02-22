<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Shipping Configuration (Dedicated)
    |--------------------------------------------------------------------------
    */

    'default_carrier' => env('SHIPPING_DEFAULT_CARRIER', 'delhivery'),

    'carriers' => [
        'delhivery' => [
            'enabled' => env('DELHIVERY_ENABLED', false),
            'api_key' => env('DELHIVERY_API_KEY'),
            'api_url' => env('DELHIVERY_API_URL', 'https://track.delhivery.com/api'),
            'webhook_token' => env('DELHIVERY_WEBHOOK_TOKEN'),
            'client_name' => env('DELHIVERY_CLIENT_NAME'),
            'warehouse_name' => env('DELHIVERY_WAREHOUSE_NAME'),
        ],
        'shiprocket' => [
            'enabled' => env('SHIPROCKET_ENABLED', false),
            'api_url' => env('SHIPROCKET_API_URL', 'https://apiv2.shiprocket.in/v1/external'),
            'email' => env('SHIPROCKET_EMAIL'),
            'password' => env('SHIPROCKET_PASSWORD'),
            'webhook_secret' => env('SHIPROCKET_WEBHOOK_SECRET'),
            'channel_id' => env('SHIPROCKET_CHANNEL_ID'),
        ],
    ],

    'auto_create_shipment' => env('SHIPPING_AUTO_CREATE', false),
    'auto_select_carrier' => env('SHIPPING_AUTO_SELECT', true),

    'default_dimensions' => [
        'length' => 30,
        'width' => 20,
        'height' => 15,
    ],

    'max_package_weight' => 25, // kg

    'free_shipping_threshold' => env('FREE_SHIPPING_THRESHOLD', 500),
    'flat_rate' => env('SHIPPING_FLAT_RATE', 50),

    'cod' => [
        'enabled' => env('COD_ENABLED', true),
        'charge' => env('COD_CHARGE', 40),
        'min_order' => env('COD_MIN_ORDER', 0),
        'max_order' => env('COD_MAX_ORDER', 10000),
    ],

    'insurance' => [
        'enabled' => env('SHIPPING_INSURANCE_ENABLED', false),
        'percentage' => 1.5,
        'min_charge' => 25,
    ],

    'tracking' => [
        'cache_ttl' => 300,
        'max_retries' => 3,
    ],

    'serviceability_cache_ttl' => 86400,

    'label' => [
        'format' => 'pdf',
        'size' => 'A6',
    ],
];
