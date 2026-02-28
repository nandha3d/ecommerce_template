<?php
declare(strict_types=1);

namespace App\Repositories;

use App\Models\Timezone;
use Illuminate\Database\Eloquent\Collection;

interface TimezoneRepositoryInterface
{
    public function getAll(): Collection;
    public function find(int $id): ?Timezone;
    public function findByIdentifier(string $identifier): ?Timezone;
    public function create(array $data): Timezone;
    public function update(Timezone $timezone, array $data): Timezone;
    public function delete(Timezone $timezone): bool;
    public function resetDefaults(): void;
}
