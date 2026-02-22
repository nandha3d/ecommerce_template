<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Services\PaymentAnalyticsService;
use App\Services\PaymentRecoveryService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PaymentAnalyticsController extends Controller
{
    public function __construct(
        protected PaymentAnalyticsService $analyticsService,
        protected PaymentRecoveryService $recoveryService
    ) {}

    /**
     * Get comprehensive payment dashboard
     */
    public function dashboard(Request $request): JsonResponse
    {
        $from = $request->from_date ? new \DateTime($request->from_date) : now()->startOfMonth();
        $to = $request->to_date ? new \DateTime($request->to_date) : now();

        return response()->json([
            'success' => true,
            'data' => $this->analyticsService->getDashboard($from, $to),
        ]);
    }

    /**
     * Get real-time metrics
     */
    public function realtime(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => $this->analyticsService->getRealTimeMetrics(),
        ]);
    }

    /**
     * Get success rate trends
     */
    public function successRate(Request $request): JsonResponse
    {
        $from = $request->from_date ? new \DateTime($request->from_date) : now()->subDays(30);
        $to = $request->to_date ? new \DateTime($request->to_date) : now();

        return response()->json([
            'success' => true,
            'data' => $this->analyticsService->getSuccessRate($from, $to),
        ]);
    }

    /**
     * Get daily breakdown
     */
    public function dailyBreakdown(Request $request): JsonResponse
    {
        $from = $request->from_date ? new \DateTime($request->from_date) : now()->subDays(30);
        $to = $request->to_date ? new \DateTime($request->to_date) : now();

        return response()->json([
            'success' => true,
            'data' => $this->analyticsService->getDailyBreakdown($from, $to),
        ]);
    }

    /**
     * Get payment recovery stats
     */
    public function recoveryStats(Request $request): JsonResponse
    {
        $from = $request->from_date ? new \DateTime($request->from_date) : now()->subDays(30);
        $to = $request->to_date ? new \DateTime($request->to_date) : now();

        return response()->json([
            'success' => true,
            'data' => $this->recoveryService->getStats($from, $to),
        ]);
    }

    /**
     * Get refund metrics
     */
    public function refundMetrics(Request $request): JsonResponse
    {
        $from = $request->from_date ? new \DateTime($request->from_date) : now()->subDays(30);
        $to = $request->to_date ? new \DateTime($request->to_date) : now();

        return response()->json([
            'success' => true,
            'data' => $this->analyticsService->getRefundMetrics($from, $to),
        ]);
    }

    /**
     * Get top failure reasons
     */
    public function failureReasons(Request $request): JsonResponse
    {
        $from = $request->from_date ? new \DateTime($request->from_date) : now()->subDays(30);
        $to = $request->to_date ? new \DateTime($request->to_date) : now();

        return response()->json([
            'success' => true,
            'data' => $this->analyticsService->getTopFailureReasons($from, $to),
        ]);
    }
}
