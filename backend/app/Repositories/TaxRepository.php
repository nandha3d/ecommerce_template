<?php
declare(strict_types=1);

namespace App\Repositories;

use App\Models\TaxRate;
use Illuminate\Database\Eloquent\Collection;

class TaxRepository implements TaxRepositoryInterface
{
    public function getAll(): Collection
    {
        return TaxRate::orderBy('country')->orderBy('state')->get();
    }

    public function find(int $id): ?TaxRate
    {
        return TaxRate::find($id);
    }

    public function create(array $data): TaxRate
    {
        return TaxRate::create($data);
    }

    public function update(TaxRate $taxRate, array $data): TaxRate
    {
        $taxRate->update($data);
        return $taxRate;
    }

    public function delete(TaxRate $taxRate): bool
    {
        return $taxRate->delete();
    }
}
