<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    /**
     * Run the migrations.
     * 
     * Creates coupons system tables for discount codes.
     */
    public function up(): void
    {
        // Coupons table
        Schema::create('coupons', function (Blueprint $table) {
            $table->id();
            $table->string('code', 50)->unique(); // Uppercase, e.g., SAVE10
            $table->string('description')->nullable(); // Internal note

            // Discount type
            $table->enum('discount_type', ['percent', 'fixed_cart', 'free_shipping']);
            $table->decimal('amount', 10, 2)->default(0); // Discount amount or percentage

            // Restrictions
            $table->decimal('min_subtotal', 10, 2)->nullable(); // Minimum cart subtotal
            $table->decimal('max_discount', 10, 2)->nullable(); // Cap for percent discounts

            // Validity
            $table->timestamp('starts_at')->nullable();
            $table->timestamp('ends_at')->nullable();

            // Usage limits
            $table->integer('usage_limit_total')->nullable(); // Max total uses
            $table->integer('usage_limit_per_user')->nullable(); // Max uses per user
            $table->integer('usage_count')->default(0); // Current usage count

            // Status
            $table->boolean('is_active')->default(true);

            $table->timestamps();
            $table->softDeletes();

            // Indexes
            $table->index(['code', 'is_active']);
            $table->index(['starts_at', 'ends_at']);
        });

        // Coupon redemptions table - tracks each use
        Schema::create('coupon_redemptions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('coupon_id')->constrained()->onDelete('cascade');
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('order_id')->nullable()->constrained()->nullOnDelete();
            $table->string('guest_email')->nullable(); // For guest checkouts

            $table->decimal('discount_amount', 10, 2); // Actual discount applied
            $table->decimal('cart_subtotal', 10, 2); // Cart subtotal at time of redemption

            $table->timestamp('created_at')->useCurrent();

            // Indexes
            $table->index(['coupon_id', 'user_id']);
            $table->index(['coupon_id', 'guest_email']);
            $table->index('order_id');
        });

        // Add coupon fields to carts table
        Schema::table('carts', function (Blueprint $table) {
            if (!Schema::hasColumn('carts', 'applied_coupon_code')) {
                $table->string('applied_coupon_code', 50)->nullable()->after('session_id');
            }
            if (!Schema::hasColumn('carts', 'discount_total')) {
                $table->decimal('discount_total', 10, 2)->default(0)->after('applied_coupon_code');
            }
            if (!Schema::hasColumn('carts', 'shipping_total')) {
                $table->decimal('shipping_total', 10, 2)->default(0)->after('discount_total');
            }
            if (!Schema::hasColumn('carts', 'grand_total')) {
                $table->decimal('grand_total', 10, 2)->default(0)->after('shipping_total');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('carts', function (Blueprint $table) {
            $table->dropColumn(['applied_coupon_code', 'discount_total', 'shipping_total', 'grand_total']);
        });

        Schema::dropIfExists('coupon_redemptions');
        Schema::dropIfExists('coupons');
    }
};
