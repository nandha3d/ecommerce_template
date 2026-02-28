<?php
declare(strict_types=1);

namespace App\Repositories;

use App\Models\Review;
use Illuminate\Pagination\LengthAwarePaginator;

interface ReviewRepositoryInterface
{
    public function getAll(array $filters = [], int $perPage = 20): LengthAwarePaginator;
    public function find(int $id): ?Review;
    public function update(Review $review, array $data): Review;
    public function delete(Review $review): bool;
}
