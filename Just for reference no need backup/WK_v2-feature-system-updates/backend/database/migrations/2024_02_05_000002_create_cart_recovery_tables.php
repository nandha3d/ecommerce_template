<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * Creates tables for abandoned cart recovery system
     */
    public function up(): void
    {
        // Cart abandonment emails tracking
        Schema::create('cart_abandonment_emails', function (Blueprint $table) {
            $table->id();
            $table->foreignId('cart_id')->constrained()->onDelete('cascade');
            $table->string('template'); // first_reminder, second_reminder, final_offer
            $table->string('email');
            $table->timestamp('sent_at');
            $table->timestamp('opened_at')->nullable();
            $table->timestamp('clicked_at')->nullable();
            $table->timestamps();
            
            $table->index(['cart_id', 'template']);
        });

        // Cart recovery tokens for one-click recovery
        Schema::create('cart_recovery_tokens', function (Blueprint $table) {
            $table->id();
            $table->foreignId('cart_id')->constrained()->onDelete('cascade');
            $table->string('token', 64)->unique(); // Hashed token
            $table->string('discount_code')->nullable(); // Optional discount for recovery
            $table->decimal('discount_amount', 10, 2)->nullable();
            $table->timestamp('expires_at');
            $table->timestamp('recovered_at')->nullable();
            $table->timestamps();
            
            $table->index(['token', 'expires_at']);
        });

        // Add email and reminder fields to carts table
        Schema::table('carts', function (Blueprint $table) {
            if (!Schema::hasColumn('carts', 'guest_email')) {
                $table->string('guest_email')->nullable()->after('user_id');
            }
            if (!Schema::hasColumn('carts', 'reminder_sent_at')) {
                $table->timestamp('reminder_sent_at')->nullable()->after('expires_at');
            }
            if (!Schema::hasColumn('carts', 'abandoned_at')) {
                $table->timestamp('abandoned_at')->nullable()->after('reminder_sent_at');
            }
            if (!Schema::hasColumn('carts', 'recovered_at')) {
                $table->timestamp('recovered_at')->nullable()->after('abandoned_at');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('cart_recovery_tokens');
        Schema::dropIfExists('cart_abandonment_emails');
        
        Schema::table('carts', function (Blueprint $table) {
            $table->dropColumn(['guest_email', 'reminder_sent_at', 'abandoned_at', 'recovered_at']);
        });
    }
};
