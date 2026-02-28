<?php
declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Core\Product\Models\Product;
use App\Models\ProductVariant;
use App\Models\ProductAttribute;
use App\Services\ProductVariantService;
use App\Repositories\ProductVariantRepositoryInterface;
use App\Http\Requests\Admin\StoreVariantRequest;
use App\Http\Requests\Admin\UpdateVariantRequest;
use App\Http\Requests\Admin\BulkUpdateStockRequest;
use App\Http\Requests\Admin\BulkUpdatePriceRequest;
use App\Http\Requests\Admin\BulkUpdateCostRequest;
use App\Traits\StandardizesApiResponse;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class ProductVariantController extends Controller
{
    use StandardizesApiResponse;

    public function __construct(
        private ProductVariantService $variantService,
        private ProductVariantRepositoryInterface $variantRepository
    ) {}

    /**
     * Get attributes for variant creation
     */
    public function attributes(): JsonResponse
    {
        $attributes = ProductAttribute::active()
            ->with('options')
            ->orderBy('sort_order')
            ->get();

        return $this->success($attributes, 'Attributes retrieved successfully');
    }

    /**
     * Get variants for a product
     */
    public function index(int $productId): JsonResponse
    {
        $variants = $this->variantRepository->getActiveByProduct($productId);
        return $this->success($variants, 'Variants retrieved successfully');
    }

    /**
     * Create a new variant
     */
    public function store(StoreVariantRequest $request, int $productId): JsonResponse
    {
        $variant = $this->variantService->createVariant($productId, $request->validated());

        return $this->success($variant, 'Variant created successfully', 201);
    }

    /**
     * Update a variant
     */
    public function update(UpdateVariantRequest $request, int $id): JsonResponse
    {
        $variant = $this->variantService->updateVariant($id, $request->validated());

        return $this->success($variant, 'Variant updated successfully');
    }

    /**
     * Delete a variant
     */
    public function destroy(int $id): JsonResponse
    {
        $this->variantRepository->bulkDelete([$id]);

        return $this->success(null, 'Variant deleted successfully');
    }

    /**
     * Bulk update variant stock
     */
    public function bulkUpdateStock(BulkUpdateStockRequest $request): JsonResponse
    {
        $this->variantService->bulkUpdateStock($request->validated()['variants'], auth()->id());

        return $this->success(null, 'Stock updated successfully');
    }

    /**
     * Bulk update price
     */
    public function bulkUpdatePrice(BulkUpdatePriceRequest $request): JsonResponse
    {
        $this->variantService->bulkUpdatePrice($request->validated()['variants'], auth()->id());

        return $this->success(null, 'Prices updated successfully');
    }

    /**
     * Bulk update cost
     */
    public function bulkUpdateCost(BulkUpdateCostRequest $request): JsonResponse
    {
        $this->variantService->bulkUpdateCost($request->validated()['variants']);

        return $this->success(null, 'Costs updated successfully');
    }

    /**
     * Get variants below their low-stock threshold
     */
    public function lowStock(Request $request): JsonResponse
    {
        $variants = $this->variantRepository->getLowStock((int) $request->query('per_page', 50));

        return $this->paginatedSuccess($variants, 'Low stock variants retrieved');
    }

    /**
     * Cost analysis with profit margins for a product
     */
    public function costAnalysis(int $productId): JsonResponse
    {
        $product = Product::findOrFail($productId);
        $variants = $product->variants()
            ->with('costBreakdown')
            ->get()
            ->map(function ($variant) {
                $sellingPrice = $variant->sale_price ?: $variant->price;
                $totalCost = $variant->costBreakdown?->total_cost ?? $variant->cost_price ?? 0;
                $margin = $sellingPrice > 0 ? round(($sellingPrice - $totalCost) / $sellingPrice * 100, 2) : 0;

                return [
                    'id' => $variant->id,
                    'sku' => $variant->sku,
                    'name' => $variant->name,
                    'selling_price' => $sellingPrice,
                    'cost_price' => $variant->cost_price,
                    'cost_breakdown' => $variant->costBreakdown,
                    'total_cost' => $totalCost,
                    'profit' => $sellingPrice - $totalCost,
                    'margin_percent' => $margin,
                    'margin_status' => $margin < 10 ? 'danger' : ($margin < 25 ? 'warning' : 'healthy'),
                ];
            });

        return $this->success([
            'product_id' => $product->id,
            'product_name' => $product->name,
            'variants' => $variants,
            'avg_margin' => $variants->avg('margin_percent'),
        ], 'Cost analysis retrieved');
    }

    /**
     * Duplicate a variant
     */
    public function duplicate(int $id): JsonResponse
    {
        $new = $this->variantService->duplicateVariant($id);

        return $this->success($new, 'Variant duplicated successfully');
    }

    /**
     * Bulk Delete
     */
    public function bulkDelete(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'ids' => 'required|array',
            'ids.*' => 'required|exists:product_variants,id',
        ]);

        $this->variantRepository->bulkDelete($validated['ids']);

        return $this->success(null, 'Selected variants deleted successfully');
    }
}
