<?php
declare(strict_types=1);

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use Core\Product\Models\Product;
use App\Services\ProductService;
use App\Repositories\ProductRepositoryInterface;
use App\Http\Requests\Admin\Product\StoreProductRequest;
use App\Http\Requests\Admin\Product\UpdateProductRequest;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use App\Traits\StandardizesApiResponse;
use App\Services\SecurityAuditService;

class ProductController extends Controller
{
    use StandardizesApiResponse;

    public function __construct(
        private ProductService $productService,
        private ProductRepositoryInterface $productRepository,
        private SecurityAuditService $auditService
    ) {
        // Enforce policies
        $this->authorizeResource(Product::class, 'product');
    }

    /**
     * Display a listing of products.
     */
    public function index(Request $request): JsonResponse
    {
        $default = (int) config('pagination.admin.default', 20);
        $max = (int) config('pagination.admin.max', 100);
        $perPage = min((int) $request->input('per_page', $default), $max);
        
        $products = $this->productRepository->getAll($request->all(), $perPage);

        return $this->paginatedSuccess($products, 'Products retrieved successfully');
    }

    /**
     * Store a newly created product.
     */
    public function store(StoreProductRequest $request): JsonResponse
    {
        $product = $this->productService->createProduct($request->validated());
        $this->auditService->log('product_create', $product, ['sku' => $product->sku]);

        return $this->success(
            $product->load(['brand', 'categories', 'images', 'variants', 'addonGroups.options']),
            'Product created successfully',
            201
        );
    }

    /**
     * Display the specified product.
     */
    public function show(Product $product): JsonResponse
    {
        return $this->success(
            $product->load(['brand', 'categories', 'images', 'variants', 'addonGroups.options']),
            'Product retrieved successfully'
        );
    }

    /**
     * Update the specified product.
     */
    public function update(UpdateProductRequest $request, Product $product): JsonResponse
    {
        $updatedProduct = $this->productService->updateProduct($product, $request->validated());
        $this->auditService->log('product_update', $updatedProduct, ['sku' => $updatedProduct->sku]);

        return $this->success($updatedProduct, 'Product updated successfully');
    }

    /**
     * Remove the specified product.
     */
    public function destroy(Product $product): JsonResponse
    {
        $this->productService->bulkDelete([$product->id]);
        $this->auditService->log('product_delete', $product, ['id' => $product->id]);

        return $this->success(null, 'Product deleted successfully');
    }

    /**
     * Handle bulk actions.
     */
    public function bulk(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'action' => 'required|in:delete,activate,deactivate,feature,unfeature',
            'ids' => 'required|array|min:1',
            'ids.*' => 'exists:products,id',
        ]);

        $count = 0;
        switch ($validated['action']) {
            case 'delete':
                $this->authorize('bulkDelete', Product::class);
                $count = $this->productService->bulkDelete($validated['ids']);
                break;
            case 'activate':
            case 'deactivate':
            case 'feature':
            case 'unfeature':
                $this->authorize('bulkUpdate', Product::class);
                if ($validated['action'] === 'activate') {
                    $count = $this->productService->bulkUpdateStatus($validated['ids'], true);
                } elseif ($validated['action'] === 'deactivate') {
                    $count = $this->productService->bulkUpdateStatus($validated['ids'], false);
                } elseif ($validated['action'] === 'feature') {
                    $count = $this->productService->bulkUpdateFeature($validated['ids'], true);
                } else {
                    $count = $this->productService->bulkUpdateFeature($validated['ids'], false);
                }
                break;
        }

        return $this->success(null, "Bulk action applied to {$count} products");
    }
}
