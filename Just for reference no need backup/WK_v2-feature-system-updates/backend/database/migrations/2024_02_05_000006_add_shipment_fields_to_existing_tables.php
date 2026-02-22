<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    /**
     * Run the migrations.
     * Adds shipping-related fields to existing tables
     */
    public function up(): void
    {
        // Add warehouse_id to shipments table if not exists
        if (Schema::hasTable('shipments') && !Schema::hasColumn('shipments', 'warehouse_id')) {
            Schema::table('shipments', function (Blueprint $table) {
                $table->foreignId('warehouse_id')->nullable()->after('order_id')->constrained();
            });
        }

        // Add weight to products table if not exists
        if (!Schema::hasColumn('products', 'weight')) {
            Schema::table('products', function (Blueprint $table) {
                $table->decimal('weight', 8, 2)->nullable()->after('stock')->comment('Weight in grams');
                $table->decimal('length', 8, 2)->nullable()->after('weight')->comment('Length in cm');
                $table->decimal('width', 8, 2)->nullable()->after('length')->comment('Width in cm');
                $table->decimal('height', 8, 2)->nullable()->after('width')->comment('Height in cm');
                $table->boolean('is_returnable')->default(true)->after('height');
            });
        }

        // Add ready_to_ship_at to orders table if not exists
        if (!Schema::hasColumn('orders', 'ready_to_ship_at')) {
            Schema::table('orders', function (Blueprint $table) {
                $table->timestamp('ready_to_ship_at')->nullable()->after('packed_at');
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (Schema::hasColumn('shipments', 'warehouse_id')) {
            Schema::table('shipments', function (Blueprint $table) {
                $table->dropForeign(['warehouse_id']);
                $table->dropColumn('warehouse_id');
            });
        }

        if (Schema::hasColumn('products', 'weight')) {
            Schema::table('products', function (Blueprint $table) {
                $table->dropColumn(['weight', 'length', 'width', 'height', 'is_returnable']);
            });
        }

        if (Schema::hasColumn('orders', 'ready_to_ship_at')) {
            Schema::table('orders', function (Blueprint $table) {
                $table->dropColumn('ready_to_ship_at');
            });
        }
    }
};
