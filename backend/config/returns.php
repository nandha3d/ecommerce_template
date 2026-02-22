<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Returns & Refunds Configuration
    |--------------------------------------------------------------------------
    */

    'window_days' => env('RETURNS_WINDOW_DAYS', 7),

    'auto_approve_threshold' => env('RETURNS_AUTO_APPROVE_THRESHOLD', 500),

    'reasons' => [
        'defective' => 'Product is defective',
        'wrong_item' => 'Wrong item received',
        'not_as_described' => 'Product not as described',
        'damaged_in_transit' => 'Product damaged in transit',
        'quality_issue' => 'Quality not as expected',
        'size_issue' => 'Size/fit issue',
        'changed_mind' => 'Changed my mind',
        'other' => 'Other reason',
    ],

    'free_return_reasons' => [
        'defective',
        'wrong_item',
        'not_as_described',
        'damaged_in_transit',
    ],

    'max_items_per_request' => 10,
    'max_images_per_item' => 5,
    'max_image_size' => 5120, // KB

    'refund' => [
        'processing_days' => 7,
        'restocking_fee_percentage' => 0,
        'deduct_original_shipping' => false,
    ],

    'qc' => [
        'required' => true,
        'auto_pass_reasons' => ['defective', 'wrong_item', 'damaged_in_transit'],
    ],

    'notifications' => [
        'email' => [
            'customer' => true,
            'admin' => true,
        ],
        'sms' => [
            'customer' => false,
        ],
    ],

    'admin_email' => env('RETURNS_ADMIN_EMAIL', 'returns@supplepro.com'),

    'sla' => [
        'response_hours' => 48,
        'pickup_days' => 3,
        'processing_days' => 5,
    ],
];
