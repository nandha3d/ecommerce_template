<?php
declare(strict_types=1);

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Review;
use App\Services\ReviewService;
use App\Repositories\ReviewRepositoryInterface;
use App\Traits\StandardizesApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use App\Services\SecurityAuditService;

class ReviewAdminController extends Controller
{
    use StandardizesApiResponse;

    public function __construct(
        private ReviewService $reviewService,
        private ReviewRepositoryInterface $reviewRepository,
        private SecurityAuditService $auditService
    ) {}

    /**
     * List all reviews for moderation
     */
    public function index(Request $request): JsonResponse
    {
        $filters = $request->only(['status']);
        $perPage = (int) ($request->query('per_page') ?? 20);

        $reviews = $this->reviewRepository->getAll($filters, $perPage);

        return $this->success($reviews, 'Reviews retrieved successfully');
    }

    /**
     * Approve a review
     */
    public function approve(int $id): JsonResponse
    {
        $review = $this->reviewRepository->find($id);
        
        if (!$review) {
            return $this->error('Review not found', 404);
        }

        $updated = $this->reviewService->approve($review);

        return $this->success($updated, 'Review approved successfully');
    }

    /**
     * Reject/Unapprove a review
     */
    public function reject(int $id): JsonResponse
    {
        $review = $this->reviewRepository->find($id);

        if (!$review) {
            return $this->error('Review not found', 404);
        }

        $updated = $this->reviewService->reject($review);

        return $this->success($updated, 'Review rejected/unapproved successfully');
    }

    /**
     * Delete a review
     */
    public function destroy(int $id): JsonResponse
    {
        $review = $this->reviewRepository->find($id);

        if (!$review) {
            return $this->error('Review not found', 404);
        }

        $this->reviewService->delete($review);

        return $this->success(null, 'Review deleted successfully');
    }
}
