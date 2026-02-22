<?php

namespace App\Http\Controllers;

use App\Http\Requests\CreateReturnRequest;
use App\Models\Order;
use App\Models\ReturnRequest;
use App\Services\ReturnService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class CustomerReturnController extends Controller
{
    public function __construct(
        private ReturnService $returnService
    ) {
    }

    /**
     * Check return eligibility for an order
     * GET /api/orders/{order}/return-eligibility
     */
    public function checkEligibility(Order $order): JsonResponse
    {
        // Verify order belongs to authenticated user
        if ($order->user_id !== auth()->id()) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized',
            ], 403);
        }

        $eligibility = $this->returnService->checkEligibility($order);

        return response()->json([
            'success' => true,
            'data' => $eligibility,
        ]);
    }

    /**
     * Create a return request
     * POST /api/returns
     */
    public function store(Request $request, Order $order): JsonResponse
    {
        $validated = $request->validate([
            'type' => 'required|in:return,exchange,refund',
            'reason' => 'required|in:defective,wrong_item,not_as_described,changed_mind,size_issue,quality_issue,damaged_in_transit,other',
            'reason_details' => 'nullable|string|max:1000',
            'items' => 'required|array|min:1',
            'items.*.order_item_id' => 'required|exists:order_items,id',
            'items.*.quantity' => 'required|integer|min:1',
            'items.*.condition' => 'nullable|in:unopened,opened,used,damaged',
            'items.*.notes' => 'nullable|string|max:500',
            'pickup_address' => 'nullable|array',
            'pickup_address.name' => 'required_with:pickup_address|string',
            'pickup_address.address_line1' => 'required_with:pickup_address|string',
            'pickup_address.city' => 'required_with:pickup_address|string',
            'pickup_address.state' => 'required_with:pickup_address|string',
            'pickup_address.pincode' => 'required_with:pickup_address|string|size:6',
            'pickup_address.phone' => 'required_with:pickup_address|string',
        ]);

        // Verify order belongs to authenticated user
        if ($order->user_id !== auth()->id()) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized',
            ], 403);
        }

        try {
            $return = $this->returnService->createReturnRequest(
                $order,
                auth()->user(),
                $validated['type'],
                $validated['reason'],
                $validated['items'],
                $validated['reason_details'] ?? null,
                $validated['pickup_address'] ?? null
            );

            return response()->json([
                'success' => true,
                'message' => 'Return request submitted successfully',
                'data' => $return->load('items.orderItem.product'),
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 422);
        }
    }

    /**
     * Get user's return requests
     * GET /api/returns
     */
    public function index(Request $request): JsonResponse
    {
        $returns = ReturnRequest::where('user_id', auth()->id())
            ->with(['order', 'items.orderItem.product'])
            ->latest()
            ->paginate($request->get('per_page', 10));

        return response()->json([
            'success' => true,
            'data' => $returns,
        ]);
    }

    /**
     * Get a specific return request
     * GET /api/returns/{return}
     */
    public function show(ReturnRequest $return): JsonResponse
    {
        // Verify return belongs to authenticated user
        if ($return->user_id !== auth()->id()) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized',
            ], 403);
        }

        $return->load([
            'order',
            'items.orderItem.product',
            'events' => fn($q) => $q->customerVisible()->orderBy('created_at', 'desc'),
        ]);

        return response()->json([
            'success' => true,
            'data' => $return,
        ]);
    }

    /**
     * Cancel a return request
     * POST /api/returns/{return}/cancel
     */
    public function cancel(Request $request, ReturnRequest $return): JsonResponse
    {
        // Verify return belongs to authenticated user
        if ($return->user_id !== auth()->id()) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized',
            ], 403);
        }

        $validated = $request->validate([
            'reason' => 'nullable|string|max:500',
        ]);

        try {
            $this->returnService->cancelReturn(
                $return,
                auth()->user(),
                $validated['reason'] ?? 'Cancelled by customer'
            );

            return response()->json([
                'success' => true,
                'message' => 'Return request cancelled successfully',
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 422);
        }
    }
}
