<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * 
     * Creates tables for comprehensive fraud detection:
     * - blocked_entities: Blocked cards, emails, IPs, devices
     * - fraud_checks: Log of all fraud checks performed
     * - payment_velocity: Track payment velocity for rate limiting
     */
    public function up(): void
    {
        // Blocked entities table (blacklist)
        Schema::create('blocked_entities', function (Blueprint $table) {
            $table->id();
            $table->string('entity_type'); // 'email', 'ip', 'card_fingerprint', 'device_id', 'phone'
            $table->string('entity_value');
            $table->string('reason')->nullable();
            $table->string('blocked_by')->nullable(); // admin email or 'system'
            $table->timestamp('blocked_until')->nullable(); // null = permanent
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->unique(['entity_type', 'entity_value']);
            $table->index(['entity_type', 'is_active']);
            $table->index('blocked_until');
        });

        // Fraud check logs
        Schema::create('fraud_checks', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('session_id')->nullable();
            
            // Request metadata
            $table->string('ip_address', 45)->nullable(); // IPv6 support
            $table->string('user_agent')->nullable();
            $table->string('device_fingerprint')->nullable();
            $table->string('country_code', 2)->nullable();
            $table->string('city')->nullable();
            
            // Payment metadata
            $table->string('email')->nullable();
            $table->string('phone')->nullable();
            $table->string('card_fingerprint')->nullable(); // Hash of card details
            $table->decimal('amount', 10, 2)->nullable();
            
            // Fraud scoring
            $table->integer('fraud_score')->default(0); // 0-100, higher = more risky
            $table->json('risk_factors')->nullable(); // Array of detected risk factors
            $table->enum('decision', ['allow', 'review', 'block'])->default('allow');
            $table->string('decision_reason')->nullable();
            
            // Velocity data at check time
            $table->integer('ip_tx_24h')->default(0);
            $table->integer('email_tx_24h')->default(0);
            $table->integer('card_tx_24h')->default(0);
            $table->integer('device_tx_24h')->default(0);
            
            $table->timestamps();

            $table->index('ip_address');
            $table->index('email');
            $table->index('card_fingerprint');
            $table->index('device_fingerprint');
            $table->index('fraud_score');
            $table->index('decision');
            $table->index('created_at');
        });

        // Payment velocity tracking (for fast lookups)
        Schema::create('payment_velocity', function (Blueprint $table) {
            $table->id();
            $table->string('entity_type'); // 'ip', 'email', 'card', 'device', 'user'
            $table->string('entity_value');
            $table->decimal('total_amount_24h', 12, 2)->default(0);
            $table->integer('tx_count_24h')->default(0);
            $table->integer('failed_tx_24h')->default(0);
            $table->timestamp('first_tx_at')->nullable();
            $table->timestamp('last_tx_at')->nullable();
            $table->timestamps();

            $table->unique(['entity_type', 'entity_value']);
            $table->index('last_tx_at');
        });

        // Failed payment tracking (for retry system)
        Schema::create('failed_payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            
            $table->string('razorpay_payment_id')->nullable();
            $table->string('failure_reason')->nullable();
            $table->string('failure_code')->nullable();
            $table->decimal('amount', 10, 2);
            
            // Retry tracking
            $table->integer('retry_count')->default(0);
            $table->timestamp('last_retry_at')->nullable();
            $table->timestamp('next_retry_at')->nullable();
            $table->boolean('recovery_email_sent')->default(false);
            $table->timestamp('recovery_email_sent_at')->nullable();
            $table->boolean('is_recovered')->default(false);
            $table->timestamp('recovered_at')->nullable();
            
            $table->timestamps();

            $table->index(['is_recovered', 'next_retry_at']);
            $table->index('order_id');
        });

        // Refund requests (customer-initiated)
        Schema::create('refund_requests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('refund_id')->nullable()->constrained()->nullOnDelete();
            
            $table->enum('status', ['pending', 'approved', 'rejected', 'processed'])->default('pending');
            $table->decimal('requested_amount', 10, 2);
            $table->text('reason');
            $table->text('customer_notes')->nullable();
            
            // Admin review
            $table->string('reviewed_by')->nullable();
            $table->timestamp('reviewed_at')->nullable();
            $table->text('admin_notes')->nullable();
            $table->string('rejection_reason')->nullable();
            
            $table->timestamps();

            $table->index(['status', 'created_at']);
            $table->index('user_id');
        });

        // Add IP logging to orders
        Schema::table('orders', function (Blueprint $table) {
            $table->string('ip_address', 45)->nullable()->after('notes');
            $table->string('user_agent')->nullable()->after('ip_address');
            $table->string('device_fingerprint')->nullable()->after('user_agent');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->dropColumn(['ip_address', 'user_agent', 'device_fingerprint']);
        });

        Schema::dropIfExists('refund_requests');
        Schema::dropIfExists('failed_payments');
        Schema::dropIfExists('payment_velocity');
        Schema::dropIfExists('fraud_checks');
        Schema::dropIfExists('blocked_entities');
    }
};
