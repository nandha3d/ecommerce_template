<?php
declare(strict_types=1);

namespace App\Repositories;

use App\Models\RefundRequest;
use Illuminate\Pagination\LengthAwarePaginator;

interface RefundRepositoryInterface
{
    public function getAll(array $filters = [], int $perPage = 20): LengthAwarePaginator;
    public function find(int $id): ?RefundRequest;
    public function update(RefundRequest $refund, array $data): RefundRequest;
}
