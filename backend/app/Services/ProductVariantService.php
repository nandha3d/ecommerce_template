<?php
declare(strict_types=1);

namespace App\Services;

use App\Models\ProductVariant;
use App\Models\Core\Product\Models\Product;
use App\Repositories\ProductVariantRepositoryInterface;
use App\Services\SecurityAuditService;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class ProductVariantService
{
    public function __construct(
        private ProductVariantRepositoryInterface $variantRepository,
        private SecurityAuditService $auditService
    ) {}

    public function createVariant(int $productId, array $data): ProductVariant
    {
        return DB::transaction(function () use ($productId, $data) {
            $variant = ProductVariant::create(array_merge($data, ['product_id' => $productId]));
            
            $this->auditService->log('admin_variant_create', $variant, [
                'sku' => $variant->sku,
                'price' => $variant->price
            ]);

            return $variant;
        });
    }

    public function updateVariant(int $id, array $data): ProductVariant
    {
        return DB::transaction(function () use ($id, $data) {
            $variant = $this->variantRepository->findById($id);
            if (!$variant) {
                throw new \DomainException("Variant not found.");
            }

            $oldData = $variant->only(['price', 'sku', 'stock_quantity']);
            $variant->update($data);

            $this->auditService->log('admin_variant_update', $variant, [
                'changes' => array_diff_assoc($variant->only(array_keys($data)), $oldData)
            ]);

            return $variant;
        });
    }

    public function bulkUpdateStock(array $items, int $userId): void
    {
        DB::transaction(function () use ($items, $userId) {
            foreach ($items as $item) {
                $variant = $this->variantRepository->findById($item['id']);
                if ($variant) {
                    $variant->adjustStock($item['change'], $item['reason'], null, $userId);
                    
                    $this->auditService->log('admin_variant_stock_adjust', $variant, [
                        'change' => $item['change'],
                        'reason' => $item['reason']
                    ]);
                }
            }
        });
    }

    public function bulkUpdatePrice(array $items, int $userId): void
    {
        DB::transaction(function () use ($items, $userId) {
            foreach ($items as $item) {
                $variant = $this->variantRepository->findById($item['id']);
                if ($variant) {
                    if ($variant->price !== $item['price']) {
                        $this->variantRepository->recordPriceHistory(
                            $variant->id,
                            (int)$variant->price,
                            (int)$item['price'],
                            $userId,
                            'bulk_update'
                        );
                    }

                    $variant->update([
                        'price' => $item['price'],
                        'sale_price' => $item['sale_price'] ?? $variant->sale_price,
                    ]);

                    $this->auditService->log('admin_variant_price_update', $variant, [
                        'new_price' => $item['price']
                    ]);
                }
            }
        });
    }

    public function bulkUpdateCost(array $items): void
    {
        DB::transaction(function () use ($items) {
            foreach ($items as $item) {
                $variant = $this->variantRepository->findById($item['id']);
                if ($variant) {
                    $variant->update(['cost_price' => $item['cost_price']]);
                    $this->variantRepository->syncCostBreakdown($variant->id, $item);

                    $this->auditService->log('admin_variant_cost_update', $variant, [
                        'new_cost' => $item['cost_price']
                    ]);
                }
            }
        });
    }

    public function duplicateVariant(int $id): ProductVariant
    {
        return DB::transaction(function () use ($id) {
            $original = $this->variantRepository->findById($id);
            if (!$original) {
                throw new \DomainException("Variant not found.");
            }

            $new = $original->replicate();
            $new->sku = $original->sku . '-COPY-' . strtoupper(bin2hex(random_bytes(2)));
            $new->stock_quantity = 0;
            $new->save();

            $this->auditService->log('admin_variant_duplicate', $new, [
                'original_id' => $id,
                'new_sku' => $new->sku
            ]);

            return $new;
        });
    }

    /**
     * Process variant import from parsed rows.
     */
    public function processImport(array $rows, int $userId): array
    {
        $created = 0;
        $updated = 0;

        DB::transaction(function () use ($rows, $userId, &$created, &$updated) {
            foreach ($rows as $row) {
                $existing = $this->variantRepository->findBySku($row['sku']);

                $data = [
                    'price' => (int)$row['price'],
                    'stock_quantity' => (int)$row['stock_quantity'],
                    'sale_price' => isset($row['sale_price']) && $row['sale_price'] !== '' ? (int)$row['sale_price'] : null,
                    'cost_price' => isset($row['cost_price']) && $row['cost_price'] !== '' ? (int)$row['cost_price'] : null,
                    'name' => $row['name'] ?? null,
                    'barcode' => $row['barcode'] ?? null,
                    'manufacturer_code' => $row['manufacturer_code'] ?? null,
                ];

                if ($existing) {
                    $existing->update($data);
                    $updated++;
                } elseif (isset($row['product_id'])) {
                    ProductVariant::create(array_merge($data, [
                        'sku' => $row['sku'],
                        'product_id' => (int)$row['product_id'],
                        'attributes' => json_decode($row['attributes'] ?? '{}', true) ?: [],
                    ]));
                    $created++;
                }
            }
        });

        $this->auditService->log('admin_variant_import', null, [
            'created' => $created,
            'updated' => $updated,
            'total' => count($rows)
        ]);

        return ['created' => $created, 'updated' => $updated];
    }
}
