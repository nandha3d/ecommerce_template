<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Coupon;
use App\Models\ModuleLicense;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminCouponController extends Controller
{
    /**
     * Check if coupons module is licensed.
     */
    private function checkLicense(): bool
    {
        return ModuleLicense::isModuleActive('coupons');
    }

    /**
     * List all coupons.
     * 
     * GET /api/admin/coupons
     */
    public function index(Request $request): JsonResponse
    {
        if (!$this->checkLicense()) {
            return response()->json([
                'success' => false,
                'message' => 'Coupons module not licensed',
            ], 403);
        }

        $query = Coupon::query();

        // Filters
        if ($request->has('active')) {
            $query->where('is_active', $request->boolean('active'));
        }

        if ($request->has('search')) {
            $query->where('code', 'like', '%' . $request->search . '%');
        }

        $coupons = $query
            ->withCount('redemptions')
            ->orderBy('created_at', 'desc')
            ->paginate($request->get('per_page', 20));

        return response()->json([
            'success' => true,
            'data' => $coupons,
        ]);
    }

    /**
     * Create a new coupon.
     * 
     * POST /api/admin/coupons
     */
    public function store(Request $request): JsonResponse
    {
        if (!$this->checkLicense()) {
            return response()->json([
                'success' => false,
                'message' => 'Coupons module not licensed',
            ], 403);
        }

        $validated = $request->validate([
            'code' => 'required|string|max:50|unique:coupons,code',
            'description' => 'nullable|string|max:255',
            'discount_type' => 'required|in:percent,fixed_cart,free_shipping',
            'amount' => 'required|numeric|min:0',
            'min_subtotal' => 'nullable|numeric|min:0',
            'max_discount' => 'nullable|numeric|min:0',
            'starts_at' => 'nullable|date',
            'ends_at' => 'nullable|date|after_or_equal:starts_at',
            'usage_limit_total' => 'nullable|integer|min:1',
            'usage_limit_per_user' => 'nullable|integer|min:1',
            'is_active' => 'boolean',
        ]);

        $coupon = Coupon::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Coupon created successfully',
            'data' => $coupon,
        ], 201);
    }

    /**
     * Get a single coupon.
     * 
     * GET /api/admin/coupons/{id}
     */
    public function show(int $id): JsonResponse
    {
        if (!$this->checkLicense()) {
            return response()->json([
                'success' => false,
                'message' => 'Coupons module not licensed',
            ], 403);
        }

        $coupon = Coupon::withCount('redemptions')
            ->with([
                'redemptions' => function ($q) {
                    $q->latest()->limit(10);
                }
            ])
            ->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $coupon,
        ]);
    }

    /**
     * Update a coupon.
     * 
     * PUT /api/admin/coupons/{id}
     */
    public function update(Request $request, int $id): JsonResponse
    {
        if (!$this->checkLicense()) {
            return response()->json([
                'success' => false,
                'message' => 'Coupons module not licensed',
            ], 403);
        }

        $coupon = Coupon::findOrFail($id);

        $validated = $request->validate([
            'code' => 'string|max:50|unique:coupons,code,' . $id,
            'description' => 'nullable|string|max:255',
            'discount_type' => 'in:percent,fixed_cart,free_shipping',
            'amount' => 'numeric|min:0',
            'min_subtotal' => 'nullable|numeric|min:0',
            'max_discount' => 'nullable|numeric|min:0',
            'starts_at' => 'nullable|date',
            'ends_at' => 'nullable|date|after_or_equal:starts_at',
            'usage_limit_total' => 'nullable|integer|min:1',
            'usage_limit_per_user' => 'nullable|integer|min:1',
            'is_active' => 'boolean',
        ]);

        $coupon->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Coupon updated successfully',
            'data' => $coupon->fresh(),
        ]);
    }

    /**
     * Delete a coupon (soft delete).
     * 
     * DELETE /api/admin/coupons/{id}
     */
    public function destroy(int $id): JsonResponse
    {
        if (!$this->checkLicense()) {
            return response()->json([
                'success' => false,
                'message' => 'Coupons module not licensed',
            ], 403);
        }

        $coupon = Coupon::findOrFail($id);
        $coupon->delete();

        return response()->json([
            'success' => true,
            'message' => 'Coupon deleted successfully',
        ]);
    }

    /**
     * Get coupon statistics.
     * 
     * GET /api/admin/coupons/stats
     */
    public function stats(): JsonResponse
    {
        if (!$this->checkLicense()) {
            return response()->json([
                'success' => false,
                'message' => 'Coupons module not licensed',
            ], 403);
        }

        $stats = [
            'total_coupons' => Coupon::count(),
            'active_coupons' => Coupon::where('is_active', true)->count(),
            'total_redemptions' => \App\Models\CouponRedemption::count(),
            'total_discount_given' => \App\Models\CouponRedemption::sum('discount_amount'),
            'top_coupons' => Coupon::withCount('redemptions')
                ->orderBy('redemptions_count', 'desc')
                ->limit(5)
                ->get(['id', 'code', 'discount_type', 'amount']),
        ];

        return response()->json([
            'success' => true,
            'data' => $stats,
        ]);
    }
}
