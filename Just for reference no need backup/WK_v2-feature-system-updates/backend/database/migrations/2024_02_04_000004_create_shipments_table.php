<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * 
     * Shipments table - Manages shipment/fulfillment lifecycle
     * Supports multiple shipments per order (split shipments)
     */
    public function up(): void
    {
        Schema::create('shipments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained()->onDelete('cascade');
            
            // Shipment identification
            $table->string('shipment_number')->unique(); // Internal shipment number
            $table->string('awb_number')->nullable(); // Air Waybill / Tracking number
            
            // Courier information
            $table->string('courier_code')->nullable(); // delhivery, bluedart, dtdc, etc.
            $table->string('courier_name')->nullable();
            $table->string('service_type')->nullable(); // express, standard, same_day, etc.
            
            // Shipment status
            $table->string('status', 30)->default('pending');
            // pending, manifested, picked_up, in_transit, out_for_delivery, delivered, rto_initiated, rto_delivered, cancelled
            
            // Weight and dimensions
            $table->decimal('weight_kg', 8, 3)->nullable();
            $table->decimal('length_cm', 8, 2)->nullable();
            $table->decimal('width_cm', 8, 2)->nullable();
            $table->decimal('height_cm', 8, 2)->nullable();
            $table->decimal('volumetric_weight_kg', 8, 3)->nullable();
            
            // Shipping costs
            $table->decimal('shipping_cost', 10, 2)->default(0);
            $table->decimal('cod_amount', 10, 2)->default(0);
            $table->boolean('is_cod')->default(false);
            
            // Address snapshot (immutable copy at time of shipment)
            $table->json('pickup_address')->nullable();
            $table->json('delivery_address');
            
            // Timeline
            $table->timestamp('manifested_at')->nullable();
            $table->timestamp('picked_up_at')->nullable();
            $table->timestamp('shipped_at')->nullable();
            $table->timestamp('out_for_delivery_at')->nullable();
            $table->timestamp('delivered_at')->nullable();
            $table->timestamp('rto_initiated_at')->nullable();
            $table->timestamp('rto_delivered_at')->nullable();
            
            // Delivery information
            $table->string('delivery_eta')->nullable(); // Expected delivery date
            $table->integer('delivery_attempts')->default(0);
            $table->string('pod_image')->nullable(); // Proof of delivery image
            $table->string('received_by')->nullable(); // Name of person who received
            
            // Label and documents
            $table->text('label_url')->nullable();
            $table->text('invoice_url')->nullable();
            $table->text('manifest_url')->nullable();
            
            // Tracking URL
            $table->text('tracking_url')->nullable();
            
            // Courier response data
            $table->json('courier_response')->nullable(); // Full response from courier API
            $table->json('rate_details')->nullable(); // Rate shopping details
            
            // Notes
            $table->text('notes')->nullable();
            $table->text('customer_notes')->nullable(); // Special delivery instructions
            
            $table->timestamps();
            $table->softDeletes();
            
            // Indexes
            $table->index('order_id');
            $table->index('awb_number');
            $table->index('courier_code');
            $table->index('status');
            $table->index('created_at');
        });

        // Shipment items - Items included in each shipment (for partial/split shipments)
        Schema::create('shipment_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('shipment_id')->constrained()->onDelete('cascade');
            $table->foreignId('order_item_id')->constrained()->onDelete('cascade');
            $table->integer('quantity'); // Quantity of this item in this shipment
            $table->timestamps();
            
            $table->unique(['shipment_id', 'order_item_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('shipment_items');
        Schema::dropIfExists('shipments');
    }
};
