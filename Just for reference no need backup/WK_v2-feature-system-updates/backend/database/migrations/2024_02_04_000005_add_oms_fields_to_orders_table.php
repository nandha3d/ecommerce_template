<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    /**
     * Run the migrations.
     * 
     * Enhance the orders table with OMS fields
     */
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            // Fulfillment tracking
            $table->string('fulfillment_status', 30)->default('unfulfilled')->after('status');
            // unfulfilled, partially_fulfilled, fulfilled, returned, partially_returned

            // Packed timestamp
            // Packed timestamp (Already added in Jan 31 migration)
            // $table->timestamp('packed_at')->nullable()->after('delivered_at');

            // Expected delivery
            $table->date('expected_delivery_date')->nullable()->after('packed_at');
            $table->date('promised_delivery_date')->nullable()->after('expected_delivery_date');

            // Cancellation details
            $table->string('cancellation_reason')->nullable();
            $table->text('cancellation_notes')->nullable();
            $table->foreignId('cancelled_by')->nullable()->constrained('users')->nullOnDelete();
            // $table->timestamp('cancelled_at')->nullable(); // Already in 2024_02_01

            // Internal notes
            $table->text('internal_notes')->nullable();

            // Priority handling
            $table->enum('priority', ['normal', 'high', 'urgent'])->default('normal');

            // Source tracking
            $table->string('order_source')->default('website'); // website, mobile_app, phone, admin

            // Tags for filtering
            $table->json('tags')->nullable();

            // Parent order for split orders
            $table->foreignId('parent_order_id')->nullable()->constrained('orders')->nullOnDelete();
            $table->boolean('is_split_order')->default(false);

            // BOPIS (Buy Online, Pick In Store) - future use
            $table->boolean('is_pickup')->default(false);
            $table->string('pickup_location')->nullable();
            $table->timestamp('ready_for_pickup_at')->nullable();
            $table->timestamp('picked_up_at')->nullable();

            // Indexes
            $table->index('fulfillment_status');
            $table->index('priority');
            $table->index('expected_delivery_date');
            $table->index('parent_order_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->dropForeign(['cancelled_by']);
            $table->dropForeign(['parent_order_id']);

            $table->dropColumn([
                'fulfillment_status',
                'packed_at',
                'expected_delivery_date',
                'promised_delivery_date',
                'cancellation_reason',
                'cancellation_notes',
                'cancelled_by',
                'cancelled_at',
                'internal_notes',
                'priority',
                'order_source',
                'tags',
                'parent_order_id',
                'is_split_order',
                'is_pickup',
                'pickup_location',
                'ready_for_pickup_at',
                'picked_up_at',
            ]);
        });
    }
};
