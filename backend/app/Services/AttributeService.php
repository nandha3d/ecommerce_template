<?php
declare(strict_types=1);

namespace App\Services;

use App\Models\ProductAttribute;
use App\Models\ProductAttributeOption;
use App\Repositories\AttributeRepositoryInterface;
use App\Services\SecurityAuditService;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class AttributeService
{
    public function __construct(
        private AttributeRepositoryInterface $repository,
        private SecurityAuditService $auditService
    ) {}

    public function createAttribute(array $data): ProductAttribute
    {
        return DB::transaction(function () use ($data) {
            $attribute = $this->repository->create([
                'name' => $data['name'],
                'slug' => $data['slug'] ?? Str::slug($data['name']),
                'type' => $data['type'],
                'is_active' => $data['is_active'] ?? true,
                'show_price_diff' => $data['show_price_diff'] ?? false,
                'sort_order' => $data['sort_order'] ?? 0,
            ]);

            if (!empty($data['options'])) {
                foreach ($data['options'] as $index => $optionData) {
                    ProductAttributeOption::create([
                        'attribute_id' => $attribute->id,
                        'value' => $optionData['value'],
                        'label' => $optionData['label'] ?? null,
                        'color_code' => $optionData['color_code'] ?? null,
                        'image' => $optionData['image'] ?? null,
                        'price_modifier' => $optionData['price_modifier'] ?? 0,
                        'sort_order' => $index,
                    ]);
                }
            }

            $this->auditService->log('attribute_create', $attribute, ['data' => $data]);

            return $attribute->fresh('options');
        });
    }

    public function updateAttribute(int $id, array $data): ProductAttribute
    {
        $attribute = $this->repository->find($id);
        if (!$attribute) {
            throw new \RuntimeException("Attribute #{$id} not found.");
        }

        return DB::transaction(function () use ($attribute, $data) {
            $this->repository->update($attribute, [
                'name' => $data['name'] ?? $attribute->name,
                'slug' => isset($data['name']) ? Str::slug($data['name']) : $attribute->slug,
                'type' => $data['type'] ?? $attribute->type,
                'is_active' => $data['is_active'] ?? $attribute->is_active,
                'show_price_diff' => $data['show_price_diff'] ?? $attribute->show_price_diff,
                'sort_order' => $data['sort_order'] ?? $attribute->sort_order,
            ]);

            if (isset($data['options'])) {
                $existingIds = [];
                foreach ($data['options'] as $index => $optionData) {
                    if (!empty($optionData['id'])) {
                        $option = ProductAttributeOption::find($optionData['id']);
                        if ($option && $option->attribute_id === $attribute->id) {
                            $option->update([
                                'value' => $optionData['value'],
                                'label' => $optionData['label'] ?? null,
                                'color_code' => $optionData['color_code'] ?? null,
                                'image' => $optionData['image'] ?? null,
                                'price_modifier' => $optionData['price_modifier'] ?? 0,
                                'sort_order' => $index,
                            ]);
                            $existingIds[] = $option->id;
                        }
                    } else {
                        $option = ProductAttributeOption::create([
                            'attribute_id' => $attribute->id,
                            'value' => $optionData['value'],
                            'label' => $optionData['label'] ?? null,
                            'color_code' => $optionData['color_code'] ?? null,
                            'image' => $optionData['image'] ?? null,
                            'price_modifier' => $optionData['price_modifier'] ?? 0,
                            'sort_order' => $index,
                        ]);
                        $existingIds[] = $option->id;
                    }
                }
                $attribute->options()->whereNotIn('id', $existingIds)->delete();
            }

            $this->auditService->log('attribute_update', $attribute, ['data' => $data]);

            return $attribute->fresh('options');
        });
    }

    public function deleteAttribute(int $id): bool
    {
        $attribute = $this->repository->find($id);
        if (!$attribute) {
            return false;
        }

        $this->auditService->log('attribute_delete', $attribute);
        return $this->repository->delete($attribute);
    }
}
