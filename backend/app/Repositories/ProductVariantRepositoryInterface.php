<?php
declare(strict_types=1);

namespace App\Repositories;

use App\Models\ProductVariant;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection;

interface ProductVariantRepositoryInterface
{
    public function findById(int $id): ?ProductVariant;
    public function findBySku(string $sku): ?ProductVariant;
    public function getActiveByProduct(int $productId): Collection;
    public function getLowStock(int $perPage = 50): LengthAwarePaginator;
    public function syncCostBreakdown(int $variantId, array $data): void;
    public function recordPriceHistory(int $variantId, int $oldPrice, int $newPrice, int $changedBy, string $reason): void;
    public function bulkDelete(array $ids): void;
}
