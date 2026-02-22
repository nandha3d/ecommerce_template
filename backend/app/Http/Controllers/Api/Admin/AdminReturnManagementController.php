<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\ReturnRequest;
use App\Services\ReturnService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminReturnManagementController extends Controller
{
    protected ReturnService $returnService;

    public function __construct(ReturnService $returnService)
    {
        $this->returnService = $returnService;
    }

    public function index(Request $request): JsonResponse
    {
        $query = ReturnRequest::with('user', 'order');

        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        $returns = $query->latest()->paginate($request->get('limit', 15));
        return response()->json($returns);
    }

    public function show(ReturnRequest $returnRequest): JsonResponse
    {
        return response()->json($returnRequest->load('items.orderItem.product', 'items.orderItem.variant', 'events', 'user', 'order'));
    }

    public function updateStatus(Request $request, ReturnRequest $returnRequest): JsonResponse
    {
        $validated = $request->validate([
            'status' => 'required|string',
            'admin_notes' => 'nullable|string',
        ]);

        $this->returnService->updateStatus($returnRequest, $validated['status'], $validated['admin_notes'] ?? null);

        return response()->json(['message' => 'Return status updated successfully']);
    }

    public function processRefund(Request $request, ReturnRequest $returnRequest): JsonResponse
    {
        $validated = $request->validate([
            'amount' => 'required|numeric|min:0',
        ]);

        try {
            // Convert to internal integer (paise)
            $amountInPaise = (int) round($validated['amount'] * 100);
            $this->returnService->processRefund($returnRequest, $amountInPaise);
            return response()->json(['message' => 'Refund processed successfully']);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 400);
        }
    }
}
