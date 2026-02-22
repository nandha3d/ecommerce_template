<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Tymon\JWTAuth\Contracts\JWTSubject;

class User extends Authenticatable implements JWTSubject
{
    use HasFactory, Notifiable;

    /**
     * User role constants (basic roles in users table)
     */
    const ROLE_CUSTOMER = 'customer';
    const ROLE_ADMIN = 'admin';
    const ROLE_IT = 'it';

    /**
     * The attributes that are mass assignable.
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'phone',
        'is_admin',
        'role',
    ];

    /**
     * The attributes that should be hidden for serialization.
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * The attributes that should be cast.
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            // 'password' => 'hashed',
            'is_admin' => 'boolean',
        ];
    }

    /**
     * Get the identifier that will be stored in the subject claim of the JWT.
     */
    public function getJWTIdentifier(): mixed
    {
        return $this->getKey();
    }

    /**
     * Return a key value array, containing any custom claims to be added to the JWT.
     */
    public function getJWTCustomClaims(): array
    {
        return [
            'is_admin' => $this->is_admin,
            'role' => $this->role,
        ];
    }

    // ==================== RBAC Relationships ====================

    /**
     * Get user's assigned roles
     */
    public function roles(): BelongsToMany
    {
        return $this->belongsToMany(Role::class, 'user_roles')
            ->withPivot('granted_at', 'granted_by')
            ->withTimestamps();
    }

    /**
     * Get user's direct permissions (overrides)
     */
    public function directPermissions(): BelongsToMany
    {
        return $this->belongsToMany(Permission::class, 'user_permissions')
            ->withPivot('type', 'granted_by')
            ->withTimestamps();
    }

    // ==================== Permission Checking ====================

    /**
     * Check if user has a specific permission
     * Checks: 1) Super admin bypass, 2) Direct permissions, 3) Role permissions
     */
    public function hasPermission(string $permissionKey): bool
    {
        // Super admin bypass
        if ($this->isSuperAdmin()) {
            return true;
        }

        // Check for explicit deny
        $denied = $this->directPermissions()
            ->where('key', $permissionKey)
            ->wherePivot('type', 'deny')
            ->exists();

        if ($denied) {
            return false;
        }

        // Check direct grant
        $directGrant = $this->directPermissions()
            ->where('key', $permissionKey)
            ->wherePivot('type', 'grant')
            ->exists();

        if ($directGrant) {
            return true;
        }

        // Check role permissions
        return $this->roles()
            ->whereHas('permissions', function ($query) use ($permissionKey) {
                $query->where('key', $permissionKey);
            })
            ->exists();
    }

    /**
     * Check if user has all specified permissions
     */
    public function hasAllPermissions(array $permissionKeys): bool
    {
        foreach ($permissionKeys as $key) {
            if (!$this->hasPermission($key)) {
                return false;
            }
        }
        return true;
    }

    /**
     * Check if user has any of the specified permissions
     */
    public function hasAnyPermission(array $permissionKeys): bool
    {
        foreach ($permissionKeys as $key) {
            if ($this->hasPermission($key)) {
                return true;
            }
        }
        return false;
    }

    /**
     * Get all user permissions (from roles + direct)
     */
    public function getAllPermissions(): array
    {
        if ($this->isSuperAdmin()) {
            return Permission::pluck('key')->toArray();
        }

        // Get denied permissions
        $deniedKeys = $this->directPermissions()
            ->wherePivot('type', 'deny')
            ->pluck('key')
            ->toArray();

        // Get direct granted permissions
        $directKeys = $this->directPermissions()
            ->wherePivot('type', 'grant')
            ->pluck('key')
            ->toArray();

        // Get role permissions
        $roleKeys = [];
        foreach ($this->roles as $role) {
            $roleKeys = array_merge($roleKeys, $role->permissions->pluck('key')->toArray());
        }

        // Combine and filter
        $allKeys = array_unique(array_merge($directKeys, $roleKeys));
        return array_values(array_diff($allKeys, $deniedKeys));
    }

    // ==================== Role Checking ====================

    /**
     * Check if user has a specific role
     */
    public function hasRole(string $roleKey): bool
    {
        return $this->roles()->where('key', $roleKey)->exists();
    }

    /**
     * Check if user has any of the specified roles
     */
    public function hasAnyRole(array $roleKeys): bool
    {
        return $this->roles()->whereIn('key', $roleKeys)->exists();
    }

