<?php
declare(strict_types=1);

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\UserService;
use App\Repositories\UserRepositoryInterface;
use App\Traits\StandardizesApiResponse;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use App\Services\SecurityAuditService;

class CustomerController extends Controller
{
    use StandardizesApiResponse;

    public function __construct(
        private UserRepositoryInterface $userRepository,
        private UserService $userService,
        private SecurityAuditService $auditService
    ) {}

    /**
     * List all customers (users with role=customer).
     */
    public function index(Request $request): JsonResponse
    {
        $this->authorize('viewAny', User::class);

        $perPage = (int) min((int) $request->input('per_page', 20), 100);
        $filters = array_merge(
            $request->only(['search', 'status', 'date_from', 'date_to']),
            ['role' => 'customer']
        );

        $customers = $this->userRepository->getAllWithFilters($filters, $perPage);

        return $this->paginatedSuccess($customers, 'Customers retrieved successfully');
    }

    /**
     * Show a single customer with their orders.
     */
    public function show(int $id): JsonResponse
    {
        $customer = $this->userRepository->findById($id);

        if (!$customer || $customer->role !== 'customer') {
            return $this->notFound('Customer not found');
        }

        $this->authorize('view', $customer);

        return $this->resourceSuccess(
            $customer->load(['orders' => fn($q) => $q->latest()->limit(10), 'addresses']),
            'Customer retrieved successfully'
        );
    }

    /**
     * Toggle customer active/banned status.
     */
    public function toggleStatus(int $id): JsonResponse
    {
        $customer = $this->userRepository->findById($id);

        if (!$customer || $customer->role !== 'customer') {
            return $this->notFound('Customer not found');
        }

        $this->authorize('update', $customer);

        $updated = $this->userService->toggleStatus($customer);
        $this->auditService->log('customer_status_toggle', $updated, ['is_active' => $updated->is_active]);

        return $this->success(
            ['is_active' => $updated->is_active],
            $updated->is_active ? 'Customer activated' : 'Customer suspended'
        );
    }
}
