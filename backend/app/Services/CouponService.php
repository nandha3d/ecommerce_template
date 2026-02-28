<?php
declare(strict_types=1);

namespace App\Services;

use App\Repositories\CouponRepositoryInterface;
use App\Models\Coupon;
use App\Services\SecurityAuditService;

class CouponService
{
    public function __construct(
        private CouponRepositoryInterface $repository,
        private SecurityAuditService $auditService
    ) {}

    public function create(array $data): Coupon
    {
        $coupon = $this->repository->create($data);
        $this->auditService->log('coupon_create_direct', $coupon, ['data' => $data]);
        return $coupon;
    }

    public function update(Coupon $coupon, array $data): Coupon
    {
        $updated = $this->repository->update($coupon, $data);
        $this->auditService->log('coupon_update_direct', $updated, ['data' => $data]);
        return $updated;
    }

    public function delete(Coupon $coupon): bool
    {
        $this->auditService->log('coupon_delete_direct', $coupon);
        return $this->repository->delete($coupon);
    }
}
