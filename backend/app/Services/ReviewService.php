<?php
declare(strict_types=1);

namespace App\Services;

use App\Models\Review;
use App\Repositories\ReviewRepositoryInterface;
use App\Services\SecurityAuditService;

class ReviewService
{
    public function __construct(
        private ReviewRepositoryInterface $repository,
        private SecurityAuditService $auditService
    ) {}

    public function approve(Review $review): Review
    {
        $updated = $this->repository->update($review, ['is_approved' => true]);
        
        $this->auditService->log('review_approve', $updated, [
            'product_id' => $updated->product_id,
            'user_id' => $updated->user_id
        ]);

        return $updated;
    }

    public function reject(Review $review): Review
    {
        $updated = $this->repository->update($review, ['is_approved' => false]);
        
        $this->auditService->log('review_reject', $updated, [
            'product_id' => $updated->product_id,
            'user_id' => $updated->user_id
        ]);

        return $updated;
    }

    public function delete(Review $review): bool
    {
        $this->auditService->log('review_delete', $review, [
            'product_id' => $review->product_id,
            'user_id' => $review->user_id
        ]);
        
        return $this->repository->delete($review);
    }
}
