<?php
declare(strict_types=1);

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use Core\Analytics\Services\AnalyticsService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use App\Traits\StandardizesApiResponse;

class AnalyticsController extends Controller
{
    use StandardizesApiResponse;

    public function __construct(
        private AnalyticsService $analyticsService
    ) {}

    /**
     * Get dashboard summary stats.
     */
    public function dashboard(Request $request): JsonResponse
    {
        try {
            $stats = $this->analyticsService->getDashboardStats(
                $request->query('period'),
                $request->query('currency', config('app.currency', 'INR'))
            );
            return $this->success($stats);
        } catch (\Exception $e) {
            return $this->error($e->getMessage(), 500);
        }
    }

    /**
     * Get variant performance metrics (best/worst sellers).
     */
    public function variantPerformance(): JsonResponse
    {
        try {
            $performance = $this->analyticsService->getVariantPerformance();
            return $this->success($performance);
        } catch (\Exception $e) {
            return $this->error($e->getMessage(), 500);
        }
    }

    /**
     * Analyze which attributes (colors, sizes) are most popular.
     */
    public function attributeAnalysis(): JsonResponse
    {
        try {
            $analysis = $this->analyticsService->getAttributeAnalysis();
            return $this->success($analysis);
        } catch (\Exception $e) {
            return $this->error($e->getMessage(), 500);
        }
    }
}
