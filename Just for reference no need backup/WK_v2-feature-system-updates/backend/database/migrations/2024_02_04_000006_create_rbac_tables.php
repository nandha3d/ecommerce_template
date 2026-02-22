<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     * 
     * Role-Based Access Control (RBAC) system
     * Provides granular permissions for admin functions
     */
    public function up(): void
    {
        // Permissions table
        Schema::create('permissions', function (Blueprint $table) {
            $table->id();
            $table->string('key')->unique(); // e.g., 'orders.view', 'orders.edit', 'refunds.process'
            $table->string('name'); // Human-readable name
            $table->string('group'); // Group for UI organization (orders, products, users, etc.)
            $table->text('description')->nullable();
            $table->timestamps();
            
            $table->index('group');
        });

        // Roles table (beyond basic customer/admin/it)
        Schema::create('roles', function (Blueprint $table) {
            $table->id();
            $table->string('key')->unique(); // e.g., 'super_admin', 'warehouse_staff', 'customer_support'
            $table->string('name'); // Human-readable name
            $table->text('description')->nullable();
            $table->boolean('is_system')->default(false); // System roles can't be deleted
            $table->integer('hierarchy_level')->default(0); // Higher = more authority
            $table->timestamps();
        });

        // Role-Permission pivot table
        Schema::create('role_permissions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('role_id')->constrained()->onDelete('cascade');
            $table->foreignId('permission_id')->constrained()->onDelete('cascade');
            $table->timestamps();
            
            $table->unique(['role_id', 'permission_id']);
        });

        // User-Role pivot table (users can have multiple roles)
        Schema::create('user_roles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->foreignId('role_id')->constrained()->onDelete('cascade');
            $table->timestamp('granted_at')->useCurrent();
            $table->foreignId('granted_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            
            $table->unique(['user_id', 'role_id']);
        });

        // Direct user permissions (override role permissions)
        Schema::create('user_permissions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->foreignId('permission_id')->constrained()->onDelete('cascade');
            $table->enum('type', ['grant', 'deny'])->default('grant'); // Can explicitly deny
            $table->foreignId('granted_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            
            $table->unique(['user_id', 'permission_id']);
        });

        // Seed default permissions
        $this->seedPermissions();
        
        // Seed default roles
        $this->seedRoles();
    }

    /**
     * Seed default permissions
     */
    private function seedPermissions(): void
    {
        $permissions = [
            // Dashboard
            ['key' => 'dashboard.view', 'name' => 'View Dashboard', 'group' => 'dashboard'],
            ['key' => 'dashboard.analytics', 'name' => 'View Analytics', 'group' => 'dashboard'],
            
            // Orders
            ['key' => 'orders.view', 'name' => 'View Orders', 'group' => 'orders'],
            ['key' => 'orders.view_all', 'name' => 'View All Orders', 'group' => 'orders'],
            ['key' => 'orders.create', 'name' => 'Create Orders', 'group' => 'orders'],
            ['key' => 'orders.edit', 'name' => 'Edit Orders', 'group' => 'orders'],
            ['key' => 'orders.cancel', 'name' => 'Cancel Orders', 'group' => 'orders'],
            ['key' => 'orders.update_status', 'name' => 'Update Order Status', 'group' => 'orders'],
            ['key' => 'orders.export', 'name' => 'Export Orders', 'group' => 'orders'],
            ['key' => 'orders.view_pii', 'name' => 'View Customer PII', 'group' => 'orders'],
            
            // Fulfillment
            ['key' => 'fulfillment.view', 'name' => 'View Fulfillment', 'group' => 'fulfillment'],
            ['key' => 'fulfillment.pack', 'name' => 'Pack Orders', 'group' => 'fulfillment'],
            ['key' => 'fulfillment.ship', 'name' => 'Ship Orders', 'group' => 'fulfillment'],
            ['key' => 'fulfillment.generate_label', 'name' => 'Generate Shipping Labels', 'group' => 'fulfillment'],
            ['key' => 'fulfillment.split_order', 'name' => 'Split Orders', 'group' => 'fulfillment'],
            ['key' => 'fulfillment.merge_orders', 'name' => 'Merge Orders', 'group' => 'fulfillment'],
            
            // Products
            ['key' => 'products.view', 'name' => 'View Products', 'group' => 'products'],
            ['key' => 'products.create', 'name' => 'Create Products', 'group' => 'products'],
            ['key' => 'products.edit', 'name' => 'Edit Products', 'group' => 'products'],
            ['key' => 'products.delete', 'name' => 'Delete Products', 'group' => 'products'],
            ['key' => 'products.manage_inventory', 'name' => 'Manage Inventory', 'group' => 'products'],
            
            // Customers
            ['key' => 'customers.view', 'name' => 'View Customers', 'group' => 'customers'],
            ['key' => 'customers.view_pii', 'name' => 'View Customer PII', 'group' => 'customers'],
            ['key' => 'customers.edit', 'name' => 'Edit Customers', 'group' => 'customers'],
            ['key' => 'customers.delete', 'name' => 'Delete Customers', 'group' => 'customers'],
            ['key' => 'customers.export', 'name' => 'Export Customer Data', 'group' => 'customers'],
            
            // Refunds
            ['key' => 'refunds.view', 'name' => 'View Refunds', 'group' => 'refunds'],
            ['key' => 'refunds.create', 'name' => 'Create Refunds', 'group' => 'refunds'],
            ['key' => 'refunds.process', 'name' => 'Process Refunds', 'group' => 'refunds'],
            ['key' => 'refunds.approve', 'name' => 'Approve Refunds', 'group' => 'refunds'],
            
            // Reports
            ['key' => 'reports.view', 'name' => 'View Reports', 'group' => 'reports'],
            ['key' => 'reports.sales', 'name' => 'View Sales Reports', 'group' => 'reports'],
            ['key' => 'reports.inventory', 'name' => 'View Inventory Reports', 'group' => 'reports'],
            ['key' => 'reports.export', 'name' => 'Export Reports', 'group' => 'reports'],
            
            // Settings
            ['key' => 'settings.view', 'name' => 'View Settings', 'group' => 'settings'],
            ['key' => 'settings.edit', 'name' => 'Edit Settings', 'group' => 'settings'],
            ['key' => 'settings.shipping', 'name' => 'Manage Shipping Settings', 'group' => 'settings'],
            ['key' => 'settings.payment', 'name' => 'Manage Payment Settings', 'group' => 'settings'],
            
            // Users & Roles
            ['key' => 'users.view', 'name' => 'View Users', 'group' => 'users'],
            ['key' => 'users.create', 'name' => 'Create Users', 'group' => 'users'],
            ['key' => 'users.edit', 'name' => 'Edit Users', 'group' => 'users'],
            ['key' => 'users.delete', 'name' => 'Delete Users', 'group' => 'users'],
            ['key' => 'users.manage_roles', 'name' => 'Manage User Roles', 'group' => 'users'],
            
            // Roles & Permissions
            ['key' => 'roles.view', 'name' => 'View Roles', 'group' => 'roles'],
            ['key' => 'roles.create', 'name' => 'Create Roles', 'group' => 'roles'],
            ['key' => 'roles.edit', 'name' => 'Edit Roles', 'group' => 'roles'],
            ['key' => 'roles.delete', 'name' => 'Delete Roles', 'group' => 'roles'],
            ['key' => 'roles.manage_permissions', 'name' => 'Manage Role Permissions', 'group' => 'roles'],
            
            // Audit & Security
            ['key' => 'audit.view', 'name' => 'View Audit Logs', 'group' => 'audit'],
            ['key' => 'audit.export', 'name' => 'Export Audit Logs', 'group' => 'audit'],
            ['key' => 'security.view_attempts', 'name' => 'View Login Attempts', 'group' => 'security'],
            
            // Licenses (IT)
            ['key' => 'licenses.view', 'name' => 'View Licenses', 'group' => 'licenses'],
            ['key' => 'licenses.manage', 'name' => 'Manage Licenses', 'group' => 'licenses'],
        ];

        $now = now();
        foreach ($permissions as &$permission) {
            $permission['created_at'] = $now;
            $permission['updated_at'] = $now;
        }

        DB::table('permissions')->insert($permissions);
    }

    /**
     * Seed default roles
     */
    private function seedRoles(): void
    {
        $roles = [
            [
                'key' => 'super_admin',
                'name' => 'Super Admin',
                'description' => 'Full access to all features',
                'is_system' => true,
                'hierarchy_level' => 100,
            ],
            [
                'key' => 'admin',
                'name' => 'Admin',
                'description' => 'Administrative access with most features',
                'is_system' => true,
                'hierarchy_level' => 80,
            ],
            [
                'key' => 'it_admin',
                'name' => 'IT Administrator',
                'description' => 'Manages licenses and system configuration',
                'is_system' => true,
                'hierarchy_level' => 90,
            ],
            [
                'key' => 'warehouse_manager',
                'name' => 'Warehouse Manager',
                'description' => 'Manages fulfillment, inventory, and shipping',
                'is_system' => false,
                'hierarchy_level' => 50,
            ],
            [
                'key' => 'warehouse_staff',
                'name' => 'Warehouse Staff',
                'description' => 'Handles packing and shipping',
                'is_system' => false,
                'hierarchy_level' => 30,
            ],
            [
                'key' => 'customer_support',
                'name' => 'Customer Support',
                'description' => 'Handles customer inquiries and order issues',
                'is_system' => false,
                'hierarchy_level' => 40,
            ],
            [
                'key' => 'viewer',
                'name' => 'Viewer',
                'description' => 'Read-only access to orders and products',
                'is_system' => false,
                'hierarchy_level' => 10,
            ],
        ];

        $now = now();
        foreach ($roles as &$role) {
            $role['created_at'] = $now;
            $role['updated_at'] = $now;
        }

        DB::table('roles')->insert($roles);

        // Assign all permissions to super_admin
        $superAdminRole = DB::table('roles')->where('key', 'super_admin')->first();
        $allPermissions = DB::table('permissions')->pluck('id');
        
        foreach ($allPermissions as $permissionId) {
            DB::table('role_permissions')->insert([
                'role_id' => $superAdminRole->id,
                'permission_id' => $permissionId,
                'created_at' => $now,
                'updated_at' => $now,
            ]);
        }

        // Assign license permissions to IT admin
        $itAdminRole = DB::table('roles')->where('key', 'it_admin')->first();
        $licensePermissions = DB::table('permissions')
            ->where('group', 'licenses')
            ->orWhere('key', 'dashboard.view')
            ->pluck('id');
        
        foreach ($licensePermissions as $permissionId) {
            DB::table('role_permissions')->insert([
                'role_id' => $itAdminRole->id,
                'permission_id' => $permissionId,
                'created_at' => $now,
                'updated_at' => $now,
            ]);
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('user_permissions');
        Schema::dropIfExists('user_roles');
        Schema::dropIfExists('role_permissions');
        Schema::dropIfExists('roles');
        Schema::dropIfExists('permissions');
    }
};
