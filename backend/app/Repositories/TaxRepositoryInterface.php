<?php
declare(strict_types=1);

namespace App\Repositories;

use App\Models\TaxRate;
use Illuminate\Database\Eloquent\Collection;

interface TaxRepositoryInterface
{
    public function getAll(): Collection;
    public function find(int $id): ?TaxRate;
    public function create(array $data): TaxRate;
    public function update(TaxRate $taxRate, array $data): TaxRate;
    public function delete(TaxRate $taxRate): bool;
}
