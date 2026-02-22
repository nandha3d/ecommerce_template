<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\ReturnRequest;
use App\Services\ReturnService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class CustomerReturnController extends Controller
{
    protected ReturnService $returnService;

    public function __construct(ReturnService $returnService)
    {
        $this->returnService = $returnService;
    }

    public function index(): JsonResponse
    {
        $returns = ReturnRequest::where('user_id', Auth::id())
            ->with('order')
            ->latest()
            ->paginate(10);

        return response()->json($returns);
    }

    public function show(ReturnRequest $returnRequest): JsonResponse
    {
        if ($returnRequest->user_id !== Auth::id()) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        return response()->json($returnRequest->load('items.orderItem', 'events', 'order'));
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'order_id' => 'required|exists:orders,id',
            'reason' => 'required|string',
            'reason_details' => 'nullable|string',
            'resolution_type' => 'required|in:refund,replacement,store_credit',
            'items' => 'required|array|min:1',
            'items.*.order_item_id' => 'required|exists:order_items,id',
            'items.*.quantity' => 'required|integer|min:1',
            'items.*.condition' => 'nullable|string',
            'images' => 'nullable|array',
        ]);

        $order = Order::where('id', $validated['order_id'])
            ->where('user_id', Auth::id())
            ->firstOrFail();

        // Check if order is eligible for return (e.g. delivered)
        // In real app: if ($order->status !== OrderState::DELIVERED) ...

        try {
            $returnRequest = $this->returnService->createReturnRequest($order, $validated);
            return response()->json($returnRequest, 201);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 400);
        }
    }
}
