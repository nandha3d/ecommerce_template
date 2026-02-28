<?php
declare(strict_types=1);

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\FraudBlockRequest;
use App\Models\BlockedEntity;
use App\Services\FraudDetectionService;
use App\Repositories\FraudRepositoryInterface;
use App\Traits\StandardizesApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use App\Services\SecurityAuditService;

class FraudController extends Controller
{
    use StandardizesApiResponse;

    public function __construct(
        private FraudDetectionService $fraudService,
        private FraudRepositoryInterface $fraudRepository,
        private SecurityAuditService $auditService
    ) {}

    /**
     * Get fraud detection dashboard statistics.
     */
    public function dashboard(): JsonResponse
    {
        $stats = $this->fraudRepository->getDashboardStats();
        return $this->success($stats, 'Fraud dashboard stats retrieved');
    }

    /**
     * List fraud checks with filters.
     */
    public function checks(Request $request): JsonResponse
    {
        $perPage = (int) $request->input('per_page', 20);
        $filters = $request->only(['result', 'min_score', 'email', 'ip']);
        
        $checks = $this->fraudRepository->getChecks($filters, $perPage);

        return $this->success($checks, 'Fraud checks retrieved');
    }

    /**
     * Add blocked entity.
     */
    public function block(FraudBlockRequest $request): JsonResponse
    {
        $entity = $this->fraudService->blockEntity($request->validated());

        return $this->success($entity, ucfirst($request->input('type')) . ' blocked successfully', 201);
    }

    /**
     * Remove blocked entity.
     */
    public function unblock(int $id): JsonResponse
    {
        $entity = $this->fraudRepository->findBlockedEntity($id);

        if (!$entity) {
            return $this->error('Blocked entity not found', 404);
        }

        $this->fraudService->unblockEntity($entity);

        return $this->success(null, 'Entity unblocked successfully');
    }

    /**
     * Get blocked entities list.
     */
    public function blockedEntities(Request $request): JsonResponse
    {
        $perPage = (int) $request->input('per_page', 20);
        $filters = $request->only(['active_only', 'type']);
        
        $entities = $this->fraudRepository->getBlockedEntities($filters, $perPage);

        return $this->success($entities, 'Blocked entities retrieved');
    }

    /**
     * Get IP address history.
     */
    public function ipHistory(string $ip): JsonResponse
    {
        $history = $this->fraudRepository->getIpHistory($ip);
        return $this->success($history, 'IP history retrieved');
    }

    /**
     * Get failed payments for recovery management.
     */
    public function failedPayments(Request $request): JsonResponse
    {
        $perPage = (int) $request->input('per_page', 20);
        $filters = $request->only(['status']);
        
        $payments = $this->fraudRepository->getFailedPayments($filters, $perPage);

        return $this->success($payments, 'Failed payments retrieved');
    }

    /**
     * Get abandoned carts for admin dashboard.
     */
    public function abandonedCarts(Request $request): JsonResponse
    {
        $perPage = (int) $request->input('per_page', 20);
        $filters = $request->only(['status']);
        
        $carts = $this->fraudRepository->getAbandonedCarts($filters, $perPage);

        return $this->success($carts, 'Abandoned carts retrieved');
    }
}
