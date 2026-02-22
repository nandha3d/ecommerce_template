<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            // Idempotency key to prevent duplicate orders on retries
            $table->string('idempotency_key', 64)->nullable()->unique()->after('order_id');

            // Shipment tracking fields
            $table->string('courier_name', 100)->nullable()->after('notes');
            $table->string('awb_number', 100)->nullable()->after('courier_name');
            $table->string('shipping_label_url')->nullable()->after('awb_number');
            $table->timestamp('packed_at')->nullable()->after('shipping_label_url');

            // Index for AWB lookup
            $table->index('awb_number');
        });
    }

    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->dropIndex(['awb_number']);
            $table->dropColumn([
                'idempotency_key',
                'courier_name',
                'awb_number',
                'shipping_label_url',
                'packed_at',
            ]);
        });
    }
};
