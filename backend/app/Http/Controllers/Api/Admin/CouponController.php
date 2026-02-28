<?php
declare(strict_types=1);

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreCouponRequest;
use App\Http\Requests\Admin\UpdateCouponRequest;
use App\Http\Resources\CouponResource;
use App\Models\Coupon;
use App\Services\CouponService;
use App\Services\SecurityAuditService;
use App\Repositories\CouponRepositoryInterface;
use App\Traits\StandardizesApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CouponController extends Controller
{
    use StandardizesApiResponse;

    public function __construct(
        private CouponService $couponService,
        private CouponRepositoryInterface $couponRepository,
        private SecurityAuditService $auditService
    ) {}

    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): JsonResponse
    {
        $perPage = (int) ($request->per_page ?? 15);
        $filters = $request->only(['search', 'status']);
        
        $coupons = $this->couponRepository->getAll($filters, $perPage);

        return $this->success(
            CouponResource::collection($coupons),
            'Coupons retrieved'
        );
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreCouponRequest $request): JsonResponse
    {
        $coupon = $this->couponService->create($request->validated());
        
        $this->auditService->log('coupon_create', $coupon, ['created_by' => auth()->id()]);

        return $this->resourceSuccess(
            new CouponResource($coupon),
            'Coupon created successfully',
            201
        );
    }

    /**
     * Display the specified resource.
     */
    public function show($id): JsonResponse
    {
        $coupon = $this->couponRepository->find((int)$id);

        if (!$coupon) {
            return $this->error('Coupon not found', 404);
        }

        return $this->resourceSuccess(new CouponResource($coupon));
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateCouponRequest $request, $id): JsonResponse
    {
        $coupon = $this->couponRepository->find((int)$id);

        if (!$coupon) {
            return $this->error('Coupon not found', 404);
        }

        $updatedCoupon = $this->couponService->update($coupon, $request->validated());
        
        $this->auditService->log('coupon_update', $updatedCoupon, ['updated_by' => auth()->id()]);

        return $this->resourceSuccess(
            new CouponResource($updatedCoupon),
            'Coupon updated successfully'
        );
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy($id): JsonResponse
    {
        $coupon = $this->couponRepository->find((int)$id);

        if (!$coupon) {
            return $this->error('Coupon not found', 404);
        }

        $this->couponService->delete($coupon);
        
        $this->auditService->log('coupon_delete', $coupon, ['deleted_by' => auth()->id()]);

        return $this->success([], 'Coupon deleted successfully');
    }
}
