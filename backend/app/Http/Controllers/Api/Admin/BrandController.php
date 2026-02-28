<?php
declare(strict_types=1);

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreBrandRequest;
use App\Http\Requests\Admin\UpdateBrandRequest;
use App\Models\Brand;
use App\Services\BrandService;
use App\Services\SecurityAuditService;
use App\Repositories\BrandRepositoryInterface;
use App\Traits\StandardizesApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BrandController extends Controller
{
    use StandardizesApiResponse;

    public function __construct(
        private BrandService $brandService,
        private BrandRepositoryInterface $brandRepository,
        private SecurityAuditService $auditService
    ) {}

    /**
     * List all brands (admin).
     */
    public function index(): JsonResponse
    {
        $this->authorize('viewAny', Brand::class);

        $brands = $this->brandRepository->getAll();

        return $this->collectionSuccess($brands, 'Brands retrieved successfully');
    }

    /**
     * Show a single brand.
     */
    public function show(int $id): JsonResponse
    {
        $brand = $this->brandRepository->find($id);

        if (!$brand) {
            return $this->notFound('Brand not found');
        }

        $this->authorize('view', $brand);

        return $this->resourceSuccess($brand, 'Brand retrieved successfully');
    }

    /**
     * Create a new brand.
     */
    public function store(StoreBrandRequest $request): JsonResponse
    {
        $this->authorize('create', Brand::class);

        $validated = $request->validated();

        if ($request->hasFile('image_file')) {
            $path = $request->file('image_file')->store('brands', 'public');
            $validated['image'] = '/storage/' . $path;
        }

        $brand = $this->brandService->createBrand($validated);
        
        $this->auditService->log('brand_create', $brand, ['created_by' => auth()->id()]);

        return $this->success($brand, 'Brand created successfully', 201);
    }

    /**
     * Update an existing brand.
     */
    public function update(UpdateBrandRequest $request, int $id): JsonResponse
    {
        $brand = $this->brandRepository->find($id);

        if (!$brand) {
            return $this->notFound('Brand not found');
        }

        $this->authorize('update', $brand);

        $validated = $request->validated();

        if ($request->hasFile('image_file')) {
            $path = $request->file('image_file')->store('brands', 'public');
            $validated['image'] = '/storage/' . $path;
        }

        $updated = $this->brandService->updateBrand($brand, $validated);
        
        $this->auditService->log('brand_update', $updated, ['updated_by' => auth()->id()]);

        return $this->success($updated, 'Brand updated successfully');
    }

    /**
     * Delete a brand.
     */
    public function destroy(int $id): JsonResponse
    {
        $brand = $this->brandRepository->find($id);

        if (!$brand) {
            return $this->notFound('Brand not found');
        }

        $this->authorize('delete', $brand);

        $this->brandService->deleteBrand($brand);
        
        $this->auditService->log('brand_delete', $brand, ['deleted_by' => auth()->id()]);

        return $this->success(null, 'Brand deleted successfully');
    }
}
