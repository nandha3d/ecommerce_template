<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * 
     * Order events table - Tracks all events in an order's lifecycle
     * This provides a complete audit trail and timeline for each order
     */
    public function up(): void
    {
        Schema::create('order_events', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained()->onDelete('cascade');
            
            // Event classification
            $table->string('event_type', 50); // status_change, payment, shipment, note, etc.
            $table->string('event_code', 50); // specific event code like 'ORDER_PLACED', 'SHIPPED', etc.
            
            // Event details
            $table->string('title'); // Human-readable event title
            $table->text('description')->nullable(); // Detailed description
            $table->json('metadata')->nullable(); // Additional event data
            
            // State transition tracking
            $table->string('previous_status', 30)->nullable(); // Previous order status
            $table->string('new_status', 30)->nullable(); // New order status
            
            // Location tracking (for shipment events)
            $table->string('location')->nullable(); // City/Hub location
            $table->string('location_code')->nullable(); // Hub code
            
            // User attribution
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('user_name')->nullable(); // Store name for audit even if user deleted
            $table->string('user_role')->nullable(); // customer, admin, system, courier
            
            // Visibility
            $table->boolean('is_customer_visible')->default(true); // Show to customer in tracking
            $table->boolean('is_internal')->default(false); // Internal notes only
            
            // Source tracking
            $table->string('source')->default('system'); // system, admin, webhook, api
            $table->string('ip_address')->nullable();
            
            $table->timestamps();
            
            // Indexes for common queries
            $table->index('order_id');
            $table->index('event_type');
            $table->index('event_code');
            $table->index('created_at');
            $table->index(['order_id', 'is_customer_visible']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('order_events');
    }
};
