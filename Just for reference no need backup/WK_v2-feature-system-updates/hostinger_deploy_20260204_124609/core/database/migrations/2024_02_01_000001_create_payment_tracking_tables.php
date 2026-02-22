<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        // Payment attempts table - stores every payment attempt with gateway response
        Schema::create('payment_attempts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained()->onDelete('cascade');
            $table->string('razorpay_payment_id')->nullable();
            $table->string('razorpay_order_id')->nullable();
            $table->string('status', 30); // initiated, authorized, captured, failed, refunded
            $table->decimal('amount', 10, 2);
            $table->string('currency', 3)->default('INR');
            $table->string('method')->nullable(); // card, upi, netbanking, wallet, etc.
            $table->string('bank')->nullable();
            $table->string('wallet')->nullable();
            $table->string('vpa')->nullable(); // UPI VPA
            $table->string('error_code')->nullable();
            $table->string('error_description')->nullable();
            $table->string('error_source')->nullable();
            $table->string('error_step')->nullable();
            $table->string('error_reason')->nullable();
            $table->json('gateway_response')->nullable(); // Full Razorpay response
            $table->string('ip_address', 45)->nullable();
            $table->string('user_agent', 500)->nullable();
            $table->timestamps();

            $table->unique('razorpay_payment_id');
            $table->index('order_id');
            $table->index('status');
            $table->index('created_at');
        });

        // Webhook events table - stores all webhook events for audit and idempotency
        Schema::create('webhook_events', function (Blueprint $table) {
            $table->id();
            $table->string('event_id', 100)->unique(); // Razorpay event ID or computed hash
            $table->string('event_type', 100); // payment.captured, refund.processed, etc.
            $table->foreignId('order_id')->nullable()->constrained()->onDelete('set null');
            $table->string('razorpay_payment_id')->nullable();
            $table->json('payload'); // Full webhook payload
            $table->string('payload_hash', 64); // SHA256 hash for deduplication
            $table->string('status', 20)->default('received'); // received, processing, processed, failed
            $table->timestamp('processed_at')->nullable();
            $table->text('processing_error')->nullable();
            $table->timestamps();

            $table->index('event_type');
            $table->index('order_id');
            $table->index('payload_hash');
            $table->index('status');
        });

        // Refunds table - tracks all refunds (full and partial)
        Schema::create('refunds', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained()->onDelete('cascade');
            $table->foreignId('initiated_by')->nullable()->constrained('users')->onDelete('set null');
            $table->string('razorpay_refund_id')->nullable();
            $table->string('razorpay_payment_id');
            $table->decimal('amount', 10, 2);
            $table->string('currency', 3)->default('INR');
            $table->string('status', 30)->default('pending'); // pending, processing, processed, failed
            $table->string('speed')->nullable(); // normal, optimum
            $table->string('reason')->nullable();
            $table->text('notes')->nullable();
            $table->json('gateway_response')->nullable();
            $table->timestamp('processed_at')->nullable();
            $table->timestamps();

            $table->unique('razorpay_refund_id');
            $table->index('order_id');
            $table->index('status');
            $table->index('razorpay_payment_id');
        });

        // Add payment timestamps and extended status fields to orders
        Schema::table('orders', function (Blueprint $table) {
            // Extended payment status timestamps
            $table->timestamp('paid_at')->nullable()->after('payment_status');
            $table->timestamp('failed_at')->nullable()->after('paid_at');
            $table->timestamp('refunded_at')->nullable()->after('failed_at');
            $table->timestamp('cancelled_at')->nullable()->after('refunded_at');

            // Refund tracking
            $table->decimal('refunded_amount', 10, 2)->default(0)->after('cancelled_at');

            // Unique index on razorpay_payment_id
            $table->unique('razorpay_payment_id');
        });
    }

    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->dropUnique(['razorpay_payment_id']);
            $table->dropColumn([
                'paid_at',
                'failed_at',
                'refunded_at',
                'cancelled_at',
                'refunded_amount',
            ]);
        });

        Schema::dropIfExists('refunds');
        Schema::dropIfExists('webhook_events');
        Schema::dropIfExists('payment_attempts');
    }
};
