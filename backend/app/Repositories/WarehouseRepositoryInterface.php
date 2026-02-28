<?php
declare(strict_types=1);

namespace App\Repositories;

use App\Models\Warehouse;
use Illuminate\Pagination\LengthAwarePaginator;

interface WarehouseRepositoryInterface
{
    public function getAll(int $perPage = 15): LengthAwarePaginator;
    public function find(int $id): ?Warehouse;
    public function create(array $data): Warehouse;
    public function update(Warehouse $warehouse, array $data): Warehouse;
    public function delete(Warehouse $warehouse): bool;
}
