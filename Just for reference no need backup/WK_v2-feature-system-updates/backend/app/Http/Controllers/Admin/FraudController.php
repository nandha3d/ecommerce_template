<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\BlockedEntity;
use App\Models\FraudCheck;
use App\Services\FraudDetectionService;
use App\Services\PaymentAnalyticsService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class FraudController extends Controller
{
    public function __construct(
        protected FraudDetectionService $fraudService,
        protected PaymentAnalyticsService $analyticsService
    ) {}

    /**
     * Get fraud dashboard data
     */
    public function dashboard(Request $request): JsonResponse
    {
        $from = $request->from_date ? new \DateTime($request->from_date) : now()->subDays(30);
        $to = $request->to_date ? new \DateTime($request->to_date) : now();

        return response()->json([
            'success' => true,
            'data' => $this->analyticsService->getFraudMetrics($from, $to),
        ]);
    }

    /**
     * List fraud checks
     */
    public function checks(Request $request): JsonResponse
    {
        $query = FraudCheck::with(['order:id,order_id,total', 'user:id,name,email'])
            ->orderBy('created_at', 'desc');

        // Filters
        if ($request->decision) {
            $query->where('decision', $request->decision);
        }
        if ($request->min_score) {
            $query->where('fraud_score', '>=', $request->min_score);
        }
        if ($request->ip_address) {
            $query->where('ip_address', $request->ip_address);
        }
        if ($request->email) {
            $query->where('email', 'like', "%{$request->email}%");
        }

        $checks = $query->paginate($request->per_page ?? 20);

        return response()->json([
            'success' => true,
            'data' => $checks,
        ]);
    }

    /**
     * Get a specific fraud check
     */
    public function showCheck(FraudCheck $fraudCheck): JsonResponse
    {
        $fraudCheck->load(['order', 'user']);

        return response()->json([
            'success' => true,
            'data' => $fraudCheck,
        ]);
    }

    /**
     * List blocked entities
     */
    public function blockedEntities(Request $request): JsonResponse
    {
        $query = BlockedEntity::orderBy('created_at', 'desc');

        if ($request->type) {
            $query->where('entity_type', $request->type);
        }
        if ($request->active_only) {
            $query->active();
        }

        $entities = $query->paginate($request->per_page ?? 20);

        return response()->json([
            'success' => true,
            'data' => $entities,
        ]);
    }

    /**
     * Block an entity
     */
    public function blockEntity(Request $request): JsonResponse
    {
        $request->validate([
            'entity_type' => 'required|in:email,ip,phone,device_id,card_fingerprint',
            'entity_value' => 'required|string|max:255',
            'reason' => 'required|string|max:500',
            'blocked_until' => 'nullable|date|after:now',
        ]);

        $blocked = $this->fraudService->blockEntity(
            $request->entity_type,
            $request->entity_value,
            $request->reason,
            auth()->user()->email,
            $request->blocked_until ? new \DateTime($request->blocked_until) : null
        );

        return response()->json([
            'success' => true,
            'message' => 'Entity blocked successfully',
            'data' => $blocked,
        ]);
    }

    /**
     * Unblock an entity
     */
    public function unblockEntity(BlockedEntity $blockedEntity): JsonResponse
    {
        $blockedEntity->unblock();

        return response()->json([
            'success' => true,
            'message' => 'Entity unblocked successfully',
        ]);
    }

    /**
     * Get fraud check history for an IP
     */
    public function ipHistory(Request $request): JsonResponse
    {
        $request->validate(['ip' => 'required|ip']);

        $checks = FraudCheck::where('ip_address', $request->ip)
            ->orderBy('created_at', 'desc')
            ->limit(50)
            ->get();

        $summary = [
            'total_checks' => $checks->count(),
            'blocked_count' => $checks->where('decision', 'block')->count(),
            'total_amount' => $checks->sum('amount'),
            'average_score' => $checks->avg('fraud_score'),
            'first_seen' => $checks->last()?->created_at,
            'last_seen' => $checks->first()?->created_at,
        ];

        return response()->json([
            'success' => true,
            'data' => [
                'summary' => $summary,
                'checks' => $checks,
            ],
        ]);
    }
}
