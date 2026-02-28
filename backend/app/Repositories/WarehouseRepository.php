<?php
declare(strict_types=1);

namespace App\Repositories;

use App\Models\Warehouse;
use Illuminate\Pagination\LengthAwarePaginator;

class WarehouseRepository implements WarehouseRepositoryInterface
{
    public function getAll(int $perPage = 15): LengthAwarePaginator
    {
        return Warehouse::paginate($perPage);
    }

    public function find(int $id): ?Warehouse
    {
        return Warehouse::find($id);
    }

    public function create(array $data): Warehouse
    {
        return Warehouse::create($data);
    }

    public function update(Warehouse $warehouse, array $data): Warehouse
    {
        $warehouse->update($data);
        return $warehouse;
    }

    public function delete(Warehouse $warehouse): bool
    {
        return $warehouse->delete();
    }
}
