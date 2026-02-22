<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Order Management System Configuration
    |--------------------------------------------------------------------------
    */

    // SLA settings
    'sla' => [
        // Hours to ship after order confirmation
        'hours_to_ship' => env('OMS_SLA_HOURS_TO_SHIP', 24),

        // Hours before order is flagged as delayed
        'delay_warning_hours' => env('OMS_SLA_DELAY_WARNING', 18),

        // Enable SLA tracking
        'enabled' => env('OMS_SLA_ENABLED', true),
    ],

    // Order priority settings
    'priority' => [
        'enabled' => env('OMS_PRIORITY_ENABLED', true),

        // Express order threshold (hours)
        'express_threshold' => 6,

        // High-value order threshold (INR)
        'high_value_threshold' => env('OMS_HIGH_VALUE_THRESHOLD', 10000),

        // Priority weights (higher = more priority)
        'weights' => [
            'express' => 100,
            'high_value' => 50,
            'repeat_customer' => 25,
            'base' => 0,
        ],
    ],

    // Inventory reservation settings
    'inventory' => [
        // Reserve inventory on order confirmation
        'reserve_on_confirm' => true,

        // Reservation timeout (minutes)
        'reservation_timeout' => 30,

        // Auto-release on cancellation
        'auto_release_on_cancel' => true,
    ],

    // Automation settings
    'automation' => [
        // Auto-confirm paid orders
        'auto_confirm_paid' => env('OMS_AUTO_CONFIRM', true),

        // Auto-ship when ready (requires shipping integration)
        'auto_ship' => env('OMS_AUTO_SHIP', false),

        // Auto-cancel pending orders after hours
        'auto_cancel_pending_hours' => env('OMS_AUTO_CANCEL_HOURS', 24),

        // Auto-complete delivered orders after days
        'auto_complete_delivered_days' => env('OMS_AUTO_COMPLETE_DAYS', 7),
    ],

    // Bulk operations
    'bulk' => [
        // Maximum orders per bulk operation
        'max_orders' => 100,

        // Allowed bulk operations
        'allowed_operations' => [
            'update_status',
            'assign_to_user',
            'print_labels',
            'export',
        ],
    ],

    // Notifications
    'notifications' => [
        // Notify on new order
        'new_order' => true,

        // Notify on SLA breach
        'sla_breach' => true,

        // Notify on high-priority order
        'high_priority' => true,

        // Notification channels
        'channels' => ['mail', 'database'],
    ],

    // Dashboard refresh interval (seconds)
    'dashboard_refresh' => 60,

    // Order statuses that can be edited
    'editable_statuses' => [
        'pending',
        'confirmed',
        'processing',
    ],

    // Order statuses that can be cancelled
    'cancellable_statuses' => [
        'pending',
        'confirmed',
        'processing',
        'ready_to_ship',
    ],

    // Fulfillment settings
    'fulfillment' => [
        // Enable partial fulfillment
        'allow_partial' => env('OMS_ALLOW_PARTIAL', true),

        // Enable split shipments
        'allow_split_shipment' => env('OMS_ALLOW_SPLIT', true),
    ],

    // Reporting
    'reporting' => [
        // Default report date range (days)
        'default_range_days' => 30,

        // Enable export
        'export_enabled' => true,

        // Export formats
        'export_formats' => ['csv', 'xlsx', 'pdf'],
    ],
];
