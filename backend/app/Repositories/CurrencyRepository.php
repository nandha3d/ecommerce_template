<?php
declare(strict_types=1);

namespace App\Repositories;

use App\Models\Currency;
use Illuminate\Database\Eloquent\Collection;

class CurrencyRepository implements CurrencyRepositoryInterface
{
    public function getAll(): Collection
    {
        return Currency::all();
    }

    public function find(int $id): ?Currency
    {
        return Currency::find($id);
    }

    public function findByCode(string $code): ?Currency
    {
        return Currency::where('code', strtoupper($code))->first();
    }

    public function create(array $data): Currency
    {
        return Currency::create($data);
    }

    public function update(Currency $currency, array $data): Currency
    {
        $currency->update($data);
        return $currency;
    }

    public function delete(Currency $currency): bool
    {
        return $currency->delete();
    }

    public function resetDefaults(): void
    {
        Currency::where('is_default', true)->update(['is_default' => false]);
    }
}
