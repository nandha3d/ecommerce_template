<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Cart Recovery Configuration
    |--------------------------------------------------------------------------
    */

    'enabled' => env('CART_RECOVERY_ENABLED', true),

    // Cart abandonment threshold (minutes)
    'abandonment_threshold' => env('CART_ABANDONMENT_MINUTES', 60),

    // Email sequence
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
                'type' => 'percentage',
                'value' => 10,
                'code_prefix' => 'SAVE',
                'expires_hours' => 48,
            ],
        ],
    ],

    'token' => [
        'expires_days' => 7,
        'one_click_recovery' => true,
    ],

    'min_cart_value' => env('CART_RECOVERY_MIN_VALUE', 100),
    'max_emails_per_cart' => 3,
    'email_cooldown_hours' => 4,
    'stop_on_conversion' => true,
    'respect_opt_out' => true,

    'tracking' => [
        'opens' => true,
        'clicks' => true,
    ],

    'analytics' => [
        'retention_days' => 90,
    ],

    'cleanup' => [
        'delete_after_days' => 30,
        'delete_tokens_after_days' => 14,
    ],
];
