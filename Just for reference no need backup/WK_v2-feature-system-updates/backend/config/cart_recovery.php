<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Cart Recovery Configuration
    |--------------------------------------------------------------------------
    */

    // Enable abandoned cart recovery
    'enabled' => env('CART_RECOVERY_ENABLED', true),

    // Cart abandonment threshold (minutes)
    'abandonment_threshold' => env('CART_ABANDONMENT_MINUTES', 60),

    // Email sequence (delay in hours)
    'email_sequence' => [
        [
            'delay_hours' => 1,
            'template' => 'first_reminder',
            'subject' => 'You left something behind! 🛒',
        ],
        [
            'delay_hours' => 6,
            'template' => 'second_reminder',
            'subject' => 'Still thinking about it? Your cart misses you!',
        ],
        [
            'delay_hours' => 24,
            'template' => 'final_offer',
            'subject' => '🎁 Special offer just for you - Complete your order!',
            'discount' => [
                'enabled' => true,
                'type' => 'percentage', // fixed or percentage
                'value' => 10,
                'code_prefix' => 'SAVE',
                'expires_hours' => 48,
            ],
        ],
    ],

    // Recovery token settings
    'token' => [
        // Token expiry (days)
        'expires_days' => 7,

        // One-click recovery (skip login)
        'one_click_recovery' => true,
    ],

    // Minimum cart value for recovery emails (INR)
    'min_cart_value' => env('CART_RECOVERY_MIN_VALUE', 100),

    // Maximum emails per cart
    'max_emails_per_cart' => 3,

    // Cool-down period between emails (hours)
    'email_cooldown_hours' => 4,

    // Stop recovery for converted carts
    'stop_on_conversion' => true,

    // Exclude users who opted out
    'respect_opt_out' => true,

    // Track opens and clicks
    'tracking' => [
        'opens' => true,
        'clicks' => true,
    ],

    // A/B testing
    'ab_testing' => [
        'enabled' => false,
        'variants' => ['A', 'B'],
    ],

    // Analytics
    'analytics' => [
        // Keep analytics data for days
        'retention_days' => 90,
    ],

    // Cleanup
    'cleanup' => [
        // Delete old carts after days
        'delete_after_days' => 30,

        // Delete old tokens after days
        'delete_tokens_after_days' => 14,
    ],
];
