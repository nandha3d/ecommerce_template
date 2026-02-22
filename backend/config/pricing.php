<?php

return [
    /**
     * Pricing calculation version.
     * Increment when pricing logic change to track versioning in snapshots.
     */
    'calculation_version' => '1.0.0',

    /**
     * Rounding strategy for money items.
     * Options: 'half_up', 'half_down', 'half_even'
     */
    'rounding_mode' => 'half_up',

    /**
     * When to apply rounding.
     * - 'per_item': Round each item calculation (more precise for taxes).
     * - 'final_only': Round only the final total.
     */
    'rounding_timing' => 'final_only',

    /**
     * Safety thresholds for orders (in minor units / paise / cents).
     */
    'minimum_order_amount' => (int) env('MIN_ORDER_AMOUNT', 100),
    'maximum_order_amount' => (int) env('MAX_ORDER_AMOUNT', 10000000),

    /**
     * Maximum Cash on Delivery amount (in minor units).
     * Default: 5000000 = ₹50,000 / $50,000
     */
    'max_cod_amount' => (int) env('MAX_COD_AMOUNT', 5000000),

    /**
     * Default currency code when no base currency is configured in DB.
     */
    'default_currency_code' => env('DEFAULT_CURRENCY', 'INR'),

    /**
     * Default currency symbol when no base currency is configured in DB.
     * Fallback lookup: INR -> ₹, USD -> $, etc.
     */
    'default_currency_symbol' => env('DEFAULT_CURRENCY_SYMBOL', '₹'),
];
