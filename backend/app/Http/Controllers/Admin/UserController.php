<?php
declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Requests\Admin\StoreUserRequest;
use App\Http\Requests\Admin\UpdateUserRequest;
use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\UserService;
use App\Repositories\UserRepositoryInterface;
use App\Traits\StandardizesApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

class UserController extends Controller
{
    use StandardizesApiResponse;

    public function __construct(
        private UserService $userService,
        private UserRepositoryInterface $userRepository
    ) {}

    /**
     * Display a listing of the users.
     */
    public function index(Request $request): JsonResponse
    {
        $perPage = (int) $request->get('limit', 15);
        $filters = $request->only(['role', 'status', 'search']);
        
        $users = $this->userRepository->getAllWithFilters($filters, $perPage);

        return $this->success($users, 'Users retrieved successfully');
    }

    /**
     * Store a newly created user.
     */
    public function store(StoreUserRequest $request): JsonResponse
    {
        $validated = $request->validated();

        // Security: Only super_admin can create admin roles
        if (in_array($validated['role'], ['super_admin', 'admin'])) {
            if (auth()->user()->role !== 'super_admin') {
                return $this->error('Only Super Admins can create administrative accounts', 403);
            }
        }

        $user = $this->userService->createUser($validated);

        return $this->success($user, 'User created successfully', 201);
    }

    /**
     * Display the specified user.
     */
    public function show(int $id): JsonResponse
    {
        $user = User::with(['addresses', 'orders.items'])->findOrFail($id);
        return $this->success($user, 'User details retrieved successfully');
    }

    /**
     * Update the specified user.
     */
    public function update(UpdateUserRequest $request, int $id): JsonResponse
    {
        $user = $this->userRepository->findById($id);
        if (!$user) return $this->error('User not found', 404);

        $validated = $request->validated();

        // Security checks
        if ($user->role === 'super_admin' || $user->role === 'admin') {
            if (auth()->user()->role !== 'super_admin' && auth()->id() !== $user->id) {
                return $this->error('Unauthorized to edit this user', 403);
            }
        }

        if (isset($validated['role']) && in_array($validated['role'], ['super_admin', 'admin'])) {
            if (auth()->user()->role !== 'super_admin') {
                return $this->error('Only Super Admins can assign administrative roles', 403);
            }
        }

        $updated = $this->userService->updateUser($user, $validated);

        return $this->success($updated, 'User updated successfully');
    }

    /**
     * Remove the specified user.
     */
    public function destroy(int $id): JsonResponse
    {
        $user = $this->userRepository->findById($id);
        if (!$user) return $this->error('User not found', 404);

        if (auth()->id() === $user->id) {
            return $this->error('You cannot delete your own account', 403);
        }

        if ($user->role === 'super_admin' || $user->role === 'admin') {
            if (auth()->user()->role !== 'super_admin') {
                return $this->error('Only Super Admins can delete administrative accounts', 403);
            }
        }

        $this->userService->deleteUser($user);

        return $this->success(null, 'User deleted successfully');
    }

    /**
     * Toggle user active status.
     */
    public function toggleStatus(int $id): JsonResponse
    {
        $user = $this->userRepository->findById($id);
        if (!$user) return $this->error('User not found', 404);

        $updated = $this->userService->toggleStatus($user);

        return $this->success($updated, 'User status toggled successfully');
    }

    /**
     * Change user role.
     */
    public function changeRole(Request $request, int $id): JsonResponse
    {
        $user = $this->userRepository->findById($id);
        if (!$user) return $this->error('User not found', 404);

        $validated = $request->validate([
            'role' => ['required', Rule::in(['customer', 'admin', 'super_admin', 'store_manager'])]
        ]);

        if (auth()->user()->role !== 'super_admin') {
            return $this->error('Only Super Admins can change roles', 403);
        }

        $updated = $this->userService->changeRole($user, $validated['role']);

        return $this->success($updated, 'User role updated successfully');
    }

    /**
     * Reset user password.
     */
    public function resetPassword(Request $request, int $id): JsonResponse
    {
        $user = $this->userRepository->findById($id);
        if (!$user) return $this->error('User not found', 404);

        $validated = $request->validate([
            'password' => 'required|string|min:8'
        ]);

        if ($user->role === 'super_admin' || $user->role === 'admin') {
            if (auth()->user()->role !== 'super_admin' && auth()->id() !== $user->id) {
                return $this->error('Unauthorized to reset this password', 403);
            }
        }

        $this->userService->resetPassword($user, $validated['password']);

        return $this->success(null, 'Password reset successfully');
    }

    /**
     * Get user activity logs.
     */
    public function activityLogs(int $id): JsonResponse
    {
        $user = User::findOrFail($id);
        $logs = $user->activityLogs()->latest()->paginate(20);

        return $this->success($logs, 'Activity logs retrieved successfully');
    }
}