    /**
     * Check if user is a super admin
     */
    public function isSuperAdmin(): bool
    {
        return $this->hasRole(Role::ROLE_SUPER_ADMIN);
    }

    // ==================== Role Management ====================

    /**
     * Assign a role to the user
     */
    public function assignRole(string|Role $role, ?int $grantedBy = null): self
    {
        $roleModel = $role instanceof Role ? $role : Role::where('key', $role)->first();

        if ($roleModel && !$this->hasRole($roleModel->key)) {
            $this->roles()->attach($roleModel->id, [
                'granted_at' => now(),
                'granted_by' => $grantedBy ?? auth()->id(),
            ]);
        }

        return $this;
    }

    /**
     * Remove a role from the user
     */
    public function removeRole(string|Role $role): self
    {
        $roleModel = $role instanceof Role ? $role : Role::where('key', $role)->first();

        if ($roleModel) {
            $this->roles()->detach($roleModel->id);
        }

        return $this;
    }

    /**
     * Sync user roles
     */
    public function syncRoles(array $roleIds, ?int $grantedBy = null): self
    {
        $syncData = [];
        foreach ($roleIds as $roleId) {
            $syncData[$roleId] = [
                'granted_at' => now(),
                'granted_by' => $grantedBy ?? auth()->id(),
            ];
        }

        $this->roles()->sync($syncData);
        return $this;
    }

    // ==================== Permission Management ====================

    /**
     * Grant a direct permission to the user
     */
    public function grantPermission(string|Permission $permission, ?int $grantedBy = null): self
    {
        $permissionModel = $permission instanceof Permission
            ? $permission
            : Permission::where('key', $permission)->first();

        if ($permissionModel) {
            $this->directPermissions()->syncWithoutDetaching([
                $permissionModel->id => [
                    'type' => 'grant',
                    'granted_by' => $grantedBy ?? auth()->id(),
                ],
            ]);
        }

        return $this;
    }

    /**
     * Deny a permission to the user (overrides role permissions)
     */
    public function denyPermission(string|Permission $permission, ?int $grantedBy = null): self
    {
        $permissionModel = $permission instanceof Permission
            ? $permission
            : Permission::where('key', $permission)->first();

        if ($permissionModel) {
            $this->directPermissions()->syncWithoutDetaching([
                $permissionModel->id => [
                    'type' => 'deny',
                    'granted_by' => $grantedBy ?? auth()->id(),
                ],
            ]);
        }

        return $this;
    }

    /**
     * Remove a direct permission override
     */
    public function clearPermissionOverride(string|Permission $permission): self
    {
        $permissionModel = $permission instanceof Permission
            ? $permission
            : Permission::where('key', $permission)->first();

        if ($permissionModel) {
            $this->directPermissions()->detach($permissionModel->id);
        }

        return $this;
    }

    // ==================== Legacy/Basic Role Methods ====================

    /**
     * Check if user is an IT user
     */
    public function isIT(): bool
    {
        return $this->role === self::ROLE_IT || $this->hasRole(Role::ROLE_IT_ADMIN);
    }

    /**
     * Check if user is an admin
     */
    public function isAdmin(): bool
    {
        return $this->is_admin ||
            $this->role === self::ROLE_ADMIN ||
            $this->hasAnyRole([Role::ROLE_SUPER_ADMIN, Role::ROLE_ADMIN]);
    }

    /**
     * Check if user can manage licenses (IT users only)
     */
    public function canManageLicenses(): bool
    {
        return $this->role === self::ROLE_IT ||
            $this->hasPermission('licenses.manage');
    }

    // ==================== Relationships ====================

    /**
     * Get the orders for the user.
     */
    public function orders()
    {
        return $this->hasMany(Order::class);
    }

    /**
     * Get the addresses for the user.
     */
    public function addresses()
    {
        return $this->hasMany(Address::class);
    }

    /**
     * Get the cart for the user.
     */
    public function cart()
    {
        return $this->hasOne(Cart::class);
    }

    // ==================== API Response Helpers ====================

    /**
     * Get user data with roles and permissions for API response
     */
    public function toArrayWithRBAC(): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'phone' => $this->phone,
            'role' => $this->role,
            'is_admin' => $this->isAdmin(),
            'is_it' => $this->isIT(),
            'is_super_admin' => $this->isSuperAdmin(),
            'roles' => $this->roles->pluck('key')->toArray(),
            'permissions' => $this->getAllPermissions(),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
