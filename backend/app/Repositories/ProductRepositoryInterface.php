<?php
declare(strict_types=1);

namespace App\Repositories;

use Core\Product\Models\Product;
use Illuminate\Pagination\LengthAwarePaginator;

interface ProductRepositoryInterface
{
    /**
     * Get all products with filters and pagination.
     */
    public function getAll(array $filters = [], int $perPage = 20): LengthAwarePaginator;

    /**
     * Find a product by ID.
     */
    public function find(int $id): ?Product;

    /**
     * Create a new product.
     */
    public function create(array $data): Product;

    /**
     * Update an existing product.
     */
    public function update(Product $product, array $data): Product;

    /**
     * Delete a product.
     */
    public function delete(Product $product): bool;

    /**
     * Bulk delete products.
     */
    public function bulkDelete(array $ids): int;

    /**
     * Bulk update product status.
     */
    public function bulkUpdateStatus(array $ids, bool $isActive): int;

    /**
     * Bulk update product featured status.
     */
    public function bulkUpdateFeature(array $ids, bool $isFeatured): int;
}
