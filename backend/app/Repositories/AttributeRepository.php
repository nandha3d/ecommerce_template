<?php
declare(strict_types=1);

namespace App\Repositories;

use App\Models\ProductAttribute;
use Illuminate\Database\Eloquent\Collection;

class AttributeRepository implements AttributeRepositoryInterface
{
    public function getAll(): Collection
    {
        return ProductAttribute::with('options')
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get();
    }

    public function find(int $id): ?ProductAttribute
    {
        return ProductAttribute::with('options')->find($id);
    }

    public function create(array $data): ProductAttribute
    {
        return ProductAttribute::create($data);
    }

    public function update(ProductAttribute $attribute, array $data): ProductAttribute
    {
        $attribute->update($data);
        return $attribute;
    }

    public function delete(ProductAttribute $attribute): bool
    {
        return $attribute->delete();
    }
}
