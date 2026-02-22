<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * 
     * Enhance audit_logs table with PII controls and security features
     */
    public function up(): void
    {
        Schema::table('audit_logs', function (Blueprint $table) {
            // PII tracking
            $table->boolean('contains_pii')->default(false)->after('user_agent');
            $table->json('pii_fields')->nullable()->after('contains_pii'); // List of fields that contain PII
            $table->boolean('pii_accessed')->default(false)->after('pii_fields'); // Whether PII was accessed
            
            // Encryption
            $table->text('encrypted_old_values')->nullable()->after('old_values');
            $table->text('encrypted_new_values')->nullable()->after('new_values');
            $table->boolean('is_encrypted')->default(false);
            
            // Categorization
            $table->string('category', 50)->default('general')->after('action'); // order, payment, user, product, system, security
            $table->string('severity', 20)->default('info'); // info, warning, critical
            
            // Session tracking
            $table->string('session_id')->nullable();
            
            // Retention
            $table->timestamp('expires_at')->nullable(); // For GDPR compliance - auto-delete after X days
            $table->boolean('is_archived')->default(false);
            
            // Approval workflow
            $table->boolean('requires_approval')->default(false);
            $table->foreignId('approved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('approved_at')->nullable();
            
            // Indexes
            $table->index('contains_pii');
            $table->index('category');
            $table->index('severity');
            $table->index('is_encrypted');
            $table->index('expires_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('audit_logs', function (Blueprint $table) {
            $table->dropForeign(['approved_by']);
            $table->dropColumn([
                'contains_pii',
                'pii_fields',
                'pii_accessed',
                'encrypted_old_values',
                'encrypted_new_values',
                'is_encrypted',
                'category',
                'severity',
                'session_id',
                'expires_at',
                'is_archived',
                'requires_approval',
                'approved_by',
                'approved_at',
            ]);
        });
    }
};
