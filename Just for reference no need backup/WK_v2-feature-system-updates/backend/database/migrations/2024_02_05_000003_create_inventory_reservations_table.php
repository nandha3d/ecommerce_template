<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    /**
     * Run the migrations.
     * Creates inventory reservations table for order processing
     */
    public function up(): void
    {
        if (!Schema::hasTable('inventory_reservations')) {
            Schema::create('inventory_reservations', function (Blueprint $table) {
                $table->id();
                $table->foreignId('order_id')->constrained()->onDelete('cascade');
                $table->foreignId('product_id')->constrained()->onDelete('cascade');
                $table->integer('quantity');
                $table->enum('status', ['reserved', 'committed', 'released', 'fulfilled'])->default('reserved');
                $table->timestamp('reserved_at');
                $table->timestamp('expires_at');
                $table->timestamp('committed_at')->nullable();
                $table->timestamp('fulfilled_at')->nullable();
                $table->timestamps();

                $table->index(['order_id', 'status']);
                $table->index(['product_id', 'status']);
                $table->index('expires_at');
            });
        }

        // Add reserved_quantity to products table if not exists
        if (!Schema::hasColumn('products', 'reserved_quantity')) {
            Schema::table('products', function (Blueprint $table) {
                $table->integer('reserved_quantity')->default(0)->after('stock');
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('inventory_reservations');

        if (Schema::hasColumn('products', 'reserved_quantity')) {
            Schema::table('products', function (Blueprint $table) {
                $table->dropColumn('reserved_quantity');
            });
        }
    }
};
