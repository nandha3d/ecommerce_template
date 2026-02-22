<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('warehouses', function (Blueprint $blueprint) {
            $blueprint->id();
            $blueprint->string('name');
            $blueprint->string('code')->unique();
            $blueprint->string('address');
            $blueprint->string('city');
            $blueprint->string('state');
            $blueprint->string('pincode', 10);
            $blueprint->string('phone')->nullable();
            $blueprint->string('email')->nullable();
            $blueprint->string('contact_person')->nullable();
            $blueprint->boolean('is_primary')->default(false);
            $blueprint->boolean('is_active')->default(true);
            $blueprint->json('serviceable_pincodes')->nullable();
            $blueprint->decimal('latitude', 10, 8)->nullable();
            $blueprint->decimal('longitude', 11, 8)->nullable();
            $blueprint->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('warehouses');
    }
};
