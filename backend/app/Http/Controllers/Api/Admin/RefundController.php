<?php
declare(strict_types=1);

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\RefundRequest;
use App\Services\RefundService;
use App\Repositories\RefundRepositoryInterface;
use App\Traits\StandardizesApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use App\Services\SecurityAuditService;

class RefundController extends Controller
{
    use StandardizesApiResponse;

    public function __construct(
        private RefundService $refundService,
        private RefundRepositoryInterface $refundRepository,
        private SecurityAuditService $auditService
    ) {}

    /**
     * List all refund requests
     */
    public function index(Request $request): JsonResponse
    {
        $filters = $request->only(['status']);
        $perPage = (int) ($request->query('per_page') ?? 20);

        $refunds = $this->refundRepository->getAll($filters, $perPage);

        return $this->success($refunds, 'Refund requests retrieved successfully');
    }

    /**
     * Approve a refund request
     */
    public function approve(Request $request, int $id): JsonResponse
    {
        $refund = $this->refundRepository->find($id);
        
        if (!$refund) {
            return $this->error('Refund request not found', 404);
        }

        try {
            $updated = $this->refundService->approve($refund, auth()->id(), $request->input('notes'));
            $this->auditService->log('refund_approve', $updated, ['id' => $id]);
            return $this->success($updated, 'Refund request approved successfully');
        } catch (\Exception $e) {
            return $this->error($e->getMessage(), 400);
        }
    }

    /**
     * Reject a refund request
     */
    public function reject(Request $request, int $id): JsonResponse
    {
        $refund = $this->refundRepository->find($id);

        if (!$refund) {
            return $this->error('Refund request not found', 404);
        }

        try {
            $updated = $this->refundService->reject($refund, auth()->id(), $request->input('notes'));
            $this->auditService->log('refund_reject', $updated, ['id' => $id]);
            return $this->success($updated, 'Refund request rejected successfully');
        } catch (\Exception $e) {
            return $this->error($e->getMessage(), 400);
        }
    }
}
