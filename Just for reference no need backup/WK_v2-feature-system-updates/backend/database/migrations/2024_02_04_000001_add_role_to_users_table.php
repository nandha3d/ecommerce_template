<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            // Add role column: 'customer', 'admin', 'it'
            $table->enum('role', ['customer', 'admin', 'it'])->default('customer')->after('is_admin');
        });

        // Migrate existing is_admin users to role='admin'
        DB::statement("UPDATE users SET role = 'admin' WHERE is_admin = 1");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('role');
        });
    }
};
