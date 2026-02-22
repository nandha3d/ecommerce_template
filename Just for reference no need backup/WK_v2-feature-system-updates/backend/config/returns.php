<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Returns Configuration
    |--------------------------------------------------------------------------
    */

    // Return window (days after delivery)
    'window_days' => env('RETURNS_WINDOW_DAYS', 7),

    // Auto-approve returns below this value (INR)
    'auto_approve_threshold' => env('RETURNS_AUTO_APPROVE_THRESHOLD', 500),

    // Return reasons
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

    // Reasons eligible for free return shipping
    'free_return_reasons' => [
        'defective',
        'wrong_item',
        'not_as_described',
        'damaged_in_transit',
    ],

    // Maximum items per return request
    'max_items_per_request' => 10,

    // Maximum images per item
    'max_images_per_item' => 5,

    // Maximum image size (KB)
    'max_image_size' => 5120,

    // Refund settings
    'refund' => [
        // Refund processing time (business days)
        'processing_days' => 7,

        // Deduction for restocking (percentage)
        'restocking_fee_percentage' => 0,

        // Deduction for original shipping
        'deduct_original_shipping' => false,
    ],

    // QC (Quality Check) settings
    'qc' => [
        'required' => true,
        'auto_pass_reasons' => ['defective', 'wrong_item', 'damaged_in_transit'],
    ],

    // Notifications
    'notifications' => [
        'email' => [
            'customer' => true,
            'admin' => true,
        ],
        'sms' => [
            'customer' => false,
        ],
    ],

    // Admin email for return notifications
    'admin_email' => env('RETURNS_ADMIN_EMAIL', 'returns@waferkings.com'),

    // SLA settings
    'sla' => [
        'response_hours' => 48,
        'pickup_days' => 3,
        'processing_days' => 5,
    ],
];
