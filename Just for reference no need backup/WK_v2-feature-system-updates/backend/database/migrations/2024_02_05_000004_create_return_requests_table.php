<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * Creates return requests tables for customer self-service returns
     */
    public function up(): void
    {
        // Main return requests table
        Schema::create('return_requests', function (Blueprint $table) {
            $table->id();
            $table->string('return_number')->unique();
            $table->foreignId('order_id')->constrained()->onDelete('cascade');
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            
            // Return type and reason
            $table->enum('type', ['return', 'exchange', 'refund'])->default('return');
            $table->enum('reason', [
                'defective',
                'wrong_item',
                'not_as_described',
                'changed_mind',
                'size_issue',
                'quality_issue',
                'damaged_in_transit',
                'other'
            ]);
            $table->text('reason_details')->nullable();
            
            // Status workflow
            $table->enum('status', [
                'pending',           // Customer submitted
                'approved',          // Admin approved
                'rejected',          // Admin rejected
                'pickup_scheduled',  // Reverse pickup scheduled
                'picked_up',         // Items picked up
                'received',          // Items received at warehouse
                'inspected',         // QC completed
                'refund_initiated',  // Refund processing
                'completed',         // Return fully processed
                'cancelled'          // Cancelled by customer or admin
            ])->default('pending');
            
            // Financial
            $table->decimal('refund_amount', 10, 2)->default(0);
            $table->enum('refund_method', ['original', 'store_credit', 'bank_transfer'])->nullable();
            $table->string('refund_transaction_id')->nullable();
            
            // Shipping
            $table->string('return_awb')->nullable();
            $table->string('return_courier')->nullable();
            $table->text('return_tracking_url')->nullable();
            $table->json('pickup_address')->nullable();
            
            // Admin fields
            $table->foreignId('approved_by')->nullable()->constrained('users');
            $table->text('admin_notes')->nullable();
            $table->text('rejection_reason')->nullable();
            $table->text('qc_notes')->nullable();
            $table->enum('qc_status', ['pending', 'passed', 'failed', 'partial'])->nullable();
            
            // Timestamps
            $table->timestamp('approved_at')->nullable();
            $table->timestamp('rejected_at')->nullable();
            $table->timestamp('pickup_scheduled_at')->nullable();
            $table->timestamp('picked_up_at')->nullable();
            $table->timestamp('received_at')->nullable();
            $table->timestamp('inspected_at')->nullable();
            $table->timestamp('refund_initiated_at')->nullable();
            $table->timestamp('completed_at')->nullable();
            
            $table->timestamps();
            $table->softDeletes();
            
            $table->index(['order_id', 'status']);
            $table->index(['user_id', 'status']);
            $table->index('return_number');
        });

        // Return request items
        Schema::create('return_request_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('return_request_id')->constrained()->onDelete('cascade');
            $table->foreignId('order_item_id')->constrained()->onDelete('cascade');
            $table->integer('quantity');
            $table->enum('condition', ['unopened', 'opened', 'used', 'damaged'])->default('unopened');
            $table->text('customer_notes')->nullable();
            
            // QC fields
            $table->enum('qc_status', ['pending', 'approved', 'rejected'])->default('pending');
            $table->text('qc_notes')->nullable();
            $table->decimal('approved_refund_amount', 10, 2)->nullable();
            
            // Images uploaded by customer
            $table->json('images')->nullable();
            
            $table->timestamps();
            
            $table->unique(['return_request_id', 'order_item_id']);
        });

        // Return events timeline
        Schema::create('return_events', function (Blueprint $table) {
            $table->id();
            $table->foreignId('return_request_id')->constrained()->onDelete('cascade');
            $table->string('event_type');
            $table->text('description');
            $table->json('metadata')->nullable();
            $table->foreignId('user_id')->nullable()->constrained(); // Who performed the action
            $table->boolean('is_customer_visible')->default(true);
            $table->timestamps();
            
            $table->index(['return_request_id', 'created_at']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('return_events');
        Schema::dropIfExists('return_request_items');
        Schema::dropIfExists('return_requests');
    }
};
