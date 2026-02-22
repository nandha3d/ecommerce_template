<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ReturnRequest;
use App\Services\ReturnService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class ReturnManagementController extends Controller
{
    public function __construct(
        private ReturnService $returnService
    ) {}

    /**
     * Get all return requests
     * GET /api/admin/returns
     */
    public function index(Request $request): JsonResponse
    {
        $query = ReturnRequest::with(['order', 'user', 'items.orderItem.product']);

        // Filter by status
        if ($status = $request->get('status')) {
            $query->where('status', $status);
        }

        // Filter by date range
        if ($from = $request->get('from')) {
            $query->where('created_at', '>=', $from);
        }
        if ($to = $request->get('to')) {
            $query->where('created_at', '<=', $to);
        }

        // Search by return number or order ID
        if ($search = $request->get('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('return_number', 'like', "%{$search}%")
                    ->orWhereHas('order', fn($oq) => $oq->where('order_id', 'like', "%{$search}%"));
            });
        }

        $returns = $query->latest()->paginate($request->get('per_page', 20));

        return response()->json([
            'success' => true,
            'data' => $returns,
        ]);
    }

    /**
     * Get return request details
     * GET /api/admin/returns/{return}
     */
    public function show(ReturnRequest $return): JsonResponse
    {
        $return->load([
            'order.items.product',
            'user',
            'items.orderItem.product',
            'events.user',
            'approver',
        ]);

        return response()->json([
            'success' => true,
            'data' => $return,
        ]);
    }

    /**
     * Approve a return request
     * POST /api/admin/returns/{return}/approve
     */
    public function approve(Request $request, ReturnRequest $return): JsonResponse
    {
        $validated = $request->validate([
            'notes' => 'nullable|string|max:1000',
        ]);

        try {
            $this->returnService->approveReturn(
                $return,
                auth()->user(),
                $validated['notes'] ?? null
            );

            return response()->json([
                'success' => true,
                'message' => 'Return request approved',
                'data' => $return->fresh(),
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 422);
        }
    }

    /**
     * Reject a return request
     * POST /api/admin/returns/{return}/reject
     */
    public function reject(Request $request, ReturnRequest $return): JsonResponse
    {
        $validated = $request->validate([
            'reason' => 'required|string|max:1000',
        ]);

        try {
            $this->returnService->rejectReturn(
                $return,
                auth()->user(),
                $validated['reason']
            );

            return response()->json([
                'success' => true,
                'message' => 'Return request rejected',
                'data' => $return->fresh(),
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 422);
        }
    }

    /**
     * Schedule pickup for return
     * POST /api/admin/returns/{return}/schedule-pickup
     */
    public function schedulePickup(Request $request, ReturnRequest $return): JsonResponse
    {
        $validated = $request->validate([
            'courier' => 'required|string',
            'awb' => 'nullable|string',
            'tracking_url' => 'nullable|url',
            'scheduled_date' => 'nullable|date',
        ]);

        try {
            $this->returnService->schedulePickup($return, $validated);

            return response()->json([
                'success' => true,
                'message' => 'Pickup scheduled successfully',
                'data' => $return->fresh(),
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 422);
        }
    }

    /**
     * Update return status
     * PATCH /api/admin/returns/{return}/status
     */
    public function updateStatus(Request $request, ReturnRequest $return): JsonResponse
    {
        $validated = $request->validate([
            'status' => 'required|in:picked_up,received,inspected,refund_initiated,completed',
        ]);

        $status = $validated['status'];

        try {
            switch ($status) {
                case 'picked_up':
                    $this->returnService->markAsPickedUp($return);
                    break;
                case 'received':
                    $this->returnService->markAsReceived($return);
                    break;
                case 'completed':
                    $this->returnService->completeReturn($return);
                    break;
                default:
                    $return->update(['status' => $status]);
            }

            return response()->json([
                'success' => true,
                'message' => 'Status updated successfully',
                'data' => $return->fresh(),
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 422);
        }
    }

    /**
     * Process QC for return
     * POST /api/admin/returns/{return}/qc
     */
    public function processQC(Request $request, ReturnRequest $return): JsonResponse
    {
        $validated = $request->validate([
            'items' => 'required|array',
            'items.*.item_id' => 'required|exists:return_request_items,id',
            'items.*.status' => 'required|in:pending,approved,rejected',
            'items.*.notes' => 'nullable|string',
            'items.*.refund_amount' => 'nullable|numeric|min:0',
            'notes' => 'nullable|string',
        ]);

        try {
            $this->returnService->processQC($return, $validated, auth()->user());

            return response()->json([
                'success' => true,
                'message' => 'QC processed successfully',
                'data' => $return->fresh(['items']),
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 422);
        }
    }

    /**
     * Initiate refund for return
     * POST /api/admin/returns/{return}/refund
     */
    public function initiateRefund(Request $request, ReturnRequest $return): JsonResponse
    {
        $validated = $request->validate([
            'method' => 'required|in:original,store_credit,bank_transfer',
            'transaction_id' => 'nullable|string',
        ]);

        try {
            $this->returnService->initiateRefund(
                $return,
                $validated['method'],
                $validated['transaction_id'] ?? null
            );

            return response()->json([
                'success' => true,
                'message' => 'Refund initiated successfully',
                'data' => $return->fresh(),
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 422);
        }
    }

    /**
     * Get return statistics
     * GET /api/admin/returns/stats
     */
    public function stats(Request $request): JsonResponse
    {
        $period = $request->get('period', 'month');
        $stats = $this->returnService->getStats($period);

        return response()->json([
            'success' => true,
            'data' => $stats,
        ]);
    }
}
