<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Order Management System Configuration
    |--------------------------------------------------------------------------
    */

    'sla' => [
        'hours_to_ship' => env('OMS_SLA_HOURS_TO_SHIP', 24),
        'delay_warning_hours' => env('OMS_SLA_DELAY_WARNING', 18),
        'enabled' => env('OMS_SLA_ENABLED', true),
    ],

    'priority' => [
        'enabled' => env('OMS_PRIORITY_ENABLED', true),
        'express_threshold' => 6,
        'high_value_threshold' => env('OMS_HIGH_VALUE_THRESHOLD', 10000),
        'weights' => [
            'express' => 100,
            'high_value' => 50,
            'repeat_customer' => 25,
            'base' => 0,
        ],
    ],

    'inventory' => [
        'reserve_on_confirm' => true,
        'reservation_timeout' => 30,
        'auto_release_on_cancel' => true,
    ],

    'automation' => [
        'auto_confirm_paid' => env('OMS_AUTO_CONFIRM', true),
        'auto_ship' => env('OMS_AUTO_SHIP', false),
        'auto_cancel_pending_hours' => env('OMS_AUTO_CANCEL_HOURS', 24),
        'auto_complete_delivered_days' => env('OMS_AUTO_COMPLETE_DAYS', 7),
    ],

    'bulk' => [
        'max_orders' => 100,
        'allowed_operations' => [
            'update_status',
            'assign_to_user',
            'print_labels',
            'export',
        ],
    ],

    'notifications' => [
        'new_order' => true,
        'sla_breach' => true,
        'high_priority' => true,
        'channels' => ['mail', 'database'],
    ],

    'dashboard_refresh' => 60,

    'editable_statuses' => [
        'pending',
        'confirmed',
        'processing',
    ],

    'cancellable_statuses' => [
        'pending',
        'confirmed',
        'processing',
        'ready_to_ship',
    ],

    'fulfillment' => [
        'allow_partial' => env('OMS_ALLOW_PARTIAL', true),
        'allow_split_shipment' => env('OMS_ALLOW_SPLIT', true),
    ],

    'reporting' => [
        'default_range_days' => 30,
        'export_enabled' => true,
        'export_formats' => ['csv', 'xlsx', 'pdf'],
    ],
];
