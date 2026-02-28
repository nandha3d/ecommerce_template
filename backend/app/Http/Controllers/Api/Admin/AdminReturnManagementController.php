<?php
declare(strict_types=1);

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\ReturnRequest;
use App\Services\ReturnService;
use App\Traits\StandardizesApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use App\Services\SecurityAuditService;

class AdminReturnManagementController extends Controller
{
    use StandardizesApiResponse;

    public function __construct(
        private ReturnService $returnService,
        private SecurityAuditService $auditService
    ) {}

    /**
     * List all return requests
     */
    public function index(Request $request): JsonResponse
    {
        $query = ReturnRequest::with('user', 'order');

        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        $perPage = (int) $request->get('limit', 15);
        $returns = $query->latest()->paginate($perPage);

        return $this->paginatedSuccess($returns, 'Return requests retrieved successfully');
    }

    /**
     * Show a single return request
     */
    public function show($idOrReturn): JsonResponse
    {
        if ($idOrReturn instanceof ReturnRequest) {
            $returnRequest = $idOrReturn;
        } else {
            $returnRequest = ReturnRequest::find((int)$idOrReturn);
        }

        if (!$returnRequest) {
            return $this->notFound('Return request not found');
        }

        return $this->resourceSuccess(
            $returnRequest->load('items.orderItem.product', 'items.orderItem.variant', 'events', 'user', 'order'),
            'Return request retrieved successfully'
        );
    }

    /**
     * Update return status
     */
    public function updateStatus(Request $request, int $id): JsonResponse
    {
        $returnRequest = ReturnRequest::find($id);

        if (!$returnRequest) {
            return $this->notFound('Return request not found');
        }

        $validated = $request->validate([
            'status' => 'required|string',
            'admin_notes' => 'nullable|string',
        ]);

        $this->returnService->updateStatus($returnRequest, $validated['status'], $validated['admin_notes'] ?? null);
        $this->auditService->log('return_status_update', $returnRequest, ['status' => $validated['status']]);

        return $this->success([], 'Return status updated successfully');
    }

    /**
     * Process refund for a return
     */
    public function processRefund(Request $request, int $id): JsonResponse
    {
        $returnRequest = ReturnRequest::find($id);

        if (!$returnRequest) {
            return $this->notFound('Return request not found');
        }

        $validated = $request->validate([
            'amount' => 'required|numeric|min:0',
        ]);

        try {
            // Convert to internal integer (cents/paise)
            $amountInPaise = (int) round($validated['amount'] * 100);
            $this->returnService->processRefund($returnRequest, $amountInPaise);
            $this->auditService->log('return_refund_process', $returnRequest, ['amount' => $amountInPaise]);
            return $this->success([], 'Refund processed successfully');
        } catch (\Exception $e) {
            return $this->error($e->getMessage(), 400);
        }
    }
}
