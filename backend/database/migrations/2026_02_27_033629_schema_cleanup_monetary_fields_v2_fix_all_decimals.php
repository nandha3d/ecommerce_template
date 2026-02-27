<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        $missedFields = [
            'carts' => ['discount' => true, 'tax_amount' => true, 'shipping_cost' => true],
            'coupons' => ['max_discount' => true],
            'failed_payments' => ['amount' => false],
            'license_tiers' => ['price_monthly' => false, 'price_yearly' => false],
            'payment_gateways' => ['transaction_fee' => false],
            'payment_intents' => ['amount' => false],
            'payment_transactions' => ['amount' => false],
            'payment_velocities' => ['total_amount' => false],
            'price_offers' => ['discount_value' => false, 'min_order_amount' => true],
            'price_snapshots' => ['tax_rate_applied' => false],
            'product_addon_options' => ['price' => false],
            'product_addons' => ['price' => false],
            'product_attribute_options' => ['price_modifier' => false],
            'product_bundles' => ['regular_price' => false, 'bundle_price' => false, 'savings_amount' => true],
            'product_variants' => ['cost_price' => true],
            'refund_requests' => ['amount' => false],
        ];

        foreach ($missedFields as $table => $columns) {
            if (!Schema::hasTable($table)) continue;

            // 1. Scale existing data (multiply by 100) and fill nulls
            foreach ($columns as $column => $isNullable) {
                if (Schema::hasColumn($table, $column)) {
                    // Fill NULLs with 0 first to satisfy the type change
                    DB::table($table)
                        ->whereNull($column)
                        ->update([$column => 0]);

                    // Scale
                    DB::table($table)
                        ->update([
                            $column => DB::raw("ROUND({$column} * 100)")
                        ]);
                }
            }

            // 2. Change column type
            Schema::table($table, function (Blueprint $tableObj) use ($columns) {
                foreach ($columns as $column => $isNullable) {
                    if (Schema::hasColumn($tableObj->getTable(), $column)) {
                        // Use bigInteger (signed) to be safer during conversion
                        $col = $tableObj->bigInteger($column);
                        if ($isNullable) {
                            $col->nullable()->change();
                        } else {
                            $col->default(0)->change();
                        }
                    }
                }
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        $missedFields = [
            'carts' => ['discount', 'tax_amount', 'shipping_cost'],
            'coupons' => ['max_discount'],
            'failed_payments' => ['amount'],
            'license_tiers' => ['price_monthly', 'price_yearly'],
            'payment_gateways' => ['transaction_fee'],
            'payment_intents' => ['amount'],
            'payment_transactions' => ['amount'],
            'payment_velocities' => ['total_amount'],
            'price_offers' => ['discount_value', 'min_order_amount'],
            'price_snapshots' => ['tax_rate_applied'],
            'product_addon_options' => ['price'],
            'product_addons' => ['price'],
            'product_attribute_options' => ['price_modifier'],
            'product_bundles' => ['regular_price', 'bundle_price', 'savings_amount'],
            'product_variants' => ['cost_price'],
            'refund_requests' => ['amount'],
        ];

        foreach ($missedFields as $table => $columns) {
            if (!Schema::hasTable($table)) continue;

            // 1. Change type back to decimal
            Schema::table($table, function (Blueprint $tableObj) use ($columns) {
                foreach ($columns as $column) {
                    if (Schema::hasColumn($tableObj->getTable(), $column)) {
                        $tableObj->decimal($column, 15, 2)->nullable()->change();
                    }
                }
            });

            // 2. Scale back down (divide by 100)
            foreach ($columns as $column) {
                if (Schema::hasColumn($table, $column)) {
                    DB::table($table)
                        ->whereNotNull($column)
                        ->update([
                            $column => DB::raw("{$column} / 100")
                        ]);
                }
            }
        }
    }
};
