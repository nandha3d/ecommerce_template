<?php
declare(strict_types=1);

namespace App\Repositories;

use App\Models\RefundRequest;
use Illuminate\Pagination\LengthAwarePaginator;

class RefundRepository implements RefundRepositoryInterface
{
    public function getAll(array $filters = [], int $perPage = 20): LengthAwarePaginator
    {
        $query = RefundRequest::with(['user', 'order'])->latest();

        if (isset($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        return $query->paginate($perPage);
    }

    public function find(int $id): ?RefundRequest
    {
        return RefundRequest::find($id);
    }

    public function update(RefundRequest $refund, array $data): RefundRequest
    {
        $refund->update($data);
        return $refund;
    }
}
