<?php
declare(strict_types=1);

namespace App\Repositories;

use App\Models\Currency;
use Illuminate\Database\Eloquent\Collection;

interface CurrencyRepositoryInterface
{
    public function getAll(): Collection;
    public function find(int $id): ?Currency;
    public function findByCode(string $code): ?Currency;
    public function create(array $data): Currency;
    public function update(Currency $currency, array $data): Currency;
    public function delete(Currency $currency): bool;
    public function resetDefaults(): void;
}
