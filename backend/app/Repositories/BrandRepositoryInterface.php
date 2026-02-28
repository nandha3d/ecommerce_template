<?php
declare(strict_types=1);

namespace App\Repositories;

use App\Models\Brand;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;

interface BrandRepositoryInterface
{
    public function getAll(bool $onlyActive = false): Collection;
    public function find(int $id): ?Brand;
    public function create(array $data): Brand;
    public function update(Brand $brand, array $data): Brand;
    public function delete(Brand $brand): bool;
    public function paginate(int $perPage = 20): LengthAwarePaginator;
}
