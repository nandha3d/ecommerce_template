<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Factories\HasFactory;

/**
 * Permission Model
 * 
 * Defines granular permissions for the RBAC system.
 */
class Permission extends Model
{
    use HasFactory;

    protected $fillable = [
        'key',
        'name',
        'group',
        'description',
    ];

    // Permission groups
    const GROUP_DASHBOARD = 'dashboard';
    const GROUP_ORDERS = 'orders';
    const GROUP_FULFILLMENT = 'fulfillment';
    const GROUP_PRODUCTS = 'products';
    const GROUP_CUSTOMERS = 'customers';
    const GROUP_REFUNDS = 'refunds';
    const GROUP_REPORTS = 'reports';
    const GROUP_SETTINGS = 'settings';
    const GROUP_USERS = 'users';
    const GROUP_ROLES = 'roles';
    const GROUP_AUDIT = 'audit';
    const GROUP_SECURITY = 'security';
    const GROUP_LICENSES = 'licenses';

    // Relationships
    public function roles(): BelongsToMany
    {
        return $this->belongsToMany(Role::class, 'role_permissions')
            ->withTimestamps();
    }

    public function users(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'user_permissions')
            ->withPivot('type', 'granted_by')
            ->withTimestamps();
    }

    // Scopes
    public function scopeInGroup($query, string $group)
    {
        return $query->where('group', $group);
    }

    /**
     * Get all permission groups
     */
    public static function getGroups(): array
    {
        return [
            self::GROUP_DASHBOARD => 'Dashboard',
            self::GROUP_ORDERS => 'Orders',
            self::GROUP_FULFILLMENT => 'Fulfillment',
            self::GROUP_PRODUCTS => 'Products',
            self::GROUP_CUSTOMERS => 'Customers',
            self::GROUP_REFUNDS => 'Refunds',
            self::GROUP_REPORTS => 'Reports',
            self::GROUP_SETTINGS => 'Settings',
            self::GROUP_USERS => 'Users',
            self::GROUP_ROLES => 'Roles & Permissions',
            self::GROUP_AUDIT => 'Audit',
            self::GROUP_SECURITY => 'Security',
            self::GROUP_LICENSES => 'Licenses',
        ];
    }

    /**
     * Get permissions grouped by category
     */
    public static function getGroupedPermissions(): array
    {
        return self::all()
            ->groupBy('group')
            ->map(function ($permissions, $group) {
                return [
                    'name' => self::getGroups()[$group] ?? ucfirst($group),
                    'permissions' => $permissions->map(function ($permission) {
                        return [
                            'id' => $permission->id,
                            'key' => $permission->key,
                            'name' => $permission->name,
                            'description' => $permission->description,
                        ];
                    })->toArray(),
                ];
            })
            ->toArray();
    }
}
