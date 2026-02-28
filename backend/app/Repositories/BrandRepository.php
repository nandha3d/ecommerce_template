<?php
declare(strict_types=1);

namespace App\Repositories;

use App\Models\Brand;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;

class BrandRepository implements BrandRepositoryInterface
{
    public function getAll(bool $onlyActive = false): Collection
    {
        $query = Brand::orderBy('sort_order')->orderBy('name');

        if ($onlyActive) {
            $query->active();
        }

        return $query->get();
    }

    public function find(int $id): ?Brand
    {
        return Brand::find($id);
    }

    public function create(array $data): Brand
    {
        return Brand::create($data);
    }

    public function update(Brand $brand, array $data): Brand
    {
        $brand->update($data);
        return $brand->fresh();
    }

    public function delete(Brand $brand): bool
    {
        return (bool) $brand->delete();
    }

    public function paginate(int $perPage = 20): LengthAwarePaginator
    {
        return Brand::orderBy('sort_order')->orderBy('name')->paginate($perPage);
    }
}
