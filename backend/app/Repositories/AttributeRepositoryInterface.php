<?php
declare(strict_types=1);

namespace App\Repositories;

use App\Models\ProductAttribute;
use Illuminate\Database\Eloquent\Collection;

interface AttributeRepositoryInterface
{
    public function getAll(): Collection;
    public function find(int $id): ?ProductAttribute;
    public function create(array $data): ProductAttribute;
    public function update(ProductAttribute $attribute, array $data): ProductAttribute;
    public function delete(ProductAttribute $attribute): bool;
}
