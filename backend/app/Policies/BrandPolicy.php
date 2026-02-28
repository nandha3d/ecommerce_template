<?php
declare(strict_types=1);

namespace App\Policies;

use App\Models\Brand;
use App\Models\User;

class BrandPolicy
{
    public function viewAny(?User $user): bool
    {
        return true; // Public listing allowed
    }

    public function view(?User $user, Brand $brand): bool
    {
        return true;
    }

    public function create(User $user): bool
    {
        return in_array($user->role, ['admin', 'super_admin', 'store_manager']);
    }

    public function update(User $user, Brand $brand): bool
    {
        return in_array($user->role, ['admin', 'super_admin', 'store_manager']);
    }

    public function delete(User $user, Brand $brand): bool
    {
        return in_array($user->role, ['admin', 'super_admin']);
    }
}
