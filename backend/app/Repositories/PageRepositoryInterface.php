<?php
declare(strict_types=1);

namespace App\Repositories;

use App\Models\Page;
use Illuminate\Pagination\LengthAwarePaginator;

interface PageRepositoryInterface
{
    public function getAll(int $perPage = 15): LengthAwarePaginator;
    public function find(int $id): ?Page;
    public function findBySlug(string $slug): ?Page;
    public function create(array $data): Page;
    public function update(Page $page, array $data): Page;
    public function delete(Page $page): bool;
}
