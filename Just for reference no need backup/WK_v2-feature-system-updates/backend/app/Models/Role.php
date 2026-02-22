<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Factories\HasFactory;

/**
 * Role Model
 * 
 * Defines user roles with associated permissions.
 */
class Role extends Model
{
    use HasFactory;

    protected $fillable = [
        'key',
        'name',
        'description',
        'is_system',
        'hierarchy_level',
    ];

    protected function casts(): array
    {
        return [
            'is_system' => 'boolean',
            'hierarchy_level' => 'integer',
        ];
    }

    // System roles
    const ROLE_SUPER_ADMIN = 'super_admin';
    const ROLE_ADMIN = 'admin';
    const ROLE_IT_ADMIN = 'it_admin';
    const ROLE_WAREHOUSE_MANAGER = 'warehouse_manager';
    const ROLE_WAREHOUSE_STAFF = 'warehouse_staff';
    const ROLE_CUSTOMER_SUPPORT = 'customer_support';
    const ROLE_VIEWER = 'viewer';

    // Relationships
    public function permissions(): BelongsToMany
    {
        return $this->belongsToMany(Permission::class, 'role_permissions')
            ->withTimestamps();
    }

    public function users(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'user_roles')
            ->withPivot('granted_at', 'granted_by')
            ->withTimestamps();
    }

    // Scopes
    public function scopeSystem($query)
    {
        return $query->where('is_system', true);
    }

    public function scopeCustom($query)
    {
        return $query->where('is_system', false);
    }

    public function scopeOrderedByHierarchy($query)
    {
        return $query->orderBy('hierarchy_level', 'desc');
    }

    /**
     * Check if this role has a specific permission
     */
    public function hasPermission(string $permissionKey): bool
    {
        return $this->permissions()->where('key', $permissionKey)->exists();
    }

    /**
     * Check if this role has all specified permissions
     */
    public function hasAllPermissions(array $permissionKeys): bool
    {
        $count = $this->permissions()->whereIn('key', $permissionKeys)->count();
        return $count === count($permissionKeys);
    }

    /**
     * Check if this role has any of the specified permissions
     */
    public function hasAnyPermission(array $permissionKeys): bool
    {
        return $this->permissions()->whereIn('key', $permissionKeys)->exists();
    }

    /**
     * Sync permissions to this role
     */
    public function syncPermissions(array $permissionIds): self
    {
        $this->permissions()->sync($permissionIds);
        return $this;
    }

    /**
     * Add permissions to this role
     */
    public function grantPermissions(array $permissionIds): self
    {
        $this->permissions()->syncWithoutDetaching($permissionIds);
        return $this;
    }

    /**
     * Remove permissions from this role
     */
    public function revokePermissions(array $permissionIds): self
    {
        $this->permissions()->detach($permissionIds);
        return $this;
    }

    /**
     * Check if role can be deleted (system roles cannot)
     */
    public function canDelete(): bool
    {
        return !$this->is_system;
    }

    /**
     * Check if this role is higher or equal in hierarchy
     */
    public function isHigherOrEqualTo(Role $otherRole): bool
    {
        return $this->hierarchy_level >= $otherRole->hierarchy_level;
    }

    /**
     * Get role with permissions formatted for API response
     */
    public function toArrayWithPermissions(): array
    {
        return [
            'id' => $this->id,
            'key' => $this->key,
            'name' => $this->name,
            'description' => $this->description,
            'is_system' => $this->is_system,
            'hierarchy_level' => $this->hierarchy_level,
            'permissions' => $this->permissions->pluck('key')->toArray(),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
