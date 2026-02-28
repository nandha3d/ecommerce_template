<?php
declare(strict_types=1);

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreCategoryRequest;
use App\Http\Requests\Admin\UpdateCategoryRequest;
use App\Http\Resources\CategoryResource;
use App\Models\Category;
use App\Services\CategoryService;
use App\Services\SecurityAuditService;
use App\Repositories\CategoryRepositoryInterface;
use App\Traits\StandardizesApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CategoryController extends Controller
{
    use StandardizesApiResponse;

    public function __construct(
        private CategoryService $categoryService,
        private CategoryRepositoryInterface $categoryRepository,
        private SecurityAuditService $auditService
    ) {
        $this->authorizeResource(Category::class, 'category');
    }

    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): JsonResponse
    {
        $perPage = (int) min($request->input('per_page', 20), 100);
        $filters = $request->all();

        $categories = $this->categoryRepository->getAll($filters, $perPage);

        return $this->success(
            CategoryResource::collection($categories->items()),
            'Categories retrieved',
            200,
            [
                'current_page' => $categories->currentPage(),
                'last_page' => $categories->lastPage(),
                'per_page' => $categories->perPage(),
                'total' => $categories->total(),
            ]
        );
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreCategoryRequest $request): JsonResponse
    {
        $validated = $request->validated();

        if ($request->hasFile('image_file')) {
            $path = $request->file('image_file')->store('categories', 'public');
            $validated['image'] = '/storage/' . $path;
        }

        $category = $this->categoryService->createCategory($validated);
        
        $this->auditService->log('category_create', $category, ['created_by' => auth()->id()]);

        return $this->resourceSuccess(
            new CategoryResource($category),
            'Category created successfully',
            201
        );
    }

    /**
     * Display the specified resource.
     */
    public function show(Category $category): JsonResponse
    {
        return $this->resourceSuccess(new CategoryResource($category));
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateCategoryRequest $request, Category $category): JsonResponse
    {
        $validated = $request->validated();

        if ($request->hasFile('image_file')) {
            $path = $request->file('image_file')->store('categories', 'public');
            $validated['image'] = '/storage/' . $path;
        }

        $updatedCategory = $this->categoryService->updateCategory($category->id, $validated);
        
        $this->auditService->log('category_update', $updatedCategory, ['updated_by' => auth()->id()]);

        return $this->resourceSuccess(
            new CategoryResource($updatedCategory),
            'Category updated successfully'
        );
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Category $category): JsonResponse
    {
        // Check for products
        if ($category->products()->count() > 0) {
            return $this->error('Cannot delete category with associated products', 422);
        }

        $this->categoryService->deleteCategory($category->id);
        
        $this->auditService->log('category_delete', $category, ['deleted_by' => auth()->id()]);

        return $this->success([], 'Category deleted successfully');
    }
}
