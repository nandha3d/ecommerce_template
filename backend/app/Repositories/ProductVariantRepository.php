<?php
declare(strict_types=1);

namespace App\Repositories;

use App\Models\ProductVariant;
use App\Models\VariantCostBreakdown;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class ProductVariantRepository implements ProductVariantRepositoryInterface
{
    public function findById(int $id): ?ProductVariant
    {
        return ProductVariant::find($id);
    }

    public function findBySku(string $sku): ?ProductVariant
    {
        return ProductVariant::where('sku', $sku)->first();
    }

    public function getActiveByProduct(int $productId): Collection
    {
        return ProductVariant::where('product_id', $productId)
            ->where('is_active', true)
            ->get();
    }

    public function getLowStock(int $perPage = 50): LengthAwarePaginator
    {
        return ProductVariant::where('is_active', true)
            ->whereColumn('stock_quantity', '<=', 'low_stock_threshold')
            ->with('product:id,name,slug')
            ->orderBy('stock_quantity')
            ->paginate($perPage);
    }

    public function syncCostBreakdown(int $variantId, array $data): void
    {
        VariantCostBreakdown::updateOrCreate(
            ['variant_id' => $variantId],
            [
                'cogs' => $data['cogs'] ?? $data['cost_price'],
                'shipping_cost' => $data['shipping_cost'] ?? 0,
                'platform_fees' => $data['platform_fees'] ?? 0,
                'tax_amount' => $data['tax_amount'] ?? 0,
                'total_cost' => ($data['cogs'] ?? $data['cost_price'])
                    + ($data['shipping_cost'] ?? 0)
                    + ($data['platform_fees'] ?? 0)
                    + ($data['tax_amount'] ?? 0),
            ]
        );
    }

    public function recordPriceHistory(int $variantId, int $oldPrice, int $newPrice, int $changedBy, string $reason): void
    {
        DB::table('price_history')->insert([
            'variant_id' => $variantId,
            'old_price' => $oldPrice,
            'new_price' => $newPrice,
            'changed_by' => $changedBy,
            'reason' => $reason,
            'created_at' => now(),
        ]);
    }

    public function bulkDelete(array $ids): void
    {
        ProductVariant::whereIn('id', $ids)->delete();
    }
}
