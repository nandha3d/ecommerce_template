<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('module_licenses', function (Blueprint $table) {
            $table->id();
            $table->string('module_key')->unique(); // e.g., 'track_order', 'reports', etc.
            $table->string('module_name'); // Human-readable name
            $table->text('description')->nullable();
            $table->boolean('is_active')->default(false);
            $table->string('license_key')->nullable(); // Optional license key for validation
            $table->timestamp('activated_at')->nullable();
            $table->timestamp('expires_at')->nullable(); // Optional expiration date
            $table->foreignId('activated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index('module_key');
            $table->index('is_active');
        });

        // Insert default modules
        DB::table('module_licenses')->insert([
            [
                'module_key' => 'track_order',
                'module_name' => 'Track Order Module',
                'description' => 'Allows customers and admins to track orders in real-time. When disabled, the track order feature is hidden from all users.',
                'is_active' => false,
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ]);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('module_licenses');
    }
};
