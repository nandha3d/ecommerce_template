<?php
declare(strict_types=1);

namespace App\Repositories;

use App\Models\Timezone;
use Illuminate\Database\Eloquent\Collection;

class TimezoneRepository implements TimezoneRepositoryInterface
{
    public function getAll(): Collection
    {
        return Timezone::all();
    }

    public function find(int $id): ?Timezone
    {
        return Timezone::find($id);
    }

    public function findByIdentifier(string $identifier): ?Timezone
    {
        return Timezone::where('identifier', $identifier)->first();
    }

    public function create(array $data): Timezone
    {
        return Timezone::create($data);
    }

    public function update(Timezone $timezone, array $data): Timezone
    {
        $timezone->update($data);
        return $timezone;
    }

    public function delete(Timezone $timezone): bool
    {
        return $timezone->delete();
    }

    public function resetDefaults(): void
    {
        Timezone::where('is_default', true)->update(['is_default' => false]);
    }
}
