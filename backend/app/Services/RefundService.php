<?php
declare(strict_types=1);

namespace App\Services;

use App\Models\RefundRequest;
use App\Repositories\RefundRepositoryInterface;
use App\Services\SecurityAuditService;
use Illuminate\Support\Facades\DB;

class RefundService
{
    public function __construct(
        private RefundRepositoryInterface $repository,
        private SecurityAuditService $auditService
    ) {}

    public function approve(RefundRequest $refund, int $reviewerId, ?string $notes = null): RefundRequest
    {
        if ($refund->status !== 'pending') {
            throw new \RuntimeException("Only pending refunds can be approved.");
        }

        return DB::transaction(function () use ($refund, $reviewerId, $notes) {
            $refund->approve($reviewerId, $notes);
            
            // TODO: Integrate with PaymentService to trigger actual gateway refund
            
            $this->auditService->log('refund_approved', $refund, [
                'reviewer_id' => $reviewerId,
                'notes' => $notes,
                'amount' => $refund->amount
            ]);

            return $refund;
        });
    }

    public function reject(RefundRequest $refund, int $reviewerId, ?string $notes = null): RefundRequest
    {
        if ($refund->status !== 'pending') {
            throw new \RuntimeException("Only pending refunds can be rejected.");
        }

        return DB::transaction(function () use ($refund, $reviewerId, $notes) {
            $refund->reject($reviewerId, $notes);

            $this->auditService->log('refund_rejected', $refund, [
                'reviewer_id' => $reviewerId,
                'notes' => $notes
            ]);

            return $refund;
        });
    }
}
