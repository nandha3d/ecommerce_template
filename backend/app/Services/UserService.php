<?php
declare(strict_types=1);

namespace App\Services;

use App\Models\User;
use App\Repositories\UserRepositoryInterface;
use App\Services\SecurityAuditService;
use Illuminate\Support\Facades\DB;

class UserService
{
    public function __construct(
        private UserRepositoryInterface $repository,
        private SecurityAuditService $auditService
    ) {}

    public function createUser(array $data): User
    {
        return DB::transaction(function () use ($data) {
            $user = $this->repository->create($data);
            
            $this->auditService->log('user_created', $user, [
                'role' => $user->role,
                'created_by' => auth()->id()
            ]);

            return $user;
        });
    }

    public function updateUser(User $user, array $data): User
    {
        return DB::transaction(function () use ($user, $data) {
            $updated = $this->repository->update($user, $data);
            
            $this->auditService->log('user_updated', $updated, [
                'updated_fields' => array_keys($data),
                'updated_by' => auth()->id()
            ]);

            return $updated;
        });
    }

    public function deleteUser(User $user): void
    {
        $this->auditService->log('user_deleted', $user, [
            'deleted_by' => auth()->id()
        ]);
        $this->repository->delete($user);
    }

    public function toggleStatus(User $user): User
    {
        $newStatus = !$user->is_active;
        $updated = $this->repository->update($user, ['is_active' => $newStatus]);
        
        $this->auditService->log('user_status_toggle', $updated, [
            'new_status' => $newStatus ? 'active' : 'suspended',
            'updated_by' => auth()->id()
        ]);

        return $updated;
    }

    public function changeRole(User $user, string $role): User
    {
        $oldRole = $user->role;
        $updated = $this->repository->update($user, ['role' => $role]);
        
        $this->auditService->log('user_role_changed', $updated, [
            'old_role' => $oldRole,
            'new_role' => $role,
            'updated_by' => auth()->id()
        ]);

        return $updated;
    }

    public function resetPassword(User $user, string $password): void
    {
        $this->repository->update($user, [
            'password' => $password,
            'password_changed_at' => now()
        ]);
        
        $this->auditService->log('user_password_reset_admin', $user, [
            'reset_by' => auth()->id()
        ]);
    }
}
