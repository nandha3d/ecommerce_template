<?php
declare(strict_types=1);

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreAttributeRequest;
use App\Http\Requests\Admin\UpdateAttributeRequest;
use App\Http\Resources\AttributeResource;
use App\Models\ProductAttribute;
use App\Services\AttributeService;
use App\Services\SecurityAuditService;
use App\Repositories\AttributeRepositoryInterface;
use App\Traits\StandardizesApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AttributeController extends Controller
{
    use StandardizesApiResponse;

    public function __construct(
        private AttributeService $attributeService,
        private AttributeRepositoryInterface $attributeRepository,
        private SecurityAuditService $auditService
    ) {}

    /**
     * List all attributes with their options.
     */
    public function index(): JsonResponse
    {
        $attributes = $this->attributeRepository->getAll();

        return $this->success(
            AttributeResource::collection($attributes),
            'Attributes retrieved'
        );
    }

    /**
     * Get single attribute with options.
     */
    public function show(int $id): JsonResponse
    {
        $attribute = $this->attributeRepository->find($id);

        if (!$attribute) {
            return $this->error('Attribute not found', 404);
        }

        return $this->resourceSuccess(new AttributeResource($attribute));
    }

    /**
     * Create new attribute.
     */
    public function store(StoreAttributeRequest $request): JsonResponse
    {
        $attribute = $this->attributeService->createAttribute($request->validated());
        
        $this->auditService->log('attribute_create', $attribute, ['created_by' => auth()->id()]);

        return $this->resourceSuccess(
            new AttributeResource($attribute),
            'Attribute created successfully',
            201
        );
    }

    /**
     * Update attribute.
     */
    public function update(UpdateAttributeRequest $request, int $id): JsonResponse
    {
        try {
            $attribute = $this->attributeService->updateAttribute($id, $request->validated());
            
            $this->auditService->log('attribute_update', $attribute, ['updated_by' => auth()->id()]);

            return $this->resourceSuccess(
                new AttributeResource($attribute),
                'Attribute updated successfully'
            );
        } catch (\Exception $e) {
            return $this->error($e->getMessage(), 404);
        }
    }

    /**
     * Delete attribute.
     */
    public function destroy(int $id): JsonResponse
    {
        $deleted = $this->attributeService->deleteAttribute($id);

        if (!$deleted) {
            return $this->error('Attribute not found', 404);
        }

        return $this->success([], 'Attribute deleted successfully');
    }

    /**
     * Get available swatch types.
     */
    public function types(): JsonResponse
    {
        return $this->success([
            ['value' => 'text', 'label' => 'Text (S, M, L, XL)'],
            ['value' => 'color', 'label' => 'Color Swatch'],
            ['value' => 'image', 'label' => 'Image Swatch'],
            ['value' => 'select', 'label' => 'Dropdown'],
            ['value' => 'button', 'label' => 'Buttons'],
            ['value' => 'radio', 'label' => 'Radio Buttons'],
        ]);
    }
}
